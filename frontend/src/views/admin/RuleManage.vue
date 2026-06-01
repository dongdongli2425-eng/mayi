<template>
  <div class="admin-layout">
    <div class="sidebar">
      <div class="logo">
        <h2>后台管理</h2>
      </div>
      <el-menu
        :default-active="activeMenu"
        router
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/admin">
          <el-icon><DataBoard /></el-icon>
          <span>仪表盘</span>
        </el-menu-item>
        <el-menu-item index="/admin/hunters">
          <el-icon><User /></el-icon>
          <span>打手管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/products">
          <el-icon><Goods /></el-icon>
          <span>商品管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/orders">
          <el-icon><Document /></el-icon>
          <span>订单管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/rules">
          <el-icon><Setting /></el-icon>
          <span>平台规则</span>
        </el-menu-item>
        <el-menu-item index="/admin/banners">
          <el-icon><Picture /></el-icon>
          <span>Banner管理</span>
        </el-menu-item>
      </el-menu>
    </div>
    
    <div class="main-content">
      <div class="header">
        <div class="breadcrumb">
          <el-breadcrumb>
            <el-breadcrumb-item>后台管理</el-breadcrumb-item>
            <el-breadcrumb-item>平台规则</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
      </div>
      
      <div class="content">
        <el-card>
          <template #header>
            <span>平台配置</span>
          </template>
          
          <el-form :model="configForm" label-width="150px" v-loading="loading">
            <el-form-item label="管理员密码">
              <el-input v-model="configForm.admin_password" type="password" show-password />
            </el-form-item>
            
            <el-form-item label="最小年龄限制">
              <el-input-number v-model="configForm.min_age" :min="1" :max="120" />
            </el-form-item>
            
            <el-form-item label="平台名称">
              <el-input v-model="configForm.platform_name" />
            </el-form-item>
            
            <el-form-item label="平台公告">
              <el-input v-model="configForm.platform_notice" type="textarea" :rows="4" />
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="handleSave" :loading="saving">保存配置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { 
  DataBoard, User, Goods, Document, Setting, Picture 
} from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import axios from 'axios';

const route = useRoute();
const activeMenu = computed(() => route.path);

const loading = ref(false);
const saving = ref(false);

const configForm = ref({
  admin_password: '',
  min_age: 18,
  platform_name: '',
  platform_notice: ''
});

const getAuthHeaders = () => ({
  headers: { 'x-admin-password': localStorage.getItem('adminPassword') }
});

const fetchConfig = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/admin/config', getAuthHeaders());
    const configs = res.data.data;
    
    configs.forEach(config => {
      if (configForm.value.hasOwnProperty(config.key)) {
        configForm.value[config.key] = config.value;
      }
    });
  } catch (error) {
    console.error('获取配置失败:', error);
    ElMessage.error('获取配置失败');
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  saving.value = true;
  try {
    const promises = Object.entries(configForm.value).map(([key, value]) => 
      axios.put('/admin/config', { key, value }, getAuthHeaders())
    );
    
    await Promise.all(promises);
    
    // 更新本地存储的管理员密码
    localStorage.setItem('adminPassword', configForm.value.admin_password);
    
    ElMessage.success('保存成功');
  } catch (error) {
    console.error('保存配置失败:', error);
    ElMessage.error('保存配置失败');
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  fetchConfig();
});
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 220px;
  background: #304156;
  flex-shrink: 0;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #263445;
}

.logo h2 {
  color: #fff;
  font-size: 18px;
}

.sidebar :deep(.el-menu) {
  border-right: none;
}

.main-content {
  flex: 1;
  background: #f0f2f5;
}

.header {
  height: 60px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.content {
  padding: 20px;
  max-width: 800px;
}
</style>
