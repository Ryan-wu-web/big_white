<template>
  <div class="user-detail-page">
    <div class="page-header">
      <div class="header-left">
        <el-button text @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <h1 class="page-title">用户详情</h1>
      </div>
    </div>

    <div class="detail-content">
      <el-card class="profile-card">
        <div class="profile-header">
          <div class="avatar-large">{{ user.avatar }}</div>
          <div class="profile-info">
            <h2 class="profile-name">{{ user.name }}</h2>
            <p class="profile-id">ID: {{ user.id }}</p>
            <div class="profile-tags">
              <el-tag v-if="user.isMember" type="warning" effect="dark">⭐ 高级会员</el-tag>
              <el-tag :type="user.status === 'active' ? 'success' : 'info'">
                {{ user.status === 'active' ? '活跃' : '不活跃' }}
              </el-tag>
            </div>
          </div>
        </div>
        <div class="profile-meta">
          <div class="meta-item">
            <span class="meta-icon">📱</span>
            <span class="meta-value">{{ user.phone }}</span>
          </div>
          <div class="meta-item">
            <span class="meta-icon">📅</span>
            <span class="meta-value">注册于 {{ user.registerTime }}</span>
          </div>
          <div class="meta-item">
            <span class="meta-icon">🕐</span>
            <span class="meta-value">最后登录 {{ user.lastLoginTime }}</span>
          </div>
        </div>
      </el-card>

      <div class="stats-row">
        <el-card class="stat-card">
          <div class="stat-value">{{ stats.consecutiveDays }}</div>
          <div class="stat-label">连续打卡</div>
        </el-card>
        <el-card class="stat-card">
          <div class="stat-value">{{ stats.totalMinutes }}</div>
          <div class="stat-label">正念时长(分)</div>
        </el-card>
        <el-card class="stat-card">
          <div class="stat-value">{{ stats.moodRecords }}</div>
          <div class="stat-label">心情记录</div>
        </el-card>
        <el-card class="stat-card">
          <div class="stat-value">{{ stats.chatSessions }}</div>
          <div class="stat-label">咨询次数</div>
        </el-card>
      </div>

      <div class="tabs-wrapper">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="📊 情绪档案" name="emotion">
            <div class="emotion-content">
              <el-card>
                <template #header>
                  <span class="card-title">📈 情绪趋势（近30天）</span>
                </template>
                <div ref="emotionChart" class="chart-container"></div>
              </el-card>

              <div class="emotion-cards">
                <el-card class="emotion-profile-card">
                  <template #header>
                    <span class="card-title">🎭 情绪画像</span>
                  </template>
                  <div class="profile-item">
                    <span class="profile-label">主要情绪</span>
                    <span class="profile-value">{{ emotionProfile.dominantEmotionEmoji }} {{ emotionProfile.dominantEmotion }}</span>
                  </div>
                  <div class="profile-item">
                    <span class="profile-label">平均疲劳</span>
                    <span class="profile-value">{{ emotionProfile.averageFatigue }}/100</span>
                  </div>
                  <div class="profile-item">
                    <span class="profile-label">情绪稳定度</span>
                    <span class="profile-value">{{ emotionProfile.stability === 'high' ? '高' : emotionProfile.stability === 'medium' ? '中' : '低' }}</span>
                  </div>
                </el-card>

                <el-card class="risk-card">
                  <template #header>
                    <span class="card-title">⚠️ 风险评估</span>
                  </template>
                  <div class="risk-level" :class="'level-' + riskLevel">
                    <span class="risk-icon">{{ riskLevel === 'low' ? '🟢' : riskLevel === 'medium' ? '🟡' : '🔴' }}</span>
                    <span class="risk-text">风险等级: {{ riskLevel === 'low' ? '低' : riskLevel === 'medium' ? '中' : '高' }}</span>
                  </div>
                  <div class="risk-factors">
                    <div v-for="factor in riskFactors" :key="factor" class="factor-item">
                      <el-icon><Warning /></el-icon>
                      {{ factor }}
                    </div>
                  </div>
                </el-card>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="📝 检测记录" name="records">
            <el-card>
              <div class="records-list">
                <div v-for="record in recentRecords" :key="record.id" class="record-item">
                  <div class="record-time">{{ record.time }}</div>
                  <div class="record-emotion">{{ record.emotionEmoji }} {{ record.emotion }}</div>
                  <div class="record-fatigue">疲劳 {{ record.fatigueLevel }}</div>
                  <div v-if="record.diary" class="record-diary">"{{ record.diary }}"</div>
                </div>
              </div>
            </el-card>
          </el-tab-pane>

          <el-tab-pane label="💬 咨询记录" name="chats">
            <el-card>
              <div class="chat-list">
                <div v-for="chat in chatSessions" :key="chat.id" class="chat-item">
                  <div class="chat-time">{{ chat.startTime }}</div>
                  <div class="chat-duration">{{ chat.duration }}分钟</div>
                  <div class="chat-emotion">
                    {{ chat.emotionBefore }} → {{ chat.emotionAfter }}
                  </div>
                  <div class="chat-keywords">
                    <el-tag v-for="kw in chat.keywords" :key="kw" size="small">{{ kw }}</el-tag>
                  </div>
                </div>
              </div>
            </el-card>
          </el-tab-pane>
        </el-tabs>
      </div>

      <div class="action-bar">
        <el-button type="primary" @click="exportReport">导出报告</el-button>
        <el-button @click="addNote">添加备注</el-button>
        <el-button @click="markFollow">标记关注</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft, Warning } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { User, UserStats, MoodRecord, EmotionProfile, ChatSession } from '@/types'

