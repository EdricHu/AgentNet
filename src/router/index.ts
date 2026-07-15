import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('../views/Home.vue'),
    },
    {
      path: '/kg-chat',
      name: 'KgChat',
      component: () => import('../views/KgChat.vue'),
      meta: { title: '企业知识问答' },
    },
    {
      path: '/trade-chat',
      name: 'TradeChat',
      component: () => import('../views/TradeChat.vue'),
      meta: { title: '商贸智能体' },
    },
  ],
  scrollBehavior(to) {
    if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth',
        top: 80,
      }
    }
    return { top: 0 }
  },
})

export default router
