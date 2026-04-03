import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../pages/login.vue')
  },
  {
    path: '/',
    component: () => import('../components/MenuLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../pages/dashboard.vue')
      },
      {
        path: 'user',
        name: 'User',
        component: () => import('../pages/user/UserList.vue')
      },
      {
        path: 'record',
        name: 'Record',
        component: () => import('../pages/record/RecordList.vue')
      },
      {
        path: 'record/create',
        name: 'RecordCreate',
        component: () => import('@/pages/record/RecordForm.vue')
      },
      {
        path: 'record/edit/:id',
        name: 'RecordEdit',
        component: () => import('@/pages/record/RecordForm.vue')
      },
      {
        path: 'record/view/:id',
        name: 'RecordView',
        component: () => import('@/pages/record/RecordView.vue')
      },
      {
        path: 'task',
        name: 'Task',
        component: () => import('../pages/task/TaskList.vue')
      },
      {
        path: 'task/:id',
        name: 'TaskDetail',
        component: () => import('../pages/task/TaskDetail.vue')
      },
      {
        path: 'wiki',
        name: 'Wiki',
        component: () => import('../pages/wiki/WikiList.vue')
      },
      {
        path: 'wiki/create',
        name: 'WikiCreate',
        component: () => import('../pages/wiki/WikiForm.vue')
      },
      {
        path: 'wiki/edit/:id',
        name: 'WikiEdit',
        component: () => import('../pages/wiki/WikiForm.vue')
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('../pages/profile.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
