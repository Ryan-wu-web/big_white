<template>
  <div class="health-page">
    <div class="page-header">
      <h1 class="page-title">健康数据</h1>
      <p class="page-subtitle">用户健康行为分析</p>
    </div>

    <div class="stats-row">
      <StatCard icon="😴" :value="healthStats.avgSleep" label="平均睡眠" suffix="小时" />
      <StatCard icon="🚶" :value="healthStats.avgSteps" label="平均步数" />
      <StatCard icon="💧" :value="healthStats.avgWater" label="平均饮水" suffix="杯" />
      <StatCard icon="🧘" :value="healthStats.avgMindfulness" label="平均正念" suffix="分钟" />
    </div>

    <div class="charts-row">
      <el-card>
        <template #header><span class="card-title">😴 睡眠时长分布</span></template>
        <div ref="sleepChart" class="chart-container"></div>
      </el-card>
      <el-card>
        <template #header><span class="card-title">🧘 正念时长趋势</span></template>
        <div ref="mindfulnessChart" class="chart-container"></div>
      </el-card>
    </div>

    <el-card>
      <template #header>
        <div class="card-header">
          <span class="card-title">📊 健康数据排行</span>
          <el-radio-group v-model="rankType" size="small">
            <el-radio-button label="sleep">睡眠</el-radio-button>
            <el-radio-button label="steps">步数</el-radio-button>
            <el-radio-button label="mindfulness">正念</el-radio-button>
          </el-radio-group>
        </div>
      </template>
      <el-table :data="rankList" stripe>
        <el-table-column type="index" label="排名" width="60" />
        <el-table-column prop="userName" label="用户" width="120" />
        <el-table-column :prop="rankType" :label="rankLabel">
          <template #default="{ row }">
            <span class="rank-value">{{ row[rankType] }} {{ rankUnit }}</span>
          </template>
        </el-table-column>
        <el-table-column label="情绪状态" width="120">
          <template #default="{ row }">
            <span>{{ row.emotionEmoji }} {{ row.emotion }}</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import * as echarts from 'echarts'
import StatCard from '@/components/common/StatCard.vue'

const healthStats = ref({ avgSleep: 7.2, avgSteps: 6580, avgWater: 6.5, avgMindfulness: 18 })
const rankType = ref('sleep')

const rankLabel = computed(() => ({ sleep: '睡眠时长', steps: '步数', mindfulness: '正念时长' }[rankType.value] || ''))
const rankUnit = computed(() => ({ sleep: '小时', steps: '步', mindfulness: '分钟' }[rankType.value] || ''))

const rankList = ref([
  { userName: '小明', sleep: 8.5, steps: 8500, mindfulness: 35, emotion: '快乐', emotionEmoji: '😊' },
  { userName: '小红', sleep: 7.8, steps: 7200, mindfulness: 28, emotion: '平静', emotionEmoji: '😌' },
  { userName: '小华', sleep: 6.5, steps: 4500, mindfulness: 15, emotion: '疲惫', emotionEmoji: '😴' },
  { userName: '小李', sleep: 7.2, steps: 6800, mindfulness: 22, emotion: '平静', emotionEmoji: '😌' },
  { userName: '小王', sleep: 8.0, steps: 9000, mindfulness: 40, emotion: '快乐', emotionEmoji: '😄' }
])

const sleepChart = ref<HTMLElement>()
const mindfulnessChart = ref<HTMLElement>()

onMounted(() => {
  if (sleepChart.value) {
    const chart = echarts.init(sleepChart.value)
    chart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: ['<5h', '5-6h', '6-7h', '7-8h', '8-9h', '>9h'] },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data: [5, 12, 25, 35, 18, 5], itemStyle: { color: '#9B8AFB', borderRadius: [4, 4, 0, 0] } }]
    })
  }
  if (mindfulnessChart.value) {
    const chart = echarts.init(mindfulnessChart.value)
    const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    chart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: days },
      yAxis: { type: 'value' },
      series: [{ type: 'line', smooth: true, data: [15, 22, 18, 25, 20, 35, 28], lineStyle: { color: '#7ED7C1', width: 2 }, areaStyle: { color: 'rgba(126, 215, 193, 0.2)' } }]
    })
  }
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';
.health-page { animation: fadeIn 0.3s ease; }
.stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: $space-4; margin-bottom: $space-5; }
.charts-row { display: grid; grid-template-columns: repeat(2, 1fr); gap: $space-5; margin-bottom: $space-5; }
.chart-container { height: 250px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.card-title { font-weight: $font-semibold; }
.rank-value { font-weight: $font-medium; color: $primary; }
@media (max-width: 1024px) { .stats-row { grid-template-columns: repeat(2, 1fr); } .charts-row { grid-template-columns: 1fr; } }
</style>
