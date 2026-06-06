import { createRouter, createWebHistory } from 'vue-router'
import Mood from '@/views/Mood.vue'
import TreeHole from '@/views/TreeHole.vue'
import Rest from '@/views/Rest.vue'
import Profile from '@/views/Profile.vue'
import Login from '@/views/Login.vue'
import EditProfile from '@/views/EditProfile.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/mood'
    },
    {
      path: '/mood',
      name: 'Mood',
      component: Mood,
      meta: { showTabBar: true }
    },
    {
      path: '/treehole',
      name: 'TreeHole',
      component: TreeHole,
      meta: { showTabBar: true }
    },
    {
      path: '/rest',
      name: 'Rest',
      component: Rest,
      meta: { showTabBar: true }
    },
    {
      path: '/profile',
      name: 'Profile',
      component: Profile,
      meta: { showTabBar: true }
    },
    {
      path: '/login',
      name: 'Login',
      component: Login,
      meta: { showTabBar: false }
    },
    {
      path: '/edit-profile',
      name: 'EditProfile',
      component: EditProfile,
      meta: { showTabBar: false }
    }
  ]
})

export default router
