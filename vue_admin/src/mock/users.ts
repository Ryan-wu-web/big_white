import type { User } from '@/types'

const emotions = ['快乐', '平静', '悲伤', '焦虑', '疲惫', '愤怒']
const emotionEmojis: Record<string, string> = {
  '快乐': '😊', '平静': '😌', '悲伤': '😢', '焦虑': '😰', '疲惫': '😴', '愤怒': '😠'
}
const riskLevels: ('low' | 'medium' | 'high')[] = ['low', 'medium', 'high']
const statuses: ('active' | 'inactive' | 'banned')[] = ['active', 'inactive', 'banned']

const firstNames = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '高', '林', '罗']
const lastNames = ['伟', '芳', '娜', '秀英', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '娟', '涛', '明', '超', '秀兰', '霞']

function randomName(): string {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
  const secondLastName = Math.random() > 0.5 ? lastNames[Math.floor(Math.random() * lastNames.length)] : ''
  return firstName + lastName + secondLastName
}

function randomPhone(): string {
  const prefixes = ['138', '139', '150', '151', '152', '158', '159', '186', '187', '188', '189']
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
  const suffix = Math.floor(Math.random() * 100000000).toString().padStart(8, '0')
  return prefix + suffix
}

function randomDate(start: Date, end: Date): string {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
  return date.toISOString().split('T')[0]
}

function randomDateTime(start: Date, end: Date): string {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
  return date.toISOString().replace('T', ' ').substring(0, 16)
}

export function generateUsers(count: number = 100): User[] {
  const users: User[] = []
  const now = new Date()
  const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
  
  for (let i = 0; i < count; i++) {
    const emotion = emotions[Math.floor(Math.random() * emotions.length)]
    const riskRandom = Math.random()
    const riskLevel = riskRandom < 0.1 ? 'high' : riskRandom < 0.3 ? 'medium' : 'low'
    const statusRandom = Math.random()
    const status = statusRandom < 0.85 ? 'active' : statusRandom < 0.95 ? 'inactive' : 'banned'
    
    users.push({
      id: (10001 + i).toString(),
      name: randomName(),
      phone: randomPhone(),
      avatar: emotionEmojis[emotion],
      gender: Math.random() > 0.4 ? '女' : '男',
      age: Math.floor(Math.random() * 40) + 18,
      emotion,
      fatigueLevel: Math.floor(Math.random() * 100),
      isMember: Math.random() > 0.7,
      memberExpireAt: Math.random() > 0.7 ? randomDate(now, new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000)) : undefined,
      registerTime: randomDate(yearAgo, now),
      lastLoginTime: randomDateTime(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), now),
      status,
      riskLevel,
      totalSessions: Math.floor(Math.random() * 200) + 1,
      totalEmotionChecks: Math.floor(Math.random() * 500) + 10,
      totalTreeholeChats: Math.floor(Math.random() * 100) + 1,
      totalRestMinutes: Math.floor(Math.random() * 5000) + 100
    })
  }
  
  return users
}

export const mockUsers = generateUsers(100)

export default mockUsers
