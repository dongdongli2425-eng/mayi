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
            <el-breadcrumb-item>商品管理</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <el-button type="primary" @click="showAddDialog">
          <el-icon><Plus /></el-icon>
          新建商品
        </el-button>
      </div>
      
      <div class="content">
        <el-card>
          <el-table :data="products" style="width: 100%" v-loading="loading">
            <el-table-column label="图片" width="100">
              <template #default="{ row }">
                <img 
                  :src="row.images[0] || '/placeholder.png'" 
                  :alt="row.name"
                  class="product-img"
                >
              </template>
            </el-table-column>
            <el-table-column prop="name" label="商品名称" />
            <el-table-column prop="price" label="价格" width="100">
              <template #default="{ row }">
                <span style="color: #ff4757; font-weight: bold;">¥{{ row.price }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="originalPrice" label="原价" width="100">
              <template #default="{ row }">
                <span v-if="row.originalPrice" style="text-decoration: line-through; color: #999;">¥{{ row.originalPrice }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="category" label="分类" width="100" />
            <el-table-column prop="salesCount" label="销量" width="80" />
            <el-table-column prop="isActive" label="上架状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.isActive ? 'success' : 'danger'">
                  {{ row.isActive ? '上架' : '下架' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="isActivity" label="活动商品" width="100">
              <template #default="{ row }">
                <el-tag :type="row.isActivity ? 'warning' : 'info'">
                  {{ row.isActivity ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button type="primary" link @click="showEditDialog(row)">编辑</el-button>
                <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
    
    <!-- 新建/编辑商品弹窗 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="isEdit ? '编辑商品' : '新建商品'" 
      width="600px"
    >
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="商品图片">
          <el-upload
            class="product-uploader"
            action="/admin/upload"
            :headers="uploadHeaders"
            :data="{ fieldname: 'productImage' }"
            :file-list="fileList"
            :on-success="handleImageSuccess"
            :on-remove="handleImageRemove"
            list-type="picture-card"
            :limit="5"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入商品名称" />
        </el-form-item>
        
        <el-form-item label="价格" prop="price">
          <el-input-number v-model="formData.price" :min="0" :precision="2" />
        </el-form-item>
        
        <el-form-item label="原价">
          <el-input-number v-model="formData.originalPrice" :min="0" :precision="2" />
        </el-form-item>
        
        <el-form-item label="时长">
          <el-input v-model="formData.duration" placeholder="如：2小时" />
        </el-form-item>
        
        <el-form-item label="分类">
          <el-select v-model="formData.category" placeholder="请选择分类">
            <el-option label="热门" value="热门" />
            <el-option label="新游" value="新游" />
            <el-option label="端游" value="端游" />
            <el-option label="手游" value="手游" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="商品描述">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入商品描述" />
        </el-form-item>
        
        <el-form-item label="上架状态">
          <el-switch v-model="formData.isActive" active-text="上架" inactive-text="下架" />
        </el-form-item>
        
        <el-form-item label="活动商品">
          <el-switch v-model="formData.isActivity" active-text="是" inactive-text="否" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { 
  DataBoard, User, Goods, Document, Setting, Picture, Plus 
} from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from 'axios';

const route = useRoute();
const activeMenu = computed(() => route.path);

const products = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
const isEdit = ref(false);
const editId = ref('');
const submitting = ref(false);
const formRef = ref(null);
const fileList = ref([]);

const formData = ref({
  name: '',
  price: 0,
  originalPrice: 0,
  description: '',
  duration: '',
  category: '',
  images: [],
  isActive: true,
  isActivity: false
});

const formRules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }]
};

const uploadHeaders = computed(() => ({
  'x-admin-password': localStorage.getItem('adminPassword')
}));

const getAuthHeaders = () => ({
  headers: { 'x-admin-password': localStorage.getItem('adminPassword') }
});

const fetchProducts = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/admin/products', getAuthHeaders());
    products.value = res.data.data;
  } catch (error) {
    console.error('获取商品列表失败:', error);
    ElMessage.error('获取商品列表失败');
  } finally {
    loading.value = false;
  }
};

const showAddDialog = () => {
  isEdit.value = false;
  editId.value = '';
  formData.value = {
    name: '',
    price: 0,
    originalPrice: 0,
    description: '',
    duration: '',
    category: '',
    images: [],
    isActive: true,
    isActivity: false
  };
  fileList.value = [];
  dialogVisible.value = true;
};

const showEditDialog = (row) => {
  isEdit.value = true;
  editId.value = row._id;
  formData.value = {
    name: row.name,
    price: row.price,
    originalPrice: row.originalPrice,
    description: row.description,
    duration: row.duration,
    category: row.category,
    images: row.images || [],
    isActive: row.isActive,
    isActivity: row.isActivity
  };
  fileList.value = (row.images || []).map((url, index) => ({
    name: `image-${index}`,
    url
  }));
  dialogVisible.value = true;
};

const handleImageSuccess = (response) => {
  formData.value.images.push(response.data.url);
};

const handleImageRemove = (file) => {
  const index = formData.value.images.indexOf(file.url);
  if (index > -1) {
    formData.value.images.splice(index, 1);
  }
};

const handleSubmit = async () => {
  try {
    await formRef.value.validate();
    
    submitting.value = true;
    
    if (isEdit.value) {
      await axios.put(`/admin/products/${editId.value}`, formData.value, getAuthHeaders());
      ElMessage.success('更新成功');
    } else {
      await axios.post('/admin/products', formData.value, getAuthHeaders());
      ElMessage.success('创建成功');
    }
    
    dialogVisible.value = false;
    fetchProducts();
  } catch (error) {
    if (error.response) {
      ElMessage.error(error.response.data.message || '操作失败');
    }
  } finally {
    submitting.value = false;
  }
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该商品吗？', '提示', {
      type: 'warning'
    });
    
    await axios.delete(`/admin/products/${row._id}`, getAuthHeaders());
    ElMessage.success('删除成功');
    fetchProducts();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

onMounted(() => {
  fetchProducts();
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
}

.product-img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.product-uploader :deep(.el-upload--picture-card) {
  width: 100px;
  height: 100px;
}

.product-uploader :deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 100px;
  height: 100px;
}
</style>
