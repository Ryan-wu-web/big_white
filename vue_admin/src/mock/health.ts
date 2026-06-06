import type { HealthData } from '@/types'

function randomDate(daysAgo: number = 30): string {
  const now = new Date()
  const past = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000)
  const date = new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()))
  return date.toISOString().split('T')[0]
}

export function generateHealthData(count: number = 100): HealthData[] {
  const data: HealthData[] = []
  
  for (let i = 0; i < count; i++) {
    data.push({
      id: (50001 + i).toString(),
      userId: (10001 + Math.floor(Math.random() * 100)).toString(),
      userName: '用户' + (Math.floor(Math.random() * 100) + 1),
      date: randomDate(30),
      sleepHours: parseFloat((5 + Math.random() * 4).toFixed(1)),
      sleepQuality: Math.floor(Math.random() * 40) + 60,
      steps: Math.floor(Math.random() * 15000) + 2000,
      waterGlasses: Math.floor(Math.random() * 12) + 2,
      mindfulnessMinutes: Math.floor(Math.random() * 60),
      restMinutes: Math.floor(Math.random() * 120) + 10,
      heartRate: Math.floor(Math.random() * 30) + 65
    })
  }
  
  return data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export const mockHealthData = generateHealthData(100)

export function getHealthStats() {
  const totalRecords = mockHealthData.length
  const avgSleep = (mockHealthData.reduce((sum, d) => sum + d.sleepHours, 0) / totalRecords).toFixed(1)
  const avgSteps = Math.round(mockHealthData.reduce((sum, d) => sum + d.steps, 0) / totalRecords)
  const avgWater = (mockHealthData.reduce((sum, d) => sum + d.waterGlasses, 0) / totalRecords).toFixed(1)
  const totalMindfulness = mockHealthData.reduce((sum, d) => sum + d.mindfulnessMinutes, 0)
  
  return {
    totalRecords,
    avgSleep,
    avgSteps,
    avgWater,
    totalMindfulness
  }
}

export function getHealthRanking(type: 'sleep' | 'steps' | 'water' | 'mindfulness') {
  const fieldMap = {
    sleep: 'sleepHours',
    steps: 'steps',
    water: 'waterGlasses',
    mindfulness: 'mindfulnessMinutes'
  }
  
  const field = fieldMap[type] as keyof HealthData
  
  const userTotals: Record<string, { userName: string; total: number }> = {}
  
  mockHealthData.forEach(d => {
    if (!userTotals[d.userId]) {
      userTotals[d.userId] = { userName: d.userName, total: 0 }
    }
    userTotals[d.userId].total += d[field] as number
  })
  
  return Object.entries(userTotals)
    .map(([userId, data]) => ({
      userId,
      userName: data.userName,
      value: type === 'sleep' || type === 'water' 
        ? parseFloat((data.total / 30).toFixed(1)) 
        : data.total
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10)
}

export default mockHealthData
