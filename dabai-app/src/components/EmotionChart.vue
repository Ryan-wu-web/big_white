<template>
  <div class="emotion-chart">
    <div class="chart-header">
      <h3 class="chart-title">{{ title }}</h3>
      <div class="chart-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          :class="['chart-tab', { active: activeTab === tab.value }]"
          @click="activeTab = tab.value"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>
    
    <div v-if="activeTab === 'trend'" class="chart-content">
      <div class="trend-chart">
        <div class="chart-y-axis">
          <span>100</span>
          <span>75</span>
          <span>50</span>
          <span>25</span>
          <span>0</span>
        </div>
        <div class="chart-area">
          <svg class="chart-svg" viewBox="0 0 300 150">
            <defs>
              <linearGradient id="emotionGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style="stop-color:#FFB74D;stop-opacity:0.3" />
                <stop offset="100%" style="stop-color:#FFB74D;stop-opacity:0" />
              </linearGradient>
            </defs>
            <path
              v-if="chartPoints.length > 1"
              :d="areaPath"
              fill="url(#emotionGradient)"
            />
            <path
              v-if="chartPoints.length > 1"
              :d="linePath"
              fill="none"
              stroke="#FFB74D"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <g v-for="(point, index) in chartPoints" :key="index">
              <circle
                :cx="point.x"
                :cy="point.y"
                r="4"
                fill="#FFB74D"
                stroke="#fff"
                stroke-width="2"
                class="chart-point"
                @mouseenter="hoveredPoint = index"
                @mouseleave="hoveredPoint = null"
              />
              <text
                v-if="hoveredPoint === index"
                :x="point.x"
                :y="point.y - 10"
                text-anchor="middle"
                class="chart-label"
              >
                {{ point.label }}
              </text>
            </g>
          </svg>
          <div class="chart-x-axis">
            <span v-for="(label, index) in xLabels" :key="index">{{ label }}</span>
          </div>
        </div>
      </div>
      <div class="chart-legend">
        <div class="legend-item">
          <span class="legend-color" style="background: #FFB74D"></span>
          <span>情绪指数</span>
        </div>
      </div>
    </div>
    
    <div v-else-if="activeTab === 'distribution'" class="chart-content">
      <div class="distribution-chart">
        <div
          v-for="item in distributionData"
          :key="item.emotion"
          class="distribution-item"
        >
          <div class="distribution-label">
            <span class="distribution-emoji">{{ getEmotionEmoji(item.emotion) }}</span>
            <span class="distribution-name">{{ item.emotion }}</span>
          </div>
          <div class="distribution-bar-container">
            <div
              class="distribution-bar"
              :style="{
                width: item.percentage + '%',
                background: item.color
              }"
            >
              <span class="distribution-percent">{{ item.percentage }}%</span>
            </div>
          </div>
          <span class="distribution-count">{{ item.count }}次</span>
        </div>
      </div>
    </div>
    
    <div v-else-if="activeTab === 'fatigue'" class="chart-content">
      <div class="trend-chart">
        <div class="chart-y-axis">
          <span>100</span>
          <span>75</span>
          <span>50</span>
          <span>25</span>
          <span>0</span>
        </div>
        <div class="chart-area">
          <svg class="chart-svg" viewBox="0 0 300 150">
            <defs>
              <linearGradient id="fatigueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style="stop-color:#90A4AE;stop-opacity:0.3" />
                <stop offset="100%" style="stop-color:#90A4AE;stop-opacity:0" />
              </linearGradient>
            </defs>
            <path
              v-if="fatiguePoints.length > 1"
              :d="fatigueAreaPath"
              fill="url(#fatigueGradient)"
            />
            <path
              v-if="fatiguePoints.length > 1"
              :d="fatigueLinePath"
              fill="none"
              stroke="#90A4AE"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <g v-for="(point, index) in fatiguePoints" :key="index">
              <circle
                :cx="point.x"
                :cy="point.y"
                r="4"
                fill="#90A4AE"
                stroke="#fff"
                stroke-width="2"
                class="chart-point"
              />
            </g>
          </svg>
          <div class="chart-x-axis">
            <span v-for="(label, index) in xLabels" :key="index">{{ label }}</span>
          </div>
        </div>
      </div>
      <div class="chart-legend">
        <div class="legend-item">
          <span class="legend-color" style="background: #90A4AE"></span>
          <span>疲劳指数</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getEmotionTrend, getEmotionDistribution } from '../services/moodAnalysisService'
import type { EmotionTrend, EmotionDistribution } from '../types'

interface Props {
  title?: string
}

withDefaults(defineProps<Props>(), {
  title: '情绪趋势'
})

const activeTab = ref('trend')
const hoveredPoint = ref<number | null>(null)
const trendData = ref<EmotionTrend[]>([])
const distributionData = ref<EmotionDistribution[]>([])

const tabs = [
  { label: '情绪趋势', value: 'trend' },
  { label: '情绪分布', value: 'distribution' },
  { label: '疲劳度', value: 'fatigue' }
]

