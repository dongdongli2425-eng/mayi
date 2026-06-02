<template>
  <Layout title="订单管理">
    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span>订单列表</span>
          <div>
            <el-select v-model="statusFilter" placeholder="筛选状态" clearable @change="fetchOrders" style="width: 120px; margin-right: 10px;">
              <el-option label="待确认" value="pending" />
              <el-option label="已确认" value="confirmed" />
              <el-option label="已完成" value="completed" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
            <el-button type="primary" @click="showAddDialog">
              <el-icon><Plus /></el-icon>
              手动下单
            </el-button>
          </div>
        </div>
      </template>
      <el-table :data="orders" style="width: 100%" v-loading="loading">
        <el-table-column prop="orderId" label="订单号" width="150" />
        <el-table-column prop="product.name" label="商品" />
        <el-table-column prop="hunter.nickname" label="打手" />
        <el-table-column prop="customerPhone" label="客户手机" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button v-if="row.status === 'pending'" type="success" link @click="handleStatus(row, 'confirmed')">确认</el-button>
            <el-button v-if="row.status === 'confirmed'" type="primary" link @click="handleStatus(row, 'completed')">完成</el-button>
            <el-button v-if="row.status !== 'cancelled' && row.status !== 'completed'" type="danger" link @click="handleStatus(row, 'cancelled')">取消</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="手动下单" width="600px">
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="选择商品" prop="productId">
          <el-select v-model="formData.productId" placeholder="请选择商品" @change="onProductChange">
            <el-option v-for="p in productList" :key="p._id" :label="p.name" :value="p._id" />
          </el-select>
        </el-form-item>
        <el-form-item label="选择打手">
          <el-select v-model="formData.hunterId" placeholder="请选择打手（可选）">
            <el-option v-for="h in hunterList" :key="h._id" :label="h.nickname" :value="h._id" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户手机" prop="customerPhone">
          <el-input v-model="formData.customerPhone" placeholder="请输入客户手机号" />
        </el-form-item>
        <el-form-item label="客户年龄" prop="customerAge">
          <el-input-number v-model="formData.customerAge" :min="18" :max="100" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formData.remark" type="textarea" :rows="2" placeholder="请输入备注" />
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
import { ref, onMounted } from 'vue'
import Layout from '../components/Layout.vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const orders = ref([])
const loading = ref(false)
const statusFilter = ref('')
const dialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref(null)
const productList = ref([])
const hunterList = ref([])

const formData = ref({
  productId: '', hunterId: '', customerPhone: '', customerAge: 18, remark: ''
})

const formRules = {
  productId: [{ required: true, message: '请选择商品', trigger: 'change' }],
  customerPhone: [{ required: true, message: '请输入客户手机号', trigger: 'blur' }],
  customerAge: [{ required: true, message: '请输入客户年龄', trigger: 'blur' }]
}

const getAuthHeaders = () => ({
  headers: { 'x-admin-password': localStorage.getItem('adminPassword') }
})

const fetchOrders = async () => {
  loading.value = true
  try {
    const params = statusFilter.value ? { status: statusFilter.value } : {}
    const res = await axios.get('/admin/orders', { ...getAuthHeaders(), params })
    orders.value = res.data.data
  } catch (error) {
    ElMessage.error('获取订单列表失败')
  } finally {
    loading.value = false
  }
}

const fetchOptions = async () => {
  try {
    const [products, hunters] = await Promise.all([
      axios.get('/admin/products', getAuthHeaders()),
      axios.get('/admin/hunters', getAuthHeaders())
    ])
    productList.value = products.data.data
    hunterList.value = hunters.data.data
  } catch (error) {
    console.error('获取选项失败:', error)
  }
}

const showAddDialog = () => {
  formData.value = { productId: '', hunterId: '', customerPhone: '', customerAge: 18, remark: '' }
  dialogVisible.value = true
}

const onProductChange = () => {
  // Product selection changed
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitting.value = true
    await axios.post('/admin/orders', formData.value, getAuthHeaders())
    ElMessage.success('下单成功')
    dialogVisible.value = false
    fetchOrders()
  } catch (error) {
    if (error.response) ElMessage.error(error.response.data.message || '下单失败')
  } finally {
    submitting.value = false
  }
}

const handleStatus = async (row, status) => {
  try {
    await axios.put(`/admin/orders/${row._id}`, { status }, getAuthHeaders())
    ElMessage.success('状态更新成功')
    fetchOrders()
  } catch (error) {
    ElMessage.error('状态更新失败')
  }
}

const getStatusType = (status) => {
  const types = { pending: 'warning', confirmed: 'primary', completed: 'success', cancelled: 'info' }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = { pending: '待确认', confirmed: '已确认', completed: '已完成', cancelled: '已取消' }
  return texts[status] || status
}

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchOrders()
  fetchOptions()
})
</script>
