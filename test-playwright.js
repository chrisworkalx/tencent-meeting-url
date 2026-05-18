import { chromium } from 'playwright';

async function testLogin() {
  let browser = null;
  try {
    // 启动浏览器（headless: false 显示浏览器窗口）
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

    // 打印页面标题
    const title = await page.title();
    console.log('页面标题:', title);

    // 等待输入框出现
    await page.waitForSelector('input');

    // 获取所有输入框
    const inputs = await page.$$('input');
    console.log('找到的输入框数量:', inputs.length);

    if (inputs.length >= 2) {
      // 在第一个input框输入用户名
      await inputs[0].fill('KBVK630@astrazeneca.uat');
      console.log('已输入用户名: KBVK630@astrazeneca.uat');

      // 在第二个input框输入密码
      await inputs[1].fill('Ncep2024++');
      console.log('已输入密码: Ncep2024++');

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
      console.log('所有cookie:', cookies);

      // 查找saas_token
      const saasTokenCookie = cookies.find(cookie => cookie.name === 'saas_token');
      if (saasTokenCookie) {
        console.log('\n✅ 成功获取saas_token:', saasTokenCookie.value);
        // alert('成功获取saas_token: ' + saasTokenCookie.value);
      } else {
        console.log('\n❌ 未找到saas_token');
        // alert('未找到saas_token');
      }
    } else {
      console.log('页面上输入框数量不足');
    }

  } catch (error) {
    console.error('错误:', error);
  } finally {
    if (browser) {
      // 等待用户查看结果
      await new Promise(resolve => setTimeout(resolve, 20000));
      await browser.close();
    }
  }
}

testLogin();
