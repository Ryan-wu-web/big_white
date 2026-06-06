<template>
  <div class="treehole-page">
    <!-- 头部 -->
    <header class="treehole-header">
      <div class="header-content">
        <div class="header-title">
          <span class="header-icon">🌿</span>
          <span>树洞</span>
        </div>
        <button class="settings-btn" @click="showSettings">
          <span>⚙️</span>
        </button>
      </div>
    </header>

    <!-- 聊天区域 -->
    <main class="chat-area">
      <!-- 欢迎提示 -->
      <div v-if="showWelcome" class="welcome-tip">
        <div class="welcome-tip-icon">🌿</div>
        <div class="welcome-tip-title">欢迎来到树洞</div>
        <div class="welcome-tip-text">这是一个安全的空间，你可以分享任何想法和感受</div>
        <div class="quick-suggestions">
          <span
            v-for="suggestion in quickSuggestions"
            :key="suggestion"
            class="suggestion-chip"
            @click="sendQuickMessage(suggestion)"
          >
            {{ suggestion }}
          </span>
        </div>
      </div>

      <!-- 消息列表 -->
      <div class="messages-container">
        <div
          v-for="(message, index) in messages"
          :key="index"
          :class="['message', message.type === 'ai' ? 'message-ai' : 'message-user']"
        >
          <div v-if="message.type === 'ai'" class="message-avatar">🤖</div>
          <div class="message-content">
            <div class="message-bubble">{{ message.content }}</div>
            
            <!-- AI 消息的语音播放按钮 -->
            <div v-if="message.type === 'ai'" class="voice-action-container">
              <button 
                class="voice-play-btn" 
                @click="handlePlayVoice(index)"
                :disabled="!ttsSettings.enabled"
              >
                <span v-if="message.isGeneratingVoice" class="generating-icon">⏳</span>
                <span v-else-if="playingVoiceId && message.voice === playingVoiceId" class="playing-icon">⏸️</span>
                <span v-else class="play-icon">▶️</span>
                <span class="voice-btn-text">
                  {{ !ttsSettings.enabled ? '语音未启用' : (message.voice ? message.voiceDuration : '生成语音') }}
                </span>
              </button>
            </div>
            
            <span class="message-time">{{ message.time }}</span>
          </div>
        </div>
      </div>
    </main>

    <!-- 输入区域 -->
    <div class="input-area">
      <div class="input-container">
        <button class="voice-input-btn" @click="toggleVoiceInput">
          <span>{{ isVoiceInput ? '⌨️' : '🎤' }}</span>
        </button>
        <div class="input-wrapper">
          <input
            v-if="!isVoiceInput"
            v-model="inputMessage"
            type="text"
            placeholder="输入消息..."
            class="message-input"
            @keyup.enter="sendMessage"
          />
          <div v-else class="voice-recording">
            <span class="recording-text">按住说话</span>
            <div class="recording-wave"></div>
          </div>
        </div>
        <button class="send-btn" @click="sendMessage" :disabled="!inputMessage.trim() || isLoading">
          <span v-if="isLoading">⏳</span>
          <span v-else>➤</span>
        </button>
      </div>
      <div class="input-actions">
        <button class="action-btn" @click="showEmojis">
          <span>😊</span>
          <span class="action-label">表情</span>
        </button>
        <button class="action-btn" @click="showImagePicker">
          <span>📷</span>
          <span class="action-label">图片</span>
        </button>
        <button class="action-btn" @click="showVoiceCall">
          <span>📞</span>
          <span class="action-label">语音通话</span>
        </button>
      </div>
    </div>
    
    <!-- TTS 设置弹窗 -->
    <div v-if="showTTSSettings" class="modal-overlay" @click="closeTTSSettings">
      <div class="tts-settings-modal" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">🎵 语音设置</h3>
          <button class="modal-close" @click="closeTTSSettings">✕</button>
        </div>
        
        <div class="modal-content">
          <!-- 启用 TTS -->
          <div class="setting-item">
            <div class="setting-label">
              <span class="setting-icon">🔊</span>
              <span>启用语音播放</span>
            </div>
            <label class="toggle-switch">
              <input 
                type="checkbox" 
                v-model="ttsSettings.enabled"
                @change="updateTTSSettings({ enabled: ($event.target as HTMLInputElement).checked })"
              />
              <span class="toggle-slider"></span>
            </label>
          </div>
          
          <!-- 自动播放 -->
          <div class="setting-item">
            <div class="setting-label">
              <span class="setting-icon">⚡</span>
              <span>自动播放</span>
              <span class="setting-desc">AI 回复后自动播放语音</span>
            </div>
            <label class="toggle-switch">
              <input 
                type="checkbox" 
                v-model="ttsSettings.autoPlay"
                @change="updateTTSSettings({ autoPlay: ($event.target as HTMLInputElement).checked })"
                :disabled="!ttsSettings.enabled"
              />
              <span class="toggle-slider"></span>
            </label>
          </div>
          
          <!-- 音色选择 -->
          <div class="setting-item">
            <div class="setting-label">
              <span class="setting-icon">🎼</span>
              <span>音色选择</span>
            </div>
            <div class="voice-options">
              <div
                v-for="voice in voiceOptions"
                :key="voice.id"
                :class="['voice-option', ttsSettings.selectedVoiceId === voice.id ? 'selected' : '']"
                @click="updateTTSSettings({ selectedVoiceId: voice.id })"
                :style="{ opacity: ttsSettings.enabled ? 1 : 0.5 }"
              >
                <div class="voice-option-header">
                  <span class="voice-name">{{ voice.name }}</span>
                  <span v-if="ttsSettings.selectedVoiceId === voice.id" class="selected-indicator">✓</span>
                </div>
                <div class="voice-description">{{ voice.description }}</div>
              </div>
            </div>
          </div>
          
          <!-- 音量调节 -->
          <div class="setting-item">
            <div class="setting-label">
              <span class="setting-icon">🔈</span>
              <span>音量</span>
            </div>
            <input
              type="range"
              class="volume-slider"
              min="0"
              max="100"
              v-model.number="ttsSettings.volume"
              @change="updateTTSSettings({ volume: Number(($event.target as HTMLInputElement).value) })"
              :disabled="!ttsSettings.enabled"
            />
            <div class="slider-value">{{ ttsSettings.volume }}%</div>
          </div>
          
          <!-- 语速调节 -->
          <div class="setting-item">
            <div class="setting-label">
              <span class="setting-icon">🐌</span>
              <span>语速</span>
            </div>
            <input
              type="range"
              class="volume-slider"
              min="0"
              max="100"
              v-model.number="ttsSettings.speed"
              @change="updateTTSSettings({ speed: Number(($event.target as HTMLInputElement).value) })"
              :disabled="!ttsSettings.enabled"
            />
            <div class="slider-value">{{ ttsSettings.speed }}%</div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="modal-cancel-btn" @click="closeTTSSettings">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { chatWithAI, type ChatMessage } from '../services/aiService'
