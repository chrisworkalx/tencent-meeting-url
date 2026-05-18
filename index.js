const crypto = require('crypto');

// caseId=1982704828143431681
// channel=tencent-meeting-case
// displayInteractingResultType=1
// isDisplayInteractingParticipants=2
// loginType=staff
// meetingId=1921762641458282496
// token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
// ts=1777431701


// 人员类型 doctor | staff
const userType = 'staff';
// 是否是远程环境 true | false
const isRemote = false;
// 是否是H5环境 true | false
const isH5 = true;

// 病例ID
const caseId = '1982704828143431681';
// 会议ID
const meetingId = '1921762641458282496';
// 盐值
const salt = "Ncep9ab817fd4c2e4e7ba6652c4fa46af389";

// token
const token = `
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJVaW4iOjE3OTY0MTU2NjczMjU4MjUwMjQsIlRlbmFudElEIjoxNzMxMDE3Nzk3MzYxOTIxLCJVaW5TdHIiOiIxNzk2NDE1NjY3MzI1ODI1MDI0IiwiVGVuYW50SURTdHIiOiIxNzMxMDE3Nzk3MzYxOTIxIiwiQWNjb3VudCI6IktCVks2MzBAYXN0cmF6ZW5lY2EudWF0IiwiTmFtZSI6IlpWRlFuNXBaLzNpUFdZbkdsT3k3U0E9PSIsIkxvZ2luVHlwZSI6InN0YWZmIiwiVGVycml0b3J5Q29kZSI6Ik1SX080MTc4MCIsIlRlcnJpdG9yeVR5cGUiOiIiLCJPcmdDb2RlIjoiRE1fTzQwNTM0X1JFUCIsIm1mYSI6WyJwd2QiXSwiUHJvZHVjdCI6MiwiUGxhdGZvcm0iOjIsIk9wZXJhdGVVaW4iOjE3OTY0MTU2NjczMjU4MjUwMjQsImV4cCI6NDkzMjY4MjUxMiwiaWF0IjoxNzc5MDgyNTEyLCJpc3MiOiJhY2NvdW50LXNlcnZlciJ9.949omMNR1JTpROCH9xuH7bFkg0J7BPWhJb-hQ-q91oo
`

const h5SignStr = `
  id=${caseId}&
  channel=tencent-meeting-case&
  loginType=${userType}&
  meetingId=${meetingId}&
  token=${token.trim()}&
  ts=${Math.floor(Date.now() / 1000 - 10)}
`.trim().replace(/\s+/g, '');
        
// web端拼接的路径
const webSignStr = 
  "caseId=" + caseId + 
  "&channel=tencent-meeting-case" +
  "&displayInteractingResultType=1&isDisplayInteractingParticipants=2&loginType=" + userType +
  "&meetingId=" + meetingId +
  "&token=" + token.trim()  +
  "&ts=" + Math.floor(Date.now() / 1000 - 10);

// 3. 拼接最终加密字符串
const signInput = webSignStr + salt;

// 4. MD5 加密 → 转大写（和 Java DigestUtils.md5DigestAsHex 一致）
const sign = crypto
  .createHash('md5')
  .update(signInput, 'utf8')
  .digest('hex')
  .toUpperCase();



const pageUrl = {
  web: {
    remote: 'https://uatexhmpevent.astrazeneca.cn/ic_event_front/tencent-meeting-icase-playback?',
    local: 'http://localhost:9529/tencent-meeting-icase-playback?'
  },
  h5: {
    remote: 'https://uatexhminiprogram.astrazeneca.cn/tc-meeting-icase/#/layout/interactive-case/interactive-case?',
    local: 'http://localhost:8080/exh_interactive/#/layout/interactive-case/interactive-case?'
  }
}

const getPageUrl = () => {
  const mapUrlSource = pageUrl[ isH5 ? 'h5' : 'web'];
  const baseUrl =  isRemote ? mapUrlSource.remote : mapUrlSource.local;
  return isH5 ? baseUrl + h5SignStr : baseUrl + webSignStr + "&sign=" + sign;
}

const url = getPageUrl();

console.log(url)