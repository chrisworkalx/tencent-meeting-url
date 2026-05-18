import express from 'express';
import { chromium } from 'playwright';

const app = express();
const PORT = 3002;

app.use(express.json());

// CORS配置
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

app.post('/api/login', async (req, res) => {

  console.log('收到登录请求', req.body);
  let browser = null;
  try {
    // 启动浏览器（headless: false 可以显示浏览器窗口）
    browser = await chromium.launch({
      headless: false,
      slowMo: 500 // 慢动作，便于观察
    });

    // 创建新页面
    const page = await browser.newPage();

    // 导航到登录页面
    const loginUrl = 'https://ncep-pre.astrazeneca.cn/saas/login.html';
    await page.goto(loginUrl);

    // 等待页面加载完成
    await page.waitForLoadState('networkidle');

    // 等待输入框出现
    await page.waitForSelector('input');

    // 获取所有输入框
    const inputs = await page.$$('input');
    
    if (inputs.length >= 2) {
      // 在第一个input框输入用户名
      await inputs[0].fill('KBVK630@astrazeneca.uat');
      console.log('已输入用户名');

      // 在第二个input框输入密码
      await inputs[1].fill('Ncep2024++');
      console.log('已输入密码');

      // 尝试找到登录按钮
      const loginButton = await page.$('button[type="submit"], button:has-text("登录"), input[type="submit"]');
      if (loginButton) {
        await loginButton.click();
        console.log('点击登录按钮');
      } else {
        // 如果找不到按钮，按回车键提交
        await page.keyboard.press('Enter');
        console.log('按回车键提交');
      }

      // 等待3秒让页面跳转和cookie设置完成
      await page.waitForTimeout(3000);

      // 获取所有cookie
      const cookies = await page.context().cookies();
      
      // 查找saas_token
      const saasTokenCookie = cookies.find(cookie => cookie.name === 'saas_token');
      
      if (saasTokenCookie) {
        console.log('✅ 成功获取saas_token');
        res.json({ success: true, saas_token: saasTokenCookie.value });
      } else {
        console.log('❌ 未找到saas_token');
        res.json({ success: false, message: '未能获取到saas_token', cookies: cookies });
      }
    } else {
      res.json({ success: false, message: '页面上输入框数量不足' });
    }

  } catch (error) {
    console.error('登录失败:', error);
    res.json({ success: false, message: '登录失败', error: error.message });
  } finally {
    // 关闭浏览器
    if (browser) {
      await browser.close();
    }
  }
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
