<template>
  <div class="shop-page">
    <div class="header">
      <h1>蚂蚁电竞陪玩</h1>
      <p>专业陪玩，快乐游戏</p>
    </div>
    
    <div class="category-filter">
      <el-radio-group v-model="selectedCategory" @change="fetchProducts">
        <el-radio-button label="">全部</el-radio-button>
        <el-radio-button label="热门">热门</el-radio-button>
        <el-radio-button label="新游">新游</el-radio-button>
        <el-radio-button label="端游">端游</el-radio-button>
        <el-radio-button label="手游">手游</el-radio-button>
      </el-radio-group>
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
          <span class="activity-tag" v-if="product.isActivity">活动</span>
        </div>
        <div class="product-info">
          <h3>{{ product.name }}</h3>
          <p class="description">{{ product.description }}</p>
          <div class="price-row">
            <span class="price">¥{{ product.price }}</span>
            <span class="original-price" v-if="product.originalPrice">¥{{ product.originalPrice }}</span>
          </div>
          <div class="sales">已售 {{ product.salesCount }} 单</div>
        </div>
      </div>
      
      <el-empty v-if="!loading && products.length === 0" description="暂无商品" />
    </div>
    
    <!-- 底部导航 -->
    <div class="bottom-nav">
      <div class="nav-item active" @click="$router.push('/')">
        <el-icon><HomeFilled /></el-icon>
        <span>店铺</span>
      </div>
      <div class="nav-item" @click="$router.push('/zone')">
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
const selectedCategory = ref('');

const fetchProducts = async () => {
  loading.value = true;
  try {
    const params = {};
    if (selectedCategory.value) {
      params.category = selectedCategory.value;
    }
    const res = await axios.get('/api/products', { params });
    products.value = res.data.data;
  } catch (error) {
    console.error('获取商品失败:', error);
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
.shop-page {
  padding-bottom: 70px;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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

.category-filter {
  padding: 0 20px 20px;
  display: flex;
  justify-content: center;
}

.category-filter :deep(.el-radio-group) {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  padding: 4px;
}

.category-filter :deep(.el-radio-button__inner) {
  background: transparent;
  border: none;
  color: white;
  border-radius: 16px;
}

.category-filter :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  background: white;
  color: #667eea;
}

.product-list {
  padding: 0 16px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.product-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s;
}

.product-card:hover {
  transform: translateY(-2px);
}

.product-image {
  position: relative;
  height: 120px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.activity-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  background: #ff4757;
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
}

.product-info {
  padding: 12px;
}

.product-info h3 {
  font-size: 16px;
  margin-bottom: 6px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-info .description {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 4px;
}

.price {
  font-size: 18px;
  font-weight: bold;
  color: #ff4757;
}

.original-price {
  font-size: 12px;
  color: #999;
  text-decoration: line-through;
}

.sales {
  font-size: 12px;
  color: #999;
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
  color: #667eea;
}

.nav-item .el-icon {
  font-size: 20px;
}

.nav-item span {
  font-size: 12px;
}
</style>
