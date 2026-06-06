<template>
  <div class="empty-state">
    <div class="empty-icon">{{ icon }}</div>
    <div class="empty-title">{{ title }}</div>
    <div v-if="description" class="empty-description">{{ description }}</div>
    <div v-if="$slots.action" class="empty-action">
      <slot name="action"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  type?: 'default' | 'search' | 'error' | 'nodata' | 'network'
  title?: string
  description?: string
  icon?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'default',
  title: '',
  description: '',
  icon: ''
})

const typeConfig: Record<string, { icon: string; title: string; description: string }> = {
  default: { icon: '📭', title: '暂无数据', description: '' },
  search: { icon: '🔍', title: '未找到相关结果', description: '尝试更换搜索关键词' },
  error: { icon: '😅', title: '加载失败', description: '请检查网络连接后重试' },
  nodata: { icon: '📊', title: '暂无数据', description: '' },
  network: { icon: '🌐', title: '网络连接失败', description: '请检查网络设置' }
}

const config = typeConfig[props.type] || typeConfig.default

const icon = props.icon || config.icon
const title = props.title || config.title
const description = props.description || config.description
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $space-10 $space-6;
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: $space-4;
  opacity: 0.8;
}

.empty-title {
  font-size: $text-lg;
  font-weight: $font-semibold;
  color: $text-primary;
  margin-bottom: $space-2;
}

.empty-description {
  font-size: $text-sm;
  color: $text-secondary;
  margin-bottom: $space-4;
  max-width: 280px;
}

.empty-action {
  margin-top: $space-2;
}
</style>
