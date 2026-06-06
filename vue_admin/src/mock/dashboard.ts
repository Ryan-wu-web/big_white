import mockUsers from './users'
import mockEmotionRecords, { getEmotionDistribution, getFatigueTrend } from './emotions'
import mockTreeholeChats, { getTopicDistribution, getHotKeywords } from './treehole'
import mockWarnings, { getWarningStats } from './warnings'
import mockHealthData, { getHealthStats } from './health'
import mockMembers, { getMemberStats } from './members'

export function getDashboardStats() {
  const now = new Date()
  const today = now.toISOString().split('T')[0]
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  
  const totalUsers = mockUsers.length
  const activeUsers = mockUsers.filter(u => u.status === 'active').length
  const newUsersToday = Math.floor(Math.random() * 20) + 5
  const newUsersWeek = Math.floor(Math.random() * 100) + 30
  
  const memberCount = mockUsers.filter(u => u.isMember).length
  const memberRate = ((memberCount / totalUsers) * 100).toFixed(1)
  
  const highRiskUsers = mockUsers.filter(u => u.riskLevel === 'high').length
  const mediumRiskUsers = mockUsers.filter(u => u.riskLevel === 'medium').length
  
  const warningStats = getWarningStats()
  const emotionDistribution = getEmotionDistribution()
  const fatigueTrend = getFatigueTrend(7)
  
  return {
    users: {
      total: totalUsers,
      active: activeUsers,
      newToday: newUsersToday,
      newWeek: newUsersWeek,
      growthRate: parseFloat((Math.random() * 10 + 5).toFixed(1))
    },
    members: {
      total: memberCount,
      rate: parseFloat(memberRate),
      revenue: Math.floor(Math.random() * 50000) + 10000
    },
    emotions: {
      totalChecks: mockEmotionRecords.length,
      todayChecks: Math.floor(Math.random() * 100) + 50,
      distribution: emotionDistribution
    },
    treehole: {
      totalChats: mockTreeholeChats.length,
      todayChats: Math.floor(Math.random() * 30) + 10,
      avgMessages: Math.round(mockTreeholeChats.reduce((sum, c) => sum + c.messageCount, 0) / mockTreeholeChats.length)
    },
    warnings: {
      total: warningStats.total,
      unhandled: warningStats.unhandled,
      highLevel: warningStats.highLevel,
      handledRate: parseFloat(warningStats.handledRate)
    },
    risks: {
      high: highRiskUsers,
      medium: mediumRiskUsers,
      low: totalUsers - highRiskUsers - mediumRiskUsers
    },
    fatigue: {
      avgLevel: Math.round(mockUsers.reduce((sum, u) => sum + u.fatigueLevel, 0) / totalUsers),
      trend: fatigueTrend
    },
    health: getHealthStats(),
    features: [
      { name: '情绪检测', icon: '😊', users: Math.floor(totalUsers * 0.85), growth: 12 },
      { name: '树洞对话', icon: '🌳', users: Math.floor(totalUsers * 0.72), growth: 8 },
      { name: '小憩时光', icon: '🌙', users: Math.floor(totalUsers * 0.65), growth: 15 },
      { name: '健康记录', icon: '❤️', users: Math.floor(totalUsers * 0.45), growth: 20 }
    ]
  }
}

export function getUserGrowthTrend(days: number = 7) {
  const trend = []
  const now = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    trend.push({
      date: date.toISOString().split('T')[0],
      newUsers: Math.floor(Math.random() * 30) + 10,
      activeUsers: Math.floor(Math.random() * 200) + 100,
      totalUsers: 1000 + (days - i) * 15
    })
  }
  
  return trend
}

export default {
  getDashboardStats,
  getUserGrowthTrend
}
