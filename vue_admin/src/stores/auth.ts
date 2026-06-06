import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface AdminUser {
  id: string
  username: string
  name: string
  role: 'super_admin' | 'admin' | 'viewer'
  avatar: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AdminUser | null>(null)
  const token = ref<string | null>(null)
  
  const isLoggedIn = computed(() => !!user.value && !!token.value)
  const isSuperAdmin = computed(() => user.value?.role === 'super_admin')
  const isAdmin = computed(() => user.value?.role === 'admin' || user.value?.role === 'super_admin')

  const login = (userData: AdminUser, userToken: string) => {
    user.value = userData
    token.value = userToken
    localStorage.setItem('admin_user', JSON.stringify(userData))
    localStorage.setItem('admin_token', userToken)
  }

  const logout = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('admin_user')
    localStorage.removeItem('admin_token')
  }

  const initAuth = () => {
    const savedUser = localStorage.getItem('admin_user')
    const savedToken = localStorage.getItem('admin_token')
    if (savedUser && savedToken) {
      user.value = JSON.parse(savedUser)
      token.value = savedToken
    }
  }

  return {
    user,
    token,
    isLoggedIn,
    isSuperAdmin,
    isAdmin,
    login,
    logout,
    initAuth
  }
})