import { 
  generateVoice, 
  playVoiceAudio, 
  getTTSSettings, 
  saveTTSSettings,
  defaultTTSSettings,
  voiceOptions,
  type TTSSettings 
} from '../services/ttsService'
import { chatApi } from '../api'
import { useAuthStore } from '../stores/auth'

const showWelcome = ref(true)
const inputMessage = ref('')
const isVoiceInput = ref(false)
const isLoading = ref(false)
const currentAudio = ref<HTMLAudioElement | null>(null)
const generatingVoice = ref<Set<number>>(new Set())

const authStore = useAuthStore()

// TTS 设置
const ttsSettings = ref<TTSSettings>(defaultTTSSettings)
const showTTSSettings = ref(false)

const quickSuggestions = ['最近压力很大', '感到焦虑', '睡眠不好', '需要鼓励']

interface Message {
  type: 'ai' | 'user'
  content: string
  voice?: string
  voiceDuration?: string
  time: string
  isGeneratingVoice?: boolean
}

const messages = ref<Message[]>([])

// 获取用于 API 调用的历史消息
const getChatHistory = (): ChatMessage[] => {
  return messages.value
    .filter(msg => msg.type === 'user' || msg.type === 'ai')
    .map(msg => ({
      role: msg.type === 'user' ? 'user' : 'assistant',
      content: msg.content
    }))
}

