<template>
  <Layout title="平台规则">
    <el-card>
      <template #header>
        <span>平台规则配置</span>
      </template>
      <el-form :model="configs" label-width="120px" v-loading="loading">
        <el-form-item label="平台名称">
          <el-input v-model="configs.platformName" placeholder="请输入平台名称" />
        </el-form-item>
        <el-form-item label="平台公告">
          <el-input v-model="configs.announcement" type="textarea" :rows="3" placeholder="请输入平台公告" />
        </el-form-item>
        <el-form-item label="联系方式">
          <el-input v-model="configs.contactInfo" placeholder="请输入联系方式" />
        </el-form-item>
        <el-form-item label="最低下单年龄">
          <el-input-number v-model="configs.minAge" :min="1" :max="100" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave" :loading="saving">保存配置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </Layout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Layout from '../components/Layout.vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const configs = ref({
  platformName: '',
  announcement: '',
  contactInfo: '',
  minAge: 18
})

const loading = ref(false)
const saving = ref(false)

const getAuthHeaders = () => ({
  headers: { 'x-admin-password': localStorage.getItem('adminPassword') }
})

const fetchConfigs = async () => {
  loading.value = true
  try {
    const res = await axios.get('/admin/configs', getAuthHeaders())
    const data = res.data.data
    configs.value = {
      platformName: data.platformName || '',
      announcement: data.announcement || '',
      contactInfo: data.contactInfo || '',
      minAge: data.minAge || 18
    }
  } catch (error) {
    ElMessage.error('获取配置失败')
  } finally {
    loading.value = false
  }
}

const handleSave = async () => {
  saving.value = true
  try {
    await axios.put('/admin/configs', configs.value, getAuthHeaders())
    ElMessage.success('保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(() => { fetchConfigs() })
</script>