const router = useRouter()
const route = useRoute()

const activeTab = ref('emotion')
const emotionChart = ref<HTMLElement>()

const user = ref<User & { avatar: string }>({
  id: route.params.id as string,
  phone: '138****1234',
  name: '小明',
  avatar: '😊',
  isMember: true,
  registerTime: '2024-01-15',
  lastLoginTime: '2024-03-25 14:30',
  status: 'active'
})

const stats = ref<UserStats>({
  consecutiveDays: 15,
  totalMinutes: 320,
  moodRecords: 48,
  chatSessions: 12
})

const emotionProfile = ref<EmotionProfile>({
  dominantEmotion: '快乐',
  dominantEmotionEmoji: '😊',
  averageFatigue: 42,
  stability: 'high',
  emotionDistribution: []
})

const riskLevel = ref<'low' | 'medium' | 'high'>('low')
const riskFactors = ref<string[]>([])

const recentRecords = ref<(MoodRecord & { time: string })[]>([
  { id: '1', timestamp: Date.now(), time: '03-25 14:30', emotion: '平静', emotionEmoji: '😊', fatigueLevel: 35, confidence: 0.9, suggestion: '状态不错', diary: '午休后状态不错' },
  { id: '2', timestamp: Date.now(), time: '03-25 10:15', emotion: '快乐', emotionEmoji: '😄', fatigueLevel: 28, confidence: 0.95, suggestion: '继续保持', diary: '今天心情很好' },
  { id: '3', timestamp: Date.now(), time: '03-24 22:00', emotion: '疲惫', emotionEmoji: '😴', fatigueLevel: 72, confidence: 0.88, suggestion: '注意休息', diary: '加班有点累' },
  { id: '4', timestamp: Date.now(), time: '03-24 18:30', emotion: '平静', emotionEmoji: '😌', fatigueLevel: 45, confidence: 0.92, suggestion: '适当放松', diary: '' }
])

const chatSessions = ref<ChatSession[]>([
  { id: '1', userId: user.value.id, userName: user.value.name, startTime: '03-24 21:00', duration: 25, emotionBefore: '焦虑', emotionAfter: '平静', messageCount: 18, riskLevel: 'low', keywords: ['工作压力', '睡眠'] },
  { id: '2', userId: user.value.id, userName: user.value.name, startTime: '03-22 20:30', duration: 18, emotionBefore: '低落', emotionAfter: '平静', messageCount: 12, riskLevel: 'low', keywords: ['人际关系'] }
])

const goBack = () => {
  router.back()
}

const exportReport = () => {
  console.log('导出报告')
}

const addNote = () => {
  console.log('添加备注')
}

const markFollow = () => {
  console.log('标记关注')
}

