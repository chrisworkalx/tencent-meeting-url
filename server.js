import express from 'express';
import axios from 'axios';
import cookieParser from 'cookie-parser';

const app = express();
const PORT = 3001;

app.use(cookieParser());
app.use(express.json());

// CORS配置
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

app.post('/api/login', async (req, res) => {
  try {
    const loginUrl = 'https://ncep-pre.astrazeneca.cn/saas/login.html';
    
    // 创建axios实例，保留cookie
    const instance = axios.create({
      withCredentials: true,
      maxRedirects: 0,
      validateStatus: (status) => status < 400
    });

    // 首先获取登录页面，获取必要的cookie和表单信息
    const pageResponse = await instance.get(loginUrl);
    
    // 准备登录数据
    const loginData = {
      username: 'KBVK630@astrazeneca.uat',
      password: 'Ncep2024++'
    };

    // 发送登录请求
    const loginResponse = await instance.post(loginUrl, loginData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Referer': loginUrl
      }
    });

    // 延迟3秒后获取cookie
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 获取所有set-cookie头
    const cookies = loginResponse.headers['set-cookie'] || [];
    
    // 查找saas_token
    let saasToken = null;
    cookies.forEach(cookie => {
      if (cookie.startsWith('saas_token=')) {
        saasToken = cookie.split('=')[1].split(';')[0];
      }
    });

    if (saasToken) {
      res.json({ success: true, saas_token: saasToken });
    } else {
      res.json({ success: false, message: '未能获取到saas_token' });
    }
    
  } catch (error) {
    console.error('登录失败:', error);
    res.json({ success: false, message: '登录失败', error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
