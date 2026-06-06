<template>
  <div class="stat-card" :class="{ 'gradient-bg': gradient }" :style="cardStyle">
    <div class="stat-icon">{{ icon }}</div>
    <div class="stat-content">
      <div class="stat-value">
        <span class="value-number">{{ formattedValue }}</span>
        <span v-if="suffix" class="value-suffix">{{ suffix }}</span>
      </div>
      <div class="stat-label">{{ label }}</div>
      <div v-if="trend !== undefined" class="stat-trend" :class="trendClass">
        <span class="trend-arrow">{{ trendArrow }}</span>
        <span class="trend-value">{{ Math.abs(trend) }}%</span>
        <span class="trend-text">较昨日</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  icon: string
  value: number | string
  label: string
  trend?: number
  suffix?: string
  gradient?: boolean
  color?: string
}

const props = withDefaults(defineProps<Props>(), {
  gradient: false,
  color: 'primary'
})

const formattedValue = computed(() => {
  if (typeof props.value === 'string') return props.value
  if (props.value >= 10000) {
    return (props.value / 10000).toFixed(1) + '万'
  }
  return props.value.toLocaleString()
})

const trendClass = computed(() => {
  if (!props.trend) return 'trend-stable'
  return props.trend > 0 ? 'trend-up' : 'trend-down'
})

const trendArrow = computed(() => {
  if (!props.trend) return '→'
  return props.trend > 0 ? '↑' : '↓'
})

const cardStyle = computed(() => {
  if (props.gradient) {
    const gradients: Record<string, string> = {
      primary: 'linear-gradient(135deg, #5B8DEF 0%, #3D6BC9 100%)',
      mood: 'linear-gradient(135deg, #FF8C69 0%, #E86A45 100%)',
      tree: 'linear-gradient(135deg, #7ED7C1 0%, #5BC4A8 100%)',
      rest: 'linear-gradient(135deg, #9B8AFB 0%, #7B68F7 100%)'
    }
    return { background: gradients[props.color] || gradients.primary }
  }
  return {}
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.stat-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: $space-5;
  box-shadow: $shadow-primary;
  transition: all $transition-base;
  display: flex;
  align-items: flex-start;
  gap: $space-4;

  &:hover {
    transform: translateY(-2px);
    box-shadow: $shadow-primary-lg;
  }

  &.gradient-bg {
    color: $text-inverse;
    
    .stat-label {
      color: rgba(255, 255, 255, 0.9);
    }
    
    .trend-text {
      color: rgba(255, 255, 255, 0.7);
    }
  }
}

.stat-icon {
  font-size: 32px;
  line-height: 1;
}

.stat-content {
  flex: 1;
}

.stat-value {
  display: flex;
  align-items: baseline;
  gap: 2px;
  margin-bottom: $space-1;

  .value-number {
    font-size: $text-4xl;
    font-weight: $font-bold;
    line-height: 1.2;
  }

  .value-suffix {
    font-size: $text-lg;
    font-weight: $font-medium;
  }
}

.stat-label {
  font-size: $text-sm;
  color: $text-secondary;
  margin-bottom: $space-2;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: $text-xs;
  font-weight: $font-medium;

  &.trend-up {
    color: $success;
    
    .gradient-bg & {
      color: #90EE90;
    }
  }

  &.trend-down {
    color: $danger;
    
    .gradient-bg & {
      color: #FFB6C1;
    }
  }

  .trend-arrow {
    font-weight: $font-bold;
  }

  .trend-text {
    color: $text-tertiary;
  }
}
</style>
