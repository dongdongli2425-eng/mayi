<template>
  <div class="hunter-page">
    <div class="header">
      <h1>挑人陪玩</h1>
      <p>选择心仪的陪玩师</p>
    </div>
    
    <div class="filter-bar">
      <el-radio-group v-model="selectedGender" @change="fetchHunters">
        <el-radio-button label="all">全部</el-radio-button>
        <el-radio-button label="male">男神</el-radio-button>
        <el-radio-button label="female">女神</el-radio-button>
      </el-radio-group>
      
      <el-input
        v-model="keyword"
        placeholder="搜索昵称"
        clearable
        @input="fetchHunters"
        style="width: 150px"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>
    
    <div class="hunter-list" v-loading="loading">
      <div 
        class="hunter-card" 
        v-for="hunter in hunters" 
        :key="hunter._id"
      >
        <div class="hunter-avatar">
          <img :src="hunter.avatar || '/avatar-default.png'" :alt="hunter.nickname">
          <span class="online-status" :class="{ online: hunter.isOnline }">
            {{ hunter.isOnline ? '在线' : '离线' }}
          </span>
        </div>
        
        <div class="hunter-info">
          <div class="name-row">
            <h3>{{ hunter.nickname }}</h3>
            <span class="gender-icon" :class="hunter.gender">
              {{ hunter.gender === 'male' ? '♂' : '♀' }}
            </span>
          </div>
          
          <div class="meta-info">
            <span v-if="hunter.city">{{ hunter.city }}</span>
            <span v-if="hunter.title">{{ hunter.title }}</span>
          </div>
          
          <p class="description" v-if="hunter.description">{{ hunter.description }}</p>
          
          <div class="tags">
            <el-tag v-if="hunter.game" size="small">{{ hunter.game }}</el-tag>
            <el-tag v-if="hunter.score" size="small" type="warning">{{ hunter.score }}分</el-tag>
          </div>
          
          <div class="stats">
            <span>接单量: {{ hunter.orderCount }}</span>
          </div>
          
          <el-button 
            type="primary" 
            class="order-btn"
            @click="handleOrder(hunter._id)"
          >
            立即下单
          </el-button>
        </div>
      </div>
      
      <el-empty v-if="!loading && hunters.length === 0" description="暂无打手" />
    </div>
    
    <!-- 底部导航 -->
    <div class="bottom-nav">
      <div class="nav-item" @click="$router.push('/')">
        <el-icon><HomeFilled /></el-icon>
        <span>店铺</span>
      </div>
      <div class="nav-item" @click="$router.push('/zone')">
        <el-icon><Star /></el-icon>
        <span>专区</span>
      </div>
      <div class="nav-item active" @click="$router.push('/hunter')">
        <el-icon><User /></el-icon>
        <span>挑人</span>
      </div>
      <div class="nav-item" @click="$router.push('/my')">
        <el-icon><UserFilled /></el-icon>
        <span>我的</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { HomeFilled, Star, User, UserFilled, Search } from '@element-plus/icons-vue';
import axios from 'axios';

const router = useRouter();
const hunters = ref([]);
const loading = ref(false);
const selectedGender = ref('all');
const keyword = ref('');

const fetchHunters = async () => {
  loading.value = true;
  try {
    const params = {};
    if (selectedGender.value !== 'all') {
      params.gender = selectedGender.value;
    }
    if (keyword.value) {
      params.keyword = keyword.value;
    }
    const res = await axios.get('/api/hunters', { params });
    hunters.value = res.data.data;
  } catch (error) {
    console.error('获取打手列表失败:', error);
  } finally {
    loading.value = false;
  }
};

const handleOrder = (hunterId) => {
  router.push({
    path: '/my',
    query: { action: 'order', hunterId }
  });
};

onMounted(() => {
  fetchHunters();
});
</script>

<style scoped>
.hunter-page {
  padding-bottom: 70px;
  min-height: 100vh;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.header {
  text-align: center;
  padding: 40px 20px 20px;
  color: white;
}

.header h1 {
  font-size: 28px;
  margin-bottom: 8px;
}

.header p {
  font-size: 14px;
  opacity: 0.8;
}

.filter-bar {
  padding: 0 16px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-bar :deep(.el-radio-group) {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  padding: 4px;
}

.filter-bar :deep(.el-radio-button__inner) {
  background: transparent;
  border: none;
  color: white;
  border-radius: 16px;
}

.filter-bar :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  background: white;
  color: #4facfe;
}

.hunter-list {
  padding: 0 16px;
}

.hunter-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  display: flex;
  gap: 16px;
}

.hunter-avatar {
  position: relative;
  flex-shrink: 0;
}

.hunter-avatar img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
}

.online-status {
  position: absolute;
  bottom: 0;
  right: 0;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 10px;
  background: #999;
  color: white;
}

.online-status.online {
  background: #52c41a;
}

.hunter-info {
  flex: 1;
  min-width: 0;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.name-row h3 {
  font-size: 16px;
  color: #333;
}

.gender-icon {
  font-size: 16px;
}

.gender-icon.male {
  color: #4facfe;
}

.gender-icon.female {
  color: #f5576c;
}

.meta-info {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.description {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tags {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.stats {
  font-size: 12px;
  color: #999;
  margin-bottom: 12px;
}

.order-btn {
  width: 100%;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  border: none;
}

.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  display: flex;
  justify-content: space-around;
  padding: 10px 0;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  color: #999;
}

.nav-item.active {
  color: #4facfe;
}

.nav-item .el-icon {
  font-size: 20px;
}

.nav-item span {
  font-size: 12px;
}
</style>
