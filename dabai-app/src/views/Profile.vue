<template>
  <div class="profile-page">
    <!-- 头部 -->
    <header class="profile-header">
      <div class="header-content">
        <div class="avatar-section">
          <div class="avatar">👤</div>
          <div class="user-info">
            <h1 class="user-name">{{ userName }}</h1>
            <p class="user-id">ID: {{ userId }}</p>
          </div>
        </div>
        <button class="edit-btn" @click="editProfile">
          <span>✏️</span>
        </button>
      </div>
    </header>

    <!-- 页面内容 -->
    <main class="page-content">
      <!-- 会员卡片 -->
      <div class="member-card">
        <div class="member-info">
          <div class="member-badge">⭐ 高级会员</div>
          <div class="member-date">有效期至 2025-12-31</div>
        </div>
        <button class="member-btn">续费</button>
      </div>

      <!-- 数据统计 -->
      <section class="stats-section">
        <h2 class="section-title">数据统计</h2>
        <div class="stats-grid">
          <div class="stats-card">
            <div class="stats-value">{{ stats.consecutiveDays }}</div>
            <div class="stats-label">连续打卡</div>
          </div>
          <div class="stats-card">
            <div class="stats-value">{{ stats.totalMinutes }}</div>
            <div class="stats-label">正念时长(分)</div>
          </div>
          <div class="stats-card">
            <div class="stats-value">{{ stats.moodRecords }}</div>
            <div class="stats-label">心情记录</div>
          </div>
          <div class="stats-card">
            <div class="stats-value">{{ stats.chatSessions }}</div>
            <div class="stats-label">咨询次数</div>
          </div>
        </div>
      </section>

      <!-- 功能菜单 -->
      <section class="menu-section">
        <h2 class="section-title">功能设置</h2>
        <div class="menu-list">
          <div
            v-for="(item, index) in menuItems"
            :key="index"
            class="menu-item"
            @click="handleMenuClick(item)"
          >
            <div class="menu-icon">{{ item.icon }}</div>
            <div class="menu-content">
              <div class="menu-title">{{ item.title }}</div>
              <div v-if="item.desc" class="menu-desc">{{ item.desc }}</div>
            </div>
            <div class="menu-arrow">›</div>
          </div>
        </div>
      </section>

      <!-- 退出登录 -->
      <button class="logout-btn" @click="logout">退出登录</button>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const userName = ref('小明')
const userId = ref('88888888')

const stats = ref({
  consecutiveDays: 15,
  totalMinutes: 360,
  moodRecords: 42,
  chatSessions: 28
})

const menuItems = [
  { icon: '📊', title: '心情报告', desc: '查看详细的心情分析' },
  { icon: '🔔', title: '提醒设置', desc: '自定义通知提醒' },
  { icon: '🎵', title: '音乐偏好', desc: '管理喜欢的音乐类型' },
  { icon: '🔒', title: '隐私设置', desc: '管理数据隐私' },
  { icon: '❓', title: '帮助中心', desc: '常见问题解答' },
  { icon: '💬', title: '意见反馈', desc: '告诉我们您的建议' }
]

const editProfile = () => {
  alert('编辑个人资料')
}

const handleMenuClick = (item: { icon: string; title: string; desc?: string }) => {
  alert(`点击了: ${item.title}`)
}

const logout = () => {
  if (confirm('确定要退出登录吗？')) {
    alert('已退出登录')
  }
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: var(--bg-secondary);
}

.profile-header {
  background: linear-gradient(135deg, var(--primary-light) 0%, var(--bg-primary) 100%);
  padding: calc(var(--safe-area-top) + var(--space-4)) var(--space-4) var(--space-6);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.avatar {
  width: 64px;
  height: 64px;
  background: var(--primary-gradient);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  box-shadow: var(--shadow-glow-primary);
}

.user-name {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.user-id {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-top: var(--space-1);
}

.edit-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background: var(--bg-primary);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  font-size: 18px;
}

.member-card {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  border-radius: var(--radius-xl);
  padding: var(--space-4);
  margin-bottom: var(--space-5);
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--text-inverse);
}

.member-badge {
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  margin-bottom: var(--space-1);
}

.member-date {
  font-size: var(--text-sm);
  opacity: 0.9;
}

.member-btn {
  padding: var(--space-2) var(--space-4);
  background: var(--bg-primary);
  color: #FFA500;
  border: none;
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  cursor: pointer;
}

.stats-section {
  margin-bottom: var(--space-5);
}

.section-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-3);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
}

.stats-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-4);
  text-align: center;
  box-shadow: var(--shadow-sm);
}

.stats-value {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--primary);
  margin-bottom: var(--space-1);
}

.stats-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.menu-section {
  margin-bottom: var(--space-5);
}

.menu-list {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.menu-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-light);
  cursor: pointer;
  transition: background 0.15s ease;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:active {
  background: var(--bg-secondary);
}

.menu-icon {
  width: 40px;
  height: 40px;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.menu-content {
  flex: 1;
}

.menu-title {
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.menu-desc {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  margin-top: var(--space-1);
}

.menu-arrow {
  font-size: 24px;
  color: var(--text-tertiary);
}

.logout-btn {
  width: 100%;
  padding: var(--space-4);
  background: var(--bg-primary);
  color: var(--emotion-angry);
  border: 1px solid var(--emotion-angry-bg);
  border-radius: var(--radius-xl);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  cursor: pointer;
  margin-bottom: var(--space-5);
  transition: all 0.15s ease;
}

.logout-btn:active {
  background: var(--emotion-angry-bg);
}
</style>
