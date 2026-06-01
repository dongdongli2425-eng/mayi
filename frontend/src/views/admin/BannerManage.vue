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
            <el-breadcrumb-item>Banner管理</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <el-button type="primary" @click="showAddDialog">
          <el-icon><Plus /></el-icon>
          新建Banner
        </el-button>
      </div>
      
      <div class="content">
        <el-card>
          <el-table :data="banners" style="width: 100%" v-loading="loading">
            <el-table-column label="图片" width="200">
              <template #default="{ row }">
                <img :src="row.image" :alt="row.title" class="banner-img">
              </template>
            </el-table-column>
            <el-table-column prop="title" label="标题" />
            <el-table-column prop="link" label="跳转链接" />
            <el-table-column prop="sort" label="排序" width="80" />
            <el-table-column prop="isActive" label="显示状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.isActive ? 'success' : 'danger'">
                  {{ row.isActive ? '显示' : '隐藏' }}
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
    
    <!-- 新建/编辑Banner弹窗 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="isEdit ? '编辑Banner' : '新建Banner'" 
      width="500px"
    >
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="Banner图片" prop="image">
          <el-upload
            class="banner-uploader"
            action="/admin/upload"
            :headers="uploadHeaders"
            :data="{ fieldname: 'bannerImage' }"
            :show-file-list="false"
            :on-success="handleImageSuccess"
            :before-upload="beforeImageUpload"
          >
            <img v-if="formData.image" :src="formData.image" class="banner-preview">
            <el-icon v-else class="banner-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="标题" prop="title">
          <el-input v-model="formData.title" placeholder="请输入Banner标题" />
        </el-form-item>
        
        <el-form-item label="跳转链接">
          <el-input v-model="formData.link" placeholder="请输入跳转链接" />
        </el-form-item>
        
        <el-form-item label="排序">
          <el-input-number v-model="formData.sort" :min="0" />
        </el-form-item>
        
        <el-form-item label="显示状态">
          <el-switch v-model="formData.isActive" active-text="显示" inactive-text="隐藏" />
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

const banners = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
const isEdit = ref(false);
const editId = ref('');
const submitting = ref(false);
const formRef = ref(null);

const formData = ref({
  title: '',
  image: '',
  link: '',
  sort: 0,
  isActive: true
});

const formRules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  image: [{ required: true, message: '请上传Banner图片', trigger: 'change' }]
};

const uploadHeaders = computed(() => ({
  'x-admin-password': localStorage.getItem('adminPassword')
}));

const getAuthHeaders = () => ({
  headers: { 'x-admin-password': localStorage.getItem('adminPassword') }
});

const fetchBanners = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/admin/banners', getAuthHeaders());
    banners.value = res.data.data;
  } catch (error) {
    console.error('获取Banner列表失败:', error);
    ElMessage.error('获取Banner列表失败');
  } finally {
    loading.value = false;
  }
};

const showAddDialog = () => {
  isEdit.value = false;
  editId.value = '';
  formData.value = {
    title: '',
    image: '',
    link: '',
    sort: 0,
    isActive: true
  };
  dialogVisible.value = true;
};

const showEditDialog = (row) => {
  isEdit.value = true;
  editId.value = row._id;
  formData.value = {
    title: row.title,
    image: row.image,
    link: row.link,
    sort: row.sort,
    isActive: row.isActive
  };
  dialogVisible.value = true;
};

const handleImageSuccess = (response) => {
  formData.value.image = response.data.url;
};

const beforeImageUpload = (file) => {
  const isImage = file.type.startsWith('image/');
  const isLt2M = file.size / 1024 / 1024 < 2;
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件');
    return false;
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB');
    return false;
  }
  return true;
};

const handleSubmit = async () => {
  try {
    await formRef.value.validate();
    
    submitting.value = true;
    
    if (isEdit.value) {
      await axios.put(`/admin/banners/${editId.value}`, formData.value, getAuthHeaders());
      ElMessage.success('更新成功');
    } else {
      await axios.post('/admin/banners', formData.value, getAuthHeaders());
      ElMessage.success('创建成功');
    }
    
    dialogVisible.value = false;
    fetchBanners();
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
    await ElMessageBox.confirm('确定要删除该Banner吗？', '提示', {
      type: 'warning'
    });
    
    await axios.delete(`/admin/banners/${row._id}`, getAuthHeaders());
    ElMessage.success('删除成功');
    fetchBanners();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

onMounted(() => {
  fetchBanners();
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

.banner-img {
  width: 150px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.banner-uploader {
  width: 200px;
  height: 100px;
  border: 1px dashed #d9d9d9;
  border-radius: 4px;
  cursor: pointer;
  overflow: hidden;
}

.banner-uploader:hover {
  border-color: #409EFF;
}

.banner-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 200px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.banner-preview {
  width: 200px;
  height: 100px;
  object-fit: cover;
}
</style>