// 加载 TTS 设置
const loadTTSSettings = () => {
  ttsSettings.value = getTTSSettings()
}

// 保存 TTS 设置
const updateTTSSettings = (newSettings: Partial<TTSSettings>) => {
  ttsSettings.value = { ...ttsSettings.value, ...newSettings }
  saveTTSSettings(ttsSettings.value)
}

// 生成并播放语音
const generateAndPlayVoice = async (messageIndex: number) => {
  console.log('【树洞】generateAndPlayVoice 调用，索引:', messageIndex)
  
  const message = messages.value[messageIndex]
  console.log('【树洞】消息对象:', message)
  
  if (!message || message.type !== 'ai') {
    console.log('【树洞】消息不存在或不是 AI 消息')
    return
  }
  
  // 如果正在生成中，直接返回
  if (generatingVoice.value.has(messageIndex)) {
    console.log('【树洞】语音正在生成中')
    return
  }
  
  // 如果已有语音 URL，直接播放
  if (message.voice) {
    console.log('【树洞】已有语音 URL，直接播放')
    playExistingVoice(message.voice)
    return
  }
  
  console.log('【树洞】开始生成新语音')
  
  // 检查文本长度（腾讯云 TTS 限制：单次请求最多 300 个汉字或 500 个英文字符）
  const MAX_TEXT_LENGTH = 300
  if (message.content.length > MAX_TEXT_LENGTH) {
    console.log('【树洞】文本过长，无法生成语音:', message.content.length)
    alert('这段文字太长了（' + message.content.length + '字），无法生成语音。\n\n建议：\n1. 请 AI 用更简短的方式回复\n2. 或分段阅读文字内容')
    return
  }
  
  try {
    generatingVoice.value.add(messageIndex)
    message.isGeneratingVoice = true
    
    console.log('【树洞】开始生成语音，消息索引:', messageIndex)
    console.log('【树洞】消息内容:', message.content)
    console.log('【树洞】音色选择:', ttsSettings.value.selectedVoiceId)
    
    // 生成语音
    const audioUrl = await generateVoice(
      message.content, 
      ttsSettings.value.selectedVoiceId, 
      // 将 0-100 转换为 0.5-2.0 的 API 语速范围
      0.5 + (ttsSettings.value.speed / 100) * 1.5,
      // 将 0-100 转换为 0-1 的 API 音量范围
      ttsSettings.value.volume / 100
    )
    
    console.log('【树洞】语音生成成功，URL 长度:', audioUrl.length)
    
    // 保存语音 URL
    message.voice = audioUrl
    message.voiceDuration = calculateVoiceDuration(message.content)
    message.isGeneratingVoice = false
    generatingVoice.value.delete(messageIndex)
    
    console.log('【树洞】语音生成成功')
    
    // 自动播放（如果设置开启）
    if (ttsSettings.value.autoPlay) {
      console.log('【树洞】自动播放已开启，开始播放')
      playExistingVoice(audioUrl)
    } else {
      console.log('【树洞】自动播放已关闭，等待用户点击')
    }
  } catch (error) {
    console.error('【树洞】语音生成失败:', error)
    message.isGeneratingVoice = false
    generatingVoice.value.delete(messageIndex)
    
    // 错误提示
    const errorMsg = error as Error
    if (errorMsg.message.includes('资源包') || errorMsg.message.includes('PkgExhausted')) {
      alert('语音合成资源包已用完，请在腾讯云控制台购买资源包或等待下月刷新')
    } else if (errorMsg.message.includes('ServerNotOpen')) {
      alert('语音合成服务未开通，请在腾讯云控制台开通服务')
    } else if (errorMsg.message.includes('TextTooLong')) {
      alert('文本太长，无法生成语音。建议请 AI 用更简短的方式回复。')
    } else {
      alert('语音生成失败：' + errorMsg.message)
    }
  }
}

