import type { TreeholeChat } from '@/types'

const topics = ['工作压力', '感情困扰', '学业焦虑', '人际关系', '自我认知', '家庭问题', '健康担忧', '未来迷茫']
const riskKeywords = ['想放弃', '没意思', '活著好累', '不想活了', '绝望', '崩溃', '撑不下去']

function randomDateTime(daysAgo: number = 30): string {
  const now = new Date()
  const past = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000)
  const date = new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()))
  return date.toISOString().replace('T', ' ').substring(0, 16)
}

const sampleMessages = [
  { role: 'user', content: '最近工作压力好大，感觉喘不过气来' },
  { role: 'assistant', content: '我理解你的感受，工作压力确实会让人感到窒息。能告诉我具体是什么让你感到压力最大吗？' },
  { role: 'user', content: '项目太多了，总是做不完，领导还一直催' },
  { role: 'assistant', content: '面对繁重的工作任务，感到焦虑是很正常的。有没有尝试过和领导沟通一下工作量的情况呢？' },
  { role: 'user', content: '不敢说，怕被认为能力不行' },
  { role: 'assistant', content: '这种担心我能理解。但适当的沟通其实是一种职业能力的体现，也许领导并不了解你的实际工作量。' }
]

const sampleMessages2 = [
  { role: 'user', content: '最近总是睡不好，一直在想很多事情' },
  { role: 'assistant', content: '睡眠问题确实会影响我们的情绪和状态。能分享一下你在想些什么吗？' },
  { role: 'user', content: '担心未来，不知道自己该往哪个方向走' },
  { role: 'assistant', content: '对未来的迷茫是很多人都会经历的。你现在最关心的是哪个方面呢？事业、感情还是其他？' }
]

const messageSets = [sampleMessages, sampleMessages2]

export function generateTreeholeChats(count: number = 50): TreeholeChat[] {
  const chats: TreeholeChat[] = []
  
  for (let i = 0; i < count; i++) {
    const hasRisk = Math.random() < 0.15
    const messages = messageSets[Math.floor(Math.random() * messageSets.length)]
    
    chats.push({
      id: (30001 + i).toString(),
      userId: (10001 + Math.floor(Math.random() * 100)).toString(),
      userName: '用户' + (Math.floor(Math.random() * 100) + 1),
      messages: messages.map((m, idx) => ({
        id: `${30001 + i}-${idx}`,
        role: m.role as 'user' | 'assistant',
        content: m.content,
        timestamp: randomDateTime(7)
      })),
      startTime: randomDateTime(7),
      endTime: randomDateTime(7),
      messageCount: messages.length,
      topic: topics[Math.floor(Math.random() * topics.length)],
      sentiment: hasRisk ? 'negative' : Math.random() > 0.5 ? 'neutral' : 'positive',
      hasRisk,
      riskKeywords: hasRisk ? [riskKeywords[Math.floor(Math.random() * riskKeywords.length)]] : [],
      isHandled: hasRisk ? Math.random() > 0.3 : true
    })
  }
  
  return chats.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
}

export const mockTreeholeChats = generateTreeholeChats(50)

export function getTopicDistribution() {
  const distribution: Record<string, number> = {}
  topics.forEach(t => distribution[t] = 0)
  
  mockTreeholeChats.forEach(chat => {
    distribution[chat.topic]++
  })
  
  return Object.entries(distribution)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

export function getHotKeywords() {
  const keywords = [
    { word: '压力', count: 156 },
    { word: '焦虑', count: 132 },
    { word: '迷茫', count: 98 },
    { word: '失眠', count: 87 },
    { word: '孤独', count: 76 },
    { word: '疲惫', count: 65 },
    { word: '担心', count: 54 },
    { word: '未来', count: 48 },
    { word: '工作', count: 45 },
    { word: '感情', count: 42 }
  ]
  return keywords
}

export default mockTreeholeChats
