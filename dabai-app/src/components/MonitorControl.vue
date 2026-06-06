<template>
  <div class="monitor-control">
    <div class="control-header">
      <div class="mode-badge" :class="`mode-${state.currentMode}`">
        {{ modeLabel }}
      </div>
      <div class="status-indicator">
        <span class="status-dot" :class="statusClass"></span>
        <span class="status-text">{{ statusText }}</span>
      </div>
    </div>

    <div class="control-body">
      <div class="stats-row">
        <div class="stat-item">
          <div class="stat-value">{{ stats.todayCount }}</div>
          <div class="stat-label">今日检测</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.averageEmotionEmoji }}</div>
          <div class="stat-label">{{ stats.averageEmotion }}</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.averageFatigue }}</div>
          <div class="stat-label">疲劳度</div>
        </div>
      </div>

      <div v-if="state.isActive && state.nextDetectionTime" class="next-detection">
        <div class="countdown-label">下次检测</div>
        <div class="countdown-time">{{ formatCountdown }}</div>
      </div>

      <div v-if="state.errorMessage" class="error-message">
        <span class="error-icon">⚠️</span>
        <span>{{ state.errorMessage }}</span>
      </div>

      <div class="control-actions">
        <button
          v-if="state.currentMode !== 'manual'"
          :class="['control-btn', state.isActive ? 'btn-stop' : 'btn-start']"
          @click="toggleMonitoring"
        >
          {{ state.isActive ? '暂停监测' : '开始监测' }}
        </button>
        
        <button class="control-btn btn-manual" @click="manualDetect">
          立即检测
        </button>
        
        <button class="control-btn btn-settings" @click="openSettings">
          <span class="settings-icon">⚙️</span>
          <span class="settings-text">设置</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import type { MonitorState, MonitorStats, MonitorMode } from '../types'

interface Props {
  state: MonitorState
  stats: MonitorStats
}

const props = defineProps<Props>()

const emit = defineEmits(['toggle', 'manualDetect', 'openSettings'])

const currentTime = ref(Date.now())
let countdownTimer: NodeJS.Timeout | null = null

const modeLabel = computed(() => {
  const labels: Record<MonitorMode, string> = {
    manual: '手动模式',
    auto: '自动模式',
    focus: '专注模式'
  }
  return labels[props.state.currentMode]
})

const statusClass = computed(() => {
  return {
    'status-idle': props.state.status === 'idle',
    'status-monitoring': props.state.status === 'monitoring',
    'status-paused': props.state.status === 'paused',
    'status-error': props.state.status === 'error'
  }
})

const statusText = computed(() => {
  const texts = {
    idle: '待机中',
    monitoring: '监测中',
    paused: '已暂停',
    error: '错误'
  }
  return texts[props.state.status]
})

const formatCountdown = computed(() => {
  if (!props.state.nextDetectionTime) {
    console.log('【MonitorControl】formatCountdown: 没有 nextDetectionTime')
    return ''
  }
  
  const diff = Math.max(0, props.state.nextDetectionTime - currentTime.value)
  const minutes = Math.floor(diff / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)
  
  const result = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  console.log('【MonitorControl】倒计时:', result, '状态:', props.state.status)
  return result
})

const startCountdownTimer = () => {
  if (countdownTimer) {
    console.log('【MonitorControl】定时器已存在，清除旧的')
    clearInterval(countdownTimer)
  }
  console.log('【MonitorControl】启动倒计时定时器')
  countdownTimer = setInterval(() => {
    currentTime.value = Date.now()
  }, 1000)
}

const stopCountdownTimer = () => {
  if (countdownTimer) {
    console.log('【MonitorControl】停止倒计时定时器')
    clearInterval(countdownTimer)
    countdownTimer = null
  }
}

watch(() => props.state.isActive, (isActive) => {
  console.log('【MonitorControl】isActive 变化:', isActive, 'nextDetectionTime:', props.state.nextDetectionTime)
  if (isActive && props.state.nextDetectionTime) {
    startCountdownTimer()
  } else {
    stopCountdownTimer()
  }
}, { immediate: true })

watch(() => props.state.nextDetectionTime, (newTime) => {
  console.log('【MonitorControl】nextDetectionTime 变化:', newTime, 'isActive:', props.state.isActive)
  if (props.state.isActive && newTime) {
    startCountdownTimer()
  }
}, { immediate: true })

onMounted(() => {
  if (props.state.isActive && props.state.nextDetectionTime) {
    startCountdownTimer()
  }
})

onUnmounted(() => {
  stopCountdownTimer()
})

const toggleMonitoring = () => {
  emit('toggle')
}

const manualDetect = () => {
  emit('manualDetect')
}

const openSettings = () => {
  emit('openSettings')
}
</script>

<style scoped>
.monitor-control {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-4);
  box-shadow: var(--shadow-lg);
  margin-bottom: var(--space-4);
}

.control-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-4);
}

.mode-badge {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

.mode-manual {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.mode-auto {
  background: var(--module-mood-light);
  color: var(--module-mood);
}

.mode-focus {
  background: #E3F2FD;
  color: #1976D2;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
}

.status-idle {
  background: var(--text-tertiary);
}

.status-monitoring {
  background: #4CAF50;
  animation: pulse-dot 2s infinite;
}

.status-paused {
  background: #FF9800;
}

.status-error {
  background: #F44336;
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.status-text {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.control-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.stats-row {
  display: flex;
  justify-content: space-around;
  padding: var(--space-3);
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
}

.stat-value {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.stat-label {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.next-detection {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-3);
  background: var(--module-mood-light);
  border-radius: var(--radius-md);
}

.countdown-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.countdown-time {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--module-mood);
  font-family: monospace;
}

.error-message {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2);
  background: #FFEBEE;
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: #C62828;
}

.error-icon {
  font-size: 16px;
}

.control-actions {
  display: flex;
  gap: var(--space-2);
}

.control-btn {
  flex: 1;
  padding: var(--space-3);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-start {
  background: var(--module-mood);
  color: var(--text-inverse);
}

.btn-stop {
  background: #FF5722;
  color: var(--text-inverse);
}

.btn-manual {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.btn-settings {
  background: var(--bg-tertiary);
  color: var(--text-primary);
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
}

.settings-icon {
  font-size: 18px;
  display: inline-flex;
  align-items: center;
}

.settings-text {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  display: inline-block;
}

.control-btn:active {
  transform: scale(0.98);
}
</style>
