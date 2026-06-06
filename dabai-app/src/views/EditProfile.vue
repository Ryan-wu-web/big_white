<template>
  <div class="edit-profile-page">
    <header class="edit-header">
      <button class="back-btn" @click="goBack">
        <span>←</span>
      </button>
      <h1 class="header-title">编辑资料</h1>
      <button class="save-btn" :disabled="!hasChanges || isSaving" @click="saveProfile">
        {{ isSaving ? '保存中...' : '保存' }}
      </button>
    </header>

    <main class="edit-content">
      <div class="avatar-section">
        <div class="avatar-wrapper" @click="showAvatarOptions = true">
            <div class="avatar">
              <img v-if="formData.avatar.startsWith('data:')" :src="formData.avatar" alt="头像" class="avatar-image" />
              <span v-else>{{ formData.avatar }}</span>
            </div>
            <div class="avatar-edit-icon">📷</div>
          </div>
        <p class="avatar-hint">点击更换头像</p>
      </div>

      <div class="form-section">
        <div class="form-item">
          <label class="form-label">昵称</label>
          <div class="form-input-wrapper">
            <input
              v-model="formData.nickname"
              type="text"
              placeholder="请输入昵称"
              maxlength="12"
              class="form-input"
            />
            <span class="input-count">{{ formData.nickname.length }}/12</span>
          </div>
        </div>

        <div class="form-item">
          <label class="form-label">性别</label>
          <div class="gender-options">
            <button
              :class="['gender-btn', { active: formData.gender === 'male' }]"
              @click="formData.gender = 'male'"
            >
              <span class="gender-icon">👨</span>
              <span>男</span>
            </button>
            <button
              :class="['gender-btn', { active: formData.gender === 'female' }]"
              @click="formData.gender = 'female'"
            >
              <span class="gender-icon">👩</span>
              <span>女</span>
            </button>
            <button
              :class="['gender-btn', { active: formData.gender === 'secret' }]"
              @click="formData.gender = 'secret'"
            >
              <span class="gender-icon">🤫</span>
              <span>保密</span>
            </button>
          </div>
        </div>

        <div class="form-item" @click="showDatePicker = true">
          <label class="form-label">生日</label>
          <div class="form-value">
            <span>{{ formData.birthday || '请选择生日' }}</span>
            <span class="arrow">›</span>
          </div>
        </div>

        <div class="form-item">
          <label class="form-label">个性签名</label>
          <div class="form-textarea-wrapper">
            <textarea
              v-model="formData.signature"
              placeholder="写点什么介绍自己吧..."
              maxlength="50"
              class="form-textarea"
              rows="3"
            ></textarea>
            <span class="textarea-count">{{ formData.signature.length }}/50</span>
          </div>
        </div>
      </div>

      <div class="extra-section">
        <h2 class="section-title">更多设置</h2>
        
        <div class="setting-item" @click="showEmojiPicker = true">
          <div class="setting-left">
            <span class="setting-icon">😊</span>
            <span class="setting-text">心情状态</span>
          </div>
          <div class="setting-right">
            <span class="setting-value">{{ currentMoodEmoji }} {{ currentMoodText }}</span>
            <span class="arrow">›</span>
          </div>
        </div>

        <div class="setting-item" @click="showInterestPicker = true">
          <div class="setting-left">
            <span class="setting-icon">💡</span>
            <span class="setting-text">兴趣爱好</span>
          </div>
          <div class="setting-right">
            <span class="setting-value">{{ interestCount }}个兴趣</span>
            <span class="arrow">›</span>
          </div>
        </div>
      </div>
    </main>

    <transition name="modal">
      <div v-if="showAvatarOptions" class="modal-overlay" @click="showAvatarOptions = false">
        <div class="modal-content avatar-modal" @click.stop>
          <div class="modal-header">
            <h3>更换头像</h3>
          </div>
          <div class="avatar-options">
            <div class="avatar-option" @click="selectAvatar('📷')">
              <span class="avatar-preview">📷</span>
              <span class="avatar-name">相机</span>
            </div>
            <div class="avatar-option" @click="selectAvatar('🖼️')">
              <span class="avatar-preview">🖼️</span>
              <span class="avatar-name">相册</span>
            </div>
            <div class="avatar-grid">
              <div
                v-for="emoji in avatarEmojis"
                :key="emoji"
                :class="['avatar-emoji', { selected: formData.avatar === emoji }]"
                @click="selectAvatar(emoji)"
              >
                {{ emoji }}
              </div>
            </div>
          </div>
          <button class="modal-cancel" @click="showAvatarOptions = false">取消</button>
        </div>
      </div>
    </transition>

    <transition name="modal">
      <div v-if="showDatePicker" class="modal-overlay" @click="showDatePicker = false">
        <div class="modal-content date-modal" @click.stop>
          <div class="modal-header">
            <h3>选择生日</h3>
          </div>
          <div class="date-picker">
            <div class="date-row">
              <select v-model="selectedYear" class="date-select">
                <option v-for="year in years" :key="year" :value="year">{{ year }}年</option>
              </select>
              <select v-model="selectedMonth" class="date-select">
                <option v-for="month in 12" :key="month" :value="month">{{ month }}月</option>
              </select>
              <select v-model="selectedDay" class="date-select">
                <option v-for="day in daysInMonth" :key="day" :value="day">{{ day }}日</option>
              </select>
            </div>
          </div>
          <div class="modal-actions">
            <button class="modal-btn cancel" @click="showDatePicker = false">取消</button>
            <button class="modal-btn confirm" @click="confirmDate">确定</button>
          </div>
        </div>
      </div>
    </transition>

    <transition name="modal">
      <div v-if="showEmojiPicker" class="modal-overlay" @click="showEmojiPicker = false">
        <div class="modal-content mood-modal" @click.stop>
          <div class="modal-header">
            <h3>选择心情</h3>
          </div>
          <div class="mood-grid">
            <div
              v-for="mood in moodOptions"
              :key="mood.value"
              :class="['mood-item', { selected: formData.mood === mood.value }]"
              @click="selectMood(mood)"
            >
              <span class="mood-emoji">{{ mood.emoji }}</span>
              <span class="mood-text">{{ mood.text }}</span>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <transition name="modal">
      <div v-if="showInterestPicker" class="modal-overlay" @click="showInterestPicker = false">
        <div class="modal-content interest-modal" @click.stop>
          <div class="modal-header">
            <h3>选择兴趣</h3>
            <span class="interest-count">{{ selectedInterests.length }}/5</span>
          </div>
          <div class="interest-grid">
            <button
              v-for="interest in interestOptions"
              :key="interest"
              :class="['interest-tag', { selected: selectedInterests.includes(interest) }]"
              @click="toggleInterest(interest)"
            >
              {{ interest }}
            </button>
          </div>
          <div class="modal-actions">
            <button class="modal-btn cancel" @click="showInterestPicker = false">取消</button>
            <button class="modal-btn confirm" @click="confirmInterests">确定</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'

