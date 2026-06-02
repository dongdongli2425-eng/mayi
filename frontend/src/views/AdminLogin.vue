<template>
  <div class="admin-login-page">
    <div class="login-card">
      <h2>后台管理</h2>
      <el-form :model="form" ref="formRef" @submit.prevent="login">
        <el-form-item prop="password" :rules="[{ required: true, message: '请输入密码' }]">
          <el-input v-model="form.password" type="password" placeholder="请输入管理员密码" show-password size="large" />
        </el-form-item>
        <el-button type="primary" @click="login" :loading="loading" size="large" style="width: 100%">
          登录
        </el-button>
      </el-form>
      <div class="back-link" @click="$router.push('/')">返回首页</div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import axios from 'axios';

const router = useRouter();
const form = ref({ password: '' });
const formRef = ref(null);
const loading = ref(false);

const login = async () => {
  try {
    await formRef.value.validate();
    loading.value = true;
    const res = await axios.post('/admin/login', { password: form.value.password });
    if (res.data.code === 200) {
      localStorage.setItem('isAdmin', 'true');
      localStorage.setItem('adminPassword', form.value.password);
      ElMessage.success('登录成功');
      router.push('/admin');
    }
  } catch (error) {
    if (error.response) {
      ElMessage.error(error.response.data.message || '登录失败');
    }
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.admin-login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  background: white;
  border-radius: 16px;
  padding: 40px 30px;
  width: 85%;
  max-width: 360px;
  text-align: center;
}

.login-card h2 {
  font-size: 22px;
  color: #333;
  margin-bottom: 30px;
}

.back-link {
  margin-top: 20px;
  font-size: 14px;
  color: #999;
  cursor: pointer;
}

.back-link:hover {
  color: #667eea;
}
</style>
