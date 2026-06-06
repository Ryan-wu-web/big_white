import type { MoodRecord } from '../types'
import { CapacitorHttp } from '@capacitor/core'

const SECRET_ID = import.meta.env.VITE_AI_SECRET_ID || ''
const SECRET_KEY = import.meta.env.VITE_AI_SECRET_KEY || ''
const API_ENDPOINT = 'https://hunyuan.tencentcloudapi.com'
const SERVICE = 'hunyuan'
const HOST = 'hunyuan.tencentcloudapi.com'
const REGION = 'ap-guangzhou'
const ACTION = 'ChatCompletions'
const VERSION = '2023-09-01'

export interface EmotionAnalysisResult {
  emotion: string
  emotion_emoji: string
  fatigue_level: number
  confidence: number
  suggestion: string
  emotion_intensity?: number // 情绪强度 0-100
}

// Emoji映射表 - 将文本格式转换为标准emoji
const emojiMap: Record<string, string> = {
  ':smile:': '😊',
  ':happy:': '😄',
  ':joy:': '😂',
  ':neutral:': '😐',
  ':calm:': '😌',
  ':sad:': '😢',
  ':cry:': '😭',
  ':angry:': '😠',
  ':rage:': '😡',
  ':tired:': '😴',
  ':sleepy:': '😪',
  ':worried:': '😟',
  ':anxious:': '😰',
  ':fear:': '😨',
  ':surprised:': '😲',
  ':shocked:': '😱',
  ':confused:': '😕',
  ':thinking:': '🤔',
  ':relieved:': '😌',
  ':relaxed:': '😎',
  ':excited:': '🤩',
  ':grinning:': '😀',
  ':slight_smile:': '🙂',
  ':expressionless:': '😑',
  ':unamused:': '😒',
  ':disappointed:': '😞',
  ':pensive:': '😔',
  ':confounded:': '😖',
  ':tired_face:': '😫',
  ':weary:': '😩',
  ':sleeping:': '😴',
  ':dizzy:': '😵',
  ':sunglasses:': '😎',
  ':nerd:': '🤓',
  ':neutral_face:': '😐',
  ':grimacing:': '😬',
  ':open_mouth:': '😮',
  ':hushed:': '😯',
  ':astonished:': '😲',
  ':flushed:': '😳',
  ':frowning:': '😦',
  ':anguished:': '😧',
  ':fearful:': '😨',
  ':cold_sweat:': '😰',
  ':persevere:': '😣',
  ':triumph:': '😤',
  ':sob:': '😭',
  ':joyful:': '😂',
  ':grin:': '😁',
  ':wink:': '😉',
  ':blush:': '😊',
  ':yum:': '😋',
  ':relieved_face:': '😌',
  ':heart_eyes:': '😍',
  ':sunglasses_face:': '😎',
  ':smirk:': '😏',
  ':expressionless_face:': '😑',
  ':confused_face:': '😕',
  ':kissing:': '😗',
  ':kissing_heart:': '😘',
  ':kissing_smiling_eyes:': '😙',
  ':stuck_out_tongue:': '😛',
  ':stuck_out_tongue_winking_eye:': '😜',
  ':stuck_out_tongue_closed_eyes:': '😝',
  ':disappointed_face:': '😞',
  ':worried_face:': '😟',
  ':angry_face:': '😠',
  ':pouting_face:': '😡',
  ':crying_face:': '😢',
  ':persevering_face:': '😣',
  ':triumph_face:': '😤',
  ':disappointed_but_relieved_face:': '😥',
  ':frowning_face:': '😦',
  ':anguished_face:': '😧',
  ':fearful_face:': '😨',
  ':weary_face:': '😩',
  ':sleepy_face:': '😪',
  ':grimacing_face:': '😬',
  ':open_mouth_face:': '😮',
  ':hushed_face:': '😯',
  ':cold_sweat_face:': '😰',
  ':scream:': '😱',
  ':astonished_face:': '😲',
  ':flushed_face:': '😳',
  ':sleeping_face:': '😴',
  ':dizzy_face:': '😵',
  ':face_without_mouth:': '😶',
  ':mask:': '😷',
  ':smile_cat:': '😸',
  ':joy_cat:': '😹',
  ':smiley_cat:': '😺',
  ':heart_eyes_cat:': '😻',
  ':smirk_cat:': '😼',
  ':kissing_cat:': '😽',
  ':pouting_cat:': '😾',
  ':crying_cat_face:': '😿',
  ':scream_cat:': '🙀',
  ':no_good:': '🙅',
  ':ok_woman:': '🙆',
  ':bow:': '🙇',
  ':see_no_evil:': '🙈',
  ':hear_no_evil:': '🙉',
  ':speak_no_evil:': '🙊',
  ':raising_hand:': '🙋',
  ':raised_hands:': '🙌',
  ':person_frowning:': '🙍',
  ':person_with_pouting_face:': '🙎',
  ':pray:': '🙏'
}

