import { createRouter, createWebHistory } from 'vue-router'
import Home from './views/Home.vue'
import Callback from './views/Callback.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/callback', component: Callback }
  ]
})