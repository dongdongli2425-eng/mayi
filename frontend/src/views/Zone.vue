<template>
  <div class="zone-page">
    <div class="header">
      <h1>活动专区</h1>
      <p>限时优惠，不容错过</p>
    </div>
    
    <div class="product-list" v-loading="loading">
      <div 
        class="product-card" 
        v-for="product in products" 
        :key="product._id"
        @click="goToProduct(product._id)"
      >
        <div class="product-image">
          <img :src="product.images[0] || '/placeholder.png'" :alt="product.name">
        </div>
        <div class="product-info">
          <h3>{{ product.name }}</h3>
          <p class="description">{{ product.description }}</p>
          <div class="price-row">
            <span class="price">¥{{ product.price }}</span>
            <span class="original-price" v-if="product.originalPrice">¥{{ product.originalPrice }}</span>
          </div>
        </div>
      </div>
      
      <el-empty v-if="!loading && products.length === 0" description="暂无活动商品" />
    </div>
    
    <!-- 底部导航 -->
    <div class="bottom-nav">
      <div class="nav-item" @click="$router.push('/')">
        <el-icon><HomeFilled /></el-icon>
        <span>店铺</span>
      </div>
      <div class="nav-item active" @click="$router.push('/zone')">
        <el-icon><Star /></el-icon>
        <span>专区</span>
      </div>
      <div class="nav-item" @click="$router.push('/hunter')">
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
import { HomeFilled, Star, User, UserFilled } from '@element-plus/icons-vue';
import axios from 'axios';

const router = useRouter();
const products = ref([]);
const loading = ref(false);

const fetchProducts = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/api/products', { params: { isActivity: 'true' } });
    products.value = res.data.data;
  } catch (error) {
    console.error('获取活动商品失败:', error);
  } finally {
    loading.value = false;
  }
};

const goToProduct = (id) => {
  router.push(`/product/${id}`);
};

onMounted(() => {
  fetchProducts();
});
</script>

<style scoped>
.zone-page {
  padding-bottom: 70px;
  min-height: 100vh;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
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

.product-list {
  padding: 0 12px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.product-card {
  background: white;
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
}

.product-image {
  aspect-ratio: 1 / 1;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  padding: 4px 6px 6px;
}

.product-info h3 {
  font-size: 11px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 1px;
}

.product-info .description {
  font-size: 10px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 2px;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.price {
  font-size: 13px;
  font-weight: bold;
  color: #ff4757;
}

.original-price {
  font-size: 10px;
  color: #999;
  text-decoration: line-through;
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
  color: #f5576c;
}

.nav-item .el-icon {
  font-size: 20px;
}

.nav-item span {
  font-size: 12px;
}
</style>
