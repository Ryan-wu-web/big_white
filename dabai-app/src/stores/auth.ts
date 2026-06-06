import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface User {
  id: string
  phone: string
  name: string
  avatar: string
  isMember: boolean
  memberExpiry?: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const isLoggedIn = computed(() => !!user.value && !!token.value)

  const login = async (phone: string, _password: string) => {
    // 使用模拟数据，避免实际网络请求
    await new Promise(resolve => setTimeout(resolve, 1000))
    const userData = {
      id: Date.now().toString(),
      phone: phone,
      name: '新用户',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + phone,
      isMember: false,
      memberExpiryTime: undefined
    }
    user.value = {
      id: userData.id,
      phone: userData.phone,
      name: userData.name,
      avatar: userData.avatar,
      isMember: userData.isMember,
      memberExpiry: userData.memberExpiryTime
    }
    token.value = 'mock-token-' + Date.now()
    localStorage.setItem('user', JSON.stringify(user.value))
    if (token.value) {
      localStorage.setItem('token', token.value)
    }
  }

  const register = async (phone: string, _password: string, _name: string) => {
    // 使用模拟数据，避免实际网络请求
    await new Promise(resolve => setTimeout(resolve, 1000))
    await login(phone, _password)
  }

  const fetchProfile = async () => {
    // 使用模拟数据，避免实际网络请求
    await new Promise(resolve => setTimeout(resolve, 500))
    if (user.value) {
      localStorage.setItem('user', JSON.stringify(user.value))
    }
  }

  const logout = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('user')
    localStorage.removeItem('token')
  }

  const updateUser = async (userData: Partial<User>) => {
    // 使用模拟数据，避免实际网络请求
    await new Promise(resolve => setTimeout(resolve, 500))
    if (user.value) {
      user.value = { ...user.value, ...userData }
      localStorage.setItem('user', JSON.stringify(user.value))
    }
  }

  const initAuth = () => {
    const savedUser = localStorage.getItem('user')
    const savedToken = localStorage.getItem('token')
    if (savedUser && savedToken) {
      user.value = JSON.parse(savedUser)
      token.value = savedToken
    }
  }

  return {
    user,
    token,
    isLoggedIn,
    login,
    register,
    logout,
    updateUser,
    fetchProfile,
    initAuth
  }
})