// 播放已有语音
const playExistingVoice = (audioUrl: string) => {
  // 停止当前播放
  if (currentAudio.value) {
    currentAudio.value.pause()
    currentAudio.value = null
  }
  
  // 如果点击的是正在播放的音频，则停止
  if (playingVoiceId.value === audioUrl) {
    playingVoiceId.value = null
    return
  }
  
  // 播放新音频
  playVoiceAudio(audioUrl)
    .then(audio => {
      currentAudio.value = audio
      playingVoiceId.value = audioUrl
      
      audio.onended = () => {
        currentAudio.value = null
        playingVoiceId.value = null
        console.log('【树洞】语音播放结束')
      }
      
      audio.play()
      console.log('【树洞】语音开始播放')
    })
    .catch(error => {
      console.error('【树洞】语音播放失败:', error)
      alert('语音播放失败：' + (error as Error).message)
    })
}

// 计算语音时长（估算）
const calculateVoiceDuration = (text: string): string => {
  // 假设正常语速每秒 4-5 个字
  const seconds = Math.ceil(text.length / 4.5)
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const sendMessage = async () => {
  if (!inputMessage.value.trim() || isLoading.value) return

  const userMessage = inputMessage.value.trim()
  
  messages.value.push({
    type: 'user',
    content: userMessage,
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  })
  
  saveMessageToBackend(userMessage, true)

  inputMessage.value = ''
  showWelcome.value = false
  isLoading.value = true

  try {
    const chatHistory = getChatHistory()
    const aiResponse = await chatWithAI(chatHistory, userMessage)
    
    messages.value.push({
      type: 'ai',
      content: aiResponse,
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      isGeneratingVoice: false
    })
    
    saveMessageToBackend(aiResponse, false)
    
    if (ttsSettings.value.enabled) {
      console.log('【树洞】AI 回复已添加，等待用户点击播放')
    }
  } catch (error) {
    console.error('【树洞】发送消息失败:', error)
    messages.value.push({
      type: 'ai',
      content: '抱歉，我暂时无法回应。请检查网络连接后重试。',
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    })
  } finally {
    isLoading.value = false
  }
}

const sendQuickMessage = (message: string) => {
  inputMessage.value = message
  sendMessage()
}

const toggleVoiceInput = () => {
  isVoiceInput.value = !isVoiceInput.value
}

// 当前正在播放的语音 ID
const playingVoiceId = ref<string | null>(null)

// 播放语音（点击播放按钮时触发）
const handlePlayVoice = async (index: number) => {
  console.log('【树洞】点击播放按钮，消息索引:', index)
  console.log('【树洞】TTS 启用状态:', ttsSettings.value.enabled)
  
  if (!ttsSettings.value.enabled) {
    // 如果 TTS 未启用，提示用户
    console.log('【树洞】TTS 未启用，打开设置弹窗')
    showTTSSettings.value = true
    return
  }
  
  console.log('【树洞】开始生成并播放语音')
  await generateAndPlayVoice(index)
}

const showSettings = () => {
  showTTSSettings.value = true
}

const closeTTSSettings = () => {
  showTTSSettings.value = false
}

const showEmojis = () => {
  alert('表情选择')
}

const showImagePicker = () => {
  alert('选择图片')
}

const showVoiceCall = () => {
  alert('语音通话')
}

const currentSessionId = ref<number | null>(null)

const createNewSession = async () => {
  try {
    if (!authStore.token) {
      console.log('【树洞】未登录，跳过创建会话')
      return
    }
    
    const res = await chatApi.createSession()
    if (res.data) {
      currentSessionId.value = res.data.id
      console.log('【树洞】创建会话成功:', currentSessionId.value)
    }
  } catch (error) {
    console.error('【树洞】创建会话失败:', error)
  }
}

const saveMessageToBackend = async (content: string, isUser: boolean) => {
  try {
    if (!authStore.token) {
      console.log('【树洞】未登录，跳过保存消息')
      return
    }
    if (!currentSessionId.value) {
      console.log('【树洞】无会话ID，跳过保存消息')
      return
    }
    
    await chatApi.sendMessage({
      sessionId: currentSessionId.value,
      content: content,
      type: isUser ? 'user' : 'ai'
    })
    console.log('【树洞】消息已保存到服务器')
  } catch (error) {
    console.error('【树洞】保存消息失败:', error)
  }
}

onMounted(async () => {
  loadTTSSettings()
  await createNewSession()
})
</script>

<style scoped>
.treehole-page {
  min-height: 100vh;
  background: var(--bg-primary);
  display: flex;
  flex-direction: column;
}

.treehole-header {
  background: linear-gradient(135deg, var(--module-tree-light) 0%, var(--bg-primary) 100%);
  padding: calc(var(--safe-area-top) + var(--space-3)) var(--space-4) var(--space-4);
  border-bottom: 1px solid var(--border-light);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.header-icon {
  font-size: 24px;
}

.settings-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background: var(--bg-primary);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  font-size: 20px;
}

.chat-area {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-4);
  background: var(--bg-secondary);
}

