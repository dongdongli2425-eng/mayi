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
            <el-breadcrumb-item>打手管理</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <el-button type="primary" @click="showAddDialog">
          <el-icon><Plus /></el-icon>
          新建打手
        </el-button>
      </div>
      
      <div class="content">
        <el-card>
          <el-table :data="hunters" style="width: 100%" v-loading="loading">
            <el-table-column label="头像" width="80">
              <template #default="{ row }">
                <img 
                  :src="row.avatar || '/avatar-default.png'" 
                  :alt="row.nickname"
                  class="avatar-img"
                >
              </template>
            </el-table-column>
            <el-table-column prop="nickname" label="昵称" />
            <el-table-column prop="gender" label="性别" width="80">
              <template #default="{ row }">
                {{ row.gender === 'male' ? '男神' : '女神' }}
              </template>
            </el-table-column>
            <el-table-column prop="city" label="城市" width="100" />
            <el-table-column prop="game" label="游戏" width="120" />
            <el-table-column prop="orderCount" label="接单量" width="80" />
            <el-table-column prop="isOnline" label="在线状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.isOnline ? 'success' : 'info'">
                  {{ row.isOnline ? '在线' : '离线' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="isActive" label="上架状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.isActive ? 'success' : 'danger'">
                  {{ row.isActive ? '上架' : '下架' }}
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
    
    <!-- 新建/编辑打手弹窗 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="isEdit ? '编辑打手' : '新建打手'" 
      width="600px"
    >
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="头像">
          <el-upload
            class="avatar-uploader"
            :action="'/admin/upload'"
            :headers="uploadHeaders"
            :data="{ fieldname: 'avatar' }"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
          >
            <img v-if="formData.avatar" :src="formData.avatar" class="avatar-preview">
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="formData.nickname" placeholder="请输入昵称" />
        </el-form-item>
        
        <el-form-item label="性别" prop="gender">
          <el-select v-model="formData.gender" placeholder="请选择性别">
            <el-option label="男神" value="male" />
            <el-option label="女神" value="female" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="城市">
          <el-input v-model="formData.city" placeholder="请输入城市" />
        </el-form-item>
        
        <el-form-item label="头衔">
          <el-input v-model="formData.title" placeholder="请输入头衔" />
        </el-form-item>
        
        <el-form-item label="个人简介">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入个人简介" />
        </el-form-item>
        
        <el-form-item label="游戏标签">
          <el-input v-model="formData.game" placeholder="请输入游戏名称" />
        </el-form-item>
        
        <el-form-item label="段位分">
          <el-input-number v-model="formData.score" :min="0" />
        </el-form-item>
        
        <el-form-item label="接单量">
          <el-input-number v-model="formData.orderCount" :min="0" />
        </el-form-item>
        
        <el-form-item label="在线状态">
          <el-switch v-model="formData.isOnline" active-text="在线" inactive-text="离线" />
        </el-form-item>
        
        <el-form-item label="上架状态">
          <el-switch v-model="formData.isActive" active-text="上架" inactive-text="下架" />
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

const hunters = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
const isEdit = ref(false);
const editId = ref('');
const submitting = ref(false);
const formRef = ref(null);

const formData = ref({
  nickname: '',
  avatar: '',
  gender: 'male',
  city: '',
  title: '',
  description: '',
  game: '',
  score: 0,
  orderCount: 0,
  isOnline: false,
  isActive: true
});

const formRules = {
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }]
};

const uploadHeaders = computed(() => ({
  'x-admin-password': localStorage.getItem('adminPassword')
}));

const getAuthHeaders = () => ({
  headers: { 'x-admin-password': localStorage.getItem('adminPassword') }
});

const fetchHunters = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/admin/hunters', getAuthHeaders());
    hunters.value = res.data.data;
  } catch (error) {
    console.error('获取打手列表失败:', error);
    ElMessage.error('获取打手列表失败');
  } finally {
    loading.value = false;
  }
};

const showAddDialog = () => {
  isEdit.value = false;
  editId.value = '';
  formData.value = {
    nickname: '',
    avatar: '',
    gender: 'male',
    city: '',
    title: '',
    description: '',
    game: '',
    score: 0,
    orderCount: 0,
    isOnline: false,
    isActive: true
  };
  dialogVisible.value = true;
};

const showEditDialog = (row) => {
  isEdit.value = true;
  editId.value = row._id;
  formData.value = {
    nickname: row.nickname,
    avatar: row.avatar,
    gender: row.gender,
    city: row.city,
    title: row.title,
    description: row.description,
    game: row.game,
    score: row.score,
    orderCount: row.orderCount,
    isOnline: row.isOnline,
    isActive: row.isActive
  };
  dialogVisible.value = true;
};

const handleAvatarSuccess = (response) => {
  formData.value.avatar = response.data.url;
};

const beforeAvatarUpload = (file) => {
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
      await axios.put(`/admin/hunters/${editId.value}`, formData.value, getAuthHeaders());
      ElMessage.success('更新成功');
    } else {
      await axios.post('/admin/hunters', formData.value, getAuthHeaders());
      ElMessage.success('创建成功');
    }
    
    dialogVisible.value = false;
    fetchHunters();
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
    await ElMessageBox.confirm('确定要删除该打手吗？', '提示', {
      type: 'warning'
    });
    
    await axios.delete(`/admin/hunters/${row._id}`, getAuthHeaders());
    ElMessage.success('删除成功');
    fetchHunters();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

onMounted(() => {
  fetchHunters();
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

.avatar-img {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-uploader {
  width: 100px;
  height: 100px;
  border: 1px dashed #d9d9d9;
  border-radius: 50%;
  cursor: pointer;
  overflow: hidden;
}

.avatar-uploader:hover {
  border-color: #409EFF;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-preview {
  width: 100px;
  height: 100px;
  object-fit: cover;
}
</style>
