<template>
  <div class="treehole-page">
    <div class="page-header">
      <h1 class="page-title">树洞管理</h1>
      <p class="page-subtitle">共 {{ total }} 条对话记录</p>
    </div>

    <el-card class="filter-card">
      <div class="filter-row">
        <el-input v-model="searchKeyword" placeholder="搜索对话内容..." prefix-icon="Search" clearable class="search-input" />
        <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" size="default" />
        <el-select v-model="riskFilter" placeholder="风险等级" clearable>
          <el-option label="全部" value="" />
          <el-option label="高风险" value="high" />
          <el-option label="中风险" value="medium" />
          <el-option label="低风险" value="low" />
        </el-select>
        <el-button type="primary">搜索</el-button>
        <el-button>导出</el-button>
      </div>
    </el-card>

    <div class="content-row">
      <el-card class="table-card">
        <el-table :data="chatList" stripe @row-click="viewChat">
          <el-table-column prop="startTime" label="时间" width="160" />
          <el-table-column prop="userName" label="用户" width="100" />
          <el-table-column label="情绪变化" width="150">
            <template #default="{ row }">
              <span class="emotion-change">
                {{ row.emotionBefore }} → {{ row.emotionAfter }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="duration" label="时长" width="80">
            <template #default="{ row }">{{ row.duration }}分钟</template>
          </el-table-column>
          <el-table-column prop="messageCount" label="消息数" width="80" />
          <el-table-column label="风险" width="80">
            <template #default="{ row }">
              <span class="risk-tag" :class="'risk-' + row.riskLevel">
                {{ row.riskLevel === 'low' ? '低' : row.riskLevel === 'medium' ? '中' : '高' }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="关键词">
            <template #default="{ row }">
              <div class="keyword-list">
                <el-tag v-for="kw in row.keywords.slice(0, 3)" :key="kw" size="small" class="keyword-tag">{{ kw }}</el-tag>
              </div>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination-wrapper">
          <el-pagination v-model:current-page="currentPage" :page-size="10" :total="total" layout="prev, pager, next" />
        </div>
      </el-card>

      <el-card class="wordcloud-card">
        <template #header>
          <span class="card-title">📊 话题热词分析</span>
        </template>
        <div class="wordcloud">
          <div v-for="word in hotWords" :key="word.text" class="word-item" :style="{ fontSize: word.size + 'px', color: word.color }">
            {{ word.text }}
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { ChatSession } from '@/types'

const searchKeyword = ref('')
const dateRange = ref([])
const riskFilter = ref('')
const currentPage = ref(1)
const total = ref(12345)

const chatList = ref<(ChatSession & { messageCount: number })[]>([
  { id: '1', userId: '10001', userName: '小明', startTime: '2024-03-25 14:30', duration: 15, emotionBefore: '😢', emotionAfter: '😊', messageCount: 23, riskLevel: 'low', keywords: ['工作压力', '加班', '睡眠'] },
  { id: '2', userId: '10002', userName: '小红', startTime: '2024-03-25 12:15', duration: 28, emotionBefore: '😰', emotionAfter: '😰', messageCount: 35, riskLevel: 'medium', keywords: ['人际关系', '焦虑', '失眠'] },
  { id: '3', userId: '10003', userName: '小华', startTime: '2024-03-25 10:00', duration: 45, emotionBefore: '😢', emotionAfter: '😭', messageCount: 52, riskLevel: 'high', keywords: ['抑郁', '无助', '绝望'] },
  { id: '4', userId: '10004', userName: '小李', startTime: '2024-03-24 22:30', duration: 18, emotionBefore: '😴', emotionAfter: '😊', messageCount: 15, riskLevel: 'low', keywords: ['疲惫', '休息'] }
])

const hotWords = ref([
  { text: '工作压力', size: 28, color: '#FF8C69' },
  { text: '人际关系', size: 24, color: '#7ED7C1' },
  { text: '睡眠问题', size: 22, color: '#9B8AFB' },
  { text: '学业焦虑', size: 20, color: '#6BCB77' },
  { text: '情感困扰', size: 18, color: '#FFD93D' },
  { text: '家庭关系', size: 16, color: '#6C9BD1' },
  { text: '自我认知', size: 14, color: '#E291C1' },
  { text: '职业发展', size: 16, color: '#B39DDB' }
])

const viewChat = (row: ChatSession) => {
  console.log('查看对话:', row)
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.treehole-page {
  animation: fadeIn 0.3s ease;
}

.filter-card {
  margin-bottom: $space-5;
}

.filter-row {
  display: flex;
  gap: $space-3;
  flex-wrap: wrap;
}

.search-input {
  width: 240px;
}

.content-row {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: $space-5;
}

.emotion-change {
  font-size: 16px;
}

.risk-tag {
  padding: 2px 8px;
  border-radius: $radius-full;
  font-size: $text-xs;
  
  &.risk-low { background: $success-bg; color: darken($success, 15%); }
  &.risk-medium { background: $warning-bg; color: darken($warning, 25%); }
  &.risk-high { background: $danger-bg; color: darken($danger, 15%); }
}

.keyword-list {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.keyword-tag {
  background: $primary-light;
  color: $primary;
  border: none;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: $space-4;
}

.wordcloud-card {
  height: fit-content;
}

.wordcloud {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
  justify-content: center;
  padding: $space-4;
}

.word-item {
  font-weight: $font-semibold;
  cursor: pointer;
  transition: transform $transition-fast;
  
  &:hover {
    transform: scale(1.1);
  }
}

@media (max-width: 1200px) {
  .content-row {
    grid-template-columns: 1fr;
  }
}
</style>