.welcome-tip {
  background: linear-gradient(135deg, var(--module-tree-light) 0%, var(--bg-primary) 100%);
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  text-align: center;
  margin-bottom: var(--space-4);
}

.welcome-tip-icon {
  width: 64px;
  height: 64px;
  background: var(--module-tree-gradient);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  margin: 0 auto var(--space-4);
  box-shadow: var(--shadow-glow-tree);
}

.welcome-tip-title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.welcome-tip-text {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-bottom: var(--space-4);
}

.quick-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  justify-content: center;
}

.suggestion-chip {
  background: var(--bg-primary);
  color: var(--module-tree);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  cursor: pointer;
  border: 1px solid var(--module-tree);
  transition: all 0.15s ease;
}

.suggestion-chip:hover {
  background: var(--module-tree);
  color: var(--text-inverse);
}

.messages-container {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.message {
  display: flex;
  gap: var(--space-3);
  max-width: 85%;
}

.message-ai {
  align-self: flex-start;
}

.message-user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message-avatar {
  width: 40px;
  height: 40px;
  background: var(--module-tree-gradient);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.message-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.message-bubble {
  background: var(--bg-primary);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  font-size: var(--text-base);
  color: var(--text-primary);
  box-shadow: var(--shadow-sm);
  line-height: 1.5;
}

.message-ai .message-bubble {
  border-bottom-left-radius: var(--space-1);
}

.message-user .message-bubble {
  background: var(--module-tree);
  color: var(--text-inverse);
  border-bottom-right-radius: var(--space-1);
}

.voice-action-container {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.voice-play-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-light);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.15s ease;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.voice-play-btn:hover:not(:disabled) {
  background: var(--module-tree-light);
  border-color: var(--module-tree);
  color: var(--module-tree);
}

.voice-play-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.generating-icon,
.playing-icon,
.play-icon {
  font-size: 16px;
}

.voice-btn-text {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.voice-play-btn:hover:not(:disabled) .voice-btn-text {
  color: var(--module-tree);
}

.message-time {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  align-self: flex-end;
}

.input-area {
  background: var(--bg-primary);
  border-top: 1px solid var(--border-light);
  padding: var(--space-3) var(--space-4);
  padding-bottom: calc(var(--space-3) + env(safe-area-inset-bottom, 0px));
}

.input-container {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-2);
}

.voice-input-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background: var(--bg-tertiary);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
}

.input-wrapper {
  flex: 1;
}

.message-input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--border);
  border-radius: var(--radius-full);
  font-size: var(--text-base);
  background: var(--bg-secondary);
  outline: none;
}

