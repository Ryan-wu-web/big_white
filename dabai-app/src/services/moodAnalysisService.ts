import type { MoodRecord, EmotionTrend, EmotionDistribution, MoodReminder, PersonalizedSuggestion } from '../types'

// 情绪分数映射（用于趋势图）
const emotionScoreMap: Record<string, number> = {
  '开心': 5,
  '兴奋': 5,
  '愉悦': 4,
  '满足': 4,
  '惊喜': 4,
  '平静': 3,
  '放松': 3,
  '专注': 3,
  '思考': 3,
  '疲惫': 2,
  '困倦': 2,
  '困惑': 2,
  '焦虑': 1,
  '紧张': 1,
  '担忧': 1,
  '悲伤': 1,
  '难过': 1,
  '沮丧': 1,
  '愤怒': 1,
  '生气': 1,
  '惊讶': 3
}

// 情绪颜色映射
const emotionColorMap: Record<string, string> = {
  '开心': '#FFB74D',
  '兴奋': '#FF9800',
  '愉悦': '#FFA726',
  '满足': '#FFCC80',
  '惊喜': '#FFC107',
  '平静': '#81C784',
  '放松': '#66BB6A',
  '专注': '#4CAF50',
  '思考': '#43A047',
  '疲惫': '#90A4AE',
  '困倦': '#78909C',
  '困惑': '#607D8B',
  '焦虑': '#EF5350',
  '紧张': '#E53935',
  '担忧': '#D32F2F',
  '悲伤': '#5C6BC0',
  '难过': '#5E35B1',
  '沮丧': '#7E57C2',
  '愤怒': '#F44336',
  '生气': '#E91E63',
  '惊讶': '#FF7043'
}

// 获取情绪趋势数据（过去7天）
export const getEmotionTrend = (days: number = 7): EmotionTrend[] => {
  const history = getMoodHistory()
  const result: EmotionTrend[] = []
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const dateStr = date.toLocaleDateString()
    
    const dayRecords = history.filter(record => {
      const recordDate = new Date(record.timestamp)
      return recordDate.toLocaleDateString() === dateStr
    })
    
    if (dayRecords.length > 0) {
      const avgScore = dayRecords.reduce((sum, r) => {
        return sum + (emotionScoreMap[r.emotion] || 3)
      }, 0) / dayRecords.length
      
      const avgFatigue = dayRecords.reduce((sum, r) => sum + r.fatigue_level, 0) / dayRecords.length
      
      const emotionCounts: Record<string, number> = {}
      dayRecords.forEach(r => {
        emotionCounts[r.emotion] = (emotionCounts[r.emotion] || 0) + 1
      })
      
      const dominantEmotion = Object.entries(emotionCounts)
        .sort((a, b) => b[1] - a[1])[0][0]
      
      result.push({
        date: dateStr,
        emotion: dominantEmotion,
        emotionScore: Math.round(avgScore * 20),
        fatigueLevel: Math.round(avgFatigue),
        count: dayRecords.length
      })
    }
  }
  
  return result
}

// 获取情绪分布数据
export const getEmotionDistribution = (days: number = 7): EmotionDistribution[] => {
  const history = getMoodHistory()
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)
  
  const recentHistory = history.filter(record => {
    const recordDate = new Date(record.timestamp)
    return recordDate >= cutoffDate
  })
  
  if (recentHistory.length === 0) {
    return []
  }
  
  const emotionCounts: Record<string, number> = {}
  recentHistory.forEach(record => {
    emotionCounts[record.emotion] = (emotionCounts[record.emotion] || 0) + 1
  })
  
  const result: EmotionDistribution[] = Object.entries(emotionCounts)
    .map(([emotion, count]) => ({
      emotion,
      count,
      percentage: Math.round((count / recentHistory.length) * 100),
      color: emotionColorMap[emotion] || '#9E9E9E'
    }))
    .sort((a, b) => b.count - a.count)
  
  return result
}

// 智能提醒生成
export const generateSmartReminders = (): MoodReminder[] => {
  const history = getMoodHistory()
  const reminders: MoodReminder[] = []
  
  if (history.length < 3) {
    return reminders
  }
  
  // 检查疲劳趋势
  const recentRecords = history.slice(0, 5)
  const avgFatigue = recentRecords.reduce((sum, r) => sum + r.fatigue_level, 0) / recentRecords.length
  
  if (avgFatigue > 70) {
    reminders.push({
      id: `fatigue_${Date.now()}`,
      type: 'fatigue',
      message: '检测到您最近疲劳度较高，建议适当休息，保证充足睡眠。',
      timestamp: Date.now(),
      read: false
    })
  }
  
  // 检查负面情绪趋势
  const negativeEmotions = ['焦虑', '紧张', '担忧', '悲伤', '难过', '沮丧', '愤怒', '生气']
  const recentNegativeCount = recentRecords.filter(r => negativeEmotions.includes(r.emotion)).length
  
  if (recentNegativeCount >= 3) {
    reminders.push({
      id: `negative_${Date.now()}`,
      type: 'negative_emotion',
      message: '注意到您最近情绪状态不太理想，建议尝试放松活动或与朋友交流。',
      timestamp: Date.now(),
      read: false
    })
  }
  
  // 检查积极情绪连续性
  const positiveEmotions = ['开心', '兴奋', '愉悦', '满足', '惊喜']
  const recentPositiveCount = recentRecords.filter(r => positiveEmotions.includes(r.emotion)).length
  
  if (recentPositiveCount >= 4) {
    reminders.push({
      id: `positive_${Date.now()}`,
      type: 'positive_streak',
      message: '太棒了！您最近情绪状态很好，继续保持积极的心态！',
      timestamp: Date.now(),
      read: false
    })
  }
  
  return reminders
}

