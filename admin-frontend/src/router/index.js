import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/hunters',
    name: 'HunterManage',
    component: () => import('../views/HunterManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/products',
    name: 'ProductManage',
    component: () => import('../views/ProductManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orders',
    name: 'OrderManage',
    component: () => import('../views/OrderManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/rules',
    name: 'RuleManage',
    component: () => import('../views/RuleManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/banners',
    name: 'BannerManage',
    component: () => import('../views/BannerManage.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory('/admin-panel/'),
  routes
})

router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    const isAdmin = localStorage.getItem('isAdmin')
    if (isAdmin === 'true') {
      next()
    } else {
      next('/')
    }
  } else {
    next()
  }
})

export default router
