<template>
  <div class="mood-page">
    <!-- 头部 -->
    <header class="mood-header">
      <div class="greeting">
        <div>
          <h1 class="greeting-text">{{ greeting }}，{{ userName }}</h1>
          <p class="greeting-sub">今天感觉怎么样？</p>
        </div>
        <button class="notification-btn" @click="showNotifications">
          <span class="icon">🔔</span>
        </button>
      </div>
    </header>

    <!-- 页面内容 -->
    <main class="page-content">
      <!-- 检测区域 -->
      <div class="detection-card">
        <div class="camera-preview" @click="startDetection">
          <div class="camera-icon">📹</div>
          <p class="camera-text">{{ isDetecting ? '检测中...' : '点击开始情绪检测' }}</p>
          <div v-if="isDetecting" class="pulse-ring"></div>
        </div>
        <button class="detection-btn" @click="startDetection" :disabled="isDetecting">
          {{ isDetecting ? '检测中...' : '开始情绪检测' }}
        </button>
      </div>

      <!-- 反馈建议 -->
      <div v-if="showFeedback" class="feedback-card">
        <div class="feedback-header">
          <span class="feedback-icon">💡</span>
          <span class="feedback-title">{{ feedbackTitle }}</span>
        </div>
        <div class="feedback-content" v-html="feedbackContent"></div>
        <div class="feedback-actions">
          <button class="feedback-btn feedback-btn-primary" @click="dismissFeedback">我知道了</button>
          <button v-if="showMusicBtn" class="feedback-btn feedback-btn-secondary" @click="playMusic">播放音乐</button>
        </div>
      </div>

      <!-- 当前状态 -->
      <section class="status-section">
        <h2 class="section-title">
          <span>📊</span>
          <span>当前状态</span>
        </h2>
        <div class="status-card">
          <div class="status-item">
            <div class="status-icon emotion" :style="{ background: currentEmotion.bgColor }">
              {{ currentEmotion.emoji }}
            </div>
            <div class="status-content">
              <div class="status-label">情绪状态</div>
              <div class="status-value">{{ currentEmotion.label }}</div>
            </div>
          </div>
          <div class="status-item">
            <div class="status-icon fatigue" :style="{ background: fatigueBgColor }">
              😴
            </div>
            <div class="status-content">
              <div class="status-label">疲劳程度</div>
              <div class="status-value">{{ fatigueLevel }}/100</div>
              <div class="fatigue-bar">
                <div class="fatigue-progress" :style="{ width: fatigueLevel + '%' }"></div>
              </div>
            </div>
          </div>
          <div class="status-item">
            <div class="status-icon tip">💡</div>
            <div class="status-content">
              <div class="status-label">建议</div>
              <div class="status-value">{{ suggestion }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- 历史记录 -->
      <section class="history-section">
        <h2 class="section-title">
          <span>📈</span>
          <span>历史记录</span>
        </h2>
        <div class="history-card">
          <div
            v-for="(record, index) in historyRecords"
            :key="index"
            class="history-item"
          >
            <div class="history-time">{{ record.time }}</div>
            <div class="history-emotion">{{ record.emoji }}</div>
            <div class="history-status">{{ record.status }}</div>
            <span class="history-badge" :class="record.badgeClass">{{ record.badge }}</span>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const userName = ref('小明')
const isDetecting = ref(false)
const showFeedback = ref(true)
const showMusicBtn = ref(true)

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

const suggestion = ref('状态不错，继续保持！')

const feedbackTitle = ref('疲劳提醒')
const feedbackContent = ref(`检测到您的疲劳指数较高 (78/100)，建议：<br>
• 出去走动5-10分钟<br>
• 听一首轻松的音乐<br>
• 做几次深呼吸`)

const historyRecords = ref([
  { time: '今天 10:00', emoji: '😊', status: '开心', badge: '良好', badgeClass: 'badge-good' },
  { time: '今天 08:30', emoji: '😐', status: '平静', badge: '正常', badgeClass: 'badge-normal' },
  { time: '昨天 20:00', emoji: '😔', status: '疲惫', badge: '疲劳', badgeClass: 'badge-tired' },
  { time: '昨天 14:00', emoji: '😰', status: '焦虑', badge: '需关注', badgeClass: 'badge-tired' }
])

const startDetection = () => {
  if (isDetecting.value) return
  isDetecting.value = true
  setTimeout(() => {
    isDetecting.value = false
    // 模拟检测结果
    fatigueLevel.value = Math.floor(Math.random() * 100)
  }, 3000)
}

const dismissFeedback = () => {
  showFeedback.value = false
}

const playMusic = () => {
  alert('播放放松音乐...')
}

const showNotifications = () => {
  alert('暂无新通知')
}
</script>

<style scoped>
.mood-page {
  min-height: 100vh;
  background: var(--bg-primary);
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

.pulse-ring {
  position: absolute;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 140, 105, 0.2) 0%, transparent 60%);
  animation: pulse 2s ease-in-out infinite;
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
</style>
