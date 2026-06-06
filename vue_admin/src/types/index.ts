// 用户相关类型
export interface User {
  id: string
  phone: string
  name: string
  avatar: string
  isMember: boolean
  memberExpiry?: string
  registerTime: string
  lastLoginTime: string
  status: 'active' | 'inactive' | 'banned'
}

export interface UserDetail extends User {
  emotionProfile: EmotionProfile
  healthData: HealthData
  stats: UserStats
  recentRecords: MoodRecord[]
  riskLevel: 'low' | 'medium' | 'high'
  riskFactors: string[]
}

export interface UserStats {
  consecutiveDays: number
  totalMinutes: number
  moodRecords: number
  chatSessions: number
}

// 情绪相关类型
export interface MoodRecord {
  id: string
  timestamp: number
  time: string
  emotion: string
  emotionEmoji: string
  fatigueLevel: number
  confidence: number
  suggestion: string
  diary?: string
  tags?: string[]
  isAutoDetected?: boolean
}

export interface EmotionProfile {
  dominantEmotion: string
  dominantEmotionEmoji: string
  averageFatigue: number
  stability: 'high' | 'medium' | 'low'
  emotionDistribution: EmotionDistribution[]
}

export interface EmotionDistribution {
  emotion: string
  count: number
  percentage: number
  color: string
}

export interface EmotionTrend {
  date: string
  emotion: string
  emotionScore: number
  fatigueLevel: number
  count: number
}

// 健康数据类型
export interface HealthData {
  sleep: number
  steps: number
  water: number
  mindfulness: number
}

// 树洞相关类型
export interface ChatSession {
  id: string
  userId: string
  userName: string
  startTime: string
  duration: number
  emotionBefore: string
  emotionAfter: string
  messageCount: number
  riskLevel: 'low' | 'medium' | 'high'
  keywords: string[]
}

export interface ChatMessage {
  id: string
  sessionId: string
  type: 'user' | 'ai'
  content: string
  time: string
}

// 预警相关类型
export interface Warning {
  id: string
  type: 'high_risk' | 'medium_risk' | 'sensitive_content' | 'system'
  level: 'high' | 'medium' | 'low'
  userId: string
  userName: string
  triggerCondition: string
  currentState: string
  createTime: string
  status: 'pending' | 'processed' | 'ignored'
  handler?: string
  handleTime?: string
  note?: string
}

// 统计数据类型
export interface DashboardStats {
  todayActive: number
  todayActiveTrend: number
  positiveEmotionRate: number
  positiveEmotionTrend: number
  todayChatSessions: number
  chatSessionsTrend: number
  memberConversionRate: number
  memberConversionTrend: number
}

export interface TrendData {
  date: string
  value: number
}

export interface FeatureUsage {
  name: string
  usage: number
  percentage: number
}

// 会员相关类型
export interface Member {
  id: string
  userId: string
  userName: string
  memberType: 'basic' | 'premium' | 'vip'
  startTime: string
  expiryTime: string
  status: 'active' | 'expired' | 'cancelled'
  autoRenew: boolean
}

// 系统设置类型
export interface AdminUser {
  id: string
  username: string
  name: string
  role: 'super_admin' | 'admin' | 'viewer'
  createTime: string
  lastLoginTime: string
  status: 'active' | 'inactive'
}

export interface OperationLog {
  id: string
  adminId: string
  adminName: string
  action: string
  target: string
  detail: string
  ip: string
  time: string
}

// 表格查询参数
export interface PageParams {
  page: number
  pageSize: number
}

export interface UserQueryParams extends PageParams {
  keyword?: string
  memberStatus?: string
  riskLevel?: string
  registerTimeStart?: string
  registerTimeEnd?: string
}

export interface ChatQueryParams extends PageParams {
  keyword?: string
  timeStart?: string
  timeEnd?: string
  emotionType?: string
  riskLevel?: string
}

export interface WarningQueryParams extends PageParams {
  type?: string
  level?: string
  status?: string
  timeStart?: string
  timeEnd?: string
}

// API响应类型
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}
