<template>
  <div class="container">
    <h2>腾讯会议路径生成</h2>
    <el-form ref="formRef" :model="form" label-width="120px" class="form">
      <el-form-item label="人员类型">
        <el-radio-group v-model="form.userType">
          <el-radio value="doctor" size="large">医生</el-radio>
          <el-radio value="staff" size="large">员工</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="是否远程环境">
        <el-radio-group v-model="form.isRemote">
          <el-radio :value="true">是</el-radio>
          <el-radio :value="false">否</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="是否H5环境">
        <el-radio-group v-model="form.isH5">
          <el-radio :value="true">是</el-radio>
          <el-radio :value="false">否</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="病例ID" prop="caseId" required>  
        <el-input v-model="form.caseId" placeholder="请输入病例ID"></el-input>
      </el-form-item>

      <el-form-item label="会议ID" prop="meetingId" required>
        <el-input v-model="form.meetingId" placeholder="请输入会议ID"></el-input>
      </el-form-item>

      <el-form-item label="阙值" prop="salt" required>
        <el-input v-model="form.salt" placeholder="请输入阙值"></el-input>
      </el-form-item>

      <el-form-item label="token" prop="token" required>
        <el-alert type="info" show-icon :closable="false" class="mb-2">
          <p class="text-[#f40]">注意员工类型token获取值是不同的</p>
        </el-alert>
        <el-input type="textarea" v-model="form.token" :rows="4" placeholder="请输入token"></el-input>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="generateUrl">生成URL</el-button>
      </el-form-item>
    </el-form>

    <h2>输出结果</h2>
    <el-card class="result-card">
      <el-input type="textarea" v-model="resultUrl" :rows="6" readonly></el-input>
      <el-button type="success" @click="copyUrl" style="margin-top: 10px;">复制链接</el-button>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import MD5 from 'crypto-js/md5'

const formRef = ref(null);



const form = reactive({
  userType: 'staff',
  isRemote: true,
  isH5: false,
  caseId: '1982704828143431681',
  meetingId: '1921762641458282496',
  salt: 'Ncep9ab817fd4c2e4e7ba6652c4fa46af389',
  token: '1qaz2wsx3edc'
})

const resultUrl = ref('')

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

const generateUrl = () => {
  const userType = form.userType
  const isRemote = form.isRemote
  const isH5 = form.isH5

  const h5SignStr = `id=${form.caseId}&channel=tencent-meeting-case&loginType=${userType}&meetingId=${form.meetingId}&token=${form.token.trim()}&ts=${Math.floor(Date.now() / 1000 - 10)}`.trim().replace(/\s+/g, '')

  const webSignStr =
    'caseId=' + form.caseId +
    '&channel=tencent-meeting-case' +
    '&displayInteractingResultType=1&isDisplayInteractingParticipants=2&loginType=' + userType +
    '&meetingId=' + form.meetingId +
    '&token=' + form.token.trim() +
    '&ts=' + Math.floor(Date.now() / 1000 - 10)

  const signInput = webSignStr + form.salt
  const sign = MD5(signInput).toString().toUpperCase()

  const mapUrlSource = pageUrl[isH5 ? 'h5' : 'web']
  const baseUrl = isRemote ? mapUrlSource.remote : mapUrlSource.local
  resultUrl.value = isH5 ? baseUrl + h5SignStr : baseUrl + webSignStr + '&sign=' + sign
}

const copyUrl = async () => {
  if (!resultUrl.value) {
    ElMessage.warning('请先生成URL')
    return
  }
  try {
    await navigator.clipboard.writeText(resultUrl.value)
    ElMessage.success('复制成功')
  } catch (err) {
    ElMessage.error('复制失败')
  }
}
</script>

<style scoped>
.container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.form {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.result-card {
  padding: 20px;
}

h2 {
  margin-bottom: 20px;
  font-size: 18px;
  color: #303133;
}
</style>
