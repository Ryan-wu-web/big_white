<template>
  <div class="main-layout">
    <aside class="sidebar" :class="{ collapsed: appStore.sidebarCollapsed }">
      <div class="sidebar-header">
        <div class="logo">
          <span class="logo-icon">🤍</span>
          <transition name="fade">
            <span v-if="!appStore.sidebarCollapsed" class="logo-text">大白管理后台</span>
          </transition>
        </div>
      </div>
      
      <nav class="sidebar-nav">
        <router-link
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <transition name="fade">
            <span v-if="!appStore.sidebarCollapsed" class="nav-text">{{ item.title }}</span>
          </transition>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <button class="collapse-btn" @click="appStore.toggleSidebar">
          <span>{{ appStore.sidebarCollapsed ? '→' : '←' }}</span>
        </button>
      </div>
    </aside>

    <div class="main-container">
      <header class="header">
        <div class="header-left">
          <button class="menu-toggle" @click="appStore.toggleSidebar">
            <span>☰</span>
          </button>
          <div class="breadcrumb">
            <span class="breadcrumb-item">{{ currentTitle }}</span>
          </div>
        </div>
        
        <div class="header-right">
          <el-badge :value="warningCount" :hidden="warningCount === 0" class="notification-badge">
            <button class="header-btn" @click="goToWarnings">
              <span>🔔</span>
            </button>
          </el-badge>
          
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-info">
              <div class="user-avatar">{{ authStore.user?.avatar || '👤' }}</div>
              <span class="user-name">{{ authStore.user?.name || '管理员' }}</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人设置</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()
const authStore = useAuthStore()

const warningCount = ref(3)

const menuItems = [
  { path: '/dashboard', title: '首页看板', icon: '📊' },
  { path: '/users', title: '用户管理', icon: '👤' },
  { path: '/emotions', title: '情绪中心', icon: '📈' },
  { path: '/treehole', title: '树洞管理', icon: '💬' },
  { path: '/health', title: '健康数据', icon: '❤️' },
  { path: '/members', title: '会员管理', icon: '⭐' },
  { path: '/warnings', title: '预警中心', icon: '⚠️' },
  { path: '/settings', title: '系统设置', icon: '⚙️' }
]

const currentTitle = computed(() => {
  return route.meta.title as string || '首页'
})

const isActive = (path: string) => {
  return route.path.startsWith(path)
}

const goToWarnings = () => {
  router.push('/warnings')
}

const handleCommand = (command: string) => {
  if (command === 'logout') {
    authStore.logout()
    router.push('/login')
  } else if (command === 'profile') {
    router.push('/settings')
  }
}
</script>

<script lang="ts">
import { ref } from 'vue'
export default {
  name: 'MainLayout'
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.main-layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: $sidebar-width;
  background: $bg-primary;
  border-right: 1px solid $border-light;
  display: flex;
  flex-direction: column;
  transition: width $transition-base;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 100;
  box-shadow: $shadow-md;

  &.collapsed {
    width: $sidebar-collapsed-width;
    
    .logo-text,
    .nav-text {
      display: none;
    }
  }
}

.sidebar-header {
  height: $header-height;
  display: flex;
  align-items: center;
  padding: 0 $space-4;
  border-bottom: 1px solid $border-light;
}

.logo {
  display: flex;
  align-items: center;
  gap: $space-2;
  
  .logo-icon {
    font-size: 28px;
    flex-shrink: 0;
  }
  
  .logo-text {
    font-size: $text-lg;
    font-weight: $font-bold;
    color: $primary;
    white-space: nowrap;
  }
}

.sidebar-nav {
  flex: 1;
  padding: $space-3;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: $space-3;
  padding: $space-3 $space-4;
  margin-bottom: $space-1;
  border-radius: $radius-md;
  color: $text-secondary;
  text-decoration: none;
  transition: all $transition-fast;

  &:hover {
    background: $primary-light;
    color: $primary;
  }

  &.active {
    background: $primary-gradient;
    color: $text-inverse;
    
    .nav-icon {
      transform: scale(1.1);
    }
  }

  .nav-icon {
    font-size: 20px;
    flex-shrink: 0;
    transition: transform $transition-fast;
  }

  .nav-text {
    font-size: $text-sm;
    font-weight: $font-medium;
    white-space: nowrap;
  }
}

.sidebar-footer {
  padding: $space-3;
  border-top: 1px solid $border-light;
}

.collapse-btn {
  width: 100%;
  padding: $space-2;
  background: $bg-secondary;
  border: none;
  border-radius: $radius-sm;
  color: $text-secondary;
  cursor: pointer;
  transition: all $transition-fast;

  &:hover {
    background: $primary-light;
    color: $primary;
  }
}

.main-container {
  flex: 1;
  margin-left: $sidebar-width;
  transition: margin-left $transition-base;
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  .collapsed ~ & {
    margin-left: $sidebar-collapsed-width;
  }
}

.header {
  height: $header-height;
  background: $bg-primary;
  border-bottom: 1px solid $border-light;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 $space-6;
  position: sticky;
  top: 0;
  z-index: 50;
  box-shadow: $shadow-sm;
}

.header-left {
  display: flex;
  align-items: center;
  gap: $space-4;
}

.menu-toggle {
  display: none;
  padding: $space-2;
  background: transparent;
  border: none;
  font-size: 20px;
  color: $text-secondary;
  cursor: pointer;

  @media (max-width: 1024px) {
    display: block;
  }
}

.breadcrumb {
  font-size: $text-lg;
  font-weight: $font-semibold;
  color: $text-primary;
}

.header-right {
  display: flex;
  align-items: center;
  gap: $space-4;
}

.header-btn {
  padding: $space-2;
  background: transparent;
  border: none;
  font-size: 20px;
  cursor: pointer;
  border-radius: $radius-sm;
  transition: all $transition-fast;

  &:hover {
    background: $bg-secondary;
  }
}

.notification-badge {
  :deep(.el-badge__content) {
    background: $danger;
  }
}

.user-info {
  display: flex;
  align-items: center;
  gap: $space-2;
  padding: $space-2 $space-3;
  border-radius: $radius-full;
  cursor: pointer;
  transition: all $transition-fast;

  &:hover {
    background: $bg-secondary;
  }
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: $primary-light;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.user-name {
  font-size: $text-sm;
  font-weight: $font-medium;
  color: $text-primary;
}

.main-content {
  flex: 1;
  padding: $space-6;
  background: $bg-secondary;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

@media (max-width: 1024px) {
  .sidebar {
    transform: translateX(-100%);
    
    &:not(.collapsed) {
      transform: translateX(0);
    }
  }
  
  .main-container {
    margin-left: 0;
  }
}
</style>