const router = useRouter()
const authStore = useAuthStore()

const showAvatarOptions = ref(false)
const showDatePicker = ref(false)
const showEmojiPicker = ref(false)
const showInterestPicker = ref(false)
const isSaving = ref(false)

const originalData = ref({
  nickname: '',
  avatar: '👤',
  gender: 'secret',
  birthday: '',
  signature: '',
  mood: 'happy',
  interests: [] as string[]
})

const formData = ref({
  nickname: '',
  avatar: '👤',
  gender: 'secret',
  birthday: '',
  signature: '',
  mood: 'happy',
  interests: [] as string[]
})

const selectedInterests = ref<string[]>([])
const selectedYear = ref(2000)
const selectedMonth = ref(1)
const selectedDay = ref(1)

const avatarEmojis = [
  '👤', '😊', '🥰', '😎', '🤗', '😇',
  '🦊', '🐱', '🐶', '🐼', '🐨', '🦁',
  '🌸', '🌻', '🍀', '🌙', '⭐', '🌈'
]

const moodOptions = [
  { value: 'happy', emoji: '😊', text: '开心' },
  { value: 'calm', emoji: '😌', text: '平静' },
  { value: 'excited', emoji: '🥳', text: '兴奋' },
  { value: 'tired', emoji: '😴', text: '疲惫' },
  { value: 'sad', emoji: '😢', text: '难过' },
  { value: 'anxious', emoji: '😰', text: '焦虑' },
  { value: 'love', emoji: '🥰', text: '甜蜜' },
  { value: 'thinking', emoji: '🤔', text: '思考' }
]

const interestOptions = [
  '音乐', '电影', '阅读', '旅行', '美食',
  '运动', '游戏', '摄影', '绘画', '写作',
  '瑜伽', '冥想', '健身', '烹饪', '园艺',
  '宠物', '手工', '编程', '投资', '心理学'
]

