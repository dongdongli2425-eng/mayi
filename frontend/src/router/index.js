import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    name: 'Shop',
    component: () => import('../views/Shop.vue')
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
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
