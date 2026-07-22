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
    {
      path: '/agents',
      name: 'AgentPlaza',
      component: () => import('../views/AgentPlazaPage.vue'),
      meta: { title: '智能体广场' },
    },
    {
      path: '/agents/:id',
      name: 'AgentDetail',
      component: () => import('../views/AgentDetailPage.vue'),
      meta: { title: '智能体详情' },
    },
    {
      path: '/developer',
      name: 'Developer',
      component: () => import('../views/DeveloperCenter.vue'),
      meta: { title: '开发者中心' },
    },
    {
      path: '/console',
      name: 'TaskConsole',
      component: () => import('../views/TaskConsolePage.vue'),
      meta: { title: '任务控制台' },
    },
    {
      path: '/tasks/:id',
      name: 'TaskDetail',
      component: () => import('../views/TaskDetailPage.vue'),
      meta: { title: '任务详情' },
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