const currentYear = new Date().getFullYear()
const years = computed(() => {
  const arr = []
  for (let i = currentYear; i >= 1950; i--) {
    arr.push(i)
  }
  return arr
})

const daysInMonth = computed(() => {
  const daysInMonths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  const isLeapYear = (selectedYear.value % 4 === 0 && selectedYear.value % 100 !== 0) || selectedYear.value % 400 === 0
  const days = selectedMonth.value === 2 && isLeapYear ? 29 : daysInMonths[selectedMonth.value - 1]
  return days
})

const currentMoodEmoji = computed(() => {
  const mood = moodOptions.find(m => m.value === formData.value.mood)
  return mood ? mood.emoji : '😊'
})

const currentMoodText = computed(() => {
  const mood = moodOptions.find(m => m.value === formData.value.mood)
  return mood ? mood.text : '开心'
})

const interestCount = computed(() => formData.value.interests.length)

const hasChanges = computed(() => {
  return (
    formData.value.nickname !== originalData.value.nickname ||
    formData.value.avatar !== originalData.value.avatar ||
    formData.value.gender !== originalData.value.gender ||
    formData.value.birthday !== originalData.value.birthday ||
    formData.value.signature !== originalData.value.signature ||
    formData.value.mood !== originalData.value.mood ||
    JSON.stringify(formData.value.interests) !== JSON.stringify(originalData.value.interests)
  )
})

onMounted(() => {
  if (authStore.user) {
    let avatar = authStore.user.avatar || '👤'
    // 如果是URL，使用默认头像
    if (avatar.startsWith('http')) {
      avatar = '👤'
    }
    const userData = {
      nickname: authStore.user.name || '新用户',
      avatar: avatar,
      gender: 'secret',
      birthday: '',
      signature: '',
      mood: 'happy',
      interests: [] as string[]
    }
    formData.value = { ...userData }
    originalData.value = { ...userData }
    selectedInterests.value = [...userData.interests]
  }
})

watch([selectedYear, selectedMonth], () => {
  if (selectedDay.value > daysInMonth.value) {
    selectedDay.value = daysInMonth.value
  }
})

const goBack = () => {
  if (hasChanges.value) {
    if (confirm('有未保存的更改，确定要离开吗？')) {
      router.back()
    }
  } else {
    router.back()
  }
}

const selectAvatar = async (avatar: string) => {
  if (avatar === '📷') {
    // 相机功能
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      })
      formData.value.avatar = image.dataUrl || formData.value.avatar
    } catch (error) {
      console.error('相机操作失败:', error)
    }
  } else if (avatar === '🖼️') {
    // 相册功能
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos
      })
      formData.value.avatar = image.dataUrl || formData.value.avatar
    } catch (error) {
      console.error('相册操作失败:', error)
    }
  } else {
    // 表情头像
    formData.value.avatar = avatar
  }
  showAvatarOptions.value = false
}

const selectMood = (mood: { value: string; emoji: string; text: string }) => {
  formData.value.mood = mood.value
  showEmojiPicker.value = false
}

const toggleInterest = (interest: string) => {
  const index = selectedInterests.value.indexOf(interest)
  if (index > -1) {
    selectedInterests.value.splice(index, 1)
  } else if (selectedInterests.value.length < 5) {
    selectedInterests.value.push(interest)
  }
}

const confirmDate = () => {
  formData.value.birthday = `${selectedYear.value}年${selectedMonth.value}月${selectedDay.value}日`
  showDatePicker.value = false
}

const confirmInterests = () => {
  formData.value.interests = [...selectedInterests.value]
  showInterestPicker.value = false
}

const saveProfile = async () => {
  if (!hasChanges.value || isSaving.value) return

  isSaving.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    authStore.updateUser({
      name: formData.value.nickname,
      avatar: formData.value.avatar
    })

    originalData.value = { ...formData.value }
    
    alert('保存成功！')
    router.back()
  } catch (error) {
    alert('保存失败，请重试')
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
.edit-profile-page {
  min-height: 100vh;
  background: var(--bg-secondary);
}

.edit-header {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(var(--safe-area-top) + var(--space-3)) var(--space-4) var(--space-3);
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-light);
}

.back-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  font-size: 24px;
  color: var(--text-primary);
  cursor: pointer;
}

.header-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.save-btn {
  padding: var(--space-2) var(--space-4);
  background: var(--primary-gradient);
  color: var(--text-inverse);
  border: none;
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.save-btn:disabled {
  background: var(--bg-tertiary);
  color: var(--text-tertiary);
  cursor: not-allowed;
}

.edit-content {
  padding: var(--space-4);
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--space-6) 0;
  margin-bottom: var(--space-4);
}

