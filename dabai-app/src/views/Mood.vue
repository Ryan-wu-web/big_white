<template>
  <div class="mood-page" :class="{ 'dark-mode': isDarkMode }">
    <header class="mood-header">
      <div class="greeting">
        <div>
          <h1 class="greeting-text">{{ greeting }}，{{ userName }}</h1>
          <p class="greeting-sub">今天感觉怎么样？</p>
        </div>
        <div class="header-actions">
          <button class="dark-mode-btn" @click="toggleDarkMode">
            {{ isDarkMode ? '☀️' : '🌙' }}
          </button>
          <button class="notification-btn" @click="showNotifications">
            <span class="icon">🔔</span>
          </button>
        </div>
      </div>
    </header>

    <main class="page-content">
      <SmartReminder />

      <MonitorControl
        :state="monitorState"
        :stats="monitorStats"
        @toggle="toggleMonitoring"
        @manualDetect="manualDetect"
        @openSettings="openMonitorSettings"
      />

      <div class="detection-card">
        <div class="camera-preview" @click="startDetection">
          <video
            v-if="videoStream"
            ref="videoRef"
            autoplay
            playsinline
            muted
            class="camera-video"
          ></video>
          <div v-else class="camera-placeholder">
            <div class="camera-icon">📹</div>
            <p class="camera-text">点击开始情绪检测</p>
          </div>
          <div v-if="isDetecting" class="pulse-ring"></div>
          <div v-if="videoStream" class="camera-status">
            <span class="status-dot" :class="{ active: isDetecting }"></span>
            <span class="status-text">{{ isDetecting ? '分析中...' : '实时预览' }}</span>
          </div>
        </div>
        <button class="detection-btn" @click="startDetection" :disabled="isDetecting">
          {{ isDetecting ? '检测中...' : (videoStream ? '重新检测' : '开始情绪检测') }}
        </button>
      </div>

      <transition name="slide-fade">
        <div v-if="showFeedback && lastResult" class="feedback-card">
          <div class="feedback-header">
            <span class="feedback-icon">💡</span>
            <span class="feedback-title">{{ lastResult.emotion }}状态</span>
          </div>
          <div class="feedback-content">
            检测到您当前状态：<strong>{{ lastResult.emotion }}</strong>，疲劳指数 {{ lastResult.fatigue_level }}/100<br>
            建议：{{ lastResult.suggestion }}
          </div>
          <div class="feedback-actions">
            <button class="feedback-btn feedback-btn-primary" @click="dismissFeedback">我知道了</button>
            <button class="feedback-btn feedback-btn-secondary" @click="openDiary">记录心情</button>
            <button v-if="showMusicBtn" class="feedback-btn feedback-btn-secondary" @click="playMusic">播放音乐</button>
          </div>
        </div>
      </transition>

      <section class="status-section">
        <h2 class="section-title">
          <span>📊</span>
          <span>当前状态</span>
        </h2>
        <div class="status-card">
          <transition name="emotion-change" mode="out-in">
            <div class="status-item" :key="currentEmotion.label">
              <div class="status-icon emotion" :style="{ background: currentEmotion.bgColor }">
                {{ currentEmotion.emoji }}
              </div>
              <div class="status-content">
                <div class="status-label">情绪状态</div>
                <div class="status-value">{{ currentEmotion.label }}</div>
              </div>
            </div>
          </transition>
          <div class="status-item">
            <div class="status-icon fatigue" :style="{ background: fatigueBgColor }">
              😴
            </div>
            <div class="status-content">
              <div class="status-label">疲劳程度</div>
              <div class="status-value">{{ fatigueLevel }}/100</div>
              <div class="fatigue-bar">
                <transition name="fatigue-change">
                  <div class="fatigue-progress" :style="{ width: fatigueLevel + '%' }" :key="fatigueLevel"></div>
                </transition>
              </div>
            </div>
          </div>
          <div class="status-item">
            <div class="status-icon tip">💡</div>
            <div class="status-content">
              <div class="status-label">个性化建议</div>
              <div class="status-value suggestion-text">{{ personalizedSuggestion }}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="chart-section">
        <EmotionChart title="情绪分析" />
      </section>

      <section class="history-section">
        <h2 class="section-title">
          <span>📈</span>
          <span>历史记录</span>
        </h2>
        <div class="history-card">
          <transition-group name="list" tag="div">
            <div
              v-for="record in historyRecords"
              :key="record.id"
              class="history-item"
              @click="viewRecordDetail(record)"
            >
              <div class="history-time">{{ record.time }}</div>
              <div class="history-emotion">{{ record.emotion_emoji }}</div>
            <div class="history-status">
              {{ record.emotion }}
              <span v-if="record.diary" class="diary-indicator">📝</span>
              <span v-if="record.isAutoDetected" class="auto-indicator">🤖</span>
            </div>
              <span class="history-badge" :class="record.badgeClass">{{ record.badge }}</span>
            </div>
          </transition-group>
          <div v-if="historyRecords.length === 0" class="history-empty">
            暂无历史记录，开始第一次检测吧！
          </div>
        </div>
      </section>
    </main>

    <DiaryModal
      :visible="showDiaryModal"
      :recordId="currentRecordId"
      :emotion="currentEmotion.label"
      :emotionEmoji="currentEmotion.emoji"
      @close="closeDiary"
      @save="saveDiary"
    />

    <MonitorSettings
      v-if="showMonitorSettings"
      v-model="monitorSettings"
      @close="closeMonitorSettings"
      @update="updateMonitorSettings"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { startCamera, stopCamera, captureFrame, isMobileDevice, initMobileCamera } from '../utils/cameraUtils'
