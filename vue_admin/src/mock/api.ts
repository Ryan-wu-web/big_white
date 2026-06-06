import mockUsers from './users'
import mockEmotionRecords, { getEmotionDistribution, getFatigueTrend } from './emotions'
import mockTreeholeChats, { getTopicDistribution, getHotKeywords } from './treehole'
import mockWarnings, { getWarningStats } from './warnings'
import mockHealthData, { getHealthStats, getHealthRanking } from './health'
import mockMembers, { getMemberStats } from './members'
import { getDashboardStats, getUserGrowthTrend } from './dashboard'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
const randomDelay = () => delay(Math.random() * 500 + 200)

export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

async function mockRequest<T>(
  data: T,
  successRate: number = 0.95
): Promise<T> {
  await randomDelay()
  
  if (Math.random() > successRate) {
    throw new Error('模拟请求失败')
  }
  
  return data
}

function paginate<T>(list: T[], page: number, pageSize: number): PaginatedResponse<T> {
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    list: list.slice(start, end),
    total: list.length,
    page,
    pageSize
  }
}

function filterByKeyword<T extends Record<string, any>>(
  list: T[],
  keyword: string,
  fields: (keyof T)[]
): T[] {
  if (!keyword) return list
  const lowerKeyword = keyword.toLowerCase()
  return list.filter(item =>
    fields.some(field => {
      const value = item[field]
      return value && String(value).toLowerCase().includes(lowerKeyword)
    })
  )
}

export const mockApi = {
  async login(username: string, password: string) {
    await randomDelay()
    if (username === 'admin' && password === 'admin123') {
      return {
        token: 'mock_token_' + Date.now(),
        user: {
          id: '1',
          name: '管理员',
          username: 'admin',
          role: 'admin'
        }
      }
    }
    throw new Error('用户名或密码错误')
  },

  async getDashboardStats() {
    return mockRequest(getDashboardStats())
  },

  async getUserGrowthTrend(days: number = 7) {
    return mockRequest(getUserGrowthTrend(days))
  },

  async getUsers(params: {
    page?: number
    pageSize?: number
    keyword?: string
    status?: string
    riskLevel?: string
    isMember?: boolean
  } = {}) {
    const { page = 1, pageSize = 10, keyword, status, riskLevel, isMember } = params
    
    let filtered = [...mockUsers]
    
    if (keyword) {
      filtered = filterByKeyword(filtered, keyword, ['name', 'phone', 'id'])
    }
    
    if (status) {
      filtered = filtered.filter(u => u.status === status)
    }
    
    if (riskLevel) {
      filtered = filtered.filter(u => u.riskLevel === riskLevel)
    }
    
    if (isMember !== undefined) {
      filtered = filtered.filter(u => u.isMember === isMember)
    }
    
    return mockRequest(paginate(filtered, page, pageSize))
  },

  async getUserById(id: string) {
    await randomDelay()
    const user = mockUsers.find(u => u.id === id)
    if (!user) throw new Error('用户不存在')
    return user
  },

  async getEmotionRecords(params: {
    page?: number
    pageSize?: number
    userId?: string
    emotion?: string
  } = {}) {
    const { page = 1, pageSize = 10, userId, emotion } = params
    
    let filtered = [...mockEmotionRecords]
    
    if (userId) {
      filtered = filtered.filter(r => r.userId === userId)
    }
    
    if (emotion) {
      filtered = filtered.filter(r => r.emotion === emotion)
    }
    
    return mockRequest(paginate(filtered, page, pageSize))
  },

  async getEmotionDistribution() {
    return mockRequest(getEmotionDistribution())
  },

  async getFatigueTrend(days: number = 7) {
    return mockRequest(getFatigueTrend(days))
  },

  async getTreeholeChats(params: {
    page?: number
    pageSize?: number
    userId?: string
    hasRisk?: boolean
  } = {}) {
    const { page = 1, pageSize = 10, userId, hasRisk } = params
    
    let filtered = [...mockTreeholeChats]
    
    if (userId) {
      filtered = filtered.filter(c => c.userId === userId)
    }
    
    if (hasRisk !== undefined) {
      filtered = filtered.filter(c => c.hasRisk === hasRisk)
    }
    
    return mockRequest(paginate(filtered, page, pageSize))
  },

  async getTopicDistribution() {
    return mockRequest(getTopicDistribution())
  },

  async getHotKeywords() {
    return mockRequest(getHotKeywords())
  },

  async getWarnings(params: {
    page?: number
    pageSize?: number
    level?: string
    isHandled?: boolean
  } = {}) {
    const { page = 1, pageSize = 10, level, isHandled } = params
    
    let filtered = [...mockWarnings]
    
    if (level) {
      filtered = filtered.filter(w => w.level === level)
    }
    
    if (isHandled !== undefined) {
      filtered = filtered.filter(w => w.isHandled === isHandled)
    }
    
    return mockRequest(paginate(filtered, page, pageSize))
  },

  async getWarningStats() {
    return mockRequest(getWarningStats())
  },

  async handleWarning(id: string, note: string) {
    await randomDelay()
    const warning = mockWarnings.find(w => w.id === id)
    if (!warning) throw new Error('预警不存在')
    
    warning.isHandled = true
    warning.handledBy = '当前管理员'
    warning.handledAt = new Date().toISOString().replace('T', ' ').substring(0, 16)
    warning.handleNote = note
    
    return warning
  },

  async getHealthData(params: {
    page?: number
    pageSize?: number
    userId?: string
  } = {}) {
    const { page = 1, pageSize = 10, userId } = params
    
    let filtered = [...mockHealthData]
    
    if (userId) {
      filtered = filtered.filter(d => d.userId === userId)
    }
    
    return mockRequest(paginate(filtered, page, pageSize))
  },

  async getHealthStats() {
    return mockRequest(getHealthStats())
  },

  async getHealthRanking(type: 'sleep' | 'steps' | 'water' | 'mindfulness') {
    return mockRequest(getHealthRanking(type))
  },

  async getMembers(params: {
    page?: number
    pageSize?: number
    status?: string
  } = {}) {
    const { page = 1, pageSize = 10, status } = params
    
    let filtered = [...mockMembers]
    
    if (status) {
      filtered = filtered.filter(m => m.status === status)
    }
    
    return mockRequest(paginate(filtered, page, pageSize))
  },

  async getMemberStats() {
    return mockRequest(getMemberStats())
  }
}

export default mockApi
