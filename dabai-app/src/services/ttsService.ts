import { CapacitorHttp } from '@capacitor/core'

const SECRET_ID = import.meta.env.VITE_TTS_SECRET_ID || ''
const SECRET_KEY = import.meta.env.VITE_TTS_SECRET_KEY || ''
const API_ENDPOINT = 'https://tts.tencentcloudapi.com'
const SERVICE = 'tts'
const HOST = 'tts.tencentcloudapi.com'
const REGION = 'ap-guangzhou'
const ACTION = 'TextToVoice'
const VERSION = '2019-08-23'

// 语音音色选项
export interface VoiceOption {
  id: string
  name: string
  voiceType: number
  description: string
}

export const voiceOptions: VoiceOption[] = [
  {
    id: 'warm_female',
    name: '温暖女声',
    voiceType: 1001, // 腾讯云知音（温暖女声）
    description: '知性温柔的温暖女声'
  },
  {
    id: 'gentle_male',
    name: '阳光男声',
    voiceType: 1002, // 腾讯云云杰（阳光男声）
    description: '亲切自然的阳光男声'
  },
  {
    id: 'calm_female',
    name: '中性声音',
    voiceType: 1003, // 腾讯云云扬（中性声音）
    description: '平和治愈的中性声音'
  },
  {
    id: 'natural_female',
    name: '自然女声',
    voiceType: 1005001, // 腾讯云超自然大模型音色
    description: '超自然大模型女声，更逼真'
  },
  {
    id: 'natural_male',
    name: '自然男声',
    voiceType: 1005002, // 腾讯云超自然大模型音色
    description: '超自然大模型男声，更逼真'
  }
]

// TTS 设置接口
export interface TTSSettings {
  enabled: boolean
  autoPlay: boolean
  selectedVoiceId: string
  volume: number
  speed: number
}

// 默认设置
export const defaultTTSSettings: TTSSettings = {
  enabled: true,
  autoPlay: false,
  selectedVoiceId: 'warm_female',
  volume: 100, // 0-100
  speed: 50 // 0-100 (对应 API 的 0.5-2.0，50 表示正常语速 1.0)
}

// 语音缓存接口
interface VoiceCacheItem {
  text: string
  audioUrl: string
  timestamp: number
  voiceId: string
}

// 内存缓存（实际应用中可以使用 localStorage 或文件系统）
const voiceCache = new Map<string, VoiceCacheItem>()
const CACHE_EXPIRY = 1000 * 60 * 60 * 24 // 24 小时缓存

/**
 * 获取缓存的语音
 */
export const getCachedVoice = (text: string, voiceId: string): string | null => {
  const cacheKey = `${voiceId}:${text}`
  const cached = voiceCache.get(cacheKey)
  
  if (cached && Date.now() - cached.timestamp < CACHE_EXPIRY) {
    console.log('【TTS】使用缓存语音')
    return cached.audioUrl
  }
  
  return null
}

/**
 * 缓存语音
 */
export const cacheVoice = (text: string, audioUrl: string, voiceId: string) => {
  const cacheKey = `${voiceId}:${text}`
  voiceCache.set(cacheKey, {
    text,
    audioUrl,
    timestamp: Date.now(),
    voiceId
  })
  console.log('【TTS】缓存语音成功')
}

/**
 * HMAC-SHA256 计算
 */
const hmacSha256 = async (key: Uint8Array | string, message: string): Promise<Uint8Array> => {
  const encoder = new TextEncoder()
  const keyData = typeof key === 'string' ? encoder.encode(key) : key
  const messageData = encoder.encode(message)
  
  const keyBuffer = keyData.buffer.slice(0) as ArrayBuffer
  
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, messageData)
  return new Uint8Array(signature)
}

/**
 * SHA256 哈希计算
 */
const sha256 = async (data: string): Promise<string> => {
  const encoder = new TextEncoder()
  const dataData = encoder.encode(data)
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataData)
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * 生成签名
 */
