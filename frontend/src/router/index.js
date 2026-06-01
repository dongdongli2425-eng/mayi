import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  // 用户端路由
  {
    path: '/',
    name: 'Shop',
    component: () => import('../views/Shop.vue')
  },
  {
    path: '/zone',
    name: 'Zone',
    component: () => import('../views/Zone.vue')
  },
  {
    path: '/hunter',
    name: 'Hunter',
    component: () => import('../views/Hunter.vue')
  },
  {
    path: '/product/:id',
    name: 'Product',
    component: () => import('../views/Product.vue')
  },
  {
    path: '/my',
    name: 'My',
    component: () => import('../views/My.vue')
  },
  // 管理员路由
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: () => import('../views/admin/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/hunters',
    name: 'HunterManage',
    component: () => import('../views/admin/HunterManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/products',
    name: 'ProductManage',
    component: () => import('../views/admin/ProductManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/orders',
    name: 'OrderManage',
    component: () => import('../views/admin/OrderManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/rules',
    name: 'RuleManage',
    component: () => import('../views/admin/RuleManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/banners',
    name: 'BannerManage',
    component: () => import('../views/admin/BannerManage.vue'),
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 路由守卫 - 管理员路由验证
router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    const isAdmin = localStorage.getItem('isAdmin');
    if (isAdmin === 'true') {
      next();
    } else {
      next('/my');
    }
  } else {
    next();
  }
});

export default router;
