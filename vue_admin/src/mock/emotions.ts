import type { EmotionRecord } from '@/types'

const emotions = ['快乐', '平静', '悲伤', '焦虑', '疲惫', '愤怒']
const emotionEmojis: Record<string, string> = {
  '快乐': '😊', '平静': '😌', '悲伤': '😢', '焦虑': '😰', '疲惫': '😴', '愤怒': '😠'
}

function randomDateTime(daysAgo: number = 30): string {
  const now = new Date()
  const past = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000)
  const date = new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()))
  return date.toISOString().replace('T', ' ').substring(0, 16)
}

export function generateEmotionRecords(count: number = 200): EmotionRecord[] {
  const records: EmotionRecord[] = []
  
  const emotionWeights = [0.35, 0.25, 0.15, 0.12, 0.08, 0.05]
  
  for (let i = 0; i < count; i++) {
    let random = Math.random()
    let emotionIndex = 0
    for (let j = 0; j < emotionWeights.length; j++) {
      random -= emotionWeights[j]
      if (random <= 0) {
        emotionIndex = j
        break
      }
    }
    
    const emotion = emotions[emotionIndex]
    
    records.push({
      id: (20001 + i).toString(),
      userId: (10001 + Math.floor(Math.random() * 100)).toString(),
      userName: '用户' + (Math.floor(Math.random() * 100) + 1),
      emotion,
      emotionEmoji: emotionEmojis[emotion],
      fatigueLevel: Math.floor(Math.random() * 100),
      confidence: parseFloat((0.7 + Math.random() * 0.29).toFixed(2)),
      isAutoDetected: Math.random() > 0.3,
      timestamp: randomDateTime(30),
      source: Math.random() > 0.5 ? '首页检测' : '对话分析'
    })
  }
  
  return records.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

export const mockEmotionRecords = generateEmotionRecords(200)

export function getEmotionDistribution() {
  const distribution: Record<string, number> = {}
  emotions.forEach(e => distribution[e] = 0)
  
  mockEmotionRecords.forEach(record => {
    distribution[record.emotion]++
  })
  
  return Object.entries(distribution).map(([name, value]) => ({
    name,
    value,
    emoji: emotionEmojis[name]
  }))
}

export function getFatigueTrend(days: number = 7) {
  const trend = []
  const now = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    const dateStr = date.toISOString().split('T')[0]
    
    const dayRecords = mockEmotionRecords.filter(r => r.timestamp.startsWith(dateStr))
    const avgFatigue = dayRecords.length > 0
      ? Math.round(dayRecords.reduce((sum, r) => sum + r.fatigueLevel, 0) / dayRecords.length)
      : Math.floor(Math.random() * 60) + 20
    
    trend.push({
      date: dateStr,
      avgFatigue,
      count: dayRecords.length || Math.floor(Math.random() * 30) + 10
    })
  }
  
  return trend
}

export default mockEmotionRecords
