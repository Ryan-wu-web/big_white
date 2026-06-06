<template>
  <div class="emotions-page">
    <div class="page-header">
      <h1 class="page-title">情绪中心</h1>
      <p class="page-subtitle">用户情绪数据分析</p>
    </div>

    <div class="stats-row">
      <StatCard icon="😊" :value="emotionStats.positive" label="正向情绪" trend="5.2" />
      <StatCard icon="😢" :value="emotionStats.negative" label="负向情绪" trend="-2.1" />
      <StatCard icon="😴" :value="emotionStats.avgFatigue" label="平均疲劳度" suffix="/100" />
      <StatCard icon="📊" :value="emotionStats.totalRecords" label="检测总次数" />
    </div>

    <div class="charts-row">
      <el-card>
        <template #header>
          <div class="card-header">
            <span class="card-title">🎭 情绪分布统计</span>
            <el-radio-group v-model="pieRange" size="small">
              <el-radio-button label="today">今日</el-radio-button>
              <el-radio-button label="week">本周</el-radio-button>
              <el-radio-button label="month">本月</el-radio-button>
            </el-radio-group>
          </div>
        </template>
        <div ref="emotionPieChart" class="chart-container"></div>
      </el-card>

      <el-card>
        <template #header>
          <div class="card-header">
            <span class="card-title">📈 疲劳度趋势</span>
          </div>
        </template>
        <div ref="fatigueTrendChart" class="chart-container"></div>
      </el-card>
    </div>

    <el-card>
      <template #header>
        <div class="card-header">
          <span class="card-title">📋 检测记录查询</span>
          <div class="header-actions">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              size="small"
            />
            <el-select v-model="emotionFilter" placeholder="情绪类型" size="small" clearable>
              <el-option label="全部" value="" />
              <el-option label="快乐" value="happy" />
              <el-option label="平静" value="calm" />
              <el-option label="悲伤" value="sad" />
              <el-option label="焦虑" value="anxious" />
              <el-option label="疲惫" value="tired" />
            </el-select>
          </div>
        </div>
      </template>
      
      <el-table :data="recordList" stripe>
        <el-table-column prop="time" label="时间" width="160" />
        <el-table-column prop="userName" label="用户" width="120" />
        <el-table-column label="情绪" width="120">
          <template #default="{ row }">
            <span class="emotion-tag" :class="'emotion-' + row.emotionType">
              {{ row.emotionEmoji }} {{ row.emotion }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="疲劳度" width="150">
          <template #default="{ row }">
            <el-progress :percentage="row.fatigueLevel" :stroke-width="6" :color="getFatigueColor(row.fatigueLevel)" />
          </template>
        </el-table-column>
        <el-table-column prop="suggestion" label="AI建议" />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isAuto ? 'info' : 'primary'" size="small">
              {{ row.isAuto ? '自动' : '手动' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import StatCard from '@/components/common/StatCard.vue'

const emotionStats = ref({
  positive: 68,
  negative: 32,
  avgFatigue: 42,
  totalRecords: 12580
})

const pieRange = ref('week')
const dateRange = ref([])
const emotionFilter = ref('')

const recordList = ref([
  { time: '2024-03-25 14:30', userName: '小明', emotion: '平静', emotionEmoji: '😊', emotionType: 'calm', fatigueLevel: 35, suggestion: '状态不错，继续保持', isAuto: false },
  { time: '2024-03-25 14:15', userName: '小红', emotion: '低落', emotionEmoji: '😢', emotionType: 'sad', fatigueLevel: 72, suggestion: '建议适当休息，听些舒缓音乐', isAuto: true },
  { time: '2024-03-25 13:50', userName: '小华', emotion: '焦虑', emotionEmoji: '😰', emotionType: 'anxious', fatigueLevel: 85, suggestion: '建议进行深呼吸练习', isAuto: true },
  { time: '2024-03-25 13:30', userName: '小李', emotion: '快乐', emotionEmoji: '😄', emotionType: 'happy', fatigueLevel: 20, suggestion: '状态很好，继续保持好心情', isAuto: false }
])

const emotionPieChart = ref<HTMLElement>()
const fatigueTrendChart = ref<HTMLElement>()

const getFatigueColor = (level: number) => {
  if (level < 40) return '#6BCB77'
  if (level < 70) return '#FFD93D'
  return '#FF8A80'
}

const initEmotionPieChart = () => {
  if (!emotionPieChart.value) return
  const chart = echarts.init(emotionPieChart.value)
  
  chart.setOption({
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', right: '5%', top: 'center' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['35%', '50%'],
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      data: [
        { value: 35, name: '快乐', itemStyle: { color: '#6BCB77' } },
        { value: 25, name: '平静', itemStyle: { color: '#FFD93D' } },
        { value: 15, name: '悲伤', itemStyle: { color: '#6C9BD1' } },
        { value: 12, name: '焦虑', itemStyle: { color: '#E291C1' } },
        { value: 8, name: '疲惫', itemStyle: { color: '#B39DDB' } },
        { value: 5, name: '愤怒', itemStyle: { color: '#FF8A80' } }
      ]
    }]
  })
  window.addEventListener('resize', () => chart.resize())
}

const initFatigueTrendChart = () => {
  if (!fatigueTrendChart.value) return
  const chart = echarts.init(fatigueTrendChart.value)
  
  const days = 14
  const dates: string[] = []
  const data: number[] = []
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    dates.push(`${date.getMonth() + 1}/${date.getDate()}`)
    data.push(Math.floor(Math.random() * 30) + 35)
  }
  
  chart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: dates, boundaryGap: false },
    yAxis: { type: 'value', max: 100 },
    series: [{
      type: 'line',
      smooth: true,
      data,
      lineStyle: { width: 2, color: '#9B8AFB' },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(155, 138, 251, 0.3)' },
          { offset: 1, color: 'rgba(155, 138, 251, 0.05)' }
        ])
      },
      itemStyle: { color: '#9B8AFB' }
    }]
  })
  window.addEventListener('resize', () => chart.resize())
}

onMounted(() => {
  initEmotionPieChart()
  initFatigueTrendChart()
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.emotions-page {
  animation: fadeIn 0.3s ease;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $space-4;
  margin-bottom: $space-5;
}

.charts-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $space-5;
  margin-bottom: $space-5;
}

.chart-container {
  height: 280px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: $space-2;
}

.emotion-tag {
  padding: 2px 8px;
  border-radius: $radius-sm;
  font-size: $text-sm;
  
  &.emotion-happy { background: $emotion-happy-bg; color: $emotion-happy; }
  &.emotion-calm { background: $emotion-calm-bg; color: darken($emotion-calm, 20%); }
  &.emotion-sad { background: $emotion-sad-bg; color: $emotion-sad; }
  &.emotion-anxious { background: $emotion-anxious-bg; color: $emotion-anxious; }
  &.emotion-tired { background: $emotion-tired-bg; color: $emotion-tired; }
}

@media (max-width: 1024px) {
  .stats-row { grid-template-columns: repeat(2, 1fr); }
  .charts-row { grid-template-columns: 1fr; }
}
</style>
