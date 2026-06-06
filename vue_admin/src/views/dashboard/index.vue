<template>
  <div class="dashboard-page">
    <div class="page-header">
      <h1 class="page-title">首页看板</h1>
      <p class="page-subtitle">{{ currentDate }}</p>
    </div>

    <div v-if="loading" class="stats-grid">
      <SkeletonLoader v-for="i in 4" :key="i" type="stat" />
    </div>
    <div v-else class="stats-grid">
      <StatCard
        icon="👥"
        :value="formatNumber(stats.users.total)"
        label="总用户数"
        :trend="stats.users.growthRate"
        gradient
        color="primary"
      />
      <StatCard
        icon="📊"
        :value="stats.emotions.todayChecks"
        label="今日情绪检测"
        :trend="12.5"
        gradient
        color="mood"
      />
      <StatCard
        icon="💬"
        :value="stats.treehole.todayChats"
        label="今日咨询次数"
        :trend="8.3"
        gradient
        color="tree"
      />
      <StatCard
        icon="⚠️"
        :value="stats.warnings.unhandled"
        label="待处理预警"
        :trend="-5.2"
        gradient
        color="rest"
      />
    </div>

    <div v-if="loading" class="charts-row">
      <SkeletonLoader type="chart" />
      <SkeletonLoader type="chart" />
    </div>
    <template v-else>
      <div class="charts-row">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">📈 用户增长趋势</span>
              <el-radio-group v-model="userTrendRange" size="small" @change="loadUserTrend">
                <el-radio-button label="7">近7天</el-radio-button>
                <el-radio-button label="30">近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="userTrendChart" class="chart-container"></div>
        </el-card>

        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">🎭 情绪分布</span>
            </div>
          </template>
          <div ref="emotionPieChart" class="chart-container"></div>
        </el-card>
      </div>

      <div class="charts-row">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">⚠️ 待处理预警</span>
              <el-badge :value="stats.warnings.unhandled" type="danger" />
            </div>
          </template>
          <div v-if="warningList.length > 0" class="warning-list">
            <div
              v-for="warning in warningList"
              :key="warning.id"
              class="warning-item"
              :class="'level-' + warning.level"
            >
              <span class="warning-icon">{{ warning.level === 'high' ? '🔴' : warning.level === 'medium' ? '🟡' : '🔵' }}</span>
              <div class="warning-content">
                <div class="warning-title">{{ warning.title }}</div>
                <div class="warning-desc">用户: {{ warning.userName }} | {{ warning.description }}</div>
              </div>
              <el-button type="primary" size="small" text @click="handleWarning(warning)">处理</el-button>
            </div>
          </div>
          <EmptyState v-else type="nodata" title="暂无待处理预警" description="所有预警已处理完成" />
        </el-card>

        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">🔥 热门功能使用</span>
            </div>
          </template>
          <div class="feature-usage-list">
            <div v-for="feature in stats.features" :key="feature.name" class="feature-item">
              <div class="feature-info">
                <span class="feature-name">{{ feature.icon }} {{ feature.name }}</span>
                <span class="feature-value">{{ formatNumber(feature.users) }} 人</span>
              </div>
              <el-progress
                :percentage="feature.growth"
                :stroke-width="8"
                :show-text="false"
                :color="getFeatureColor(feature.name)"
              />
            </div>
          </div>
        </el-card>
      </div>
    </template>

    <ConfirmDialog
      v-model:visible="showHandleDialog"
      type="warning"
      title="处理预警"
      :message="`确认处理用户「${currentWarning?.userName}」的预警吗？`"
      confirmText="确认处理"
      :loading="handleLoading"
      @confirm="confirmHandleWarning"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import StatCard from '@/components/common/StatCard.vue'
import SkeletonLoader from '@/components/common/SkeletonLoader.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { useLoading } from '@/hooks'
import { toast } from '@/utils/message'
import { formatNumber } from '@/utils/format'
import { dashboardApi } from '@/api'
import { mockApi } from '@/mock'
import type { Warning } from '@/types'

const { loading, startLoading, stopLoading } = useLoading(true)

