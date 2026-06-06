<template>
  <div class="reminder-card" v-if="visible && reminders.length > 0">
    <div class="reminder-header">
      <span class="reminder-icon">🔔</span>
      <span class="reminder-title">智能提醒</span>
      <button class="close-btn" @click="dismissAll">✕</button>
    </div>
    
    <div class="reminder-list">
      <div
        v-for="reminder in reminders"
        :key="reminder.id"
        :class="['reminder-item', `reminder-${reminder.type}`]"
      >
        <div class="reminder-content">
          <span class="reminder-message">{{ reminder.message }}</span>
          <span class="reminder-time">{{ formatTime(reminder.timestamp) }}</span>
        </div>
        <button class="dismiss-btn" @click="dismissReminder(reminder.id)">知道了</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { generateSmartReminders, getReminders, markReminderAsRead, shouldShowReminder, updateReminderTime } from '../services/moodAnalysisService'
import type { MoodReminder } from '../types'

const visible = ref(false)
const reminders = ref<MoodReminder[]>([])

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  if (diff < 60000) {
    return '刚刚'
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  } else {
    return date.toLocaleDateString()
  }
}

const loadReminders = () => {
  if (!shouldShowReminder()) {
    return
  }
  
  const newReminders = generateSmartReminders()
  const existingReminders = getReminders()
  
  reminders.value = [...newReminders, ...existingReminders.filter(r => !r.read)].slice(0, 3)
  
  if (reminders.value.length > 0) {
    visible.value = true
    updateReminderTime()
  }
}

const dismissReminder = (reminderId: string) => {
  markReminderAsRead(reminderId)
  reminders.value = reminders.value.filter(r => r.id !== reminderId)
  
  if (reminders.value.length === 0) {
    visible.value = false
  }
}

const dismissAll = () => {
  reminders.value.forEach(r => markReminderAsRead(r.id))
  reminders.value = []
  visible.value = false
}

onMounted(() => {
  loadReminders()
})
</script>

<style scoped>
.reminder-card {
  background: linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  margin-bottom: var(--space-4);
  border: 1px solid rgba(255, 140, 105, 0.3);
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.reminder-header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
}

.reminder-icon {
  font-size: 20px;
}

.reminder-title {
  flex: 1;
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.close-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  font-size: 16px;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
}

.close-btn:hover {
  color: var(--text-primary);
}

.reminder-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.reminder-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-3);
  background: rgba(255, 255, 255, 0.6);
  border-radius: var(--radius-md);
  border-left: 3px solid;
}

.reminder-fatigue {
  border-left-color: #FF9800;
}

.reminder-negative_emotion {
  border-left-color: #F44336;
}

.reminder-positive_streak {
  border-left-color: #4CAF50;
}

.reminder-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.reminder-message {
  font-size: var(--text-sm);
  color: var(--text-primary);
  line-height: 1.4;
}

.reminder-time {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.dismiss-btn {
  padding: var(--space-1) var(--space-3);
  border: none;
  background: var(--module-mood);
  color: var(--text-inverse);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.dismiss-btn:hover {
  opacity: 0.9;
}
</style>
