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
            <el-breadcrumb-item>订单管理</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-actions">
          <el-select v-model="statusFilter" placeholder="筛选状态" clearable @change="fetchOrders" style="width: 120px; margin-right: 10px;">
            <el-option label="待确认" value="pending" />
            <el-option label="已确认" value="confirmed" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
          <el-button type="primary" @click="showAddDialog">
            <el-icon><Plus /></el-icon>
            手动创建订单
          </el-button>
        </div>
      </div>
      
      <div class="content">
        <el-card>
          <el-table :data="orders" style="width: 100%" v-loading="loading">
            <el-table-column prop="orderId" label="订单号" width="150" />
            <el-table-column prop="phone" label="手机号" width="120" />
            <el-table-column prop="product.name" label="商品" width="150" />
            <el-table-column prop="hunter.nickname" label="打手" width="120" />
            <el-table-column prop="product.price" label="金额" width="100">
              <template #default="{ row }">
                <span style="color: #ff4757; font-weight: bold;">¥{{ row.product?.price }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="source" label="来源" width="80">
              <template #default="{ row }">
                <el-tag :type="row.source === 'admin' ? 'warning' : 'info'">
                  {{ row.source === 'admin' ? '后台' : '用户' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="创建时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.createdAt) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="{ row }">
                <el-button type="primary" link @click="showEditDialog(row)">编辑</el-button>
                <el-button type="success" link @click="handleComplete(row)" v-if="row.status === 'confirmed'">完成</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
    
    <!-- 手动创建订单弹窗 -->
    <el-dialog v-model="addDialogVisible" title="手动创建订单" width="500px">
      <el-form :model="addForm" :rules="addRules" ref="addFormRef" label-width="100px">
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="addForm.phone" placeholder="请输入用户手机号" />
        </el-form-item>
        
        <el-form-item label="选择商品" prop="productId">
          <el-select v-model="addForm.productId" placeholder="请选择商品" style="width: 100%">
            <el-option
              v-for="product in products"
              :key="product._id"
              :label="`${product.name} - ¥${product.price}`"
              :value="product._id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="选择打手" prop="hunterId">
          <el-select v-model="addForm.hunterId" placeholder="请选择打手" style="width: 100%">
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
          <el-input v-model="addForm.remark" type="textarea" placeholder="订单备注" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAddSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
    
    <!-- 编辑订单弹窗 -->
    <el-dialog v-model="editDialogVisible" title="编辑订单" width="500px">
      <el-form :model="editForm" ref="editFormRef" label-width="100px">
        <el-form-item label="订单号">
          <el-input v-model="editForm.orderId" disabled />
        </el-form-item>
        
        <el-form-item label="手机号">
          <el-input v-model="editForm.phone" disabled />
        </el-form-item>
        
        <el-form-item label="订单状态" prop="status">
          <el-select v-model="editForm.status" placeholder="请选择状态">
            <el-option label="待确认" value="pending" />
            <el-option label="已确认" value="confirmed" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="凭证图片">
          <el-upload
            class="evidence-uploader"
            action="/admin/upload"
            :headers="uploadHeaders"
            :data="{ fieldname: 'evidence' }"
            :show-file-list="false"
            :on-success="handleEvidenceSuccess"
          >
            <img v-if="editForm.evidence" :src="editForm.evidence" class="evidence-preview">
            <el-icon v-else class="evidence-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleEditSubmit" :loading="submitting">确定</el-button>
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
import { ElMessage } from 'element-plus';
import axios from 'axios';

const route = useRoute();
const activeMenu = computed(() => route.path);

const orders = ref([]);
const products = ref([]);
const hunters = ref([]);
const loading = ref(false);
const statusFilter = ref('');
const addDialogVisible = ref(false);
const editDialogVisible = ref(false);
const submitting = ref(false);
const addFormRef = ref(null);
const editFormRef = ref(null);

const addForm = ref({
  phone: '',
  productId: '',
  hunterId: '',
  remark: ''
});

const editForm = ref({
  _id: '',
  orderId: '',
  phone: '',
  status: '',
  evidence: ''
});

const addRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  productId: [{ required: true, message: '请选择商品', trigger: 'change' }],
  hunterId: [{ required: true, message: '请选择打手', trigger: 'change' }]
};

const uploadHeaders = computed(() => ({
  'x-admin-password': localStorage.getItem('adminPassword')
}));

const getAuthHeaders = () => ({
  headers: { 'x-admin-password': localStorage.getItem('adminPassword') }
});

const fetchOrders = async () => {
  loading.value = true;
  try {
    const params = {};
    if (statusFilter.value) {
      params.status = statusFilter.value;
    }
    const res = await axios.get('/admin/orders', { ...getAuthHeaders(), params });
    orders.value = res.data.data;
  } catch (error) {
    console.error('获取订单列表失败:', error);
    ElMessage.error('获取订单列表失败');
  } finally {
    loading.value = false;
  }
};

const fetchProductsAndHunters = async () => {
  try {
    const [productsRes, huntersRes] = await Promise.all([
      axios.get('/admin/products', getAuthHeaders()),
      axios.get('/admin/hunters', getAuthHeaders())
    ]);
    products.value = productsRes.data.data;
    hunters.value = huntersRes.data.data;
  } catch (error) {
    console.error('获取商品和打手列表失败:', error);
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
  return new Date(dateStr).toLocaleString('zh-CN');
};

const showAddDialog = () => {
  addForm.value = {
    phone: '',
    productId: '',
    hunterId: '',
    remark: ''
  };
  addDialogVisible.value = true;
};

const showEditDialog = (row) => {
  editForm.value = {
    _id: row._id,
    orderId: row.orderId,
    phone: row.phone,
    status: row.status,
    evidence: row.evidence || ''
  };
  editDialogVisible.value = true;
};

const handleEvidenceSuccess = (response) => {
  editForm.value.evidence = response.data.url;
};

const handleAddSubmit = async () => {
  try {
    await addFormRef.value.validate();
    
    submitting.value = true;
    
    await axios.post('/admin/orders', addForm.value, getAuthHeaders());
    ElMessage.success('创建成功');
    addDialogVisible.value = false;
    fetchOrders();
  } catch (error) {
    if (error.response) {
      ElMessage.error(error.response.data.message || '创建失败');
    }
  } finally {
    submitting.value = false;
  }
};

const handleEditSubmit = async () => {
  try {
    submitting.value = true;
    
    await axios.put(`/admin/orders/${editForm.value._id}`, {
      status: editForm.value.status,
      evidence: editForm.value.evidence
    }, getAuthHeaders());
    
    ElMessage.success('更新成功');
    editDialogVisible.value = false;
    fetchOrders();
  } catch (error) {
    if (error.response) {
      ElMessage.error(error.response.data.message || '更新失败');
    }
  } finally {
    submitting.value = false;
  }
};

const handleComplete = async (row) => {
  try {
    await axios.put(`/admin/orders/${row._id}`, {
      status: 'completed'
    }, getAuthHeaders());
    
    ElMessage.success('订单已完成');
    fetchOrders();
  } catch (error) {
    ElMessage.error('操作失败');
  }
};

onMounted(() => {
  fetchOrders();
  fetchProductsAndHunters();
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

.evidence-uploader {
  width: 120px;
  height: 120px;
  border: 1px dashed #d9d9d9;
  border-radius: 4px;
  cursor: pointer;
  overflow: hidden;
}

.evidence-uploader:hover {
  border-color: #409EFF;
}

.evidence-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.evidence-preview {
  width: 120px;
  height: 120px;
  object-fit: cover;
}
</style>