import { analyzeEmotion, saveMoodRecord, getMoodHistory } from '../services/aiService'
import { getPersonalizedSuggestions, saveMoodDiary } from '../services/moodAnalysisService'
import { useAutoMonitor } from '../services/autoMonitorService'
import { moodApi } from '../api'
import { useAuthStore } from '../stores/auth'
import type { MoodRecord, MonitorSettings as MonitorSettingsType } from '../types'
import type { EmotionAnalysisResult } from '../services/aiService'
import EmotionChart from '../components/EmotionChart.vue'
import DiaryModal from '../components/DiaryModal.vue'
import SmartReminder from '../components/SmartReminder.vue'
import MonitorControl from '../components/MonitorControl.vue'
import MonitorSettings from '../components/MonitorSettings.vue'

const authStore = useAuthStore()

const userName = ref('小明')
const isDetecting = ref(false)
const showFeedback = ref(true)
const showMusicBtn = ref(true)
const videoStream = ref<MediaStream | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)
const lastResult = ref<EmotionAnalysisResult | null>(null)
const isDarkMode = ref(false)
const showDiaryModal = ref(false)
const currentRecordId = ref('')
const showMonitorSettings = ref(false)

const {
  settings: monitorSettings,
  state: monitorState,
  stats: monitorStats,
  initializeMonitor,
  updateSettings: updateAutoMonitorSettings,
  startMonitoring,
  stopMonitoring,
  getVideoStream,
  setVideoElement
} = useAutoMonitor()

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return '上午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const currentEmotion = ref({
  emoji: '😊',
  label: '开心',
  bgColor: 'var(--emotion-happy-bg)'
})

const fatigueLevel = ref(35)

const fatigueBgColor = computed(() => {
  if (fatigueLevel.value < 30) return 'var(--emotion-happy-bg)'
  if (fatigueLevel.value < 60) return 'var(--emotion-calm-bg)'
  return 'var(--emotion-tired-bg)'
})

const personalizedSuggestion = ref('状态不错，继续保持！')

const historyRecords = ref<MoodRecord[]>([])

onMounted(async () => {
  historyRecords.value = getMoodHistory()
  
  const savedDarkMode = localStorage.getItem('dark_mode')
  if (savedDarkMode) {
    isDarkMode.value = savedDarkMode === 'true'
  }
  
  await initializeMonitor()
  
  loadMoodHistoryFromBackend()
  
  watch(() => monitorState.value.isActive, async (isActive) => {
    if (isActive && videoRef.value) {
      console.log('【大白】监测已启动，连接摄像头到 UI')
      const stream = getVideoStream()
      if (stream) {
        videoStream.value = stream
        setVideoElement(videoRef.value)
      }
    }
  }, { immediate: true })
})

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
  localStorage.setItem('dark_mode', isDarkMode.value.toString())
}

