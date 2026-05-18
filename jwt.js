
// Signature = HS256(
//   Base64(Header) + "." + Base64(Payload),
//   密钥（secret）
// )

// 编码：Buffer.from(text).toString('base64')
// 解码：Buffer.from(base64, 'base64').toString()

// "jsonwebtoken": "^9.0.3"
const jwt = require('jsonwebtoken');

// 密钥
const secret = 'Ncep9ab817fd4c2e4e7ba6652c4fa46af389';

// 载荷（你要存的数据）
const payload = {
  userId: 1001,
  username: 'test'
};

// 生成 JWT
const token = jwt.sign(
  payload,
  secret,
  { 
    algorithm: 'HS256',
    expiresIn: '24h' // 过期时间
  }
);

const config = { 
    algorithm: 'HS256',
    expiresIn: '24h'
  }

  // 原文
const text = "hello world";

// 编码：字符串 → Base64
const base64 = Buffer.from(text, 'utf8').toString('base64');
const base64_2 = Buffer.from(JSON.stringify(config), 'utf8').toString('base64');
const base64_payload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64');
console.log("编码结果：", base64); // aGVsbG8gd29ybGQ=
console.log("base64_2:", base64_2);
console.log('base64_payload:', base64_payload)

// 解码：Base64 → 原文
const decodeText = Buffer.from(base64, 'base64').toString('utf8');
console.log("解码结果：", decodeText); // hello world



console.log('JWT Token：', token);


// 前端浏览器
// 编码
const base64 = btoa("hello world");

// 解码
const text = atob(base64);


// Base64 不是加密！
// 解码不需要密码，不要用来加密密码、密钥。
// 编码后会变大 1/3
// JWT = Base64(Header) + Base64(Payload) + Signature
// 前两段都是 Base64Url，可直接解码。


// Base64Url（JWT 专用格式）
// JWT 里用的不是普通 Base64，而是 Base64Url，规则：
// 去掉末尾 =
// + 换成 -
// / 换成 _
// 示例：
// 运行


function base64UrlEncode(str) {
  return Buffer.from(str, 'utf8')
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}