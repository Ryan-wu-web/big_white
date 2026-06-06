<template>
  <div class="warnings-page">
    <div class="page-header">
      <h1 class="page-title">预警中心</h1>
      <p class="page-subtitle">今日 {{ stats.unhandled }} 条待处理预警</p>
    </div>

    <div v-if="loading" class="stats-row">
      <SkeletonLoader v-for="i in 4" :key="i" type="stat" />
    </div>
    <div v-else class="stats-row">
      <el-card class="stat-card high">
        <div class="stat-value">{{ stats.highLevel }}</div>
        <div class="stat-label">🔴 高风险</div>
      </el-card>
      <el-card class="stat-card medium">
        <div class="stat-value">{{ stats.mediumLevel }}</div>
        <div class="stat-label">🟡 中风险</div>
      </el-card>
      <el-card class="stat-card low">
        <div class="stat-value">{{ stats.lowLevel }}</div>
        <div class="stat-label">🔵 待跟进</div>
      </el-card>
      <el-card class="stat-card processed">
        <div class="stat-value">{{ stats.handledRate }}%</div>
        <div class="stat-label">✅ 处理率</div>
      </el-card>
    </div>

    <el-card class="filter-card">
      <div class="filter-row">
        <el-select v-model="levelFilter" placeholder="风险等级" clearable @change="loadWarnings">
          <el-option label="全部" value="" />
          <el-option label="高风险" value="high" />
          <el-option label="中风险" value="medium" />
          <el-option label="低风险" value="low" />
        </el-select>
        <el-select v-model="statusFilter" placeholder="处理状态" clearable @change="loadWarnings">
          <el-option label="全部" value="" />
          <el-option label="待处理" value="false" />
          <el-option label="已处理" value="true" />
        </el-select>
        <el-button type="primary" @click="loadWarnings">刷新</el-button>
      </div>
    </el-card>

    <div v-if="loading" class="warning-list">
      <el-card v-for="i in 3" :key="i">
        <SkeletonLoader type="card" :rows="4" />
      </el-card>
    </div>
    <template v-else>
      <div v-if="warningList.length > 0" class="warning-list">
        <el-card v-for="warning in warningList" :key="warning.id" class="warning-card" :class="'level-' + warning.level">
          <div class="warning-header">
            <div class="warning-level">
              <span class="level-icon">{{ warning.level === 'high' ? '🔴' : warning.level === 'medium' ? '🟡' : '🔵' }}</span>
              <span class="level-text">{{ warning.title }}</span>
              <el-tag v-if="warning.isHandled" type="success" size="small">已处理</el-tag>
            </div>
            <span class="warning-time">{{ formatRelativeTime(warning.createdAt) }}</span>
          </div>
          
          <div class="warning-body">
            <div class="warning-user">
              <span class="user-label">用户:</span>
              <span class="user-name">{{ warning.userName }}</span>
              <span class="user-id">(ID: {{ warning.userId }})</span>
            </div>
            <div class="warning-trigger">
              <span class="trigger-label">来源:</span>
              <span class="trigger-text">{{ warning.source }}</span>
            </div>
            <div class="warning-state">
              <span class="state-label">描述:</span>
              <span class="state-text">{{ warning.description }}</span>
            </div>
            <div v-if="warning.isHandled && warning.handleNote" class="warning-note">
              <span class="note-label">处理备注:</span>
              <span class="note-text">{{ warning.handleNote }}</span>
            </div>
          </div>

          <div v-if="!warning.isHandled" class="warning-actions">
            <el-button type="primary" size="small" @click="openHandleDialog(warning)">处理预警</el-button>
            <el-button size="small" @click="viewUserDetail(warning)">查看用户</el-button>
          </div>
          <div v-else class="warning-handled-info">
            <span>处理人: {{ warning.handledBy }}</span>
            <span>处理时间: {{ warning.handledAt }}</span>
          </div>
        </el-card>
      </div>
      
      <EmptyState v-else type="nodata" title="暂无预警" description="所有预警已处理完成" />

      <div v-if="warningList.length > 0" class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @size-change="loadWarnings"
          @current-change="loadWarnings"
        />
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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import SkeletonLoader from '@/components/common/SkeletonLoader.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { useLoading } from '@/hooks'
import { toast } from '@/utils/message'
import { formatRelativeTime } from '@/utils/format'
import { mockApi } from '@/mock'
import type { Warning } from '@/types'

