import { ref, computed } from 'vue'
import { App } from '@capacitor/app'
import { registerPlugin } from '@capacitor/core'
import type { MonitorSettings, MonitorState, MonitorStats, MoodRecord } from '../types'
import { analyzeEmotion, saveMoodRecord, getMoodHistory } from './aiService'
import { startCamera, captureFrame } from '../utils/cameraUtils'

interface MonitorPlugin {
  startMonitor(options: { interval: number; mode: string }): Promise<{ success: boolean; message: string }>
  stopMonitor(): Promise<{ success: boolean; message: string }>
  isMonitorRunning(): Promise<{ isRunning: boolean }>
  captureNow(): Promise<{ success: boolean; message: string }>
  updateSettings(options: { interval: number }): Promise<{ success: boolean }>
  addListener(eventName: string, listenerFunc: (data: any) => void): Promise<void>
}

const MonitorPlugin = registerPlugin<MonitorPlugin>('MonitorPlugin')

const DEFAULT_SETTINGS: MonitorSettings = {
  mode: 'manual',
  interval: 10 * 60 * 1000,
  timeRangeStart: '09:00',
  timeRangeEnd: '18:00',
  enableTimeRange: false,
  retryOnFailure: true,
  maxRetries: 3,
  silentMode: false,
  wifiOnly: false
}

const settings = ref<MonitorSettings>(loadSettings())
const state = ref<MonitorState>({
  status: 'idle',
  isActive: false,
  currentMode: 'manual',
  nextDetectionTime: null,
  lastDetectionTime: null,
  todayDetectionCount: 0
})

let monitorTimer: NodeJS.Timeout | null = null
let retryCount = 0
let videoStream: MediaStream | null = null
let videoElement: HTMLVideoElement | null = null
let isNativePluginAvailable = false
let keepCameraOpenTimer: NodeJS.Timeout | null = null

