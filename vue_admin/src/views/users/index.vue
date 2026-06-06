<template>
  <div class="users-page">
    <div class="page-header">
      <h1 class="page-title">用户管理</h1>
      <p class="page-subtitle">共 {{ total }} 位用户</p>
    </div>

    <el-card class="filter-card">
      <div class="filter-row">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索用户ID、昵称、手机号..."
          prefix-icon="Search"
          clearable
          class="search-input"
          @keyup.enter="handleSearch"
        />
        <el-select v-model="memberFilter" placeholder="会员状态" clearable class="filter-select">
          <el-option label="全部" value="" />
          <el-option label="会员" value="true" />
          <el-option label="普通用户" value="false" />
        </el-select>
        <el-select v-model="riskFilter" placeholder="风险等级" clearable class="filter-select">
          <el-option label="全部" value="" />
          <el-option label="低风险" value="low" />
          <el-option label="中风险" value="medium" />
          <el-option label="高风险" value="high" />
        </el-select>
        <el-button type="primary" @click="handleSearch">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出
        </el-button>
      </div>
    </el-card>

    <el-card>
      <div v-if="loading">
        <SkeletonLoader type="table" :rows="8" :columns="8" />
      </div>
      <template v-else>
        <el-table v-if="userList.length > 0" :data="userList" stripe style="width: 100%">
          <el-table-column prop="id" label="用户ID" width="100" />
          <el-table-column label="用户信息" width="200">
            <template #default="{ row }">
              <div class="user-cell">
                <span class="user-avatar">{{ row.avatar }}</span>
                <div class="user-info">
                  <span class="user-name">{{ row.name }}</span>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="会员" width="100" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.isMember" type="warning" effect="dark">⭐ 会员</el-tag>
              <el-tag v-else type="info" effect="plain">普通</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="情绪状态" width="120">
            <template #default="{ row }">
              <div class="emotion-cell">
                <span class="emotion-emoji">{{ getEmotionEmoji(row.emotion) }}</span>
                <span class="emotion-text">{{ row.emotion }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="疲劳度" width="120">
            <template #default="{ row }">
              <div class="fatigue-cell">
                <el-progress
                  :percentage="row.fatigueLevel"
                  :stroke-width="6"
                  :color="getFatigueColor(row.fatigueLevel)"
                  :show-text="false"
                />
                <span class="fatigue-value">{{ row.fatigueLevel }}/100</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="风险等级" width="100" align="center">
            <template #default="{ row }">
              <span class="risk-tag" :class="'risk-' + row.riskLevel">
                {{ row.riskLevel === 'low' ? '低' : row.riskLevel === 'medium' ? '中' : '高' }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="registerTime" label="注册时间" width="120" />
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" text size="small" @click="viewDetail(row)">
                详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <EmptyState v-else type="search" title="未找到匹配的用户" description="请尝试更换搜索条件">
          <template #action>
            <el-button @click="resetFilters">重置筛选</el-button>
          </template>
        </EmptyState>

        <div v-if="userList.length > 0" class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </template>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Download } from '@element-plus/icons-vue'
import SkeletonLoader from '@/components/common/SkeletonLoader.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useLoading } from '@/hooks'
import { toast } from '@/utils/message'
import { formatPhone, getFatigueColor, getEmotionEmoji } from '@/utils/format'
import { userApi } from '@/api'
import type { User } from '@/types'

const router = useRouter()
const { loading, startLoading, stopLoading } = useLoading(true)

const searchKeyword = ref('')
const memberFilter = ref('')
const riskFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const userList = ref<User[]>([])

const loadUsers = async () => {
  startLoading()
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    if (memberFilter.value) {
      params.isMember = memberFilter.value === 'true'
    }
    if (riskFilter.value) {
      params.riskLevel = riskFilter.value
    }
    
    const result = await userApi.getList(params)
    console.log('后端返回的用户数据:', result.data.records)
    
    userList.value = result.data.records.map((user: any) => {
      console.log(`用户 ${user.id} 的 name 字段:`, user.name, '类型:', typeof user.name)
      // 如果 name 为空、问号或无效值，使用手机号脱敏显示
      let displayName = user.name
      if (!displayName || displayName === '??' || displayName === '???' || displayName.trim() === '') {
        displayName = user.phone ? user.phone.substring(0, 3) + '****' + user.phone.substring(7) : '未设置'
      }
      
      return {
        id: user.id,
        name: displayName,
        phone: user.phone,
        avatar: '👤',
        status: user.status === 1 ? 'active' : 'inactive',
        isMember: user.isMember === 1,
        memberType: user.memberType,
        emotion: '平静',
        fatigueLevel: 50,
        riskLevel: user.riskLevel || 'low',
        registerTime: user.createdAt?.substring(0, 10) || '-',
        lastLoginTime: user.lastLoginTime?.substring(0, 16) || '-'
      }
    })
    total.value = result.data.total
  } catch (error) {
    toast.error('数据加载失败')
  } finally {
    stopLoading()
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadUsers()
}

const resetFilters = () => {
  searchKeyword.value = ''
  memberFilter.value = ''
  riskFilter.value = ''
  currentPage.value = 1
  loadUsers()
}

const handleExport = () => {
  toast.info('导出功能开发中...')
}

const handleSizeChange = () => {
  loadUsers()
}

const handlePageChange = () => {
  loadUsers()
}

const viewDetail = (user: User) => {
  router.push(`/users/${user.id}`)
}

onMounted(() => {
  loadUsers()
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.users-page {
  animation: fadeIn 0.3s ease;
}

.filter-card {
  margin-bottom: $space-5;
  
  :deep(.el-card__body) {
    padding: $space-4;
  }
}

.filter-row {
  display: flex;
  gap: $space-3;
  flex-wrap: wrap;
}

.search-input {
  width: 280px;
}

.filter-select {
  width: 140px;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: $space-2;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: $primary-light;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: $font-medium;
  color: $text-primary;
}

.user-phone {
  font-size: $text-xs;
  color: $text-tertiary;
}

.emotion-cell {
  display: flex;
  align-items: center;
  gap: $space-1;
}

.emotion-emoji {
  font-size: 18px;
}

.emotion-text {
  font-size: $text-sm;
  color: $text-secondary;
}

.fatigue-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.fatigue-value {
  font-size: $text-xs;
  color: $text-tertiary;
}

.risk-tag {
  padding: $space-1 $space-2;
  border-radius: $radius-full;
  font-size: $text-xs;
  font-weight: $font-medium;

  &.risk-low {
    background: $success-bg;
    color: darken($success, 15%);
  }

  &.risk-medium {
    background: $warning-bg;
    color: darken($warning, 25%);
  }

  &.risk-high {
    background: $danger-bg;
    color: darken($danger, 15%);
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: $space-4;
}
</style>