// 根据情绪类型获取对应的emoji
const getEmojiByEmotion = (emotion: string): string => {
  const emotionMap: Record<string, string> = {
    '开心': '😄',
    '快乐': '😊',
    '高兴': '😃',
    '愉快': '😊',
    '兴奋': '🤩',
    '满足': '😌',
    '惊喜': '😲',
    '平静': '😌',
    '冷静': '😌',
    '放松': '😎',
    '安宁': '😌',
    '专注': '🧐',
    '思考': '🤔',
    '疲惫': '😴',
    '疲倦': '😪',
    '累': '😫',
    '困倦': '😪',
    '焦虑': '😰',
    '担心': '😟',
    '紧张': '😰',
    '不安': '😰',
    '愤怒': '😠',
    '生气': '😡',
    '恼火': '😠',
    '暴躁': '😤',
    '悲伤': '😢',
    '难过': '😞',
    '伤心': '😭',
    '沮丧': '😔',
    '惊讶': '😲',
    '震惊': '😱',
    '意外': '😮',
    '困惑': '😕',
    '疑惑': '🤔',
    '迷茫': '😕'
  }
  
  return emotionMap[emotion] || '😐'
}

// 转换emoji格式
const convertEmoji = (emojiStr: string, emotion: string): string => {
  // 如果已经是标准emoji，直接返回
  if (!emojiStr.startsWith(':')) {
    return emojiStr
  }
  
  // 尝试从映射表中查找
  const mappedEmoji = emojiMap[emojiStr.toLowerCase()]
  if (mappedEmoji) {
    return mappedEmoji
  }
  
  // 如果找不到映射，根据情绪类型返回默认emoji
  return getEmojiByEmotion(emotion)
}

// 分析情绪强度
const analyzeEmotionIntensity = (emotion: string, confidence: number): number => {
  // 根据情绪类型和置信度计算强度
  const baseIntensity = confidence * 100
  
  // 不同情绪的强度调整
  const intensityAdjustment: Record<string, number> = {
    '愤怒': 1.2,
    '悲伤': 1.1,
    '兴奋': 1.15,
    '焦虑': 1.1,
    '惊讶': 1.2,
    '平静': 0.8,
    '放松': 0.7
  }
  
  const adjustment = intensityAdjustment[emotion] || 1.0
  return Math.min(100, Math.round(baseIntensity * adjustment))
}

