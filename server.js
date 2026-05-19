import express from "express";
import axios from "axios";
import cookieParser from "cookie-parser";

const app = express();
const PORT = 3002;

app.use(cookieParser());
app.use(express.json());

// CORS配置
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  next();
});

app.post("/api/loginCheck", async (req, res) => {
  console.log(req.body);
  const { username, password, env } = req.body;
  try {
    const loginUrl =
      env === "uat"
        ? "https://ncep-uat.astrazeneca.cn/api/access/pb/cmd/AccountServer/AccountLogin/Login"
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

    const bodyData = env === 'uat' ? uatBodyData : devBodyData;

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

    if (saasToken) {
      res.json({ success: true, saas_token: saasToken });
    } else {
      res.json({ success: false, message: "未能获取到saas_token" });
    }
  } catch (error) {
    console.error("登录失败:", error);
    res.json({ success: false, message: "登录失败", error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