const xLabels = computed(() => {
  return trendData.value.map(item => {
    const date = new Date(item.date)
    return `${date.getMonth() + 1}/${date.getDate()}`
  })
})

const chartPoints = computed(() => {
  if (trendData.value.length === 0) return []
  
  const padding = 20
  const width = 300 - padding * 2
  const height = 150 - padding * 2
  
  return trendData.value.map((item, index) => {
    const x = padding + (index / Math.max(trendData.value.length - 1, 1)) * width
    const y = padding + (1 - item.emotionScore / 100) * height
    return {
      x,
      y,
      label: `${item.emotion} (${item.emotionScore})`
    }
  })
})

const linePath = computed(() => {
  if (chartPoints.value.length === 0) return ''
  return chartPoints.value.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
})

const areaPath = computed(() => {
  if (chartPoints.value.length === 0) return ''
  const padding = 20
  const height = 150 - padding
  const points = chartPoints.value
  const pathStart = `M ${points[0].x} ${height}`
  const pathLine = points.map(p => `L ${p.x} ${p.y}`).join(' ')
  const pathEnd = `L ${points[points.length - 1].x} ${height} Z`
  return `${pathStart} ${pathLine} ${pathEnd}`
})

const fatiguePoints = computed(() => {
  if (trendData.value.length === 0) return []
  
  const padding = 20
  const width = 300 - padding * 2
  const height = 150 - padding * 2
  
  return trendData.value.map((item, index) => {
    const x = padding + (index / Math.max(trendData.value.length - 1, 1)) * width
    const y = padding + (1 - item.fatigueLevel / 100) * height
    return { x, y }
  })
})

const fatigueLinePath = computed(() => {
  if (fatiguePoints.value.length === 0) return ''
  return fatiguePoints.value.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
})

const fatigueAreaPath = computed(() => {
  if (fatiguePoints.value.length === 0) return ''
  const padding = 20
  const height = 150 - padding
  const points = fatiguePoints.value
  const pathStart = `M ${points[0].x} ${height}`
  const pathLine = points.map(p => `L ${p.x} ${p.y}`).join(' ')
  const pathEnd = `L ${points[points.length - 1].x} ${height} Z`
  return `${pathStart} ${pathLine} ${pathEnd}`
})

const getEmotionEmoji = (emotion: string): string => {
  const emojiMap: Record<string, string> = {
    '开心': '😊',
    '兴奋': '🤩',
    '愉悦': '😄',
    '满足': '😌',
    '惊喜': '😲',
    '平静': '😌',
    '放松': '😎',
    '专注': '🧐',
    '思考': '🤔',
    '疲惫': '😴',
    '困倦': '😪',
    '困惑': '😕',
    '焦虑': '😰',
    '紧张': '😰',
    '担忧': '😟',
    '悲伤': '😢',
    '难过': '😞',
    '沮丧': '😔',
    '愤怒': '😠',
    '生气': '😡',
    '惊讶': '😲'
  }
  return emojiMap[emotion] || '😐'
}

onMounted(() => {
  trendData.value = getEmotionTrend(7)
  distributionData.value = getEmotionDistribution(7)
})
</script>

<style scoped>
.emotion-chart {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  box-shadow: var(--shadow-md);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-4);
}

.chart-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0;
}

.chart-tabs {
  display: flex;
  gap: var(--space-1);
}

.chart-tab {
  padding: var(--space-1) var(--space-3);
  border: none;
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: all 0.2s ease;
}

.chart-tab.active {
  background: var(--module-mood);
  color: var(--text-inverse);
}

.chart-content {
  min-height: 200px;
}

.trend-chart {
  display: flex;
  gap: var(--space-2);
}

.chart-y-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  padding: var(--space-2) 0;
}

.chart-area {
  flex: 1;
  position: relative;
}

.chart-svg {
  width: 100%;
  height: 150px;
}

.chart-point {
  cursor: pointer;
  transition: r 0.2s ease;
}

.chart-point:hover {
  r: 6;
}

.chart-label {
  font-size: 10px;
  fill: var(--text-primary);
  font-weight: var(--font-medium);
}

.chart-x-axis {
  display: flex;
  justify-content: space-between;
  margin-top: var(--space-2);
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.chart-legend {
  display: flex;
  justify-content: center;
  gap: var(--space-4);
  margin-top: var(--space-3);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: var(--radius-sm);
}

.distribution-chart {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.distribution-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.distribution-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 80px;
}

.distribution-emoji {
  font-size: 20px;
}

.distribution-name {
  font-size: var(--text-sm);
  color: var(--text-primary);
}

.distribution-bar-container {
  flex: 1;
  height: 24px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.distribution-bar {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: var(--space-2);
  transition: width 0.5s ease;
}

.distribution-percent {
  font-size: var(--text-xs);
  color: var(--text-inverse);
  font-weight: var(--font-medium);
}

.distribution-count {
  min-width: 40px;
  font-size: var(--text-sm);
  color: var(--text-secondary);
  text-align: right;
}
</style>
