<template>
  <el-dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    :title="title"
    :width="width"
    :close-on-click-modal="closeOnClickModal"
    :close-on-press-escape="closeOnPressEscape"
    :show-close="showClose"
    :center="center"
    class="confirm-dialog"
    :class="'confirm-' + type"
    @close="handleClose"
  >
    <div class="confirm-content">
      <div class="confirm-icon" :class="'icon-' + type">
        {{ iconEmoji }}
      </div>
      <div class="confirm-message">{{ message }}</div>
      <div v-if="subMessage" class="confirm-sub-message">{{ subMessage }}</div>
    </div>
    
    <template #footer>
      <div class="confirm-actions">
        <el-button @click="handleCancel" :disabled="loading">
          {{ cancelText }}
        </el-button>
        <el-button
          :type="buttonType"
          :loading="loading"
          @click="handleConfirm"
        >
          {{ confirmText }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  visible: boolean
  title?: string
  message: string
  subMessage?: string
  type?: 'danger' | 'warning' | 'info' | 'success'
  confirmText?: string
  cancelText?: string
  loading?: boolean
  width?: string | number
  closeOnClickModal?: boolean
  closeOnPressEscape?: boolean
  showClose?: boolean
  center?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '确认操作',
  type: 'info',
  confirmText: '确认',
  cancelText: '取消',
  loading: false,
  width: 420,
  closeOnClickModal: false,
  closeOnPressEscape: true,
  showClose: false,
  center: true
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
  (e: 'close'): void
}>()

const iconEmoji = computed(() => {
  const icons: Record<string, string> = {
    danger: '⚠️',
    warning: '⚠️',
    info: 'ℹ️',
    success: '✅'
  }
  return icons[props.type] || icons.info
})

const buttonType = computed(() => {
  const types: Record<string, string> = {
    danger: 'danger',
    warning: 'warning',
    info: 'primary',
    success: 'success'
  }
  return types[props.type] || types.info
})

const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  emit('update:visible', false)
  emit('cancel')
}

const handleClose = () => {
  emit('close')
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.confirm-dialog {
  :deep(.el-dialog__header) {
    padding: $space-5 $space-5 $space-3;
    border-bottom: none;
  }
  
  :deep(.el-dialog__body) {
    padding: $space-3 $space-5;
  }
  
  :deep(.el-dialog__footer) {
    padding: $space-3 $space-5 $space-5;
    border-top: none;
  }
}

.confirm-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.confirm-icon {
  font-size: 48px;
  margin-bottom: $space-4;
  
  &.icon-danger {
    color: $danger;
  }
  
  &.icon-warning {
    color: $warning;
  }
  
  &.icon-info {
    color: $primary;
  }
  
  &.icon-success {
    color: $success;
  }
}

.confirm-message {
  font-size: $text-lg;
  font-weight: $font-medium;
  color: $text-primary;
  margin-bottom: $space-2;
}

.confirm-sub-message {
  font-size: $text-sm;
  color: $text-secondary;
}

.confirm-actions {
  display: flex;
  justify-content: center;
  gap: $space-3;
}
</style>
