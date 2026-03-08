<template>
  <div class="rest-page">
    <!-- 头部 -->
    <header class="rest-header">
      <div class="header-content">
        <h1 class="header-title">个人健康管理</h1>
        <button class="settings-btn" @click="showSettings">
          <span>⚙️</span>
        </button>
      </div>
    </header>

    <!-- 页面内容 -->
    <main class="page-content">
      <!-- 今日行程 -->
      <section class="schedule-section">
        <div class="schedule-card">
          <div class="schedule-header">
            <div class="schedule-title">
              <span>📅</span>
              <span>今日行程</span>
            </div>
            <span class="schedule-progress">{{ completedTasks }}/{{ totalTasks }} 完成</span>
          </div>
          <div class="schedule-list">
            <div
              v-for="(task, index) in scheduleTasks"
              :key="index"
              class="schedule-item"
              @click="toggleTask(index)"
            >
              <div class="schedule-checkbox" :class="{ checked: task.completed }">
                <span v-if="task.completed">✓</span>
              </div>
              <div class="schedule-content">
                <div class="schedule-time">{{ task.time }}</div>
                <div class="schedule-task" :class="{ completed: task.completed }">{{ task.name }}</div>
                <div v-if="task.suggestion" class="ai-suggestion">
                  <span>🤖</span>
                  <span>{{ task.suggestion }}</span>
                </div>
              </div>
              <div class="schedule-icon">{{ task.icon }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- 专注计时器 -->
      <section class="focus-section">
        <h2 class="section-title">
          <span>⏱️</span>
          <span>专注计时器</span>
        </h2>
        <div class="focus-card">
          <div class="focus-timer">
            <div class="timer-display">{{ formatTime(focusTime) }}</div>
            <div class="timer-progress">
              <div class="timer-bar" :style="{ width: focusProgress + '%' }"></div>
            </div>
          </div>
          <div class="focus-controls">
            <button class="focus-btn" @click="adjustTime(-5)">-5分</button>
            <button class="focus-btn focus-btn-primary" @click="toggleFocus">
              {{ isFocusing ? '暂停' : '开始专注' }}
            </button>
            <button class="focus-btn" @click="adjustTime(5)">+5分</button>
          </div>
        </div>
      </section>

      <!-- 正念练习 -->
      <section class="mindfulness-section">
        <h2 class="section-title">
          <span>🧘</span>
          <span>正念练习</span>
        </h2>
        <div class="mindfulness-card">
          <div class="breathing-exercise">
            <div class="breath-circle" :class="{ breathing: isBreathing }">
              <div class="breath-inner">
                <span class="breath-icon">🌬️</span>
                <span class="breath-text">{{ breathText }}</span>
              </div>
            </div>
            <button class="breath-btn" @click="toggleBreathing">
              {{ isBreathing ? '停止练习' : '开始呼吸练习' }}
            </button>
          </div>
          <div class="mindfulness-tips">
            <h3 class="tips-title">💡 正念小贴士</h3>
            <ul class="tips-list">
              <li v-for="(tip, index) in mindfulnessTips" :key="index">{{ tip }}</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 健康数据 -->
      <section class="health-section">
        <h2 class="section-title">
          <span>📊</span>
          <span>健康数据</span>
        </h2>
        <div class="health-grid">
          <div class="health-card">
            <div class="health-icon">😴</div>
            <div class="health-value">7.5h</div>
            <div class="health-label">睡眠时长</div>
          </div>
          <div class="health-card">
            <div class="health-icon">🚶</div>
            <div class="health-value">8,432</div>
            <div class="health-label">今日步数</div>
          </div>
          <div class="health-card">
            <div class="health-icon">💧</div>
            <div class="health-value">1.2L</div>
            <div class="health-label">饮水量</div>
          </div>
          <div class="health-card">
            <div class="health-icon">🧘</div>
            <div class="health-value">15min</div>
            <div class="health-label">正念时间</div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const scheduleTasks = ref([
  { time: '09:00', name: '晨间冥想', completed: true, icon: '🧘', suggestion: '' },
  { time: '10:00', name: '团队会议', completed: false, icon: '💼', suggestion: '建议会前做3分钟正念' },
  { time: '14:00', name: '专注工作', completed: false, icon: '💻', suggestion: '每25分钟休息一次' },
  { time: '18:00', name: '运动健身', completed: false, icon: '🏃', suggestion: '' }
])

const completedTasks = computed(() => scheduleTasks.value.filter(t => t.completed).length)
const totalTasks = computed(() => scheduleTasks.value.length)

const toggleTask = (index: number) => {
  scheduleTasks.value[index].completed = !scheduleTasks.value[index].completed
}

const focusTime = ref(25 * 60)
const maxFocusTime = ref(60 * 60)
const isFocusing = ref(false)
let focusInterval: number | null = null

const focusProgress = computed(() => (focusTime.value / maxFocusTime.value) * 100)

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const toggleFocus = () => {
  if (isFocusing.value) {
    isFocusing.value = false
    if (focusInterval) {
      clearInterval(focusInterval)
      focusInterval = null
    }
  } else {
    isFocusing.value = true
    focusInterval = window.setInterval(() => {
      if (focusTime.value > 0) {
        focusTime.value--
      } else {
        isFocusing.value = false
        if (focusInterval) {
          clearInterval(focusInterval)
          focusInterval = null
        }
        alert('专注时间结束！')
      }
    }, 1000)
  }
}

const adjustTime = (minutes: number) => {
  focusTime.value = Math.max(0, Math.min(maxFocusTime.value, focusTime.value + minutes * 60))
}

const isBreathing = ref(false)
const breathText = ref('准备开始')
let breathInterval: number | null = null

const toggleBreathing = () => {
  if (isBreathing.value) {
    isBreathing.value = false
    breathText.value = '准备开始'
    if (breathInterval) {
      clearInterval(breathInterval)
      breathInterval = null
    }
  } else {
    isBreathing.value = true
    let phase = 0
    breathText.value = '吸气...'
    breathInterval = window.setInterval(() => {
      phase = (phase + 1) % 3
      if (phase === 0) breathText.value = '吸气...'
      else if (phase === 1) breathText.value = '保持...'
      else breathText.value = '呼气...'
    }, 4000)
  }
}

const mindfulnessTips = [
  '每天花5分钟关注呼吸',
  '工作时每小时休息一次',
  '睡前进行身体扫描冥想',
  '吃饭时专注于食物的味道'
]

const showSettings = () => {
  alert('设置功能')
}
</script>

<style scoped>
.rest-page {
  min-height: 100vh;
  background: var(--bg-primary);
}

.rest-header {
  background: linear-gradient(135deg, var(--module-rest-light) 0%, var(--bg-primary) 100%);
  padding: calc(var(--safe-area-top) + var(--space-4)) var(--space-4) var(--space-6);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.settings-btn {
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
}

.schedule-section {
  margin-bottom: var(--space-5);
}

.schedule-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-lg);
  border-left: 4px solid var(--module-rest);
}

