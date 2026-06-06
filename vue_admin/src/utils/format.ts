export function formatNumber(num: number | string): string {
  const n = typeof num === 'string' ? parseFloat(num) : num
  if (isNaN(n)) return '0'
  
  if (n >= 10000) {
    return (n / 10000).toFixed(1) + '万'
  }
  
  return n.toLocaleString()
}

export function formatPercent(num: number, decimals: number = 1): string {
  if (isNaN(num)) return '0%'
  return num.toFixed(decimals) + '%'
}

export function formatPhone(phone: string): string {
  if (!phone || phone.length < 7) return phone
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

export function formatDate(date: string | Date | number, format: string = 'YYYY-MM-DD'): string {
  const d = new Date(date)
  if (isNaN(d.getTime())) return ''
  
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  
  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

export function formatTime(date: string | Date | number): string {
  return formatDate(date, 'HH:mm')
}

export function formatDateTime(date: string | Date | number): string {
  return formatDate(date, 'YYYY-MM-DD HH:mm')
}

export function formatRelativeTime(date: string | Date | number): string {
  const now = Date.now()
  const time = new Date(date).getTime()
  const diff = now - time
  
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前'
  if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前'
  if (diff < 604800000) return Math.floor(diff / 86400000) + '天前'
  if (diff < 2592000000) return Math.floor(diff / 604800000) + '周前'
  
  return formatDate(date)
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}分钟`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (mins === 0) return `${hours}小时`
  return `${hours}小时${mins}分钟`
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const k = 1024
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + units[i]
}

export function getTrendClass(value: number): string {
  if (value > 0) return 'trend-up'
  if (value < 0) return 'trend-down'
  return 'trend-stable'
}

export function getTrendText(value: number): string {
  if (value > 0) return `↑ ${value}%`
  if (value < 0) return `↓ ${Math.abs(value)}%`
  return '→ 持平'
}

export function getFatigueColor(level: number): string {
  if (level < 40) return '#6BCB77'
  if (level < 70) return '#FFD93D'
  return '#FF8A80'
}

export function getFatigueText(level: number): string {
  if (level < 30) return '精力充沛'
  if (level < 50) return '轻微疲劳'
  if (level < 70) return '中度疲劳'
  if (level < 85) return '高度疲劳'
  return '极度疲劳'
}

export function getRiskLevelClass(level: string): string {
  const classes: Record<string, string> = {
    low: 'risk-low',
    medium: 'risk-medium',
    high: 'risk-high'
  }
  return classes[level] || 'risk-low'
}

export function getRiskLevelText(level: string): string {
  const texts: Record<string, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险'
  }
  return texts[level] || '未知'
}

export function getEmotionColor(emotion: string): string {
  const colors: Record<string, string> = {
    '快乐': '#6BCB77',
    '平静': '#FFD93D',
    '悲伤': '#6C9BD1',
    '焦虑': '#E291C1',
    '疲惫': '#B39DDB',
    '愤怒': '#FF8A80'
  }
  return colors[emotion] || '#6B7280'
}

export function getEmotionEmoji(emotion: string): string {
  const emojis: Record<string, string> = {
    '快乐': '😊',
    '平静': '😌',
    '悲伤': '😢',
    '焦虑': '😰',
    '疲惫': '😴',
    '愤怒': '😠'
  }
  return emojis[emotion] || '😐'
}

export default {
  formatNumber,
  formatPercent,
  formatPhone,
  formatDate,
  formatTime,
  formatDateTime,
  formatRelativeTime,
  formatDuration,
  formatFileSize,
  getTrendClass,
  getTrendText,
  getFatigueColor,
  getFatigueText,
  getRiskLevelClass,
  getRiskLevelText,
  getEmotionColor,
  getEmotionEmoji
}