const router = useRouter()
const { loading, startLoading, stopLoading } = useLoading(true)

const stats = ref({
  total: 0,
  unhandled: 0,
  highLevel: 0,
  mediumLevel: 0,
  lowLevel: 0,
  handledRate: '0'
})

const levelFilter = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const warningList = ref<Warning[]>([])

const showHandleDialog = ref(false)
const currentWarning = ref<Warning | null>(null)
const handleLoading = ref(false)

const loadStats = async () => {
  const data = await mockApi.getWarningStats()
  stats.value = data
}

const loadWarnings = async () => {
  startLoading()
  try {
    await loadStats()
    
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    
    if (levelFilter.value) {
      params.level = levelFilter.value
    }
    if (statusFilter.value) {
      params.isHandled = statusFilter.value === 'true'
    }
    
    const result = await mockApi.getWarnings(params)
    warningList.value = result.list
    total.value = result.total
  } catch (error) {
    toast.error('数据加载失败')
  } finally {
    stopLoading()
  }
}

const openHandleDialog = (warning: Warning) => {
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
    await loadWarnings()
  } catch (error) {
    toast.error('处理失败，请重试')
  } finally {
    handleLoading.value = false
  }
}

const viewUserDetail = (warning: Warning) => {
  router.push(`/users/${warning.userId}`)
}

onMounted(() => {
  loadWarnings()
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.warnings-page {
  animation: fadeIn 0.3s ease;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $space-4;
  margin-bottom: $space-5;
}

.stat-card {
  text-align: center;
  
  :deep(.el-card__body) { padding: $space-5; }
  
  .stat-value {
    font-size: $text-3xl;
    font-weight: $font-bold;
    margin-bottom: $space-2;
  }
  
  .stat-label { font-size: $text-sm; color: $text-secondary; }
  
  &.high .stat-value { color: $danger; }
  &.medium .stat-value { color: darken($warning, 20%); }
  &.low .stat-value { color: $info; }
  &.processed .stat-value { color: $success; }
}

.filter-card {
  margin-bottom: $space-5;
  
  :deep(.el-card__body) { padding: $space-4; }
}

.filter-row {
  display: flex;
  gap: $space-3;
}

.warning-list {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.warning-card {
  border-left: 4px solid;
  
  &.level-high { border-left-color: $danger; }
  &.level-medium { border-left-color: $warning; }
  &.level-low { border-left-color: $info; }
}

.warning-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $space-3;
}

.warning-level {
  display: flex;
  align-items: center;
  gap: $space-2;
  
  .level-icon { font-size: 20px; }
  .level-text { font-weight: $font-semibold; }
}

.warning-time {
  font-size: $text-sm;
  color: $text-tertiary;
}

.warning-body {
  background: $bg-secondary;
  border-radius: $radius-md;
  padding: $space-3;
  margin-bottom: $space-3;
}

.warning-user, .warning-trigger, .warning-state, .warning-note {
  margin-bottom: $space-2;
  
  &:last-child { margin-bottom: 0; }
}

.user-label, .trigger-label, .state-label, .note-label {
  color: $text-tertiary;
  margin-right: $space-2;
}

.user-name { font-weight: $font-medium; }
.user-id { color: $text-tertiary; font-size: $text-sm; }

.warning-actions {
  display: flex;
  gap: $space-2;
}

.warning-handled-info {
  display: flex;
  gap: $space-4;
  font-size: $text-sm;
  color: $text-secondary;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: $space-4;
}

@media (max-width: 768px) {
  .stats-row { grid-template-columns: repeat(2, 1fr); }
}
</style>
