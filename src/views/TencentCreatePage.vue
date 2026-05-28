<template>
  <div class="container">
    <h2>腾讯会议路径生成</h2>
    <el-form ref="formRef" :model="form" label-width="140px" class="form">
      <el-form-item label="环境">
        <el-radio-group v-model="form.env">
          <el-radio value="uat" size="large">uat</el-radio>
          <el-radio value="dev" size="large">dev</el-radio>
        </el-radio-group>
      </el-form-item>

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
      <el-form-item label="是否显示全国人数" prop="isShowGlobal" required>
        <el-radio-group v-model="form.isShowGlobal">
          <el-radio value="1">是</el-radio>
          <el-radio value="0">否</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="会议ID" prop="meetingId" required>
        <el-input
          v-model="form.meetingId"
          placeholder="请输入会议ID"
        ></el-input>
      </el-form-item>

      <el-form-item label="阙值" prop="salt" required>
        <el-input v-model="form.salt" placeholder="请输入阙值"></el-input>
      </el-form-item>

      <el-alert
        type="info"
        show-icon
        :closable="false"
        class="mb-2"
      >
        <a
          class="text-[#409eff] underline"
          :href="`https://ncep-${
            form.env === 'uat' ? 'pre' : 'test'
          }.astrazeneca.cn/saas/login.html`"
          target="_blank"
          >NCEP-{{ form.env }}网站去登录</a
        >
      </el-alert>
      <el-form-item label="username" prop="username" required>
        <el-input
          v-model="form.username"
          placeholder="请输入username"
        ></el-input>
      </el-form-item>
      <el-form-item label="password" prop="password" required>
        <el-input
          v-model="form.password"
          placeholder="请输入password"
        ></el-input>
      </el-form-item>

      <el-form-item label="token" prop="token" required>
        <el-alert type="info" show-icon :closable="false" class="mb-2">
          <p class="text-[#f40]">注意员工类型token获取值是不同的</p>
        </el-alert>
        <el-input
          type="textarea"
          v-model="form.token"
          :rows="6"
          placeholder="请输入token"
        ></el-input>
      </el-form-item>
       <i class="el-icon-upload el-icon--right"></i>
      <el-form-item>
        <div class="flex justify-center gap-2">
          <el-button @click.stop="getPageToken" :loading="loading1">
            快速获取NCEP登录token
            <el-popover
            placement="top-start"
            title="注意"
            width="200"
            trigger="click"
            content="这种方式获取可能因为发版会存在时效性。"
            >
            <template #reference>
                <div class="h-full w-[40px] py-4" @click.stop>
                    <ElIcon class="ml-2">
                    <InfoFilled />
                  </ElIcon>
                  </div>
              </template>
              </el-popover>
            </el-button>

          <!-- <el-button type="primary" @click="scatchToken" :loading="loading2">
            爬取NCEP登录token</el-button
          > -->
        </div>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="generateUrl">生成URL</el-button>
      </el-form-item>
    </el-form>

    <h2>输出结果</h2>
    <el-card class="result-card">
      <el-input
        type="textarea"
        v-model="resultUrl"
        :rows="6"
        readonly
      ></el-input>
      <el-button type="success" @click="copyUrl" style="margin-top: 10px"
        >复制链接</el-button
      >
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from "vue";
import { ElMessage, ElPopover } from "element-plus";
import MD5 from "crypto-js/md5";
import { ElIcon } from "element-plus";
import { InfoFilled } from '@element-plus/icons-vue'

const loading1 = ref(false);
const loading2 = ref(false);

const formRef = ref(null);

const form = reactive({
  env: "uat",
  userType: "staff",
  isRemote: true,
  isH5: false,
  caseId: "",
  meetingId: "1921762641458282496",
  salt: "Ncep9ab817fd4c2e4e7ba6652c4fa46af389",
  token: "1qaz2wsx3edc",
  username: "KBVK630@astrazeneca.uat",
  password: "Ncep2024++",
  isShowGlobal: '1'
});

watch(
  () => form.env,
  (env) => {
    if (env === "uat") {
      form.username = "KBVK630@astrazeneca.uat";
      form.password = "Ncep2024++";
      form.caseId = "1982704828143431681";
    } else {
      form.username = "KKZR559@astrazeneca.uat.sitb";
      form.password = "Ncep2024++";
      form.caseId = "2046109884249341953";
    }
  },
  { immediate: true }
);

const resultUrl = ref("");

const pageUrl = {
  web: {
    remote: [
      "https://uatexhmpevent.astrazeneca.cn/ic_event_front/tencent-meeting-icase-playback?",
      "https://exh.imstech.com.cn/ic_event_front/tencent-meeting-icase-playback?",
    ],
    local: "http://localhost:9529/tencent-meeting-icase-playback?",
  },
  h5: {
    remote: [
      "https://uatexhminiprogram.astrazeneca.cn/tc-meeting-icase/#/layout/interactive-case/interactive-case?",
      "https://exh.imstech.com.cn/tc-meeting-icase/#/layout/interactive-case/interactive-case?",
    ],
    local:
      "http://localhost:8080/exh_interactive/#/layout/interactive-case/interactive-case?",
  },
};

const generateUrl = () => {
  const userType = form.userType;
  const isRemote = form.isRemote;
  const isH5 = form.isH5;


  // https://exh.imstech.com.cn/ic_event_front/tencent-meeting-icase-playback?channel=tencent-meeting-case&isSync=0&displayInteractingResultType=0&isDisplayInteractingParticipants=2

  const signStr = `caseId=${form.caseId}&channel=tencent-meeting-case&displayInteractingResultType=${form.isShowGlobal}&isDisplayInteractingParticipants=2&loginType=${userType}&meetingId=${form.meetingId}&token=${form.token}&ts=${Math.floor(Date.now() / 1000 - 10)}`
    .trim()
    .replace(/\s+/g, "");

  const signInput = signStr + form.salt;
  const sign = MD5(signInput).toString().toUpperCase();

  const mapUrlSource = pageUrl[isH5 ? "h5" : "web"];
  const baseUrl = isRemote
    ? mapUrlSource.remote[form.env === "uat" ? 0 : 1]
    : mapUrlSource.local;
  resultUrl.value = baseUrl + signStr + "&sign=" + sign;
};

const copyUrl = async () => {
  if (!resultUrl.value) {
    ElMessage.warning("请先生成URL");
    return;
  }
  try {
    await navigator.clipboard.writeText(resultUrl.value);
    ElMessage.success("复制成功");
  } catch (err) {
    ElMessage.error("复制失败");
  }
};

const scatchToken = async () => {
  // playwrite抓包
  loading2.value = true;
  // const devLoginApi = "http://localhost:3001/api/login"
  // const loginApi =  "https://controversial-forests-scoring-begin.trycloudflare.com/api/login"
  fetch("/api/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: form.username,
      password: form.password,
      env: form.env,
    }),
  })
    .then((res) => {
      if (res.status !== 200) {
        throw new Error(res.statusText);
      }
      return res.json();
    })
    .then((data) => {
      console.log(data, "登录成功");
      form.token = data.saas_token;
      ElMessage.success("获取成功");
    })
    .catch((err) => {
      ElMessage.error(err.message || "获取失败");
    })
    .finally(() => {
      loading2.value = false;
    });
};

const getPageToken = async () => {
  loading1.value = true;
  fetch("/api/loginCheck", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: form.username,
      password: form.password,
      env: form.env,
    }),
  })
    .then((res) => {
      if (res.status !== 200) {
        throw new Error(res.statusText);
      }
      return res.json();
    })
    .then((data) => {
      console.log(data, "登录成功");
      if (!data.success) {
        throw new Error(data.message || "登录失败");
      }
      form.token = data.saas_token;
      ElMessage.success("抓取成功");
    })
    .catch((err) => {
      ElMessage.error(err.message || "抓取失败");
    })
    .finally(() => {
      loading1.value = false;
    });
};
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
