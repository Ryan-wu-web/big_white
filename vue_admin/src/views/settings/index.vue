<template>
  <div class="settings-page">
    <div class="page-header">
      <h1 class="page-title">系统设置</h1>
    </div>

    <el-card class="settings-card">
      <template #header><span class="card-title">👤 个人设置</span></template>
      <el-form :model="profileForm" label-width="100px">
        <el-form-item label="用户名"><el-input v-model="profileForm.username" /></el-form-item>
        <el-form-item label="姓名"><el-input v-model="profileForm.name" /></el-form-item>
        <el-form-item label="角色"><el-tag>{{ profileForm.role === 'super_admin' ? '超级管理员' : profileForm.role === 'admin' ? '管理员' : '查看者' }}</el-tag></el-form-item>
        <el-form-item><el-button type="primary">保存修改</el-button></el-form-item>
      </el-form>
    </el-card>

    <el-card class="settings-card">
      <template #header><span class="card-title">🔐 修改密码</span></template>
      <el-form :model="passwordForm" label-width="100px">
        <el-form-item label="当前密码"><el-input v-model="passwordForm.oldPassword" type="password" show-password /></el-form-item>
        <el-form-item label="新密码"><el-input v-model="passwordForm.newPassword" type="password" show-password /></el-form-item>
        <el-form-item label="确认密码"><el-input v-model="passwordForm.confirmPassword" type="password" show-password /></el-form-item>
        <el-form-item><el-button type="primary">修改密码</el-button></el-form-item>
      </el-form>
    </el-card>

    <el-card class="settings-card">
      <template #header><span class="card-title">👥 管理员账号</span></template>
      <el-table :data="adminList" stripe size="small">
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="name" label="姓名" />
        <el-table-column label="角色">
          <template #default="{ row }">
            <el-tag :type="row.role === 'super_admin' ? 'danger' : row.role === 'admin' ? 'warning' : 'info'">
              {{ row.role === 'super_admin' ? '超级管理员' : row.role === 'admin' ? '管理员' : '查看者' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginTime" label="最后登录" />
        <el-table-column label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'">{{ row.status === 'active' ? '活跃' : '停用' }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card class="settings-card">
      <template #header><span class="card-title">📋 操作日志</span></template>
      <el-table :data="operationLogs" stripe size="small">
        <el-table-column prop="time" label="时间" width="160" />
        <el-table-column prop="adminName" label="操作人" width="100" />
        <el-table-column prop="action" label="操作" width="120" />
        <el-table-column prop="target" label="对象" />
        <el-table-column prop="ip" label="IP" width="120" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { AdminUser, OperationLog } from '@/types'

const profileForm = ref({ username: 'admin', name: '管理员', role: 'super_admin' })
const passwordForm = ref({ oldPassword: '', newPassword: '', confirmPassword: '' })

const adminList = ref<AdminUser[]>([
  { id: '1', username: 'admin', name: '管理员', role: 'super_admin', createTime: '2024-01-01', lastLoginTime: '2024-03-25 14:30', status: 'active' },
  { id: '2', username: 'operator', name: '运营人员', role: 'admin', createTime: '2024-02-15', lastLoginTime: '2024-03-25 10:00', status: 'active' },
  { id: '3', username: 'viewer', name: '查看者', role: 'viewer', createTime: '2024-03-01', lastLoginTime: '2024-03-24 16:00', status: 'active' }
])

const operationLogs = ref<OperationLog[]>([
  { id: '1', adminId: '1', adminName: '管理员', action: '登录', target: '系统', detail: '登录成功', ip: '192.168.1.100', time: '2024-03-25 14:30:00' },
  { id: '2', adminId: '1', adminName: '管理员', action: '导出', target: '用户数据', detail: '导出用户列表', ip: '192.168.1.100', time: '2024-03-25 14:00:00' },
  { id: '3', adminId: '2', adminName: '运营人员', action: '处理', target: '预警', detail: '处理预警ID: 1', ip: '192.168.1.101', time: '2024-03-25 10:30:00' }
])
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';
.settings-page { animation: fadeIn 0.3s ease; }
.settings-card { margin-bottom: $space-5; }
.card-title { font-weight: $font-semibold; }
</style>
