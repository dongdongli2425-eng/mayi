<template>
  <div class="shop-page">
    <div class="header">
      <h1>蚂蚁电竞陪玩</h1>
      <p>专业陪玩，快乐游戏</p>
    </div>
    
    <el-carousel v-if="banners.length > 0" class="banner-carousel" :interval="3000" height="150px">
      <el-carousel-item v-for="banner in banners" :key="banner._id">
        <img :src="banner.image" :alt="banner.title" class="banner-img">
      </el-carousel-item>
    </el-carousel>
    
    <div class="category-tabs">
      <div 
        v-for="cat in categories" 
        :key="cat.value"
        class="tab-item"
        :class="{ active: selectedCategory === cat.value }"
        @click="selectCategory(cat.value)"
      >
        {{ cat.label }}
      </div>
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
      
      <el-empty v-if="!loading && products.length === 0" description="暂无商品" />
    </div>
    
    <!-- 底部导航 -->
    <div class="bottom-nav">
      <div class="nav-item active" @click="$router.push('/')">
        <el-icon><HomeFilled /></el-icon>
        <span>店铺</span>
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
const allProducts = ref([]);
const banners = ref([]);
const loading = ref(false);
const selectedCategory = ref('all');

const categories = [
  { label: '全部', value: 'all' },
  { label: '陪玩单', value: '陪玩单' },
  { label: '保底累积单', value: '保底累积单' },
  { label: '不出不结单', value: '不出不结单' },
  { label: '趣味单', value: '趣味单' }
];

const selectCategory = (cat) => {
  selectedCategory.value = cat;
  if (cat === 'all') {
    products.value = allProducts.value;
  } else {
    products.value = allProducts.value.filter(p => p.category === cat);
  }
};

const fetchBanners = async () => {
  try {
    const res = await axios.get('/api/banners');
    banners.value = res.data.data;
  } catch (error) {
    console.error('获取轮播图失败:', error);
  }
};

const fetchProducts = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/api/products');
    allProducts.value = res.data.data;
    selectCategory(selectedCategory.value);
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
  fetchBanners();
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

.banner-carousel {
  width: 66.67%;
  margin: 0 auto 10px;
  border-radius: 10px;
  overflow: hidden;
}

.banner-carousel :deep(.el-carousel__container) {
  height: 180px !important;
}

.banner-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.category-tabs {
  display: flex;
  padding: 8px 12px;
  gap: 8px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.category-tabs::-webkit-scrollbar {
  display: none;
}

.tab-item {
  flex-shrink: 0;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 12px;
  color: #666;
  background: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.2s;
}

.tab-item.active {
  color: white;
  background: #667eea;
}

.product-list {
  padding: 0 8px;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 4px;
}

.product-card {
  background: white;
  border-radius: 4px;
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
  padding: 2px 3px 4px;
}

.product-info h3 {
  font-size: 9px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 1px;
}

.product-info .description {
  font-size: 8px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 1px;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.price {
  font-size: 10px;
  font-weight: bold;
  color: #ff4757;
}

.original-price {
  font-size: 8px;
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
  color: #667eea;
}

.nav-item .el-icon {
  font-size: 20px;
}

.nav-item span {
  font-size: 12px;
}
</style>
