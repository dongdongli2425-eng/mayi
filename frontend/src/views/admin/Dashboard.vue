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
            <el-breadcrumb-item>仪表盘</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <el-button type="danger" @click="logout">退出登录</el-button>
      </div>
      
      <div class="dashboard">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-icon" style="background: #409EFF">
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.hunterCount }}</div>
                <div class="stat-label">打手总数</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-icon" style="background: #67C23A">
                <el-icon><Goods /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.productCount }}</div>
                <div class="stat-label">商品总数</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-icon" style="background: #E6A23C">
                <el-icon><Document /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.orderCount }}</div>
                <div class="stat-label">订单总数</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-icon" style="background: #F56C6C">
                <el-icon><Money /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">¥{{ stats.totalRevenue }}</div>
                <div class="stat-label">总收入</div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        
        <el-row :gutter="20" style="margin-top: 20px">
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>最近订单</span>
              </template>
              <el-table :data="recentOrders" style="width: 100%">
                <el-table-column prop="orderId" label="订单号" width="150" />
                <el-table-column prop="product.name" label="商品" />
                <el-table-column prop="hunter.nickname" label="打手" />
                <el-table-column prop="status" label="状态">
                  <template #default="{ row }">
                    <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>在线打手</span>
              </template>
              <div class="online-hunters">
                <div v-for="hunter in onlineHunters" :key="hunter._id" class="hunter-item">
                  <img :src="hunter.avatar || '/avatar-default.png'" :alt="hunter.nickname">
                  <span>{{ hunter.nickname }}</span>
                  <el-tag size="small" type="success">在线</el-tag>
                </div>
                <el-empty v-if="onlineHunters.length === 0" description="暂无在线打手" />
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { 
  DataBoard, User, Goods, Document, Setting, Picture, Money 
} from '@element-plus/icons-vue';
import axios from 'axios';

const route = useRoute();
const router = useRouter();

const activeMenu = computed(() => route.path);

const stats = ref({
  hunterCount: 0,
  productCount: 0,
  orderCount: 0,
  totalRevenue: 0
});

const recentOrders = ref([]);
const onlineHunters = ref([]);

const getAuthHeaders = () => ({
  headers: { 'x-admin-password': localStorage.getItem('adminPassword') }
});

const fetchStats = async () => {
  try {
    const [hunters, products, orders] = await Promise.all([
      axios.get('/admin/hunters', getAuthHeaders()),
      axios.get('/admin/products', getAuthHeaders()),
      axios.get('/admin/orders', getAuthHeaders())
    ]);
    
    stats.value.hunterCount = hunters.data.data.length;
    stats.value.productCount = products.data.data.length;
    stats.value.orderCount = orders.data.data.length;
    
    const completedOrders = orders.data.data.filter(o => o.status === 'completed');
    stats.value.totalRevenue = completedOrders.reduce((sum, o) => sum + (o.product?.price || 0), 0);
    
    recentOrders.value = orders.data.data.slice(0, 5);
    onlineHunters.value = hunters.data.data.filter(h => h.isOnline);
  } catch (error) {
    console.error('获取统计数据失败:', error);
  }
};

const getStatusType = (status) => {
  const types = {
    pending: 'warning',
    confirmed: 'primary',
    completed: 'success',
    cancelled: 'info'
  };
  return types[status] || 'info';
};

const getStatusText = (status) => {
  const texts = {
    pending: '待确认',
    confirmed: '已确认',
    completed: '已完成',
    cancelled: '已取消'
  };
  return texts[status] || status;
};

const logout = () => {
  localStorage.removeItem('isAdmin');
  localStorage.removeItem('adminPassword');
  router.push('/my');
};

onMounted(() => {
  fetchStats();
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

.dashboard {
  padding: 20px;
}

.stat-card {
  cursor: pointer;
}

.stat-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon .el-icon {
  font-size: 28px;
  color: #fff;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 14px;
  color: #999;
}

.online-hunters {
  max-height: 300px;
  overflow-y: auto;
}

.hunter-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.hunter-item:last-child {
  border-bottom: none;
}

.hunter-item img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.hunter-item span {
  flex: 1;
  font-size: 14px;
}
</style>
