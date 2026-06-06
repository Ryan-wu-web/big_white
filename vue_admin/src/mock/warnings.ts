import type { Warning } from '@/types'

const warningTypes = ['情绪异常', '高风险对话', '疲劳过度', '行为异常', '求助信号']
const warningLevels: ('high' | 'medium' | 'low')[] = ['high', 'medium', 'low']
const userNames = ['小明', '小红', '小华', '小李', '小王', '小刘']

function randomDateTime(daysAgo: number = 7): string {
  const now = new Date()
  const past = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000)
  const date = new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()))
  return date.toISOString().replace('T', ' ').substring(0, 16)
}

export function generateWarnings(count: number = 30): Warning[] {
  const warnings: Warning[] = []
  
  for (let i = 0; i < count; i++) {
    const levelRandom = Math.random()
    const level = levelRandom < 0.2 ? 'high' : levelRandom < 0.5 ? 'medium' : 'low'
    const isHandled = Math.random() > (level === 'high' ? 0.3 : level === 'medium' ? 0.5 : 0.7)
    
    warnings.push({
      id: (40001 + i).toString(),
      type: warningTypes[Math.floor(Math.random() * warningTypes.length)],
      level,
      userId: (10001 + Math.floor(Math.random() * 100)).toString(),
      userName: userNames[Math.floor(Math.random() * userNames.length)],
      title: `${warningTypes[Math.floor(Math.random() * warningTypes.length)]}预警`,
      description: level === 'high' 
        ? '检测到用户存在高风险情绪状态，建议立即关注'
        : level === 'medium'
        ? '用户情绪波动较大，建议适当关注'
        : '用户出现轻微异常，可保持观察',
      source: Math.random() > 0.5 ? '情绪检测' : '对话分析',
      sourceId: (Math.floor(Math.random() * 10000) + 1).toString(),
      isHandled,
      handledBy: isHandled ? '管理员' + (Math.floor(Math.random() * 5) + 1) : undefined,
      handledAt: isHandled ? randomDateTime(3) : undefined,
      handleNote: isHandled ? '已联系用户，情况稳定' : undefined,
      createdAt: randomDateTime(7)
    })
  }
  
  return warnings.sort((a, b) => {
    if (a.isHandled !== b.isHandled) return a.isHandled ? 1 : -1
    const levelOrder = { high: 0, medium: 1, low: 2 }
    return levelOrder[a.level] - levelOrder[b.level]
  })
}

export const mockWarnings = generateWarnings(30)

export function getWarningStats() {
  const total = mockWarnings.length
  const unhandled = mockWarnings.filter(w => !w.isHandled).length
  const highLevel = mockWarnings.filter(w => w.level === 'high' && !w.isHandled).length
  const mediumLevel = mockWarnings.filter(w => w.level === 'medium' && !w.isHandled).length
  const lowLevel = mockWarnings.filter(w => w.level === 'low' && !w.isHandled).length
  
  return {
    total,
    unhandled,
    highLevel,
    mediumLevel,
    lowLevel,
    handledRate: ((total - unhandled) / total * 100).toFixed(1)
  }
}

export default mockWarnings