const generateSignature = async (payload: string, timestamp: number): Promise<string> => {
  const date = new Date(timestamp * 1000).toISOString().split('T')[0]
  
  const httpRequestMethod = 'POST'
  const canonicalUri = '/'
  const canonicalQueryString = ''
  const canonicalHeaders = `content-type:application/json\nhost:${HOST.toLowerCase()}\nx-tc-action:${ACTION.toLowerCase()}\n`
  const signedHeaders = 'content-type;host;x-tc-action'
  const hashedRequestPayload = await sha256(payload)
  
  const canonicalRequest = [
    httpRequestMethod,
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    hashedRequestPayload
  ].join('\n')
  
  const algorithm = 'TC3-HMAC-SHA256'
  const credentialScope = `${date}/${SERVICE}/tc3_request`
  const hashedCanonicalRequest = await sha256(canonicalRequest)
  
  const stringToSign = [
    algorithm,
    timestamp.toString(),
    credentialScope,
    hashedCanonicalRequest
  ].join('\n')
  
  const secretDate = await hmacSha256(`TC3${SECRET_KEY}`, date)
  const secretService = await hmacSha256(secretDate, SERVICE)
  const secretSigning = await hmacSha256(secretService, 'tc3_request')
  const signatureArray = await hmacSha256(secretSigning, stringToSign)
  const signature = Array.from(signatureArray).map(b => b.toString(16).padStart(2, '0')).join('')
  
  const authorization = `${algorithm} Credential=${SECRET_ID}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
  
  return authorization
}

/**
 * 调用腾讯云 TTS API 生成语音
 */
export const generateVoice = async (text: string, voiceId: string = 'warm_female', speed: number = 1.0, volume: number = 1.0): Promise<string> => {
  console.log('【TTS】开始生成语音')
  console.log('【TTS】文本内容:', text)
  console.log('【TTS】音色选择:', voiceId)
  console.log('【TTS】语速:', speed)
  console.log('【TTS】音量:', volume)
  
  try {
    // 检查缓存
    const cachedUrl = getCachedVoice(text, voiceId)
    if (cachedUrl) {
      return cachedUrl
    }
    
    const timestamp = Math.floor(Date.now() / 1000)
    
    // 获取音色配置
    const voiceOption = voiceOptions.find(v => v.id === voiceId) || voiceOptions[0]
    
    const payloadObj = {
      Text: text,
      SessionId: `treehole-${Date.now()}`,
      VoiceType: voiceOption.voiceType,
      Speed: speed,
      Volume: volume,
      Codec: 'mp3',
      EnableSubtitle: false
    }
    
    const payloadStr = JSON.stringify(payloadObj)
    console.log('【TTS】语音请求 payload 长度:', payloadStr.length)
    
    const authorization = await generateSignature(payloadStr, timestamp)
    console.log('【TTS】签名生成成功')
    
    const headers = {
      'Content-Type': 'application/json',
      'Host': HOST,
      'X-TC-Action': ACTION,
      'X-TC-Version': VERSION,
      'X-TC-Timestamp': timestamp.toString(),
      'X-TC-Region': REGION,
      'Authorization': authorization
    }
    
    console.log('【TTS】发送 TTS API 请求')
    console.log('【TTS】请求头:', JSON.stringify(headers))
    
    const response = await CapacitorHttp.request({
      url: API_ENDPOINT,
      method: 'POST',
      headers: headers,
      data: payloadStr
    })
    
    console.log('【TTS】API 响应状态码:', response.status)
    
    if (response.status !== 200) {
      console.error('【TTS】HTTP 错误，状态码:', response.status)
      throw new Error(`HTTP 错误：${response.status}`)
    }
    
    let responseData = response.data
    
    if (typeof responseData === 'string') {
      try {
        responseData = JSON.parse(responseData)
      } catch (e) {
        console.error('【TTS】无法解析响应数据为 JSON:', responseData)
        throw new Error('API 响应格式错误')
      }
    }
    
    if (responseData?.Response?.Error) {
      const error = responseData.Response.Error
      console.error('【TTS】API 返回错误:', error)
      throw new Error(`API 错误：${error.Code} - ${error.Message}`)
    }
    
    if (!responseData?.Response?.Audio) {
      console.error('【TTS】响应格式错误:', responseData)
      throw new Error('API 响应格式错误，缺少 Audio 字段')
    }
    
    // 腾讯云 TTS 返回的是 Base64 编码的音频数据
    const audioBase64 = responseData.Response.Audio
    console.log('【TTS】音频 Base64 长度:', audioBase64.length)
    
    // 转换为可播放的 URL
    const audioUrl = `data:audio/mp3;base64,${audioBase64}`
    
    // 缓存语音
    cacheVoice(text, audioUrl, voiceId)
    
    console.log('【TTS】语音生成成功')
    return audioUrl
    
  } catch (error) {
    console.error('【TTS】语音生成失败:', error)
    throw error
  }
}

/**
 * 播放语音
 */
export const playVoiceAudio = (audioUrl: string): Promise<HTMLAudioElement> => {
  return new Promise((resolve, reject) => {
    const audio = new Audio(audioUrl)
    
    audio.oncanplaythrough = () => {
      console.log('【TTS】音频可以播放')
      resolve(audio)
    }
    
    audio.onerror = (error) => {
      console.error('【TTS】音频加载失败:', error)
      reject(error)
    }
    
    audio.load()
  })
}

/**
 * 获取 TTS 设置（从 localStorage）
 */
export const getTTSSettings = (): TTSSettings => {
  const stored = localStorage.getItem('treehole_tts_settings')
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch (e) {
      console.error('【TTS】读取设置失败:', e)
    }
  }
  return defaultTTSSettings
}

/**
 * 保存 TTS 设置到 localStorage
 */
export const saveTTSSettings = (settings: TTSSettings) => {
  localStorage.setItem('treehole_tts_settings', JSON.stringify(settings))
  console.log('【TTS】设置已保存:', settings)
}

/**
 * 清理语音缓存
 */
export const clearVoiceCache = () => {
  voiceCache.clear()
  console.log('【TTS】缓存已清理')
}