.message-input:focus {
  border-color: var(--module-tree);
}

.voice-recording {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--module-tree-light);
  border-radius: var(--radius-full);
  color: var(--module-tree);
}

.recording-text {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

.recording-wave {
  width: 20px;
  height: 20px;
  background: var(--module-tree);
  border-radius: var(--radius-full);
  animation: pulse 1s ease-in-out infinite;
}

.send-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background: var(--module-tree-gradient);
  color: var(--text-inverse);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.send-btn:not(:disabled):active {
  transform: scale(0.95);
}

.input-actions {
  display: flex;
  justify-content: space-around;
  padding-top: var(--space-2);
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 20px;
  cursor: pointer;
}

.action-label {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* TTS 设置弹窗样式 */
.modal-overlay {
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
  backdrop-filter: blur(4px);
}

.tts-settings-modal {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 400px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: var(--shadow-lg);
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--border-light);
}

.modal-title {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin: 0;
}

.modal-close {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background: var(--bg-tertiary);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 18px;
  color: var(--text-secondary);
  transition: all 0.15s ease;
}

.modal-close:hover {
  background: var(--module-tree-light);
  color: var(--module-tree);
}

.modal-content {
  padding: var(--space-5);
}

.setting-item {
  margin-bottom: var(--space-5);
}

.setting-item:last-child {
  margin-bottom: 0;
}

.setting-label {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
}

.setting-icon {
  font-size: var(--text-base);
}

.setting-desc {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-top: var(--space-1);
}

/* 开关样式 */
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 28px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--border);
  transition: 0.3s;
  border-radius: 28px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 22px;
  width: 22px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.toggle-switch input:checked + .toggle-slider {
  background-color: var(--module-tree);
}

.toggle-switch input:checked + .toggle-slider:before {
  transform: translateX(22px);
}

.toggle-switch input:disabled + .toggle-slider {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 音色选择 */
.voice-options {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.voice-option {
  padding: var(--space-3);
  background: var(--bg-secondary);
  border: 2px solid var(--border);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.15s ease;
}

.voice-option:hover {
  border-color: var(--module-tree-light);
  background: var(--module-tree-light);
}

.voice-option.selected {
  border-color: var(--module-tree);
  background: var(--module-tree-light);
}

.voice-option-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-1);
}

.voice-name {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.selected-indicator {
  color: var(--module-tree);
  font-weight: var(--font-bold);
  font-size: 18px;
}

.voice-description {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* 滑块样式 */
.volume-slider {
  width: 100%;
  height: 6px;
  border-radius: var(--radius-full);
  background: var(--border);
  outline: none;
  -webkit-appearance: none;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: var(--radius-full);
  background: var(--module-tree);
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: all 0.15s ease;
}

.volume-slider::-webkit-slider-thumb:hover {
  transform: scale(1.1);
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.3);
}

.volume-slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: var(--radius-full);
  background: var(--module-tree);
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: all 0.15s ease;
}

.slider-value {
  text-align: right;
  font-size: var(--text-xs);
  color: var(--text-secondary);
  margin-top: var(--space-1);
}

/* 弹窗底部 */
.modal-footer {
  padding: var(--space-4) var(--space-5);
  border-top: 1px solid var(--border-light);
  display: flex;
  justify-content: flex-end;
}

.modal-cancel-btn {
  padding: var(--space-2) var(--space-5);
  background: var(--bg-tertiary);
  color: var(--text-primary);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: all 0.15s ease;
}

.modal-cancel-btn:hover {
  background: var(--module-tree-light);
  color: var(--module-tree);
}
</style>