.avatar-wrapper {
  position: relative;
  cursor: pointer;
}

.avatar {
  width: 88px;
  height: 88px;
  background: var(--primary-gradient);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 44px;
  box-shadow: var(--shadow-glow-primary);
  overflow: hidden;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-full);
}

.avatar-edit-icon {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 28px;
  height: 28px;
  background: var(--bg-primary);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  box-shadow: var(--shadow-md);
}

.avatar-hint {
  margin-top: var(--space-3);
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

.form-section {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-2);
  margin-bottom: var(--space-4);
  box-shadow: var(--shadow-sm);
}

.form-item {
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.form-item:last-child {
  border-bottom: none;
}

.form-label {
  display: block;
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-bottom: var(--space-2);
}

.form-input-wrapper {
  position: relative;
}

.form-input {
  width: 100%;
  padding: var(--space-3);
  background: var(--bg-secondary);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  color: var(--text-primary);
  transition: all var(--transition-fast);
}

.form-input:focus {
  outline: none;
  border-color: var(--primary);
  background: var(--bg-primary);
}

.input-count {
  position: absolute;
  right: var(--space-3);
  top: 50%;
  transform: translateY(-50%);
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.gender-options {
  display: flex;
  gap: var(--space-3);
}

.gender-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-3);
  background: var(--bg-secondary);
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.gender-btn.active {
  background: var(--primary-light);
  border-color: var(--primary);
  color: var(--primary);
}

.gender-icon {
  font-size: 24px;
}

.form-value {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3);
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  cursor: pointer;
}

.form-value span:first-child {
  color: var(--text-primary);
}

.arrow {
  font-size: 20px;
  color: var(--text-tertiary);
}

.form-textarea-wrapper {
  position: relative;
}

.form-textarea {
  width: 100%;
  padding: var(--space-3);
  background: var(--bg-secondary);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  color: var(--text-primary);
  resize: none;
  font-family: inherit;
  transition: all var(--transition-fast);
}

.form-textarea:focus {
  outline: none;
  border-color: var(--primary);
  background: var(--bg-primary);
}

.textarea-count {
  position: absolute;
  right: var(--space-3);
  bottom: var(--space-2);
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.extra-section {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.section-title {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  padding: var(--space-3) var(--space-4);
  background: var(--bg-secondary);
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-light);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item:active {
  background: var(--bg-secondary);
}

.setting-left {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.setting-icon {
  font-size: 20px;
}

.setting-text {
  font-size: var(--text-base);
  color: var(--text-primary);
}

.setting-right {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.setting-value {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 100%;
  max-width: var(--max-content-width);
  background: var(--bg-primary);
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  padding: var(--space-4);
  padding-bottom: calc(var(--space-4) + var(--safe-area-bottom));
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-4);
}

.modal-header h3 {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.avatar-options {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.avatar-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  cursor: pointer;
}

.avatar-preview {
  font-size: 32px;
}

.avatar-name {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.avatar-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: var(--space-2);
}

.avatar-emoji {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.avatar-emoji.selected {
  background: var(--primary-light);
  box-shadow: 0 0 0 2px var(--primary);
}

.modal-cancel {
  width: 100%;
  padding: var(--space-3);
  margin-top: var(--space-4);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  cursor: pointer;
}

.date-picker {
  padding: var(--space-4) 0;
}

.date-row {
  display: flex;
  gap: var(--space-3);
}

.date-select {
  flex: 1;
  padding: var(--space-3);
  background: var(--bg-secondary);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  color: var(--text-primary);
  text-align: center;
}

.modal-actions {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-4);
}

.modal-btn {
  flex: 1;
  padding: var(--space-3);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  cursor: pointer;
}

.modal-btn.cancel {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.modal-btn.confirm {
  background: var(--primary-gradient);
  color: var(--text-inverse);
}

.mood-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-3);
}

.mood-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-3);
  background: var(--bg-secondary);
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.mood-item.selected {
  background: var(--primary-light);
  border-color: var(--primary);
}

.mood-emoji {
  font-size: 28px;
}

.mood-text {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.mood-item.selected .mood-text {
  color: var(--primary);
}

.interest-count {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

.interest-grid {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.interest-tag {
  padding: var(--space-2) var(--space-4);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.interest-tag.selected {
  background: var(--primary-light);
  color: var(--primary);
  border-color: var(--primary);
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: translateY(100%);
}
</style>
