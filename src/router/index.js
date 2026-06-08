import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '@/views/Home.vue'
import BookingPage from '@/views/BookingPage.vue'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: LandingPage,
    },
    {
      path: '/BookingPage',
      name: 'BookingPage',
      component: BookingPage,
    },
  ],
})

export default router