const initEmotionChart = () => {
  if (!emotionChart.value) return
  
  const chart = echarts.init(emotionChart.value)
  
  const days = 30
  const dates: string[] = []
  const emotionScores: number[] = []
  const fatigueLevels: number[] = []
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    dates.push(`${date.getMonth() + 1}/${date.getDate()}`)
    emotionScores.push(Math.floor(Math.random() * 30) + 60)
    fatigueLevels.push(Math.floor(Math.random() * 40) + 30)
  }
  
  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#E5E7EB'
    },
    legend: {
      data: ['情绪指数', '疲劳度'],
      right: 20
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      boundaryGap: false,
      axisLabel: { color: '#6B7280', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: { color: '#6B7280' }
    },
    series: [
      {
        name: '情绪指数',
        type: 'line',
        smooth: true,
        data: emotionScores,
        lineStyle: { width: 2, color: '#6BCB77' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(107, 203, 119, 0.3)' },
            { offset: 1, color: 'rgba(107, 203, 119, 0.05)' }
          ])
        },
        itemStyle: { color: '#6BCB77' }
      },
      {
        name: '疲劳度',
        type: 'line',
        smooth: true,
        data: fatigueLevels,
        lineStyle: { width: 2, color: '#FF8A80' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(255, 138, 128, 0.3)' },
            { offset: 1, color: 'rgba(255, 138, 128, 0.05)' }
          ])
        },
        itemStyle: { color: '#FF8A80' }
      }
    ]
  }
  
  chart.setOption(option)
  window.addEventListener('resize', () => chart.resize())
}

onMounted(() => {
  initEmotionChart()
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.user-detail-page {
  animation: fadeIn 0.3s ease;
}

.header-left {
  display: flex;
  align-items: center;
  gap: $space-3;
}

.profile-card {
  margin-bottom: $space-5;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: $space-5;
  margin-bottom: $space-4;
}

.avatar-large {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: $primary-light;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
}

.profile-info {
  .profile-name {
    font-size: $text-2xl;
    font-weight: $font-bold;
    margin-bottom: $space-1;
  }
  
  .profile-id {
    color: $text-secondary;
    margin-bottom: $space-2;
  }
}

.profile-tags {
  display: flex;
  gap: $space-2;
}

.profile-meta {
  display: flex;
  gap: $space-6;
  padding-top: $space-4;
  border-top: 1px solid $border-light;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: $space-2;
  color: $text-secondary;
}

.meta-icon {
  font-size: 18px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $space-4;
  margin-bottom: $space-5;
}

.stat-card {
  text-align: center;
  
  :deep(.el-card__body) {
    padding: $space-5;
  }
  
  .stat-value {
    font-size: $text-3xl;
    font-weight: $font-bold;
    color: $primary;
    margin-bottom: $space-1;
  }
  
  .stat-label {
    font-size: $text-sm;
    color: $text-secondary;
  }
}

.tabs-wrapper {
  margin-bottom: $space-5;
}

.card-title {
  font-weight: $font-semibold;
}

.chart-container {
  height: 250px;
}

.emotion-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $space-4;
  margin-top: $space-4;
}

.profile-item {
  display: flex;
  justify-content: space-between;
  padding: $space-2 0;
  border-bottom: 1px solid $border-light;
  
  &:last-child {
    border-bottom: none;
  }
  
  .profile-label {
    color: $text-secondary;
  }
  
  .profile-value {
    font-weight: $font-medium;
  }
}

.risk-level {
  display: flex;
  align-items: center;
  gap: $space-2;
  padding: $space-3;
  border-radius: $radius-md;
  margin-bottom: $space-3;
  
  &.level-low {
    background: $success-bg;
    color: darken($success, 15%);
  }
  
  &.level-medium {
    background: $warning-bg;
    color: darken($warning, 25%);
  }
  
  &.level-high {
    background: $danger-bg;
    color: darken($danger, 15%);
  }
}

.risk-factors {
  .factor-item {
    display: flex;
    align-items: center;
    gap: $space-2;
    padding: $space-2 0;
    color: $text-secondary;
    font-size: $text-sm;
  }
}

.records-list,
.chat-list {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.record-item,
.chat-item {
  display: flex;
  align-items: center;
  gap: $space-4;
  padding: $space-3;
  background: $bg-secondary;
  border-radius: $radius-md;
}

.record-time,
.chat-time {
  color: $text-tertiary;
  font-size: $text-sm;
  width: 80px;
}

.record-emotion {
  font-weight: $font-medium;
}

.record-fatigue {
  color: $text-secondary;
  font-size: $text-sm;
}

.record-diary {
  flex: 1;
  color: $text-secondary;
  font-size: $text-sm;
  font-style: italic;
}

.chat-duration {
  color: $text-secondary;
}

.chat-emotion {
  font-weight: $font-medium;
}

.chat-keywords {
  display: flex;
  gap: $space-1;
}

.action-bar {
  display: flex;
  gap: $space-3;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .emotion-cards {
    grid-template-columns: 1fr;
  }
}
</style>
