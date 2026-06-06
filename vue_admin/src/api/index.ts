import { request } from '@/utils/request'
import type { AxiosRequestConfig } from 'axios'

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  admin: {
    id: number
    username: string
    name: string
    role: string
  }
}

export interface User {
  id: number
  phone: string
  name: string
  avatar: string
  status: number
  isMember: number
  memberType: string
  memberStartTime: string
  memberExpiryTime: string
  lastLoginTime: string
  lastLoginIp: string
  consecutiveDays: number
  totalMoodRecords: number
  totalChatSessions: number
  riskLevel: string
  createdAt: string
  updatedAt: string
}

export interface DashboardStats {
  totalUsers: number
  todayActive: number
  todayNew: number
  memberCount: number
  memberRate: number
  warningCount: number
  highRiskCount: number
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface PageResponse<T> {
  records: T[]
  total: number
  size: number
  current: number
  pages: number
}

export const authApi = {
  login(data: LoginParams): Promise<ApiResponse<LoginResult>> {
    return request.post('/auth/login', data)
  },
  
  logout(): Promise<ApiResponse<void>> {
    return request.post('/auth/logout')
  }
}

export const userApi = {
  getList(params: {
    page?: number
    pageSize?: number
    keyword?: string
    status?: string
    riskLevel?: string
    isMember?: boolean
  }): Promise<ApiResponse<PageResponse<User>>> {
    return request.get('/users', { params })
  },
  
  getById(id: number): Promise<ApiResponse<User>> {
    return request.get(`/users/${id}`)
  },
  
  updateStatus(id: number, status: number): Promise<ApiResponse<void>> {
    return request.put(`/users/${id}/status`, { status })
  },
  
  delete(id: number): Promise<ApiResponse<void>> {
    return request.delete(`/users/${id}`)
  }
}

export const dashboardApi = {
  getStats(): Promise<ApiResponse<{ stats: any }>> {
    return request.get('/dashboard/stats')
  },
  
  getUserGrowthTrend(days: number = 7): Promise<ApiResponse<any[]>> {
    return request.get('/dashboard/user-growth', { params: { days } })
  }
}

export default {
  auth: authApi,
  user: userApi,
  dashboard: dashboardApi
}
