<template>
  <div class="members-page">
    <div class="page-header">
      <h1 class="page-title">会员管理</h1>
      <p class="page-subtitle">共 {{ total }} 位会员</p>
    </div>

    <div class="stats-row">
      <StatCard icon="⭐" :value="memberStats.active" label="活跃会员" gradient color="rest" />
      <StatCard icon="📅" :value="memberStats.expiring" label="即将到期" />
      <StatCard icon="💰" :value="memberStats.newMonth + '%'" label="本月新增" />
      <StatCard icon="📈" :value="memberStats.renewalRate + '%'" label="续费率" />
    </div>

    <el-card>
      <template #header>
        <div class="card-header">
          <span class="card-title">会员列表</span>
          <div class="header-actions">
            <el-select v-model="statusFilter" placeholder="会员状态" clearable size="small">
              <el-option label="全部" value="" />
              <el-option label="有效" value="active" />
              <el-option label="已过期" value="expired" />
            </el-select>
            <el-button type="primary" size="small">导出</el-button>
          </div>
        </div>
      </template>
      
      <el-table :data="memberList" stripe>
        <el-table-column prop="userId" label="用户ID" width="100" />
        <el-table-column prop="userName" label="用户" width="120" />
        <el-table-column label="会员类型" width="120">
          <template #default="{ row }">
            <el-tag :type="row.memberType === 'vip' ? 'danger' : row.memberType === 'premium' ? 'warning' : ''">
              {{ row.memberType === 'vip' ? 'VIP' : row.memberType === 'premium' ? '高级' : '基础' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开通时间" width="120" />
        <el-table-column prop="expiryTime" label="到期时间" width="120" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'">
              {{ row.status === 'active' ? '有效' : '已过期' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="自动续费" width="100">
          <template #default="{ row }">
            <el-tag :type="row.autoRenew ? 'success' : 'info'" size="small">
              {{ row.autoRenew ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default>
            <el-button type="primary" text size="small">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import StatCard from '@/components/common/StatCard.vue'
import type { Member } from '@/types'

const total = ref(856)
const statusFilter = ref('')

const memberStats = ref({ active: 856, expiring: 45, newMonth: 12.5, renewalRate: 78 })

const memberList = ref<(Member & { userName: string })[]>([
  { id: '1', userId: '10001', userName: '小明', memberType: 'premium', startTime: '2024-01-15', expiryTime: '2025-01-15', status: 'active', autoRenew: true },
  { id: '2', userId: '10003', userName: '小华', memberType: 'vip', startTime: '2024-02-20', expiryTime: '2025-02-20', status: 'active', autoRenew: true },
  { id: '3', userId: '10005', userName: '小王', memberType: 'basic', startTime: '2024-03-01', expiryTime: '2024-04-01', status: 'expired', autoRenew: false },
  { id: '4', userId: '10008', userName: '小刘', memberType: 'premium', startTime: '2024-03-10', expiryTime: '2024-04-10', status: 'active', autoRenew: false }
])
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';
.members-page { animation: fadeIn 0.3s ease; }
.stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: $space-4; margin-bottom: $space-5; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.card-title { font-weight: $font-semibold; }
.header-actions { display: flex; gap: $space-2; }
@media (max-width: 1024px) { .stats-row { grid-template-columns: repeat(2, 1fr); } }
</style>