const startDetection = async () => {
  if (isDetecting.value) return
  
  try {
    isDetecting.value = true
    console.log('【大白】开始检测...')
    
    if (!videoStream.value) {
      console.log('【大白】正在启动摄像头...')
      console.log('【大白】设备信息:', isMobileDevice() ? '移动端' : '桌面端')
      
      if (isMobileDevice()) {
        videoStream.value = await initMobileCamera()
      } else {
        videoStream.value = await startCamera()
      }
      console.log('【大白】摄像头已启动:', videoStream.value)
      
      await new Promise<void>((resolve) => {
        const checkVideo = () => {
          console.log('【大白】检查video元素...', videoRef.value)
          if (videoRef.value) {
            console.log('【大白】绑定视频流到video元素')
            videoRef.value.srcObject = videoStream.value
            videoRef.value.onloadedmetadata = () => {
              console.log('【大白】视频元数据已加载')
              videoRef.value?.play()
              resolve()
            }
          } else {
            setTimeout(checkVideo, 100)
          }
        }
        checkVideo()
      })
      
      await new Promise(resolve => setTimeout(resolve, 1000))
      console.log('【大白】视频就绪，开始捕获帧')
    }
    
    if (videoRef.value && videoRef.value.readyState >= 2) {
      console.log('【大白】捕获视频帧...')
      const frame = captureFrame(videoRef.value, 0.7)
      console.log('【大白】帧大小:', Math.round(frame.length / 1024), 'KB')
      
      console.log('【大白】调用AI分析...')
      const result = await analyzeEmotion(frame)
      console.log('【大白】AI分析完成:', result)
      
      lastResult.value = result
      
      updateEmotionState(result)
      
      addToHistory(result, false)
      
      showFeedback.value = true
    } else {
      console.error('【大白】视频未就绪，readyState:', videoRef.value?.readyState)
    }
  } catch (error) {
    console.error('【大白】检测失败:', error)
    alert('检测失败：' + (error as Error).message)
  } finally {
    isDetecting.value = false
  }
}

const updateEmotionState = (result: EmotionAnalysisResult) => {
  const emotionConfig: Record<string, { emoji: string; bgColor: string }> = {
    '开心': { emoji: '😊', bgColor: 'var(--emotion-happy-bg)' },
    '平静': { emoji: '😐', bgColor: 'var(--emotion-calm-bg)' },
    '疲惫': { emoji: '😔', bgColor: 'var(--emotion-tired-bg)' },
    '焦虑': { emoji: '😰', bgColor: 'var(--emotion-anxious-bg)' },
    '愤怒': { emoji: '😠', bgColor: 'var(--emotion-angry-bg)' },
    '悲伤': { emoji: '😢', bgColor: 'var(--emotion-sad-bg)' },
    '惊讶': { emoji: '😲', bgColor: 'var(--emotion-surprised-bg)' }
  }
  
  const config = emotionConfig[result.emotion] || emotionConfig['平静']
  
  currentEmotion.value = {
    emoji: result.emotion_emoji || config.emoji,
    label: result.emotion,
    bgColor: config.bgColor
  }
  
  fatigueLevel.value = result.fatigue_level
  
  const suggestions = getPersonalizedSuggestions(result.emotion)
  personalizedSuggestion.value = suggestions.suggestions[0] || result.suggestion
}

const addToHistory = (result: EmotionAnalysisResult, isAuto: boolean = false) => {
  const now = new Date()
  const month = (now.getMonth() + 1).toString()
  const day = now.getDate().toString()
  const hours = now.getHours().toString().padStart(2, '0')
  const minutes = now.getMinutes().toString().padStart(2, '0')
  const time = `${month}/${day} ${hours}:${minutes}`
  
  const badgeMap: Record<string, string> = {
    '开心': '良好',
    '平静': '正常',
    '疲惫': '疲劳',
    '焦虑': '需关注',
    '愤怒': '需关注',
    '悲伤': '需关注',
    '惊讶': '正常'
  }
  
  const badgeClassMap: Record<string, string> = {
    '良好': 'badge-good',
    '正常': 'badge-normal',
    '疲劳': 'badge-tired',
    '需关注': 'badge-tired'
  }
  
  const record: MoodRecord = {
    id: Date.now().toString(),
    timestamp: Date.now(),
    time: time,
    emotion: result.emotion,
    emotion_emoji: result.emotion_emoji,
    fatigue_level: result.fatigue_level,
    confidence: result.confidence,
    suggestion: result.suggestion,
    status: result.emotion,
    badge: badgeMap[result.emotion] || '正常',
    badgeClass: badgeClassMap[badgeMap[result.emotion]] || 'badge-normal',
    isAutoDetected: isAuto
  }
  
  saveMoodRecord(record)
  historyRecords.value = getMoodHistory()
  
  saveMoodToBackend(record)
}

const saveMoodToBackend = async (record: MoodRecord) => {
  try {
    if (!authStore.token) {
      console.log('【大白】未登录，跳过同步')
      return
    }
    
    await moodApi.recordMood({
      emotion: record.emotion,
      emotion_emoji: record.emotion_emoji,
      fatigue_level: record.fatigue_level,
      confidence: record.confidence,
      suggestion: record.suggestion,
      diary: record.diary || ''
    })
    console.log('【大白】情绪记录已同步到服务器')
  } catch (error) {
    console.error('【大白】同步情绪记录失败:', error)
  }
}

