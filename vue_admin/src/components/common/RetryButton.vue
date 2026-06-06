<template>
  <el-button
    :type="type"
    :size="size"
    :loading="loading"
    :disabled="disabled"
    @click="handleRetry"
  >
    <el-icon v-if="!loading"><RefreshRight /></el-icon>
    {{ text }}
  </el-button>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { RefreshRight } from '@element-plus/icons-vue'

interface Props {
  loading?: boolean
  text?: string
  type?: 'primary' | 'default' | 'text'
  size?: 'large' | 'default' | 'small'
  disabled?: boolean
  maxRetries?: number
  cooldown?: number
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  text: '重试',
  type: 'primary',
  size: 'default',
  disabled: false,
  maxRetries: 3,
  cooldown: 1000
})

const emit = defineEmits<{
  (e: 'retry'): void
  (e: 'maxRetriesReached'): void
}>()

const retryCount = ref(0)
const isCooldown = ref(false)

watch(() => props.loading, (newVal, oldVal) => {
  if (oldVal === true && newVal === false) {
    retryCount.value++
    if (retryCount.value >= props.maxRetries) {
      emit('maxRetriesReached')
    }
  }
})

const handleRetry = () => {
  if (isCooldown.value || props.loading) return
  
  isCooldown.value = true
  emit('retry')
  
  setTimeout(() => {
    isCooldown.value = false
  }, props.cooldown)
}
</script>
