<template>
  <div class="skeleton-loader">
    <div v-if="type === 'card'" class="skeleton-card">
      <div class="skeleton-header">
        <div class="skeleton-avatar"></div>
        <div class="skeleton-title"></div>
      </div>
      <div class="skeleton-content">
        <div class="skeleton-line" v-for="i in rows" :key="i"></div>
      </div>
    </div>

    <div v-else-if="type === 'table'" class="skeleton-table">
      <div class="skeleton-thead">
        <div class="skeleton-th" v-for="i in columns" :key="i"></div>
      </div>
      <div class="skeleton-tbody">
        <div class="skeleton-tr" v-for="i in rows" :key="i">
          <div class="skeleton-td" v-for="j in columns" :key="j"></div>
        </div>
      </div>
    </div>

    <div v-else-if="type === 'list'" class="skeleton-list">
      <div class="skeleton-item" v-for="i in rows" :key="i">
        <div class="skeleton-avatar"></div>
        <div class="skeleton-info">
          <div class="skeleton-line short"></div>
          <div class="skeleton-line"></div>
        </div>
      </div>
    </div>

    <div v-else-if="type === 'stat'" class="skeleton-stat">
      <div class="skeleton-icon"></div>
      <div class="skeleton-value"></div>
      <div class="skeleton-label"></div>
    </div>

    <div v-else-if="type === 'chart'" class="skeleton-chart">
      <div class="skeleton-chart-title"></div>
      <div class="skeleton-chart-area"></div>
    </div>

    <div v-else class="skeleton-text">
      <div class="skeleton-line" v-for="i in rows" :key="i"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  type?: 'card' | 'table' | 'list' | 'stat' | 'chart' | 'text'
  rows?: number
  columns?: number
  loading?: boolean
}

withDefaults(defineProps<Props>(), {
  type: 'text',
  rows: 3,
  columns: 5,
  loading: true
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.skeleton-loader {
  width: 100%;
}

@keyframes skeleton-loading {
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: calc(200px + 100%) 0;
  }
}

%skeleton-base {
  background: linear-gradient(90deg, $bg-tertiary 25%, $bg-secondary 50%, $bg-tertiary 75%);
  background-size: 200px 100%;
  animation: skeleton-loading 1.5s ease-in-out infinite;
  border-radius: $radius-sm;
}

.skeleton-line {
  @extend %skeleton-base;
  height: 16px;
  margin-bottom: $space-2;
  
  &:last-child {
    margin-bottom: 0;
    width: 60%;
  }
  
  &.short {
    width: 40%;
  }
}

.skeleton-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: $space-5;
  box-shadow: $shadow-primary;
  
  .skeleton-header {
    display: flex;
    align-items: center;
    gap: $space-3;
    margin-bottom: $space-4;
  }
  
  .skeleton-avatar {
    @extend %skeleton-base;
    width: 48px;
    height: 48px;
    border-radius: 50%;
  }
  
  .skeleton-title {
    @extend %skeleton-base;
    width: 120px;
    height: 20px;
  }
  
  .skeleton-content {
    .skeleton-line {
      height: 14px;
    }
  }
}

.skeleton-table {
  .skeleton-thead {
    display: flex;
    gap: $space-3;
    padding: $space-3;
    background: $bg-secondary;
    border-radius: $radius-md $radius-md 0 0;
  }
  
  .skeleton-th {
    @extend %skeleton-base;
    height: 16px;
    flex: 1;
  }
  
  .skeleton-tbody {
    background: $bg-primary;
  }
  
  .skeleton-tr {
    display: flex;
    gap: $space-3;
    padding: $space-3;
    border-bottom: 1px solid $border-light;
    
    &:last-child {
      border-bottom: none;
    }
  }
  
  .skeleton-td {
    @extend %skeleton-base;
    height: 14px;
    flex: 1;
  }
}

.skeleton-list {
  .skeleton-item {
    display: flex;
    align-items: center;
    gap: $space-3;
    padding: $space-3;
    background: $bg-primary;
    border-radius: $radius-md;
    margin-bottom: $space-2;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
  
  .skeleton-avatar {
    @extend %skeleton-base;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  
  .skeleton-info {
    flex: 1;
    
    .skeleton-line {
      height: 12px;
      margin-bottom: $space-1;
      
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

.skeleton-stat {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: $space-5;
  box-shadow: $shadow-primary;
  
  .skeleton-icon {
    @extend %skeleton-base;
    width: 32px;
    height: 32px;
    border-radius: $radius-sm;
    margin-bottom: $space-3;
  }
  
  .skeleton-value {
    @extend %skeleton-base;
    width: 80px;
    height: 32px;
    margin-bottom: $space-2;
  }
  
  .skeleton-label {
    @extend %skeleton-base;
    width: 60px;
    height: 14px;
  }
}

.skeleton-chart {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: $space-5;
  box-shadow: $shadow-primary;
  
  .skeleton-chart-title {
    @extend %skeleton-base;
    width: 120px;
    height: 18px;
    margin-bottom: $space-4;
  }
  
  .skeleton-chart-area {
    @extend %skeleton-base;
    height: 200px;
    border-radius: $radius-md;
  }
}

.skeleton-text {
  .skeleton-line {
    height: 14px;
  }
}
</style>
