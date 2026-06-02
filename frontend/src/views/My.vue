<template>
  <div class="my-page">
    <div class="header">
      <h1>我的订单</h1>
    </div>
    
    <div class="search-section">
      <el-input
        v-model="phone"
        placeholder="请输入手机号查询订单"
        clearable
        @keyup.enter="fetchOrders"
      >
        <template #append>
          <el-button @click="fetchOrders">
            <el-icon><Search /></el-icon>
          </el-button>
        </template>
      </el-input>
    </div>
    
    <div class="order-list" v-if="orders.length > 0">
      <div class="order-card" v-for="order in orders" :key="order._id">
        <div class="order-header">
          <span class="order-id">{{ order.orderId }}</span>
          <el-tag :type="getStatusType(order.status)" size="small">{{ getStatusText(order.status) }}</el-tag>
        </div>
        
        <div class="order-content">
          <div class="product-info">
            <h3>{{ order.product?.name }}</h3>
            <p class="price">¥{{ order.product?.price }}</p>
          </div>
          
          <div class="hunter-info" v-if="order.hunter">
            <img :src="order.hunter.avatar || '/avatar-default.png'" :alt="order.hunter.nickname">
            <span>{{ order.hunter.nickname }}</span>
          </div>
        </div>
        
        <div class="order-footer">
          <span class="time">{{ formatDate(order.createdAt) }}</span>
          <span class="remark" v-if="order.remark">备注: {{ order.remark }}</span>
        </div>
      </div>
    </div>
    
    <el-empty v-else-if="searched" description="暂无订单记录" />
    
    <!-- 底部导航 -->
    <div class="bottom-nav">
      <div class="nav-item" @click="$router.push('/')">
        <el-icon><HomeFilled /></el-icon>
        <span>店铺</span>
      </div>
      <div class="nav-item" @click="$router.push('/hunter')">
        <el-icon><User /></el-icon>
        <span>挑人</span>
      </div>
      <div class="nav-item active" @click="$router.push('/my')">
        <el-icon><UserFilled /></el-icon>
        <span>我的</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { HomeFilled, Star, User, UserFilled, Search } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import axios from 'axios';

const route = useRoute();
const router = useRouter();
const phone = ref('');
const orders = ref([]);
const searched = ref(false);

const fetchOrders = async () => {
  if (!phone.value) {
    ElMessage.warning('请输入手机号');
    return;
  }
  
  try {
    const res = await axios.get(`/api/orders/phone/${phone.value}`);
    orders.value = res.data.data;
    searched.value = true;
  } catch (error) {
    console.error('获取订单失败:', error);
    ElMessage.error('获取订单失败');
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

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN');
};

onMounted(() => {
  if (route.query.phone) {
    phone.value = route.query.phone;
    fetchOrders();
  }
});
</script>

<style scoped>
.my-page {
  padding-bottom: 70px;
  min-height: 100vh;
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
}

.header {
  text-align: center;
  padding: 30px 20px 12px;
  color: #333;
}

.header h1 {
  font-size: 22px;
}

.search-section {
  padding: 0 12px 12px;
}

.search-section :deep(.el-input__wrapper) {
  border-radius: 20px;
}

.order-list {
  padding: 0 12px;
}

.order-card {
  background: white;
  border-radius: 6px;
  padding: 5px 8px;
  margin-bottom: 4px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3px;
}

.order-id {
  font-size: 10px;
  color: #999;
}

.order-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3px;
}

.product-info h3 {
  font-size: 13px;
  color: #333;
  margin-bottom: 1px;
}

.product-info .price {
  font-size: 14px;
  font-weight: bold;
  color: #ff4757;
}

.hunter-info {
  display: flex;
  align-items: center;
  gap: 3px;
}

.hunter-info img {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  object-fit: cover;
}

.hunter-info span {
  font-size: 12px;
  color: #333;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: #999;
}

.order-footer .remark {
  max-width: 60%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
  color: #a8edea;
}

.nav-item .el-icon {
  font-size: 20px;
}

.nav-item span {
  font-size: 12px;
}
</style>