.schedule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--border-light);
}

.schedule-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.schedule-progress {
  font-size: var(--text-sm);
  color: var(--module-rest);
  font-weight: var(--font-medium);
}

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.schedule-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.15s ease;
}

.schedule-item:active {
  transform: scale(0.98);
}

.schedule-checkbox {
  width: 24px;
  height: 24px;
  border: 2px solid var(--border);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
  transition: all 0.15s ease;
}

.schedule-checkbox.checked {
  background: var(--module-rest);
  border-color: var(--module-rest);
  color: var(--text-inverse);
}

.schedule-content {
  flex: 1;
}

.schedule-time {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-bottom: var(--space-1);
}

.schedule-task {
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.schedule-task.completed {
  text-decoration: line-through;
  color: var(--text-tertiary);
}

.ai-suggestion {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  margin-top: var(--space-2);
  padding: var(--space-1) var(--space-2);
  background: var(--module-rest-light);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  color: var(--module-rest);
}

.schedule-icon {
  font-size: 24px;
}

.focus-section {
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

.focus-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-md);
}

.focus-timer {
  text-align: center;
  margin-bottom: var(--space-4);
}

.timer-display {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--module-rest);
  font-family: monospace;
  margin-bottom: var(--space-3);
}

.timer-progress {
  width: 100%;
  height: 8px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.timer-bar {
  height: 100%;
  background: var(--module-rest-gradient);
  border-radius: var(--radius-full);
  transition: width 1s linear;
}

.focus-controls {
  display: flex;
  justify-content: center;
  gap: var(--space-3);
}

.focus-btn {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  border: 1px solid var(--border);
  background: var(--bg-primary);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.15s ease;
}

.focus-btn-primary {
  background: var(--module-rest-gradient);
  color: var(--text-inverse);
  border: none;
  box-shadow: var(--shadow-glow-rest);
}

.mindfulness-section {
  margin-bottom: var(--space-5);
}

.mindfulness-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-md);
}

.breathing-exercise {
  text-align: center;
  margin-bottom: var(--space-5);
  padding-bottom: var(--space-5);
  border-bottom: 1px solid var(--border-light);
}

.breath-circle {
  width: 150px;
  height: 150px;
  margin: 0 auto var(--space-4);
  border-radius: var(--radius-full);
  background: linear-gradient(135deg, var(--module-rest-light) 0%, var(--bg-primary) 100%);
  border: 3px solid var(--module-rest);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.breath-circle.breathing {
  animation: breathe 4s ease-in-out infinite;
}

.breath-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
}

.breath-icon {
  font-size: 32px;
}

.breath-text {
  font-size: var(--text-sm);
  color: var(--module-rest);
  font-weight: var(--font-medium);
}

.breath-btn {
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-full);
  background: var(--module-rest-gradient);
  color: var(--text-inverse);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  border: none;
  cursor: pointer;
  box-shadow: var(--shadow-glow-rest);
  transition: transform 0.15s ease;
}

.breath-btn:active {
  transform: scale(0.98);
}

.mindfulness-tips {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.tips-title {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-3);
}

.tips-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.tips-list li {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  padding-left: var(--space-4);
  position: relative;
}

.tips-list li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: var(--module-rest);
}

.health-section {
  margin-bottom: var(--space-5);
}

.health-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
}

.health-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-4);
  box-shadow: var(--shadow-md);
  text-align: center;
}

.health-icon {
  font-size: 32px;
  margin-bottom: var(--space-2);
}

.health-value {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-1);
}

.health-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}
</style>
