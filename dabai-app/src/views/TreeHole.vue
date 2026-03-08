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
            <div v-if="message.voice" class="voice-message">
              <button class="voice-btn" @click="playVoice(message.voice)">
                {{ playingVoice === message.voice ? '⏸️' : '▶️' }}
              </button>
              <div class="voice-wave">
                <div
                  v-for="i in 5"
                  :key="i"
                  class="voice-bar"
                  :style="playingVoice === message.voice ? { animation: 'voiceWave 0.5s ease-in-out infinite', animationDelay: `${i * 0.1}s` } : {}"
                ></div>
              </div>
              <span class="voice-duration">{{ message.voiceDuration }}</span>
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
        <button class="send-btn" @click="sendMessage" :disabled="!inputMessage.trim()">
          <span>➤</span>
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
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const showWelcome = ref(true)
const inputMessage = ref('')
const isVoiceInput = ref(false)
const playingVoice = ref<string | null>(null)

const quickSuggestions = ['最近压力很大', '感到焦虑', '睡眠不好', '需要鼓励']

interface Message {
  type: 'ai' | 'user'
  content: string
  voice?: string
  voiceDuration?: string
  time: string
}

const messages = ref<Message[]>([
  {
    type: 'ai',
    content: '你好！我是大白，你的AI心理咨询师。今天想聊点什么？无论是开心的事还是烦恼，我都在这里倾听。😊',
    voice: 'welcome',
    voiceDuration: '0:08',
    time: '10:00'
  }
])

const sendMessage = () => {
  if (!inputMessage.value.trim()) return

  // 添加用户消息
  messages.value.push({
    type: 'user',
    content: inputMessage.value,
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  })

  const userMessage = inputMessage.value
  inputMessage.value = ''
  showWelcome.value = false

  // 模拟AI回复
  setTimeout(() => {
    messages.value.push({
      type: 'ai',
      content: generateAIResponse(userMessage),
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    })
  }, 1000)
}

const sendQuickMessage = (message: string) => {
  inputMessage.value = message
  sendMessage()
}

const generateAIResponse = (userMessage: string) => {
  if (userMessage.includes('压力')) {
    return '我能感受到你的压力。压力是生活中很正常的一部分，但我们需要学会管理它。你愿意告诉我是什么让你感到压力吗？'
  } else if (userMessage.includes('焦虑')) {
    return '焦虑是一种很常见的情绪。让我们一起深呼吸，试着把注意力集中在当下。你能描述一下这种焦虑的感觉吗？'
  } else if (userMessage.includes('睡眠')) {
    return '睡眠问题确实会影响我们的身心健康。你最近是不是有什么心事？我们可以一起探讨一些改善睡眠的方法。'
  } else if (userMessage.includes('鼓励')) {
    return '你真的很棒！能够主动寻求帮助本身就是一种勇气。记住，每一个困难都是成长的机会，我相信你可以度过这个阶段。💪'
  }
  return '谢谢你分享这些。我在这里倾听，你可以继续说更多。'
}

const toggleVoiceInput = () => {
  isVoiceInput.value = !isVoiceInput.value
}

const playVoice = (voiceId: string) => {
  if (playingVoice.value === voiceId) {
    playingVoice.value = null
  } else {
    playingVoice.value = voiceId
  }
}

const showSettings = () => {
  alert('设置功能')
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

.voice-message {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: var(--bg-tertiary);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  width: fit-content;
}

.voice-btn {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
}

.voice-wave {
  display: flex;
  align-items: center;
  gap: 3px;
  height: 20px;
}

.voice-bar {
  width: 3px;
  height: 100%;
  background: var(--module-tree);
  border-radius: var(--radius-full);
  animation: none;
}

.voice-duration {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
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
</style>
