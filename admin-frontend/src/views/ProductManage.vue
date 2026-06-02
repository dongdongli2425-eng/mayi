<template>
  <Layout title="商品管理">
    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span>商品列表</span>
          <el-button type="primary" @click="showAddDialog">
            <el-icon><Plus /></el-icon>
            新建商品
          </el-button>
        </div>
      </template>
      <el-table :data="products" style="width: 100%" v-loading="loading">
        <el-table-column label="图片" width="100">
          <template #default="{ row }">
            <img :src="row.images[0] || '/placeholder.png'" :alt="row.name" class="product-img">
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
            <el-tag :type="row.isActive ? 'success' : 'danger'">{{ row.isActive ? '上架' : '下架' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isActivity" label="活动商品" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isActivity ? 'warning' : 'info'">{{ row.isActivity ? '是' : '否' }}</el-tag>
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑商品' : '新建商品'" width="600px">
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="商品图片">
          <el-upload class="product-uploader" :action="'/admin/upload'" :headers="uploadHeaders" :data="{ fieldname: 'productImage' }" :show-file-list="false" :on-success="handleImageSuccess" :before-upload="beforeImageUpload">
            <img v-if="formData.images[0]" :src="formData.images[0]" class="image-preview">
            <el-icon v-else class="image-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="商品描述">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入商品描述" />
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number v-model="formData.price" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="原价">
          <el-input-number v-model="formData.originalPrice" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="formData.category" placeholder="请选择分类">
            <el-option label="热门" value="hot" />
            <el-option label="新游" value="new" />
            <el-option label="端游" value="pc" />
            <el-option label="手游" value="mobile" />
          </el-select>
        </el-form-item>
        <el-form-item label="销量">
          <el-input-number v-model="formData.salesCount" :min="0" />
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
  </Layout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import Layout from '../components/Layout.vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

const products = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref('')
const submitting = ref(false)
const formRef = ref(null)

const formData = ref({
  name: '', description: '', price: 0, originalPrice: 0,
  category: '', salesCount: 0, isActive: true, isActivity: false, images: []
})

const formRules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }]
}

const uploadHeaders = computed(() => ({
  'x-admin-password': localStorage.getItem('adminPassword')
}))

const getAuthHeaders = () => ({
  headers: { 'x-admin-password': localStorage.getItem('adminPassword') }
})

const fetchProducts = async () => {
  loading.value = true
  try {
    const res = await axios.get('/admin/products', getAuthHeaders())
    products.value = res.data.data
  } catch (error) {
    ElMessage.error('获取商品列表失败')
  } finally {
    loading.value = false
  }
}

const showAddDialog = () => {
  isEdit.value = false
  editId.value = ''
  formData.value = { name: '', description: '', price: 0, originalPrice: 0, category: '', salesCount: 0, isActive: true, isActivity: false, images: [] }
  dialogVisible.value = true
}

const showEditDialog = (row) => {
  isEdit.value = true
  editId.value = row._id
  formData.value = { name: row.name, description: row.description, price: row.price, originalPrice: row.originalPrice, category: row.category, salesCount: row.salesCount, isActive: row.isActive, isActivity: row.isActivity, images: row.images || [] }
  dialogVisible.value = true
}

const handleImageSuccess = (response) => {
  formData.value.images = [response.data.url]
}

const beforeImageUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isImage) { ElMessage.error('只能上传图片文件'); return false }
  if (!isLt2M) { ElMessage.error('图片大小不能超过 2MB'); return false }
  return true
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitting.value = true
    if (isEdit.value) {
      await axios.put(`/admin/products/${editId.value}`, formData.value, getAuthHeaders())
      ElMessage.success('更新成功')
    } else {
      await axios.post('/admin/products', formData.value, getAuthHeaders())
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchProducts()
  } catch (error) {
    if (error.response) ElMessage.error(error.response.data.message || '操作失败')
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该商品吗？', '提示', { type: 'warning' })
    await axios.delete(`/admin/products/${row._id}`, getAuthHeaders())
    ElMessage.success('删除成功')
    fetchProducts()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('删除失败')
  }
}

onMounted(() => { fetchProducts() })
</script>

<style scoped>
.product-img { width: 60px; height: 60px; border-radius: 8px; object-fit: cover; }
.product-uploader { width: 120px; height: 120px; border: 1px dashed #d9d9d9; border-radius: 8px; cursor: pointer; overflow: hidden; }
.product-uploader:hover { border-color: #409EFF; }
.image-uploader-icon { font-size: 28px; color: #8c939d; width: 120px; height: 120px; display: flex; align-items: center; justify-content: center; }
.image-preview { width: 120px; height: 120px; object-fit: cover; }
</style>
