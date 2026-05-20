import express from "express";
import { chromium } from "playwright";
import rateLimit from "express-rate-limit";
import winston from "winston";
import cluster from "cluster";
import os from "os";
import path from "path";
import axios from "axios";


const __dirname = path.dirname(new URL(import.meta.url).pathname);
// 限制工作进程数量，避免过多浏览器实例导致内存不足
const numCPUs = Math.min(os.cpus().length, 2);
const isMaster = cluster.isPrimary;

// 配置日志
const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
});

// 只有主进程打印启动信息
if (isMaster) {
  logger.info(`主进程启动，PID: ${process.pid}`);
  logger.info(`CPU 核心数: ${numCPUs}`);

  // Fork 工作进程
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  // 监听工作进程退出
  cluster.on("exit", (worker, code, signal) => {
    logger.error(
      `工作进程 ${worker.process.pid} 退出，代码: ${code}, 信号: ${signal}`
    );
    // 重新启动退出的工作进程
    logger.info("正在重启工作进程...");
    cluster.fork();
  });

  // 监听工作进程启动
  cluster.on("online", (worker) => {
    logger.info(`工作进程 ${worker.process.pid} 已启动`);
  });
} else {
  // 工作进程逻辑
  const app = express();
  const PORT = process.env.PORT || 3001;

  // 浏览器实例（每个工作进程一个）
  let browser = null;
  let browserReady = false;

  // 中间件
  app.use(express.json());

  // CORS配置
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type");
    next();
  });

  app.use(express.static(path.join(__dirname, "/dist")));

  // app.use((req, res) => {
  //   res.sendFile(path.join(__dirname, '/dist', 'index.html'));
  // });

  // 请求限流（每分钟最多10次请求）
  const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    message: { success: false, message: "请求过于频繁，请稍后重试" },
  });
  app.use("/api/", limiter);

  // 初始化浏览器
  const initBrowser = async () => {
    try {
      browser = await chromium.launch({
        headless: process.env.NODE_ENV === "production",
        slowMo: process.env.NODE_ENV === "production" ? 0 : 100,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-gpu",
          "--disable-software-rasterizer",
          "--disable-extensions",
          "--disable-plugins",
          "--disable-features=VizDisplayCompositor",
          "--disable-ipc-flooding-protection",
          "--disable-background-timer-throttling",
          "--disable-backgrounding-occluded-windows",
          "--disable-renderer-backgrounding",
          "--disable-features=TranslateUI,BlinkGenPropertyTrees",
        ],
      });
      browserReady = true;
      logger.info(`工作进程 ${process.pid} 浏览器初始化完成`);
    } catch (error) {
      logger.error(`工作进程 ${process.pid} 浏览器初始化失败:`, error);
      process.exit(1);
    }
  };

  // 检查浏览器是否可用，不可用时重新初始化
  const ensureBrowserReady = async () => {
    if (!browserReady || !browser || browser.isConnected() === false) {
      logger.warn(`工作进程 ${process.pid} 浏览器不可用，正在重新初始化...`);
      if (browser) {
        try {
          await browser.close();
        } catch (e) {
          logger.warn(`工作进程 ${process.pid} 关闭旧浏览器实例时出错:`, e);
        }
      }
      browser = null;
      browserReady = false;
      await initBrowser();
    }
  };

  // 登录并获取token
  const loginAndGetToken = async ({ username, password, env }) => {
    let page = null;
    try {
      // 确保浏览器可用
      await ensureBrowserReady();

      if (!browserReady) {
        throw new Error("浏览器尚未就绪");
      }

      // 创建新页面
      page = await browser.newPage({
        viewport: { width: 1280, height: 720 },
        javaScriptEnabled: true,
        images: "disabled",
      });

      // 导航到登录页面
      const loginUrl = `https://ncep-${
        env === "uat" ? "pre" : "test"
      }.astrazeneca.cn/saas/login.html`;
      await page.goto(loginUrl, {
        waitUntil: "networkidle",
        timeout: 30000,
      });

      // 等待输入框出现
      await page.waitForSelector("input", { timeout: 10000 });

      // 获取所有输入框
      const inputs = await page.$$("input");

      if (inputs.length < 2) {
        throw new Error("页面上输入框数量不足");
      }

      // 在第一个input框输入用户名
      await inputs[0].fill(username);

      // 在第二个input框输入密码
      await inputs[1].fill(password);

      // 尝试找到登录按钮
      const loginButton = await page.$(
        'button[type="submit"], button:has-text("登录"), input[type="submit"]'
      );
      if (loginButton) {
        await loginButton.click();
      } else {
        // 如果找不到按钮，按回车键提交
        await page.keyboard.press("Enter");
      }

      // 等待3秒让页面跳转和cookie设置完成
      await page.waitForTimeout(3000);

      // 获取所有cookie
      const cookies = await page.context().cookies();

      // 查找saas_token
      const saasTokenCookie = cookies.find(
        (cookie) => cookie.name === "saas_token"
      );

      if (saasTokenCookie) {
        logger.info(`工作进程 ${process.pid} 成功获取saas_token`);
        return { success: true, saas_token: saasTokenCookie.value };
      } else {
        logger.warn(`工作进程 ${process.pid} 未找到saas_token`);
        return {
          success: false,
          message: "未能获取到saas_token",
          cookies: cookies,
        };
      }
    } catch (error) {
      logger.error(`工作进程 ${process.pid} 登录失败:`, error);
      return { success: false, message: "登录失败", error: error.message };
    } finally {
      // 关闭页面
      if (page) {
        await page.close();
      }
    }
  };

  // API接口
  app.post("/api/login", async (req, res) => {
    const startTime = Date.now();
    const { username, password, env } = req.body;

    const result = await loginAndGetToken({ username, password, env });

    const responseTime = Date.now() - startTime;
    logger.info(`工作进程 ${process.pid} 请求完成，耗时: ${responseTime}ms`);

    res.json(result);
  });

  app.post("/api/loginCheck", async (req, res) => {
    console.log(req.body);
    const { username, password, env } = req.body;
    try {
      const loginUrl =
        env === "uat"
          ? "https://ncep-pre.astrazeneca.cn/api/access/pb/cmd/AccountServer/AccountLogin/Login"
          : "https://ncep-test.astrazeneca.cn/api/access/pb/cmd/AccountServer/AccountLogin/Login";

      // 创建axios实例，保留cookie
      const instance = axios.create({
        withCredentials: true,
        maxRedirects: 0,
        validateStatus: (status) => status < 400,
      });

      // 准备登录数据
      // const loginData = {
      //   username: "KBVK630@astrazeneca.uat",
      //   password: "Ncep2024++",
      // };

      const devBodyData = {
        header: { version: "", flag: 0 },
        body: {
          seq: 4,
          cmd: "AccountServer/AccountLogin/Login",
          traceid: "9e0e053b-ea18-a12a-f4e8-19e400af4c6f",
          client: {
            platform: 2,
            env: "",
            isTourist: 49,
            product: 2,
            adtag: "",
            version: "release/n_261.0.0_5-for-az--20260518103105",
          },
          payload: {
            account: username,
            password: password,
            login_type: "staff",
          },
        },
      };

      const uatBodyData = {
        header: { version: "", flag: 0 },
        body: {
          seq: 3,
          cmd: "AccountServer/AccountLogin/Login",
          traceid: "ab83b917-a985-6284-395-19e3a7ca9c4",
          client: {
            platform: 2,
            env: "",
            isTourist: 49,
            product: 2,
            adtag: "",
            version: "release/n_261.0.0_5-for-az--20260512193646",
          },
          payload: {
            account: username,
            password: password,
            login_type: "staff",
          },
        },
      };

      const bodyData = env === "uat" ? uatBodyData : devBodyData;

      // 发送登录请求
      const loginResponse = await instance.post(loginUrl, bodyData, {
        headers: {
          "content-type": "application/json",
        },
      });

      // 查找saas_token
      let saasToken = null;

      const loginResponseData = loginResponse.data;

      saasToken = loginResponseData.body.payload.token;

      if (!saasToken) {
        res.json({ success: true, saas_token: saasToken });
      } else {
        res.json({ code: 400, success: false, message: "未能获取到saas_token" });
      }
    } catch (error) {
      console.error("登录失败:", error);
      res.status(500).json({ success: false, message: "登录失败", error: error.message });
    }
  });

  // 健康检查接口
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      browserReady: browserReady,
      workerPid: process.pid,
      timestamp: new Date().toISOString(),
    });
  });

  // 优雅关闭
  process.on("SIGINT", async () => {
    logger.info(`工作进程 ${process.pid} 收到关闭信号`);
    if (browser) {
      await browser.close();
    }
    process.exit(0);
  });

  // 启动服务器
  initBrowser().then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      logger.info(`工作进程 ${process.pid} 运行在 http://localhost:${PORT}`);
    });
  });
}