// 个性化建议生成
export const getPersonalizedSuggestions = (emotion: string): PersonalizedSuggestion => {
  const suggestionsMap: Record<string, PersonalizedSuggestion> = {
    '开心': {
      emotion: '开心',
      suggestions: [
        '保持这份好心情，与朋友分享快乐',
        '记录下让你开心的事情',
        '尝试新事物，延续积极状态'
      ],
      activities: ['户外运动', '社交活动', '学习新技能'],
      music: ['欢快音乐', '流行歌曲']
    },
    '平静': {
      emotion: '平静',
      suggestions: [
        '这是一个很好的状态，适合专注工作',
        '可以尝试冥想，保持内心宁静',
        '阅读一本好书，享受宁静时光'
      ],
      activities: ['阅读', '冥想', '写作', '整理'],
      music: ['轻音乐', '古典音乐', '自然声音']
    },
    '疲惫': {
      emotion: '疲惫',
      suggestions: [
        '建议休息15-30分钟，闭目养神',
        '适当补充水分和营养',
        '避免高强度工作，优先处理重要事务'
      ],
      activities: ['小憩', '散步', '拉伸运动', '深呼吸'],
      music: ['舒缓音乐', '白噪音']
    },
    '焦虑': {
      emotion: '焦虑',
      suggestions: [
        '尝试深呼吸练习：吸气4秒，屏息7秒，呼气8秒',
        '写下让你焦虑的事情，逐一分析',
        '与信任的朋友或家人交流'
      ],
      activities: ['深呼吸', '冥想', '散步', '瑜伽'],
      music: ['冥想音乐', '钢琴曲', '自然声音']
    },
    '愤怒': {
      emotion: '愤怒',
      suggestions: [
        '先离开让你愤怒的环境，冷静5分钟',
        '尝试运动释放情绪',
        '思考愤怒的根源，寻找解决方案'
      ],
      activities: ['跑步', '拳击', '深呼吸', '听音乐'],
      music: ['摇滚音乐', '运动音乐']
    },
    '悲伤': {
      emotion: '悲伤',
      suggestions: [
        '允许自己感受悲伤，这是正常的情绪',
        '与朋友或家人倾诉',
        '做一些让你感到安慰的事情'
      ],
      activities: ['看电影', '听音乐', '散步', '与朋友聊天'],
      music: ['治愈音乐', '温暖歌曲']
    },
    '惊讶': {
      emotion: '惊讶',
      suggestions: [
        '思考是什么让你感到惊讶',
        '记录这个特殊时刻',
        '如果是好消息，可以与朋友分享'
      ],
      activities: ['记录', '分享', '思考'],
      music: ['轻松音乐']
    }
  }
  
  return suggestionsMap[emotion] || {
    emotion,
    suggestions: ['保持良好的心态', '注意休息', '适当运动'],
    activities: ['散步', '阅读', '听音乐'],
    music: ['轻音乐']
  }
}

// 保存情绪日记
export const saveMoodDiary = (recordId: string, diary: string, tags: string[], triggers: string[]): void => {
  const history = getMoodHistory()
  const recordIndex = history.findIndex(r => r.id === recordId)
  
  if (recordIndex !== -1) {
    history[recordIndex] = {
      ...history[recordIndex],
      diary,
      tags,
      triggers
    }
    localStorage.setItem('mood_history', JSON.stringify(history))
  }
}

// 获取历史记录
const getMoodHistory = (): MoodRecord[] => {
  try {
    const history = localStorage.getItem('mood_history')
    return history ? JSON.parse(history) : []
  } catch (error) {
    console.error('【大白】获取历史记录失败:', error)
    return []
  }
}

// 获取提醒列表
export const getReminders = (): MoodReminder[] => {
  try {
    const reminders = localStorage.getItem('mood_reminders')
    return reminders ? JSON.parse(reminders) : []
  } catch (error) {
    console.error('【大白】获取提醒失败:', error)
    return []
  }
}

// 保存提醒
export const saveReminders = (reminders: MoodReminder[]): void => {
  try {
    localStorage.setItem('mood_reminders', JSON.stringify(reminders))
  } catch (error) {
    console.error('【大白】保存提醒失败:', error)
  }
}

// 标记提醒为已读
export const markReminderAsRead = (reminderId: string): void => {
  const reminders = getReminders()
  const index = reminders.findIndex(r => r.id === reminderId)
  if (index !== -1) {
    reminders[index].read = true
    saveReminders(reminders)
  }
}

// 检查是否需要显示提醒
export const shouldShowReminder = (): boolean => {
  const lastReminderTime = localStorage.getItem('last_reminder_time')
  if (!lastReminderTime) return true
  
  const lastTime = parseInt(lastReminderTime)
  const now = Date.now()
  const hoursPassed = (now - lastTime) / (1000 * 60 * 60)
  
  return hoursPassed >= 4
}

// 更新提醒时间
export const updateReminderTime = (): void => {
  localStorage.setItem('last_reminder_time', Date.now().toString())
}
