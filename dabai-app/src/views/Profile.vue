<template>
  <div class="profile-page">
    <template v-if="!authStore.isLoggedIn">
      <div class="not-logged-in">
        <div class="login-prompt">
          <div class="prompt-icon">🤍</div>
          <h2 class="prompt-title">欢迎使用大白</h2>
          <p class="prompt-desc">登录后即可享受完整服务</p>
          <div class="prompt-features">
            <div class="feature-item">
              <span class="feature-icon">📊</span>
              <span class="feature-text">情绪追踪分析</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">💬</span>
              <span class="feature-text">AI心理咨询</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">🎵</span>
              <span class="feature-text">专属音乐推荐</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">🌙</span>
              <span class="feature-text">睡眠辅助工具</span>
            </div>
          </div>
          <button class="login-btn" @click="goToLogin">
            立即登录
          </button>
          <button class="guest-btn" @click="continueAsGuest">
            暂不登录，先看看
          </button>
        </div>
      </div>
    </template>

    <template v-else>
      <header class="profile-header">
        <div class="header-content">
          <div class="avatar-section">
            <div class="avatar">
              <img v-if="authStore.user?.avatar && authStore.user.avatar.startsWith('data:')" :src="authStore.user.avatar" alt="头像" class="avatar-image" />
              <span v-else>{{ userAvatar }}</span>
            </div>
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

      <main class="page-content">
        <div class="member-card">
          <div class="member-info">
            <div class="member-badge">⭐ 高级会员</div>
            <div class="member-date">有效期至 2025-12-31</div>
          </div>
          <button class="member-btn">续费</button>
        </div>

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

        <button class="logout-btn" @click="logout">退出登录</button>
      </main>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const isGuest = ref(false)

const userName = computed(() => authStore.user?.name || '小明')
const userId = computed(() => authStore.user?.id || '88888888')
const userAvatar = computed(() => {
  const avatar = authStore.user?.avatar || '👤'
  // 如果是URL或DataURL，返回默认头像
  if (avatar.startsWith('http') || avatar.startsWith('data:')) {
    return '👤'
  }
  return avatar
})

const stats = ref({
  consecutiveDays: 0,
  totalMinutes: 0,
  moodRecords: 0,
  chatSessions: 0
})

const menuItems = [
  { icon: '📊', title: '心情报告', desc: '查看详细的心情分析' },
  { icon: '🔔', title: '提醒设置', desc: '自定义通知提醒' },
  { icon: '🎵', title: '音乐偏好', desc: '管理喜欢的音乐类型' },
  { icon: '🔒', title: '隐私设置', desc: '管理数据隐私' },
  { icon: '❓', title: '帮助中心', desc: '常见问题解答' },
  { icon: '💬', title: '意见反馈', desc: '告诉我们您的建议' }
]

const loadUserStats = async () => {
  try {
    if (!authStore.token) return
    
    // 使用模拟数据，避免实际网络请求
    await new Promise(resolve => setTimeout(resolve, 500))
    // 模拟用户统计数据
    stats.value.consecutiveDays = Math.floor(Math.random() * 30)
    stats.value.totalMinutes = Math.floor(Math.random() * 1000)
    stats.value.moodRecords = Math.floor(Math.random() * 100)
    stats.value.chatSessions = Math.floor(Math.random() * 50)
  } catch (error) {
    console.error('【个人中心】加载用户统计失败:', error)
  }
}

onMounted(async () => {
  authStore.initAuth()
  await loadUserStats()
})

const goToLogin = () => {
  router.push('/login')
}

const continueAsGuest = () => {
  isGuest.value = true
}

const editProfile = () => {
  router.push('/edit-profile')
}

const handleMenuClick = (item: { icon: string; title: string; desc?: string }) => {
  alert(`点击了: ${item.title}`)
}

const logout = () => {
  if (confirm('确定要退出登录吗？')) {
    authStore.logout()
    isGuest.value = false
  }
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: var(--bg-secondary);
}

.not-logged-in {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-5);
  background: linear-gradient(180deg, var(--primary-light) 0%, var(--bg-primary) 50%);
}

.login-prompt {
  text-align: center;
  padding: var(--space-6);
}

.prompt-icon {
  width: 80px;
  height: 80px;
  background: var(--primary-gradient);
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  margin: 0 auto var(--space-5);
  box-shadow: var(--shadow-glow-primary);
}

.prompt-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.prompt-desc {
  font-size: var(--text-base);
  color: var(--text-secondary);
  margin-bottom: var(--space-6);
}

.prompt-features {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
  margin-bottom: var(--space-8);
}

.feature-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--bg-primary);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}

.feature-icon {
  font-size: 20px;
}

.feature-text {
  font-size: var(--text-sm);
  color: var(--text-primary);
  font-weight: var(--font-medium);
}

.login-btn {
  width: 100%;
  padding: var(--space-4);
  background: var(--primary-gradient);
  color: var(--text-inverse);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  cursor: pointer;
  box-shadow: var(--shadow-glow-primary);
  margin-bottom: var(--space-3);
  transition: transform var(--transition-fast);
}

.login-btn:active {
  transform: scale(0.98);
}

.guest-btn {
  width: 100%;
  padding: var(--space-3);
  background: transparent;
  color: var(--text-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.guest-btn:active {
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
  overflow: hidden;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-full);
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