const loadMoodHistoryFromBackend = async () => {
  try {
    if (!authStore.token) {
      console.log('【大白】未登录，使用本地数据')
      return
    }
    
    const res = await moodApi.getHistory(1, 10)
    if (res.data && res.data.records) {
      const backendRecords = res.data.records.map((r: any) => ({
        id: r.id.toString(),
        timestamp: new Date(r.createdAt).getTime(),
        time: new Date(r.createdAt).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
        emotion: r.emotion,
        emotionEmoji: r.emotionEmoji || '😊',
        fatigueLevel: r.fatigueLevel || 50,
        confidence: r.confidence || 0.8,
        suggestion: r.suggestion || '',
        status: r.emotion,
        badge: '正常',
        badgeClass: 'badge-normal',
        isAutoDetected: false
      }))
      historyRecords.value = backendRecords
    }
  } catch (error) {
    console.error('【大白】加载历史记录失败:', error)
    historyRecords.value = getMoodHistory()
  }
}

const dismissFeedback = () => {
  showFeedback.value = false
}

const openDiary = () => {
  if (lastResult.value) {
    currentRecordId.value = historyRecords.value[0]?.id || ''
    showDiaryModal.value = true
  }
}

const closeDiary = () => {
  showDiaryModal.value = false
}

const saveDiary = (data: { recordId: string; diary: string; tags: string[]; triggers: string[] }) => {
  saveMoodDiary(data.recordId, data.diary, data.tags, data.triggers)
  historyRecords.value = getMoodHistory()
  showDiaryModal.value = false
}

const viewRecordDetail = (record: MoodRecord) => {
  if (record.diary) {
    alert(`心情日记：${record.diary}\n标签：${record.tags?.join('、') || '无'}\n原因：${record.triggers?.join('、') || '无'}\n检测方式：${record.isAutoDetected ? '自动检测' : '手动检测'}`)
  }
}

const playMusic = () => {
  if (lastResult.value) {
    const suggestions = getPersonalizedSuggestions(lastResult.value.emotion)
    const musicList = suggestions.music || ['轻音乐']
    alert(`推荐音乐：${musicList.join('、')}`)
  }
}

const showNotifications = () => {
  alert('暂无新通知')
}

const toggleMonitoring = () => {
  if (monitorState.value.isActive) {
    stopMonitoring()
  } else {
    startMonitoring()
  }
}

const manualDetect = async () => {
  await startDetection()
}

const openMonitorSettings = () => {
  showMonitorSettings.value = true
}

const closeMonitorSettings = () => {
  showMonitorSettings.value = false
}

const updateMonitorSettings = async (newSettings: MonitorSettingsType) => {
  console.log('【大白】更新监测设置:', newSettings)
  await updateAutoMonitorSettings(newSettings)
}

onUnmounted(() => {
  stopCamera(videoStream.value)
  stopMonitoring()
})
</script>

<style scoped>
.mood-page {
  min-height: 100vh;
  background: var(--bg-primary);
  transition: background 0.3s ease;
}

.mood-page.dark-mode {
  --bg-primary: #1a1a2e;
  --bg-secondary: #16213e;
  --bg-tertiary: #0f3460;
  --text-primary: #e4e4e4;
  --text-secondary: #b8b8b8;
  --text-tertiary: #8a8a8a;
  --border: #2a2a4a;
  --border-light: #1a1a3a;
}

.mood-header {
  background: linear-gradient(135deg, var(--module-mood-light) 0%, var(--bg-primary) 100%);
  padding: calc(var(--safe-area-top) + var(--space-4)) var(--space-4) var(--space-6);
}

.greeting {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.greeting-text {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.greeting-sub {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-top: var(--space-1);
}

.header-actions {
  display: flex;
  gap: var(--space-2);
}

.dark-mode-btn,
.notification-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background: var(--bg-primary);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  font-size: 20px;
  transition: all 0.2s ease;
}

.dark-mode-btn:hover,
.notification-btn:hover {
  transform: scale(1.05);
}

.icon {
  font-size: 20px;
}

.detection-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-lg);
  margin-bottom: var(--space-5);
}

.camera-preview {
  width: 100%;
  aspect-ratio: 4/3;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  margin-bottom: var(--space-4);
  cursor: pointer;
}

.camera-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1);
  display: block;
  background: #000;
}

