import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'dashboard',
    component: () => import('../views/Dashboard.vue'),
  },
  {
    path: '/voices',
    name: 'voices',
    component: () => import('../views/Voices.vue'),
  },
  {
    path: '/editor',
    name: 'editor',
    component: () => import('../views/Editor.vue'),
  },
  {
    path: '/preview',
    name: 'preview',
    component: () => import('../views/Preview.vue'),
  },
  {
    path: '/projects',
    name: 'projects',
    component: () => import('../views/Projects.vue'),
  },
  {
    path: '/clone',
    name: 'clone',
    component: () => import('../views/VoiceClone.vue'),
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})
