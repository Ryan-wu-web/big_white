<template>
  <div class="diary-modal" v-if="visible" @click.self="close">
    <div class="diary-content">
      <div class="diary-header">
        <h3 class="diary-title">记录心情</h3>
        <button class="close-btn" @click="close">✕</button>
      </div>
      
      <div class="diary-body">
        <div class="diary-section">
          <label class="diary-label">当前情绪</label>
          <div class="current-emotion">
            <span class="emotion-emoji">{{ emotionEmoji }}</span>
            <span class="emotion-text">{{ emotion }}</span>
          </div>
        </div>
        
        <div class="diary-section">
          <label class="diary-label">心情日记</label>
          <textarea
            v-model="diaryText"
            class="diary-textarea"
            placeholder="记录一下此刻的心情和想法..."
            rows="4"
          ></textarea>
        </div>
        
        <div class="diary-section">
          <label class="diary-label">标签</label>
          <div class="tags-container">
            <button
              v-for="tag in availableTags"
              :key="tag"
              :class="['tag-btn', { active: selectedTags.includes(tag) }]"
              @click="toggleTag(tag)"
            >
              {{ tag }}
            </button>
          </div>
        </div>
        
        <div class="diary-section">
          <label class="diary-label">可能的原因</label>
          <div class="triggers-container">
            <button
              v-for="trigger in availableTriggers"
              :key="trigger"
              :class="['trigger-btn', { active: selectedTriggers.includes(trigger) }]"
              @click="toggleTrigger(trigger)"
            >
              {{ trigger }}
            </button>
          </div>
        </div>
      </div>
      
      <div class="diary-footer">
        <button class="cancel-btn" @click="close">取消</button>
        <button class="save-btn" @click="save">保存</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  visible: boolean
  recordId: string
  emotion: string
  emotionEmoji: string
}

const props = defineProps<Props>()
const emit = defineEmits(['close', 'save'])

const diaryText = ref('')
const selectedTags = ref<string[]>([])
const selectedTriggers = ref<string[]>([])

const availableTags = [
  '工作', '学习', '运动', '社交', '家庭',
  '娱乐', '休息', '旅行', '美食', '其他'
]

const availableTriggers = [
  '工作压力', '人际关系', '健康问题', '睡眠不足',
  '天气原因', '经济压力', '家庭事务', '学习压力',
  '社交活动', '个人成就', '意外事件', '其他'
]

const toggleTag = (tag: string) => {
  const index = selectedTags.value.indexOf(tag)
  if (index > -1) {
    selectedTags.value.splice(index, 1)
  } else {
    selectedTags.value.push(tag)
  }
}

const toggleTrigger = (trigger: string) => {
  const index = selectedTriggers.value.indexOf(trigger)
  if (index > -1) {
    selectedTriggers.value.splice(index, 1)
  } else {
    selectedTriggers.value.push(trigger)
  }
}

const close = () => {
  emit('close')
}

const save = () => {
  emit('save', {
    recordId: props.recordId,
    diary: diaryText.value,
    tags: selectedTags.value,
    triggers: selectedTriggers.value
  })
  close()
}
</script>

<style scoped>
.diary-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: var(--space-4);
}

.diary-content {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 400px;
  max-height: 80vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.diary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.diary-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  font-size: 18px;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: var(--bg-secondary);
  color: var(--text-primary);
}

.diary-body {
  padding: var(--space-4);
}

.diary-section {
  margin-bottom: var(--space-4);
}

.diary-section:last-child {
  margin-bottom: 0;
}

.diary-label {
  display: block;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
  margin-bottom: var(--space-2);
}

.current-emotion {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.emotion-emoji {
  font-size: 32px;
}

.emotion-text {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.diary-textarea {
  width: 100%;
  padding: var(--space-3);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  color: var(--text-primary);
  background: var(--bg-primary);
  resize: vertical;
  font-family: inherit;
  transition: border-color 0.2s ease;
}

.diary-textarea:focus {
  outline: none;
  border-color: var(--module-mood);
}

.diary-textarea::placeholder {
  color: var(--text-tertiary);
}

.tags-container,
.triggers-container {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.tag-btn,
.trigger-btn {
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--border);
  background: var(--bg-primary);
  color: var(--text-secondary);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: all 0.2s ease;
}

.tag-btn:hover,
.trigger-btn:hover {
  border-color: var(--module-mood);
  color: var(--module-mood);
}

.tag-btn.active,
.trigger-btn.active {
  background: var(--module-mood);
  border-color: var(--module-mood);
  color: var(--text-inverse);
}

.diary-footer {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-4);
  border-top: 1px solid var(--border-light);
}

.cancel-btn,
.save-btn {
  flex: 1;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn {
  background: var(--bg-tertiary);
  border: none;
  color: var(--text-secondary);
}

.cancel-btn:hover {
  background: var(--bg-secondary);
}

.save-btn {
  background: var(--module-mood);
  border: none;
  color: var(--text-inverse);
}

.save-btn:hover {
  opacity: 0.9;
}
</style>