.camera-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--text-inverse);
}

.camera-icon {
  font-size: 48px;
  margin-bottom: var(--space-3);
  z-index: 1;
}

.camera-text {
  color: var(--text-inverse);
  font-size: var(--text-sm);
  z-index: 1;
}

.camera-status {
  position: absolute;
  top: var(--space-3);
  left: var(--space-3);
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: rgba(0, 0, 0, 0.6);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  z-index: 2;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
  background: #4CAF50;
}

.status-dot.active {
  background: #FF5722;
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.status-text {
  color: var(--text-inverse);
  font-size: var(--text-xs);
}

.pulse-ring {
  position: absolute;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 140, 105, 0.2) 0%, transparent 60%);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(0.8); opacity: 0.5; }
  50% { transform: scale(1.2); opacity: 1; }
}

.detection-btn {
  width: 100%;
  background: var(--module-mood-gradient);
  color: var(--text-inverse);
  padding: var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  border: none;
  cursor: pointer;
  box-shadow: var(--shadow-glow-mood);
  transition: transform 0.15s ease;
}

.detection-btn:active {
  transform: scale(0.98);
}

.detection-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.feedback-card {
  background: linear-gradient(135deg, #FFF8E1 0%, #FFF3E0 100%);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  margin-bottom: var(--space-4);
  border: 1px solid rgba(255, 140, 105, 0.2);
}

.feedback-header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
}

.feedback-icon {
  font-size: 24px;
}

.feedback-title {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.feedback-content {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: var(--space-3);
}

.feedback-actions {
  display: flex;
  gap: var(--space-2);
}

.feedback-btn {
  flex: 1;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  border: none;
  cursor: pointer;
  transition: all 0.15s ease;
}

.feedback-btn-primary {
  background: var(--module-mood);
  color: var(--text-inverse);
}

.feedback-btn-secondary {
  background: var(--bg-primary);
  color: var(--text-primary);
  border: 1px solid var(--border);
}

.status-section {
  margin-bottom: var(--space-5);
}

.section-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-3);
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.status-card {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  box-shadow: var(--shadow-md);
  border-left: 4px solid var(--module-mood);
}

.status-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--border-light);
}

.status-item:last-child {
  border-bottom: none;
}

.status-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  transition: all 0.3s ease;
}

.status-content {
  flex: 1;
}

.status-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.status-value {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-top: var(--space-1);
}

.suggestion-text {
  font-size: var(--text-sm);
  line-height: 1.4;
}

.fatigue-bar {
  width: 100%;
  height: 8px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  margin-top: var(--space-2);
  overflow: hidden;
}

.fatigue-progress {
  height: 100%;
  background: linear-gradient(90deg, var(--emotion-happy) 0%, var(--emotion-calm) 50%, var(--module-mood) 100%);
  border-radius: var(--radius-full);
  transition: width 0.5s ease;
}

.chart-section {
  margin-bottom: var(--space-5);
}

.history-section {
  margin-bottom: var(--space-5);
}

.history-card {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}

.history-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-light);
  cursor: pointer;
  transition: background 0.2s ease;
}

.history-item:hover {
  background: var(--bg-secondary);
}

.history-item:last-child {
  border-bottom: none;
}

.history-time {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  min-width: 70px;
}

.history-emotion {
  font-size: 24px;
}

.history-status {
  flex: 1;
  font-size: var(--text-base);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.diary-indicator,
.auto-indicator {
  font-size: 14px;
}

.history-badge {
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.badge-good {
  background: var(--emotion-happy-bg);
  color: var(--emotion-happy);
}

.badge-normal {
  background: var(--emotion-calm-bg);
  color: #E65100;
}

.badge-tired {
  background: var(--emotion-tired-bg);
  color: var(--emotion-tired);
}

.history-empty {
  padding: var(--space-6);
  text-align: center;
  color: var(--text-tertiary);
  font-size: var(--text-sm);
}

.slide-fade-enter-active {
  transition: all 0.3s ease;
}

.slide-fade-leave-active {
  transition: all 0.2s ease;
}

.slide-fade-enter-from {
  transform: translateY(-10px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateY(10px);
  opacity: 0;
}

.emotion-change-enter-active,
.emotion-change-leave-active {
  transition: all 0.3s ease;
}

.emotion-change-enter-from {
  transform: scale(0.9);
  opacity: 0;
}

.emotion-change-leave-to {
  transform: scale(1.1);
  opacity: 0;
}

.fatigue-change-enter-active {
  transition: width 0.5s ease;
}

.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
