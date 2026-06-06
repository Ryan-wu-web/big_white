import type { Member } from '@/types'

function randomDate(start: Date, end: Date): string {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
  return date.toISOString().split('T')[0]
}

function randomDateTime(daysAgo: number = 365): string {
  const now = new Date()
  const past = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000)
  const date = new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()))
  return date.toISOString().replace('T', ' ').substring(0, 16)
}

const memberTypes = ['月度会员', '季度会员', '年度会员', '终身会员']
const memberPrices: Record<string, number> = {
  '月度会员': 29,
  '季度会员': 79,
  '年度会员': 199,
  '终身会员': 499
}

export function generateMembers(count: number = 30): Member[] {
  const members: Member[] = []
  const now = new Date()
  
  for (let i = 0; i < count; i++) {
    const memberType = memberTypes[Math.floor(Math.random() * memberTypes.length)]
    const registerDate = new Date(now.getTime() - Math.random() * 365 * 24 * 60 * 60 * 1000)
    const expireDate = new Date(registerDate.getTime() + (memberType === '月度会员' ? 30 : memberType === '季度会员' ? 90 : memberType === '年度会员' ? 365 : 3650) * 24 * 60 * 60 * 1000)
    const isExpired = expireDate < now
    const daysUntilExpire = Math.max(0, Math.ceil((expireDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)))
    
    members.push({
      id: (60001 + i).toString(),
      userId: (10001 + i).toString(),
      userName: '用户' + (i + 1),
      phone: '138****' + (1000 + i).toString().slice(-4),
      memberType,
      memberPrice: memberPrices[memberType],
      registerTime: randomDateTime(365),
      expireAt: expireDate.toISOString().split('T')[0],
      isExpired,
      daysUntilExpire,
      autoRenew: Math.random() > 0.6,
      totalSpent: memberPrices[memberType] * (1 + Math.floor(Math.random() * 3)),
      status: isExpired ? 'expired' : daysUntilExpire < 7 ? 'expiring' : 'active'
    })
  }
  
  return members.sort((a, b) => new Date(b.registerTime).getTime() - new Date(a.registerTime).getTime())
}

export const mockMembers = generateMembers(30)

export function getMemberStats() {
  const total = mockMembers.length
  const active = mockMembers.filter(m => m.status === 'active').length
  const expiring = mockMembers.filter(m => m.status === 'expiring').length
  const expired = mockMembers.filter(m => m.status === 'expired').length
  const totalRevenue = mockMembers.reduce((sum, m) => sum + m.totalSpent, 0)
  const autoRenewCount = mockMembers.filter(m => m.autoRenew).length
  
  return {
    total,
    active,
    expiring,
    expired,
    totalRevenue,
    autoRenewCount,
    autoRenewRate: ((autoRenewCount / total) * 100).toFixed(1)
  }
}

export default mockMembers