const currentDate = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`
})

const stats = ref({
  users: { total: 0, active: 0, newToday: 0, newWeek: 0, growthRate: 0 },
  members: { total: 0, rate: 0, revenue: 0 },
  emotions: { totalChecks: 0, todayChecks: 0, distribution: [] as any[] },
  treehole: { totalChats: 0, todayChats: 0, avgMessages: 0 },
  warnings: { total: 0, unhandled: 0, highLevel: 0, handledRate: 0 },
  risks: { high: 0, medium: 0, low: 0 },
  fatigue: { avgLevel: 0, trend: [] as any[] },
  health: { totalRecords: 0, avgSleep: '0', avgSteps: 0, avgWater: '0', totalMindfulness: 0 },
  features: [] as { name: string; icon: string; users: number; growth: number }[]
})

const warningList = ref<Warning[]>([])
const userTrendRange = ref('7')
const userTrendChart = ref<HTMLElement>()
const emotionPieChart = ref<HTMLElement>()
const userTrendData = ref<any[]>([])

const showHandleDialog = ref(false)
const currentWarning = ref<Warning | null>(null)
const handleLoading = ref(false)

let userChart: echarts.ECharts | null = null
let emotionChart: echarts.ECharts | null = null

const getFeatureColor = (name: string) => {
  const colors: Record<string, string> = {
    '情绪检测': '#FF8C69',
    '树洞对话': '#7ED7C1',
    '小憩时光': '#9B8AFB',
    '健康记录': '#6BCB77'
  }
  return colors[name] || '#5B8DEF'
}

const handleWarning = (warning: Warning) => {
  currentWarning.value = warning
  showHandleDialog.value = true
}

const confirmHandleWarning = async () => {
  if (!currentWarning.value) return
  
  handleLoading.value = true
  try {
    await mockApi.handleWarning(currentWarning.value.id, '已处理')
    toast.success('预警已处理')
    showHandleDialog.value = false
    await loadData()
  } catch (error) {
    toast.error('处理失败，请重试')
  } finally {
    handleLoading.value = false
  }
}

const loadStats = async () => {
  try {
    // 使用真实 API 数据
    const response = await dashboardApi.getStats()
    console.log('加载统计数据成功:', response)
    
    if (response.data && response.data.stats) {
      stats.value = response.data.stats
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    // 使用兜底数据
    stats.value = {
      users: { total: 1250, active: 890, newToday: 25, newWeek: 120, growthRate: 8.5 },
      members: { total: 450, rate: 36.0, revenue: 35000 },
      emotions: { 
        totalChecks: 1200, 
        todayChecks: 85, 
        distribution: [
          { name: '快乐', value: 35 },
          { name: '平静', value: 25 },
          { name: '悲伤', value: 15 },
          { name: '焦虑', value: 12 },
          { name: '疲惫', value: 8 },
          { name: '愤怒', value: 5 }
        ] 
      },
      treehole: { totalChats: 800, todayChats: 25, avgMessages: 15 },
      warnings: { total: 45, unhandled: 12, highLevel: 5, handledRate: 73.3 },
      risks: { high: 25, medium: 120, low: 1105 },
      fatigue: { avgLevel: 3.5, trend: [] },
      health: { totalRecords: 2000, avgSleep: '7.2', avgSteps: 8500, avgWater: '2.5', totalMindfulness: 500 },
      features: [
        { name: '情绪检测', icon: '😊', users: 1063, growth: 12 },
        { name: '树洞对话', icon: '🌳', users: 900, growth: 8 },
        { name: '小憩时光', icon: '🌙', users: 813, growth: 15 },
        { name: '健康记录', icon: '❤️', users: 563, growth: 20 }
      ]
    }
    console.log('使用兜底数据:', stats.value)
  }
}

const loadWarnings = async () => {
  const { list } = await mockApi.getWarnings({ isHandled: false, pageSize: 5 })
  warningList.value = list
}

const loadUserTrend = async () => {
  const days = parseInt(userTrendRange.value)
  try {
    const response = await dashboardApi.getUserGrowthTrend(days)
    console.log('加载用户增长数据成功:', response)
    
    if (response.data) {
      userTrendData.value = response.data
    }
  } catch (error) {
    console.error('加载用户增长数据失败:', error)
    // 使用兜底数据
    const now = new Date()
    userTrendData.value = []
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
      userTrendData.value.push({
        date: date.toISOString().split('T')[0],
        newUsers: Math.floor(Math.random() * 30) + 10,
        activeUsers: Math.floor(Math.random() * 200) + 100,
        totalUsers: 1000 + (days - i) * 15
      })
    }
    console.log('使用兜底用户增长数据:', userTrendData.value)
  }
}

const initCharts = () => {
  // 延迟初始化确保 DOM 已渲染
  setTimeout(() => {
    initUserTrendChart()
    initEmotionPieChart()
  }, 200)
}

const loadData = async () => {
  startLoading()
  try {
    console.log('开始加载 Dashboard 数据...')
    await Promise.all([
      loadStats(),
      loadWarnings(),
      loadUserTrend()
    ])
    
    // 初始化所有图表
    initCharts()
    console.log('Dashboard 数据加载完成')
  } catch (error) {
    console.error('加载数据失败:', error)
    toast.error('数据加载失败，请稍后重试')
  } finally {
    stopLoading()
  }
}

const initUserTrendChart = () => {
  if (!userTrendChart.value) {
    console.error('用户增长图表容器未找到')
    return
  }
  
  if (userChart) {
    userChart.dispose()
  }
  
  userChart = echarts.init(userTrendChart.value)
  
  console.log('用户增长数据:', userTrendData.value)
  
  if (!userTrendData.value || userTrendData.value.length === 0) {
    console.warn('用户增长数据为空')
    return
  }
  
  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#E5E7EB',
      textStyle: { color: '#1A1A2E' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: userTrendData.value.map(d => d.date.substring(5)),
      boundaryGap: false,
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { color: '#6B7280' }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#6B7280' },
      splitLine: { lineStyle: { color: '#F0F0F0' } }
    },
    series: [{
      name: '新增用户',
      data: userTrendData.value.map(d => d.newUsers),
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: {
        width: 3,
        color: '#5B8DEF'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(91, 141, 239, 0.3)' },
          { offset: 1, color: 'rgba(91, 141, 239, 0.05)' }
        ])
      },
      itemStyle: { color: '#5B8DEF' }
    }]
  }
  
  userChart.setOption(option)
  console.log('用户增长图表初始化完成')
}

const initEmotionPieChart = () => {
  console.log('开始初始化情绪图表...')
  console.log('emotionPieChart.value:', emotionPieChart.value)
  
  if (!emotionPieChart.value) {
    console.error('情绪图表容器未找到！DOM 可能还未渲染')
    return
  }
  
  if (emotionChart) {
    emotionChart.dispose()
  }
  
  emotionChart = echarts.init(emotionPieChart.value)
  console.log('ECharts 实例已创建')
  
  const emotionData = stats.value.emotions.distribution
  console.log('情绪分布数据:', emotionData)
  
  if (!emotionData || emotionData.length === 0) {
    console.warn('情绪分布数据为空')
    return
  }
  
  // 定义情绪颜色映射
  const emotionColors: Record<string, string> = {
    '快乐': '#FFD700',
    '平静': '#87CEEB',
    '悲伤': '#6495ED',
    '焦虑': '#FFA07A',
    '疲惫': '#DDA0DD',
    '愤怒': '#FF6347'
  }
  
  const option = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#E5E7EB',
      textStyle: { color: '#1A1A2E' },
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: { color: '#6B7280' }
    },
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 8,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: { show: false },
      emphasis: {
        label: {
          show: true,
          fontSize: 14,
          fontWeight: 'bold'
        }
      },
      data: emotionData.map(d => ({
        value: d.value,
        name: d.name,
        itemStyle: { color: emotionColors[d.name] || '#5B8DEF' }
      }))
    }]
  }
  
  emotionChart.setOption(option)
  console.log('情绪图表初始化完成！')
}

const handleResize = () => {
  userChart?.resize()
  emotionChart?.resize()
}

onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.dashboard-page {
  animation: fadeIn 0.3s ease;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $space-5;
  margin-bottom: $space-6;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.charts-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $space-5;
  margin-bottom: $space-5;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
}

.chart-card {
  :deep(.el-card__header) {
    padding: $space-4 $space-5;
    border-bottom: 1px solid $border-light;
  }

  :deep(.el-card__body) {
    padding: $space-5;
  }
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: $text-lg;
  font-weight: $font-semibold;
  color: $text-primary;
}

.chart-container {
  height: 280px;
}

.warning-list {
  max-height: 280px;
  overflow-y: auto;
}

.warning-item {
  display: flex;
  align-items: center;
  gap: $space-3;
  padding: $space-3;
  margin-bottom: $space-2;
  border-radius: $radius-md;
  background: $bg-secondary;
  transition: all $transition-fast;

  &:hover {
    background: $bg-tertiary;
  }

  &.level-high {
    background: $danger-bg;
  }

  &.level-medium {
    background: $warning-bg;
  }
}

.warning-icon {
  font-size: 20px;
}

.warning-content {
  flex: 1;
}

.warning-title {
  font-size: $text-sm;
  font-weight: $font-medium;
  color: $text-primary;
  margin-bottom: 2px;
}

.warning-desc {
  font-size: $text-xs;
  color: $text-secondary;
}

.feature-usage-list {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.feature-item {
  .feature-info {
    display: flex;
    justify-content: space-between;
    margin-bottom: $space-2;
  }

  .feature-name {
    font-size: $text-sm;
    color: $text-primary;
  }

  .feature-value {
    font-size: $text-sm;
    font-weight: $font-medium;
    color: $text-secondary;
  }
}
</style>