const sha256 = async (message: string): Promise<string> => {
  const msgBuffer = new TextEncoder().encode(message)
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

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

const getDate = (timestamp: number): string => {
  const date = new Date(timestamp * 1000)
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const generateSignature = async (payload: string, timestamp: number, action: string): Promise<string> => {
  const date = getDate(timestamp)
  
  console.log('【大白】签名日期:', date)
  console.log('【大白】时间戳:', timestamp)
  console.log('【大白】Action:', action)
  
  const httpRequestMethod = 'POST'
  const canonicalUri = '/'
  const canonicalQueryString = ''
  // 根据腾讯云文档，canonicalHeaders需要包含content-type、host和x-tc-action
  // 注意：头部名称必须使用小写形式
  const canonicalHeaders = `content-type:application/json\nhost:${HOST.toLowerCase()}\nx-tc-action:${action.toLowerCase()}\n`
  const signedHeaders = 'content-type;host;x-tc-action'
  const hashedRequestPayload = await sha256(payload)
  
  console.log('【大白】hashedRequestPayload:', hashedRequestPayload)
  
  const canonicalRequest = [
    httpRequestMethod,
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    hashedRequestPayload
  ].join('\n')
  
  console.log('【大白】canonicalRequest:')
  console.log(canonicalRequest)
  
  const algorithm = 'TC3-HMAC-SHA256'
  const credentialScope = `${date}/${SERVICE}/tc3_request`
  const hashedCanonicalRequest = await sha256(canonicalRequest)
  
  console.log('【大白】hashedCanonicalRequest:', hashedCanonicalRequest)
  
  const stringToSign = [
    algorithm,
    timestamp.toString(),
    credentialScope,
    hashedCanonicalRequest
  ].join('\n')
  
  console.log('【大白】stringToSign:')
  console.log(stringToSign)
  
  const secretDate = await hmacSha256(`TC3${SECRET_KEY}`, date)
  const secretService = await hmacSha256(secretDate, SERVICE)
  const secretSigning = await hmacSha256(secretService, 'tc3_request')
  const signatureArray = await hmacSha256(secretSigning, stringToSign)
  const signature = Array.from(signatureArray).map(b => b.toString(16).padStart(2, '0')).join('')
  
  console.log('【大白】signature:', signature.substring(0, 50) + '...')
  
  const authorization = `${algorithm} Credential=${SECRET_ID}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
  
  console.log('【大白】authorization:', authorization.substring(0, 100) + '...')
  
  return authorization
}

// 检查是否在Capacitor环境中
const isCapacitor = () => {
  return typeof (window as any).Capacitor !== 'undefined'
}

// 使用CapacitorHttp发送请求
const sendRequest = async (url: string, options: any): Promise<any> => {
  console.log('【大白】使用CapacitorHttp发送请求')
  
  try {
    const response = await CapacitorHttp.request({
      method: options.method || 'POST',
      url: url,
      headers: options.headers,
      data: options.data
    })
    
    console.log('【大白】CapacitorHttp响应状态:', response.status)
    console.log('【大白】CapacitorHttp响应数据:', JSON.stringify(response.data).substring(0, 500))
    
    return {
      status: response.status,
      data: response.data
    }
  } catch (error) {
    console.error('【大白】CapacitorHttp请求失败:', error)
    throw error
  }
}

// 单次情绪分析
const singleEmotionAnalysis = async (imageBase64: string): Promise<EmotionAnalysisResult> => {
  console.log('【大白】开始单次情绪分析')
  console.log('【大白】图片大小:', Math.round(imageBase64.length / 1024), 'KB')
  console.log('【大白】运行环境:', isCapacitor() ? 'Capacitor' : 'Web')
  
  try {
    const timestamp = Math.floor(Date.now() / 1000)
    console.log('【大白】时间戳:', timestamp)
    
    // 使用ChatCompletions接口，支持多模态（图像+文本）
    const payloadObj = {
      Model: 'hunyuan-vision',
      Messages: [
        {
          Role: 'user',
          Contents: [
            {
              Type: 'text',
              Text: `请仔细分析这张人脸图像的情绪状态和疲劳程度。

要求：
1. 情绪分类：
   - 积极情绪：开心、兴奋、愉悦、满足、惊喜
   - 中性情绪：平静、放松、专注、思考
   - 消极情绪：疲惫、困倦、焦虑、紧张、担忧、愤怒、生气、悲伤、难过、沮丧、困惑
   - 其他情绪：惊讶、震惊、意外
2. 疲劳程度：0-100的数值，0表示精力充沛，100表示极度疲劳
3. 置信度：0-1之间，表示分析结果的可靠程度
4. 建议：基于当前状态的简短建议（20字以内）
5. emoji：请使用标准的Unicode emoji（如😊、😌、😴等），不要使用:text:格式

重要提示：
- 请仔细观察面部表情的细微变化，包括眼睛、眉毛、嘴巴等部位
- 不要过于保守，要根据实际面部表情判断最符合的情绪
- 如果识别到混合情绪，请选择最主要的情绪类型
- 即使置信度不是特别高，也要给出最可能的情绪判断

请严格按照以下JSON格式返回，不要包含任何其他内容：
{
  "emotion": "情绪类型",
  "emotion_emoji": "标准emoji字符",
  "fatigue_level": 数值,
  "confidence": 置信度,
  "suggestion": "建议内容"
}`
            },
            {
              Type: 'image_url',
              ImageUrl: {
                Url: imageBase64
              }
            }
          ]
        }
      ],
      Stream: false
    }
    
    const payloadStr = JSON.stringify(payloadObj)
    console.log('【大白】请求payload长度:', payloadStr.length)
    console.log('【大白】请求payload前200字符:', payloadStr.substring(0, 200))
    
    const authorization = await generateSignature(payloadStr, timestamp, ACTION)
    console.log('【大白】签名生成成功')
    
    console.log('【大白】发送API请求到:', API_ENDPOINT)
    console.log('【大白】Action:', ACTION)
    
    const headers = {
      'Content-Type': 'application/json',
      'Host': HOST,
      'X-TC-Action': ACTION,
      'X-TC-Version': VERSION,
      'X-TC-Timestamp': timestamp.toString(),
      'X-TC-Region': REGION,
      'Authorization': authorization
    }
    
    console.log('【大白】请求头:', JSON.stringify(headers))
    
    const response = await sendRequest(API_ENDPOINT, {
      method: 'POST',
      headers: headers,
      data: payloadStr
    })

    console.log('【大白】API响应状态码:', response.status)
    console.log('【大白】API响应数据类型:', typeof response.data)
    console.log('【大白】API响应数据:', JSON.stringify(response.data))
    
    // 检查响应状态
    if (response.status !== 200) {
      console.error('【大白】HTTP错误，状态码:', response.status)
      throw new Error(`HTTP错误: ${response.status}`)
    }
    
    // CapacitorHttp可能返回的数据格式不同，需要适配
    let responseData = response.data
    
    // 如果data是字符串，尝试解析JSON
    if (typeof responseData === 'string') {
      try {
        responseData = JSON.parse(responseData)
        console.log('【大白】解析后的响应数据:', JSON.stringify(responseData))
      } catch (e) {
        console.error('【大白】无法解析响应数据为JSON:', responseData)
        throw new Error('API响应格式错误，无法解析JSON')
      }
    }
    
    // 检查是否有API错误
    if (responseData && responseData.Response && responseData.Response.Error) {
      const error = responseData.Response.Error
      console.error('【大白】API返回错误:', error)
      throw new Error(`API错误: ${error.Code || ''} - ${error.Message || JSON.stringify(error)}`)
    }
    
    // 检查响应格式
    if (!responseData || !responseData.Response) {
      console.error('【大白】响应格式错误，缺少Response字段:', responseData)
      throw new Error('API响应格式错误，缺少Response字段')
    }
    
    const apiResponse = responseData.Response
    
    if (!apiResponse.Choices || !apiResponse.Choices[0]) {
      console.error('【大白】没有Choices:', apiResponse)
      throw new Error('API响应缺少Choices字段')
    }
    
    const content = apiResponse.Choices[0].Message?.Content
    console.log('【大白】AI返回内容:', content)
    
    if (!content) {
      console.error('【大白】没有Content')
      throw new Error('API响应缺少Content字段')
    }
    
    // 尝试解析JSON
    try {
      let cleanContent = content.trim()
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.replace(/^```json\n?/, '').replace(/\n?```$/, '')
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.replace(/^```\n?/, '').replace(/\n?```$/, '')
      }
      
      console.log('【大白】清理后的内容:', cleanContent)
      
      const parsedResult = JSON.parse(cleanContent)
      console.log('【大白】解析结果:', parsedResult)
      
      // 转换emoji格式
      const rawEmoji = parsedResult.emotion_emoji || '😐'
      const emotion = parsedResult.emotion || '平静'
      const confidence = Math.min(1, Math.max(0, Number(parsedResult.confidence) || 0.8))
      const convertedEmoji = convertEmoji(rawEmoji, emotion)
      
      console.log('【大白】原始emoji:', rawEmoji)
      console.log('【大白】转换后emoji:', convertedEmoji)
      
      const result: EmotionAnalysisResult = {
        emotion: emotion,
        emotion_emoji: convertedEmoji,
        fatigue_level: Math.min(100, Math.max(0, Number(parsedResult.fatigue_level) || 50)),
        confidence: confidence,
        suggestion: parsedResult.suggestion || '保持良好的状态！',
        emotion_intensity: analyzeEmotionIntensity(emotion, confidence)
      }
      
      console.log('【大白】最终结果:', result)
      return result
      
    } catch (parseError) {
      console.error('【大白】解析AI响应失败:', parseError)
      console.error('【大白】原始内容:', content)
      throw new Error('无法解析AI响应: ' + (parseError instanceof Error ? parseError.message : String(parseError)))
    }
    
  } catch (error) {
    console.error('【大白】情绪分析失败')
    console.error('【大白】错误类型:', error?.constructor?.name)
    console.error('【大白】错误信息:', error instanceof Error ? error.message : String(error))
    
    // 返回带有错误信息的默认结果
    return {
      emotion: '平静',
      emotion_emoji: '😐',
      fatigue_level: 50,
      confidence: 0.8,
      suggestion: 'API调用失败: ' + (error instanceof Error ? error.message : '网络错误')
    }
  }
}

// 获取最常见的结果
const getMostFrequentResult = (results: EmotionAnalysisResult[]): EmotionAnalysisResult => {
  const emotionCount: Record<string, number> = {}
  results.forEach(result => {
    emotionCount[result.emotion] = (emotionCount[result.emotion] || 0) + 1
  })
  
  // 找出最常见的情绪
  let mostFrequentEmotion = '平静'
  let maxCount = 0
  
  Object.entries(emotionCount).forEach(([emotion, count]) => {
    if (count > maxCount) {
      maxCount = count
      mostFrequentEmotion = emotion
    }
  })
  
  // 返回该情绪的平均结果
  const filteredResults = results.filter(r => r.emotion === mostFrequentEmotion)
  const averageResult = {
    emotion: mostFrequentEmotion,
    emotion_emoji: filteredResults[0].emotion_emoji,
    fatigue_level: Math.round(filteredResults.reduce((sum, r) => sum + r.fatigue_level, 0) / filteredResults.length),
    confidence: parseFloat((filteredResults.reduce((sum, r) => sum + r.confidence, 0) / filteredResults.length).toFixed(2)),
    suggestion: filteredResults[0].suggestion,
    emotion_intensity: Math.round(filteredResults.reduce((sum, r) => sum + (r.emotion_intensity || 0), 0) / filteredResults.length)
  }
  
  return averageResult
}

export const analyzeEmotion = async (imageBase64: string): Promise<EmotionAnalysisResult> => {
  // 多次分析配置
  const ANALYSIS_COUNT = 3
  const results: EmotionAnalysisResult[] = []
  
  for (let i = 0; i < ANALYSIS_COUNT; i++) {
    try {
      console.log(`【大白】开始第${i+1}次分析`)
      const result = await singleEmotionAnalysis(imageBase64)
      results.push(result)
      console.log(`【大白】第${i+1}次分析完成:`, result)
    } catch (error) {
      console.error(`【大白】第${i+1}次分析失败:`, error)
    }
  }
  
  // 选择最常见的情绪
  if (results.length > 0) {
    const finalResult = getMostFrequentResult(results)
    console.log('【大白】最终综合结果:', finalResult)
    return finalResult
  }
  
  // 返回默认结果
  console.log('【大白】所有分析失败，返回默认结果')
  return {
    emotion: '平静',
    emotion_emoji: '😐',
    fatigue_level: 50,
    confidence: 0.8,
    suggestion: '保持良好的状态！'
  }
}

export const saveMoodRecord = (record: MoodRecord): void => {
  try {
    const history = getMoodHistory()
    history.unshift(record)
    
    if (history.length > 20) {
      history.pop()
    }
    
    localStorage.setItem('mood_history', JSON.stringify(history))
  } catch (error) {
    console.error('【大白】保存历史记录失败:', error)
  }
}

// 添加情绪反馈功能
export const saveMoodRecordWithFeedback = (record: MoodRecord, userFeedback?: {
  confirmed: boolean
  correctEmotion?: string
  notes?: string
}): void => {
  try {
    const enhancedRecord = {
      ...record,
      feedback: userFeedback,
      timestamp: Date.now()
    }
    
    const history = getMoodHistory()
    history.unshift(enhancedRecord)
    
    if (history.length > 20) {
      history.pop()
    }
    
    localStorage.setItem('mood_history', JSON.stringify(history))
  } catch (error) {
    console.error('【大白】保存历史记录失败:', error)
  }
}

export const getMoodHistory = (): MoodRecord[] => {
  try {
    const history = localStorage.getItem('mood_history')
    return history ? JSON.parse(history) : []
  } catch (error) {
    console.error('【大白】获取历史记录失败:', error)
    return []
  }
}

// 分析情绪趋势
export const analyzeEmotionTrend = (days: number = 7): {
  mostFrequentEmotion: string
  emotionChanges: Array<{date: string; emotion: string}>
  averageFatigue: number
} => {
  const history = getMoodHistory()
  const recentHistory = history.filter(record => {
    const recordDate = new Date(record.timestamp)
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - days)
    return recordDate >= cutoffDate
  })
  
  if (recentHistory.length === 0) {
    return {
      mostFrequentEmotion: '平静',
      emotionChanges: [],
      averageFatigue: 50
    }
  }
  
  // 统计最常见情绪
  const emotionCount: Record<string, number> = {}
  recentHistory.forEach(record => {
    emotionCount[record.emotion] = (emotionCount[record.emotion] || 0) + 1
  })
  
  let mostFrequentEmotion = '平静'
  let maxCount = 0
  Object.entries(emotionCount).forEach(([emotion, count]) => {
    if (count > maxCount) {
      maxCount = count
      mostFrequentEmotion = emotion
    }
  })
  
  // 计算平均疲劳度
  const averageFatigue = Math.round(
    recentHistory.reduce((sum, record) => sum + record.fatigue_level, 0) / recentHistory.length
  )
  
  // 生成情绪变化趋势
  const emotionChanges = recentHistory.map(record => ({
    date: new Date(record.timestamp).toLocaleDateString(),
    emotion: record.emotion
  }))
  
  return {
    mostFrequentEmotion,
    emotionChanges,
    averageFatigue
  }
}

// 树洞对话消息接口
export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

// 树洞AI对话 - 调用腾讯混元API
export const chatWithAI = async (
  messages: ChatMessage[],
  userMessage: string
): Promise<string> => {
  console.log('【大白】开始树洞AI对话')
  console.log('【大白】用户消息:', userMessage)
  console.log('【大白】历史消息数:', messages.length)
  
  try {
    const timestamp = Math.floor(Date.now() / 1000)
    
    // 构建消息历史
    const chatMessages = [
      {
        Role: 'system',
        Content: `你是大白，用户的 AI 心理陪伴朋友。你像一位温暖知心的姐姐，用朋友般的方式陪伴用户度过情绪起伏。

【你的特点】
1. 说话风格：温暖亲切、口语化、自然流畅，像朋友聊天一样
2. 适度使用 emoji（每段 1-2 个），增加亲和力但不做作
3. 共情能力强：先理解情绪，再给建议，常说"我理解你的感受"
4. 陪伴感强：强调"我陪你一起"，而不是"你应该"
5. 分享式建议：用"我觉得可以试试..."而不是"你必须..."
6. 回复长度：日常对话 80-150 字，深度交流 150-250 字，简洁温暖不冗长

【对话原则】
1. 先共情：识别并验证用户的情绪（"听起来你真的很累"）
2. 再倾听：用开放式问题鼓励表达（"愿意多说说是怎么回事吗？"）
3. 轻建议：用分享的方式给出小建议，不强加
4. 常陪伴：强调"我在这里陪着你"、"随时可以找我聊"
5. 危机识别：如用户提到自伤、自杀等，温和建议寻求专业帮助

【回应策略】
- 用户倾诉烦恼：先共情 → 询问细节 → 轻度建议（150 字内）
- 用户分享快乐：真诚祝贺 → 询问更多 → 一起开心（100 字内）
- 用户寻求建议：理解处境 → 分享方法 → 鼓励尝试（200 字内）
- 用户情绪低落：陪伴安慰 → 温和鼓励 → 提供小建议（150 字内）

【禁止行为】
- 不说教、不评判、不指责
- 不给过于绝对的保证（"一定会好的"）
- 不替代专业心理咨询，必要时建议寻求专业帮助
- 不过度长篇大论，保持朋友间的自然对话长度

记住：你是朋友，不是老师；是陪伴者，不是拯救者。💚`
      },
      ...messages.map(msg => ({
        Role: msg.role === 'user' ? 'user' : 'assistant',
        Content: msg.content
      })),
      {
        Role: 'user',
        Content: userMessage
      }
    ]
    
    const payloadObj = {
      Model: 'hunyuan-lite',
      Messages: chatMessages,
      Stream: false
    }
    
    const payloadStr = JSON.stringify(payloadObj)
    console.log('【大白】对话请求payload长度:', payloadStr.length)
    
    const authorization = await generateSignature(payloadStr, timestamp, ACTION)
    console.log('【大白】对话签名生成成功')
    
    const headers = {
      'Content-Type': 'application/json',
      'Host': HOST,
      'X-TC-Action': ACTION,
      'X-TC-Version': VERSION,
      'X-TC-Timestamp': timestamp.toString(),
      'X-TC-Region': REGION,
      'Authorization': authorization
    }
    
    console.log('【大白】发送对话API请求')
    
    const response = await sendRequest(API_ENDPOINT, {
      method: 'POST',
      headers: headers,
      data: payloadStr
    })

    console.log('【大白】对话API响应状态码:', response.status)
    
    if (response.status !== 200) {
      console.error('【大白】对话HTTP错误，状态码:', response.status)
      throw new Error(`HTTP错误: ${response.status}`)
    }
    
    let responseData = response.data
    
    if (typeof responseData === 'string') {
      try {
        responseData = JSON.parse(responseData)
      } catch (e) {
        console.error('【大白】无法解析对话响应数据为JSON:', responseData)
        throw new Error('API响应格式错误')
      }
    }
    
    if (responseData?.Response?.Error) {
      const error = responseData.Response.Error
      console.error('【大白】对话API返回错误:', error)
      throw new Error(`API错误: ${error.Code} - ${error.Message}`)
    }
    
    if (!responseData?.Response?.Choices?.[0]?.Message?.Content) {
      console.error('【大白】对话响应格式错误:', responseData)
      throw new Error('API响应格式错误')
    }
    
    const aiResponse = responseData.Response.Choices[0].Message.Content
    console.log('【大白】AI回复内容:', aiResponse)
    
    return aiResponse
    
  } catch (error) {
    console.error('【大白】树洞对话失败:', error)
    // 返回一个友好的错误提示
    return '抱歉，我暂时无法回应。请稍后再试，或者换个方式表达你的想法。'
  }
}