function loadSettings(): MonitorSettings {
  try {
    const saved = localStorage.getItem('monitor_settings')
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

function saveSettings(newSettings: MonitorSettings): void {
  localStorage.setItem('monitor_settings', JSON.stringify(newSettings))
}

function getBadge(emotion: string): string {
  const badgeMap: Record<string, string> = {
    '开心': '良好', '平静': '正常', '疲惫': '疲劳',
    '焦虑': '需关注', '愤怒': '需关注', '悲伤': '需关注', '惊讶': '正常'
  }
  return badgeMap[emotion] || '正常'
}

function getBadgeClass(emotion: string): string {
  const classMap: Record<string, string> = {
    '良好': 'badge-good', '正常': 'badge-normal', '疲劳': 'badge-tired', '需关注': 'badge-tired'
  }
  return classMap[getBadge(emotion)] || 'badge-normal'
}

async function checkNativePlugin(): Promise<boolean> {
  try {
    console.log('【大白】检查原生插件状态...')
    const result = await MonitorPlugin.isMonitorRunning()
    isNativePluginAvailable = true
    console.log('【大白】原生插件可用，服务运行状态:', result.isRunning)
    return true
  } catch (error) {
    console.log('【大白】原生插件不可用，使用前端模式:', error)
    isNativePluginAvailable = false
    return false
  }
}

async function setupNativeEventListener(): Promise<void> {
  if (!isNativePluginAvailable) return
  
  try {
    await MonitorPlugin.addListener('monitorEvent', async (data: any) => {
      console.log('【大白】收到原生事件:', data)
      
      if (data.type === 'emotionCapture' && data.image) {
        try {
          const base64Data = data.image.split(',')[1] || data.image
          
          const result = await analyzeEmotion(base64Data)
          console.log('【大白】原生捕获分析结果:', result)
          
          const now = new Date()
          const month = (now.getMonth() + 1).toString()
          const day = now.getDate().toString()
          const hours = now.getHours().toString().padStart(2, '0')
          const minutes = now.getMinutes().toString().padStart(2, '0')
          
          const record: MoodRecord = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            time: `${month}/${day} ${hours}:${minutes}`,
            emotion: result.emotion,
            emotion_emoji: result.emotion_emoji,
            fatigue_level: result.fatigue_level,
            confidence: result.confidence,
            suggestion: result.suggestion,
            status: result.emotion,
            badge: getBadge(result.emotion),
            badgeClass: getBadgeClass(result.emotion),
            isAutoDetected: true
          }
          
          saveMoodRecord(record)
          state.value.lastDetectionTime = Date.now()
          state.value.todayDetectionCount++
          
          console.log('【大白】原生检测完成，记录已保存')
        } catch (error) {
          console.error('【大白】处理原生捕获失败:', error)
        }
      }
    })
  } catch (error) {
    console.error('【大白】设置原生事件监听失败:', error)
  }
}

export function useAutoMonitor() {
  const isMonitoring = computed(() => state.value.status === 'monitoring')
  const isPaused = computed(() => state.value.status === 'paused')
  const nextDetectionCountdown = computed(() => {
    if (!state.value.nextDetectionTime) return null
    const diff = state.value.nextDetectionTime - Date.now()
    return Math.max(0, Math.floor(diff / 1000))
  })

  const stats = computed<MonitorStats>(() => {
    const history = getMoodHistory()
    const today = new Date().toDateString()
    const todayRecords = history.filter(r => new Date(r.timestamp).toDateString() === today)
    
    if (todayRecords.length === 0) {
      return {
        todayCount: 0,
        averageEmotion: '平静',
        averageEmotionEmoji: '😐',
        averageFatigue: 50,
        emotionTrend: 'stable'
      }
    }

    const emotionCounts: Record<string, number> = {}
    let totalFatigue = 0
    
    todayRecords.forEach(r => {
      emotionCounts[r.emotion] = (emotionCounts[r.emotion] || 0) + 1
      totalFatigue += r.fatigue_level
    })

    const dominantEmotion = Object.entries(emotionCounts)
      .sort((a, b) => b[1] - a[1])[0][0]

    const emotionEmojiMap: Record<string, string> = {
      '开心': '😊', '平静': '😐', '疲惫': '😔',
      '焦虑': '😰', '愤怒': '😠', '悲伤': '😢', '惊讶': '😲'
    }

    const recentRecords = todayRecords.slice(-3)
    let trend: 'up' | 'down' | 'stable' = 'stable'
    if (recentRecords.length >= 2) {
      const recent = recentRecords.slice(-2)
      const scoreMap: Record<string, number> = {
        '开心': 5, '平静': 3, '疲惫': 2, '焦虑': 1, '愤怒': 1, '悲伤': 1, '惊讶': 3
      }
      const avgRecent = recent.reduce((sum, r) => sum + (scoreMap[r.emotion] || 3), 0) / recent.length
      const avgPrevious = recentRecords.slice(0, -2).reduce((sum, r) => sum + (scoreMap[r.emotion] || 3), 0) / Math.max(1, recentRecords.length - 2)
      
      if (avgRecent > avgPrevious + 0.5) trend = 'up'
      else if (avgRecent < avgPrevious - 0.5) trend = 'down'
    }

    return {
      todayCount: todayRecords.length,
      averageEmotion: dominantEmotion,
      averageEmotionEmoji: emotionEmojiMap[dominantEmotion] || '😐',
      averageFatigue: Math.round(totalFatigue / todayRecords.length),
      emotionTrend: trend
    }
  })

  async function initializeMonitor(): Promise<void> {
    const nativeAvailable = await checkNativePlugin()
    
    if (nativeAvailable) {
      await setupNativeEventListener()
    }
    
    if (settings.value.mode !== 'manual') {
      await startMonitoring()
    }
  }

  async function updateSettings(newSettings: Partial<MonitorSettings>): Promise<void> {
    console.log('【大白】更新设置:', newSettings)
    console.log('【大白】当前模式:', settings.value.mode, '-> 新模式:', newSettings.mode)
    console.log('【大白】当前间隔:', settings.value.interval, '-> 新间隔:', newSettings.interval)
    
    const modeChanged = newSettings.mode !== undefined && newSettings.mode !== settings.value.mode
    const intervalChanged = newSettings.interval !== undefined && newSettings.interval !== settings.value.interval
    
    settings.value = { ...settings.value, ...newSettings }
    saveSettings(settings.value)
    
    // 只有在模式变化或监测正在运行时才重启
    if (modeChanged || (intervalChanged && state.value.isActive)) {
      console.log('【大白】模式变化或间隔变化且监测中，重启监测')
      await restartMonitoring()
    } else if (intervalChanged && !state.value.isActive) {
      // 如果监测未运行，只更新下次检测时间
      console.log('【大白】间隔变化但监测未运行，更新下次检测时间')
      if (state.value.nextDetectionTime) {
        state.value.nextDetectionTime = Date.now() + settings.value.interval
      }
    }
  }

  function isWithinTimeRange(): boolean {
    if (!settings.value.enableTimeRange) return true
    
    const now = new Date()
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    
    return currentTime >= settings.value.timeRangeStart && currentTime <= settings.value.timeRangeEnd
  }

  async function startMonitoring(): Promise<void> {
    if (settings.value.mode === 'manual') {
      return
    }

    if (state.value.isActive) {
      return
    }

    console.log('【大白】启动自动监测，模式:', settings.value.mode)
    
    state.value.isActive = true
    state.value.currentMode = settings.value.mode
    state.value.status = 'monitoring'
    
    if (settings.value.mode === 'focus' && isNativePluginAvailable) {
      try {
        await MonitorPlugin.startMonitor({
          interval: settings.value.interval / 60000,
          mode: 'focus'
        })
        console.log('【大白】原生前台服务已启动')
      } catch (error) {
        console.error('【大白】启动原生服务失败，降级到前端模式:', error)
        await startFrontendMonitoring()
      }
    } else {
      if (settings.value.mode === 'auto') {
        await setupAppStateListener()
      }
      await startFrontendMonitoring()
    }
  }

  async function startFrontendMonitoring(): Promise<void> {
    console.log('【大白】启动前端监测，保持摄像头常开')
    await keepCameraOpen()
    await scheduleNextDetection()
  }

  async function keepCameraOpen(): Promise<void> {
    if (videoStream && videoElement) {
      console.log('【大白】摄像头已在运行')
      return
    }

    try {
      console.log('【大白】初始化摄像头以保持常开')
      videoStream = await startCamera()
      
      // 创建一个隐藏的 video 元素用于保持摄像头常开
      videoElement = document.createElement('video')
      videoElement.srcObject = videoStream
      videoElement.autoplay = true
      videoElement.playsInline = true
      videoElement.muted = true
      videoElement.style.display = 'none' // 隐藏这个 video 元素
      
      await new Promise<void>((resolve) => {
        videoElement!.onloadedmetadata = () => {
          console.log('【大白】摄像头已就绪')
          videoElement!.play()
          resolve()
        }
      })
      
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // 定期检查摄像头是否仍然打开
      if (keepCameraOpenTimer) {
        clearInterval(keepCameraOpenTimer)
      }
      
      keepCameraOpenTimer = setInterval(() => {
        if (!state.value.isActive || state.value.status !== 'monitoring') {
          console.log('【大白】监测已停止，关闭摄像头')
          if (keepCameraOpenTimer) {
            clearInterval(keepCameraOpenTimer)
            keepCameraOpenTimer = null
          }
          return
        }
        
        if (!videoElement || videoElement.paused || videoElement.ended) {
          console.log('【大白】摄像头已停止，重新启动')
          videoElement?.play().catch(err => {
            console.error('【大白】重启摄像头失败:', err)
          })
        }
      }, 5000)
      
      console.log('【大白】摄像头保持常开定时器已启动')
    } catch (error) {
      console.error('【大白】保持摄像头常开失败:', error)
    }
  }

  function getVideoStream(): MediaStream | null {
    return videoStream
  }

  function setVideoElement(element: HTMLVideoElement | null): void {
    if (element && videoStream) {
      element.srcObject = videoStream
      element.autoplay = true
      element.playsInline = true
      element.muted = true
    }
  }

  function stopMonitoring(): void {
    console.log('【大白】停止自动监测')
    
    if (monitorTimer) {
      clearTimeout(monitorTimer)
      monitorTimer = null
    }
    
    if (keepCameraOpenTimer) {
      clearInterval(keepCameraOpenTimer)
      keepCameraOpenTimer = null
    }
    
    if (settings.value.mode === 'focus' && isNativePluginAvailable) {
      MonitorPlugin.stopMonitor().catch(error => {
        console.error('【大白】停止原生服务失败:', error)
      })
    }
    
    // 关闭摄像头
    if (videoStream) {
      videoStream.getTracks().forEach(track => track.stop())
      videoStream = null
    }
    videoElement = null
    
    state.value.isActive = false
    state.value.status = 'idle'
    state.value.nextDetectionTime = null
    retryCount = 0
  }

  function pauseMonitoring(): void {
    if (settings.value.mode === 'focus') {
      console.log('【大白】专注模式，不暂停监测')
      return
    }
    
    console.log('【大白】暂停监测')
    state.value.status = 'paused'
    
    if (monitorTimer) {
      clearTimeout(monitorTimer)
      monitorTimer = null
    }
  }

  function resumeMonitoring(): void {
    if (!state.value.isActive) {
      console.log('【大白】监测未启动，无法恢复')
      return
    }
    
    console.log('【大白】恢复监测')
    state.value.status = 'monitoring'
    scheduleNextDetection()
  }

  async function setupAppStateListener(): Promise<void> {
    await App.addListener('appStateChange', ({ isActive }: { isActive: boolean }) => {
      if (isActive) {
        console.log('【大白】应用进入前台')
        resumeMonitoring()
      } else {
        console.log('【大白】应用进入后台')
        pauseMonitoring()
      }
    })
  }

  async function scheduleNextDetection(): Promise<void> {
    if (!state.value.isActive || state.value.status !== 'monitoring') {
      return
    }

    if (!isWithinTimeRange()) {
      state.value.status = 'paused'
      
      const checkInterval = setInterval(() => {
        if (isWithinTimeRange() && state.value.isActive) {
          clearInterval(checkInterval)
          state.value.status = 'monitoring'
          scheduleNextDetection()
        }
      }, 60000)
      
      return
    }

    const nextTime = Date.now() + settings.value.interval
    state.value.nextDetectionTime = nextTime
    
    console.log('【大白】下次检测时间:', new Date(nextTime).toLocaleTimeString(), '间隔:', settings.value.interval / 60000, '分钟')

    monitorTimer = setTimeout(async () => {
      await performDetection()
    }, settings.value.interval)
  }

  async function performDetection(): Promise<void> {
    if (!state.value.isActive) {
      return
    }

    console.log('【大白】开始执行自动检测')
    
    try {
      if (!videoStream) {
        console.log('【大白】初始化摄像头')
        videoStream = await startCamera()
        
        videoElement = document.createElement('video')
        videoElement.srcObject = videoStream
        videoElement.autoplay = true
        videoElement.playsInline = true
        videoElement.muted = true
        
        await new Promise<void>((resolve) => {
          videoElement!.onloadedmetadata = () => {
            videoElement!.play()
            resolve()
          }
        })
        
        await new Promise(resolve => setTimeout(resolve, 1000))
      }

      if (!videoElement || videoElement.readyState < 2) {
        throw new Error('摄像头未就绪')
      }

      const frame = captureFrame(videoElement, 0.7)
      console.log('【大白】捕获帧大小:', Math.round(frame.length / 1024), 'KB')
      
      const result = await analyzeEmotion(frame)
      console.log('【大白】自动检测结果:', result)
      
      const now = new Date()
      const month = (now.getMonth() + 1).toString()
      const day = now.getDate().toString()
      const hours = now.getHours().toString().padStart(2, '0')
      const minutes = now.getMinutes().toString().padStart(2, '0')
      
      const record: MoodRecord = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        time: `${month}/${day} ${hours}:${minutes}`,
        emotion: result.emotion,
        emotion_emoji: result.emotion_emoji,
        fatigue_level: result.fatigue_level,
        confidence: result.confidence,
        suggestion: result.suggestion,
        status: result.emotion,
        badge: getBadge(result.emotion),
        badgeClass: getBadgeClass(result.emotion),
        isAutoDetected: true
      }
      
      saveMoodRecord(record)
      state.value.lastDetectionTime = Date.now()
      state.value.todayDetectionCount++
      retryCount = 0
      
      console.log('【大白】自动检测完成，保存记录')
      
      await scheduleNextDetection()
      
    } catch (error) {
      console.error('【大白】自动检测失败:', error)
      
      if (settings.value.retryOnFailure && retryCount < settings.value.maxRetries) {
        retryCount++
        console.log(`【大白】重试检测 (${retryCount}/${settings.value.maxRetries})`)
        
        setTimeout(async () => {
          await performDetection()
        }, 5000)
      } else {
        state.value.status = 'error'
        state.value.errorMessage = (error as Error).message
        retryCount = 0
        
        setTimeout(async () => {
          if (state.value.isActive) {
            state.value.status = 'monitoring'
            await scheduleNextDetection()
          }
        }, settings.value.interval)
      }
    }
  }

  async function restartMonitoring(): Promise<void> {
    console.log('【大白】重启监测')
    stopMonitoring()
    await startMonitoring()
  }

  async function manualDetection(): Promise<void> {
    await performDetection()
  }

  return {
    settings,
    state,
    stats,
    isMonitoring,
    isPaused,
    nextDetectionCountdown,
    initializeMonitor,
    updateSettings,
    startMonitoring,
    stopMonitoring,
    pauseMonitoring,
    resumeMonitoring,
    manualDetection,
    getVideoStream,
    setVideoElement
  }
}
