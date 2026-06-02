<template>
  <Layout title="仪表盘">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon" style="background: #409EFF">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.hunterCount }}</div>
            <div class="stat-label">打手总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon" style="background: #67C23A">
            <el-icon><Goods /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.productCount }}</div>
            <div class="stat-label">商品总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon" style="background: #E6A23C">
            <el-icon><Document /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.orderCount }}</div>
            <div class="stat-label">订单总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon" style="background: #F56C6C">
            <el-icon><Money /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">¥{{ stats.totalRevenue }}</div>
            <div class="stat-label">总收入</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>最近订单</span>
          </template>
          <el-table :data="recentOrders" style="width: 100%">
            <el-table-column prop="orderId" label="订单号" width="150" />
            <el-table-column prop="product.name" label="商品" />
            <el-table-column prop="hunter.nickname" label="打手" />
            <el-table-column prop="status" label="状态">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>在线打手</span>
          </template>
          <div class="online-hunters">
            <div v-for="hunter in onlineHunters" :key="hunter._id" class="hunter-item">
              <img :src="hunter.avatar || '/avatar-default.png'" :alt="hunter.nickname">
              <span>{{ hunter.nickname }}</span>
              <el-tag size="small" type="success">在线</el-tag>
            </div>
            <el-empty v-if="onlineHunters.length === 0" description="暂无在线打手" />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </Layout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Layout from '../components/Layout.vue'
import { User, Goods, Document, Money } from '@element-plus/icons-vue'
import axios from 'axios'

const stats = ref({
  hunterCount: 0,
  productCount: 0,
  orderCount: 0,
  totalRevenue: 0
})

const recentOrders = ref([])
const onlineHunters = ref([])

const getAuthHeaders = () => ({
  headers: { 'x-admin-password': localStorage.getItem('adminPassword') }
})

const fetchStats = async () => {
  try {
    const [hunters, products, orders] = await Promise.all([
      axios.get('/admin/hunters', getAuthHeaders()),
      axios.get('/admin/products', getAuthHeaders()),
      axios.get('/admin/orders', getAuthHeaders())
    ])
    
    stats.value.hunterCount = hunters.data.data.length
    stats.value.productCount = products.data.data.length
    stats.value.orderCount = orders.data.data.length
    
    const completedOrders = orders.data.data.filter(o => o.status === 'completed')
    stats.value.totalRevenue = completedOrders.reduce((sum, o) => sum + (o.product?.price || 0), 0)
    
    recentOrders.value = orders.data.data.slice(0, 5)
    onlineHunters.value = hunters.data.data.filter(h => h.isOnline)
  } catch (error) {
    console.error('获取统计数据失败:', error)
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

onMounted(() => {
  fetchStats()
})
</script>

<style scoped>
.stat-card {
  cursor: pointer;
}

.stat-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon .el-icon {
  font-size: 28px;
  color: #fff;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 14px;
  color: #999;
}

.online-hunters {
  max-height: 300px;
  overflow-y: auto;
}

.hunter-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.hunter-item:last-child {
  border-bottom: none;
}

.hunter-item img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.hunter-item span {
  flex: 1;
  font-size: 14px;
}
</style>
