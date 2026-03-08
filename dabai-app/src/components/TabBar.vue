<template>
  <nav class="tab-bar">
    <router-link
      v-for="tab in tabs"
      :key="tab.path"
      :to="tab.path"
      class="tab-item"
      :class="{ active: currentPath === tab.path }"
    >
      <span class="tab-icon">{{ tab.icon }}</span>
      <span class="tab-label">{{ tab.label }}</span>
    </router-link>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const currentPath = computed(() => route.path)

const tabs = [
  { path: '/mood', icon: '🧡', label: '心情' },
  { path: '/treehole', icon: '💚', label: '树洞' },
  { path: '/rest', icon: '💜', label: '小憩' },
  { path: '/profile', icon: '👤', label: '我的' }
]
</script>

<style scoped>
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: var(--max-content-width);
  height: calc(var(--tab-bar-height) + env(safe-area-inset-bottom, 0px));
  padding-bottom: env(safe-area-inset-bottom, 0px);
  background: var(--bg-primary);
  border-top: 1px solid var(--border-light);
  display: flex;
  justify-content: space-around;
  align-items: center;
  z-index: 100;
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-3);
  color: var(--text-tertiary);
  text-decoration: none;
  font-size: var(--text-xs);
  transition: color 0.2s ease;
}

.tab-item.active {
  color: var(--primary);
}

.tab-item.active:nth-child(1) {
  color: var(--module-mood);
}

.tab-item.active:nth-child(2) {
  color: var(--module-tree);
}

.tab-item.active:nth-child(3) {
  color: var(--module-rest);
}

.tab-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.tab-label {
  font-weight: var(--font-medium);
}
</style>
