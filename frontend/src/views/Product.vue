<template>
  <div class="product-page" v-loading="loading">
    <div class="header">
      <el-button class="back-btn" @click="$router.back()">
        <el-icon><ArrowLeft /></el-icon>
      </el-button>
      <h2>商品详情</h2>
    </div>
    
    <div class="product-detail" v-if="product">
      <div class="product-images">
        <el-carousel height="250px" v-if="product.images && product.images.length > 0">
          <el-carousel-item v-for="(image, index) in product.images" :key="index">
            <img :src="image" :alt="product.name">
          </el-carousel-item>
        </el-carousel>
        <div class="placeholder-image" v-else>
          <img src="/placeholder.png" :alt="product.name">
        </div>
      </div>
      
      <div class="product-info">
        <div class="price-section">
          <span class="price">¥{{ product.price }}</span>
          <span class="original-price" v-if="product.originalPrice">¥{{ product.originalPrice }}</span>
          <span class="sales">已售 {{ product.salesCount }} 单</span>
        </div>
        
        <h1>{{ product.name }}</h1>
        
        <div class="meta-info">
          <span v-if="product.duration">时长: {{ product.duration }}</span>
          <span v-if="product.category">分类: {{ product.category }}</span>
        </div>
        
        <div class="description">
          <h3>商品描述</h3>
          <p>{{ product.description || '暂无描述' }}</p>
        </div>
      </div>
    </div>
    
    <div class="bottom-bar" v-if="product">
      <div class="price">
        <span>¥</span>
        <span class="amount">{{ product.price }}</span>
      </div>
      <el-button type="primary" size="large" @click="showOrderDialog">
        立即下单
      </el-button>
    </div>
    
    <!-- 下单弹窗 -->
    <el-dialog v-model="orderDialogVisible" title="确认下单" width="90%">
      <el-form :model="orderForm" :rules="orderRules" ref="orderFormRef" label-width="80px">
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="orderForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="年龄" prop="age">
          <el-input-number v-model="orderForm.age" :min="1" :max="120" />
        </el-form-item>
        <el-form-item label="选择打手" prop="hunterId">
          <el-select v-model="orderForm.hunterId" placeholder="请选择打手" style="width: 100%">
            <el-option
              v-for="hunter in hunters"
              :key="hunter._id"
              :label="hunter.nickname"
              :value="hunter._id"
            >
              <div style="display: flex; align-items: center; gap: 8px;">
                <img :src="hunter.avatar || '/avatar-default.png'" style="width: 30px; height: 30px; border-radius: 50%;">
                <span>{{ hunter.nickname }}</span>
              </div>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="orderForm.remark" type="textarea" placeholder="有什么特殊要求可以备注" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="orderDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitOrder" :loading="submitting">确认下单</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import axios from 'axios';

const route = useRoute();
const router = useRouter();
const product = ref(null);
const hunters = ref([]);
const loading = ref(false);
const orderDialogVisible = ref(false);
const submitting = ref(false);
const orderFormRef = ref(null);

const orderForm = ref({
  phone: '',
  age: 18,
  hunterId: '',
  remark: ''
});

const orderRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  age: [
    { required: true, message: '请输入年龄', trigger: 'blur' }
  ],
  hunterId: [
    { required: true, message: '请选择打手', trigger: 'change' }
  ]
};

const fetchProduct = async () => {
  loading.value = true;
  try {
    const res = await axios.get(`/api/products/${route.params.id}`);
    product.value = res.data.data;
  } catch (error) {
    console.error('获取商品详情失败:', error);
    ElMessage.error('获取商品详情失败');
  } finally {
    loading.value = false;
  }
};

const fetchHunters = async () => {
  try {
    const res = await axios.get('/api/hunters');
    hunters.value = res.data.data;
  } catch (error) {
    console.error('获取打手列表失败:', error);
  }
};

const showOrderDialog = () => {
  orderDialogVisible.value = true;
};

const submitOrder = async () => {
  try {
    await orderFormRef.value.validate();
    
    submitting.value = true;
    
    const res = await axios.post('/api/orders', {
      phone: orderForm.value.phone,
      age: orderForm.value.age,
      productId: product.value._id,
      hunterId: orderForm.value.hunterId,
      remark: orderForm.value.remark
    });
    
    ElMessage.success('下单成功！');
    orderDialogVisible.value = false;
    
    router.push({
      path: '/my',
      query: { phone: orderForm.value.phone }
    });
  } catch (error) {
    if (error.response) {
      ElMessage.error(error.response.data.message || '下单失败');
    }
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  fetchProduct();
  fetchHunters();
});
</script>

<style scoped>
.product-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 80px;
}

.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 50px;
  background: white;
  display: flex;
  align-items: center;
  padding: 0 16px;
  z-index: 100;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header .back-btn {
  border: none;
  padding: 0;
}

.header h2 {
  flex: 1;
  text-align: center;
  font-size: 18px;
  margin-right: 40px;
}

.product-detail {
  margin-top: 50px;
}

.product-images {
  background: white;
}

.product-images img {
  width: 100%;
  height: 250px;
  object-fit: cover;
}

.placeholder-image {
  height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
}

.placeholder-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  background: white;
  padding: 16px;
  margin-top: 12px;
}

.price-section {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 12px;
}

.price {
  font-size: 28px;
  font-weight: bold;
  color: #ff4757;
}

.original-price {
  font-size: 14px;
  color: #999;
  text-decoration: line-through;
}

.sales {
  margin-left: auto;
  font-size: 12px;
  color: #999;
}

.product-info h1 {
  font-size: 20px;
  color: #333;
  margin-bottom: 12px;
}

.meta-info {
  display: flex;
  gap: 16px;
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
}

.description {
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.description h3 {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.description p {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  box-shadow: 0 -2px 4px rgba(0, 0, 0, 0.1);
}

.bottom-bar .price {
  font-size: 14px;
  color: #ff4757;
}

.bottom-bar .price .amount {
  font-size: 24px;
  font-weight: bold;
}

.bottom-bar .el-button {
  flex: 1;
  margin-left: 16px;
  height: 44px;
  font-size: 16px;
}
</style>
