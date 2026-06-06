<template>
  <div class="login-page">
    <div class="login-background">
      <div class="bg-circle bg-circle-1"></div>
      <div class="bg-circle bg-circle-2"></div>
      <div class="bg-circle bg-circle-3"></div>
    </div>

    <div class="login-content">
      <header class="login-header">
        <div class="logo-container">
          <div class="logo-icon">🤍</div>
          <h1 class="logo-text">大白</h1>
        </div>
        <p class="slogan">温暖陪伴，治愈心灵</p>
      </header>

      <div class="form-container">
        <div class="tab-container">
          <button
            :class="['tab-btn', { active: activeTab === 'login' }]"
            @click="switchTab('login')"
          >
            登录
          </button>
          <button
            :class="['tab-btn', { active: activeTab === 'register' }]"
            @click="switchTab('register')"
          >
            注册
          </button>
          <div class="tab-indicator" :style="indicatorStyle"></div>
        </div>

        <transition name="fade-slide" mode="out-in">
          <form
            v-if="activeTab === 'login'"
            key="login"
            class="login-form"
            @submit.prevent="handleLogin"
          >
            <div class="input-group" :class="{ 'has-error': loginErrors.phone }">
              <span class="input-icon">📱</span>
              <input
                v-model="loginForm.phone"
                type="tel"
                placeholder="请输入手机号"
                maxlength="11"
                @blur="validatePhone('login')"
              />
            </div>
            <p v-if="loginErrors.phone" class="error-text">{{ loginErrors.phone }}</p>

            <div class="input-group" :class="{ 'has-error': loginErrors.password }">
              <span class="input-icon">🔒</span>
              <input
                v-model="loginForm.password"
                :type="showLoginPassword ? 'text' : 'password'"
                placeholder="请输入密码"
                maxlength="20"
                @blur="validatePassword('login')"
              />
              <button
                type="button"
                class="toggle-password"
                @click="showLoginPassword = !showLoginPassword"
              >
                {{ showLoginPassword ? '👁️' : '👁️‍🗨️' }}
              </button>
            </div>
            <p v-if="loginErrors.password" class="error-text">{{ loginErrors.password }}</p>

            <div class="form-options">
              <label class="remember-me">
                <input v-model="loginForm.remember" type="checkbox" />
                <span>记住我</span>
              </label>
              <button type="button" class="forgot-password" @click="forgotPassword">
                忘记密码？
              </button>
            </div>

            <button
              type="submit"
              class="submit-btn"
              :disabled="!isLoginFormValid || isLoading"
            >
              <span v-if="isLoading" class="loading-spinner"></span>
              <span v-else>登 录</span>
            </button>
          </form>

          <form
            v-else
            key="register"
            class="register-form"
            @submit.prevent="handleRegister"
          >
            <div class="input-group" :class="{ 'has-error': registerErrors.phone }">
              <span class="input-icon">📱</span>
              <input
                v-model="registerForm.phone"
                type="tel"
                placeholder="请输入手机号"
                maxlength="11"
                @blur="validatePhone('register')"
              />
            </div>
            <p v-if="registerErrors.phone" class="error-text">{{ registerErrors.phone }}</p>

            <div class="input-group verification-group">
              <span class="input-icon">🔐</span>
              <input
                v-model="registerForm.code"
                type="text"
                placeholder="请输入验证码"
                maxlength="6"
              />
              <button
                type="button"
                class="send-code-btn"
                :disabled="codeCountdown > 0 || !isPhoneValid('register')"
                @click="sendVerificationCode"
              >
                {{ codeCountdown > 0 ? `${codeCountdown}s` : '获取验证码' }}
              </button>
            </div>

            <div class="input-group" :class="{ 'has-error': registerErrors.password }">
              <span class="input-icon">🔒</span>
              <input
                v-model="registerForm.password"
                :type="showRegisterPassword ? 'text' : 'password'"
                placeholder="设置密码（6-20位）"
                maxlength="20"
                @input="checkPasswordStrength"
                @blur="validatePassword('register')"
              />
              <button
                type="button"
                class="toggle-password"
                @click="showRegisterPassword = !showRegisterPassword"
              >
                {{ showRegisterPassword ? '👁️' : '👁️‍🗨️' }}
              </button>
            </div>
            <div v-if="registerForm.password" class="password-strength">
              <div class="strength-bars">
                <div
                  v-for="i in 4"
                  :key="i"
                  :class="['strength-bar', { active: i <= passwordStrength.level }]"
                  :style="{ backgroundColor: i <= passwordStrength.level ? passwordStrength.color : '' }"
                ></div>
              </div>
              <span class="strength-text" :style="{ color: passwordStrength.color }">
                {{ passwordStrength.text }}
              </span>
            </div>
            <p v-if="registerErrors.password" class="error-text">{{ registerErrors.password }}</p>

            <div class="input-group" :class="{ 'has-error': registerErrors.confirmPassword }">
              <span class="input-icon">🔑</span>
              <input
                v-model="registerForm.confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                placeholder="确认密码"
                maxlength="20"
                @blur="validateConfirmPassword"
              />
              <button
                type="button"
                class="toggle-password"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                {{ showConfirmPassword ? '👁️' : '👁️‍🗨️' }}
              </button>
            </div>
            <p v-if="registerErrors.confirmPassword" class="error-text">{{ registerErrors.confirmPassword }}</p>

            <button
              type="submit"
              class="submit-btn"
              :disabled="!isRegisterFormValid || isLoading"
            >
              <span v-if="isLoading" class="loading-spinner"></span>
              <span v-else>注 册</span>
            </button>
          </form>
        </transition>

        <div class="divider">
          <span class="divider-text">其他登录方式</span>
        </div>

        <div class="social-login">
          <button class="social-btn wechat" @click="socialLogin('wechat')">
            <span class="social-icon">💬</span>
            <span class="social-label">微信</span>
          </button>
          <button class="social-btn qq" @click="socialLogin('qq')">
            <span class="social-icon">🐧</span>
            <span class="social-label">QQ</span>
          </button>
          <button class="social-btn apple" @click="socialLogin('apple')">
            <span class="social-icon">🍎</span>
            <span class="social-label">Apple</span>
          </button>
        </div>

        <div class="agreement">
          <label class="agreement-checkbox">
            <input v-model="agreedToTerms" type="checkbox" />
            <span class="checkmark"></span>
          </label>
          <p class="agreement-text">
            我已阅读并同意
            <a href="#" @click.prevent="showTerms('user')">《用户协议》</a>
            和
            <a href="#" @click.prevent="showTerms('privacy')">《隐私政策》</a>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const activeTab = ref<'login' | 'register'>('login')
const isLoading = ref(false)
const codeCountdown = ref(0)
const agreedToTerms = ref(false)

const showLoginPassword = ref(false)
const showRegisterPassword = ref(false)
const showConfirmPassword = ref(false)

const loginForm = ref({
  phone: '',
  password: '',
  remember: false
})

const registerForm = ref({
  phone: '',
  code: '',
  password: '',
  confirmPassword: '',
  name: ''
})

const loginErrors = ref({
  phone: '',
  password: ''
})

const registerErrors = ref({
  phone: '',
  password: '',
  confirmPassword: ''
})

const passwordStrength = ref({
  level: 0,
  text: '',
  color: ''
})

const indicatorStyle = computed(() => ({
  left: activeTab.value === 'login' ? '0' : '50%'
}))

const isPhoneValid = (type: 'login' | 'register') => {
  const phone = type === 'login' ? loginForm.value.phone : registerForm.value.phone
  return /^1[3-9]\d{9}$/.test(phone)
}

const isLoginFormValid = computed(() => {
  return (
    isPhoneValid('login') &&
    loginForm.value.password.length >= 6 &&
    agreedToTerms.value
  )
})

const isRegisterFormValid = computed(() => {
  return (
    isPhoneValid('register') &&
    registerForm.value.code.length === 6 &&
    registerForm.value.password.length >= 6 &&
    registerForm.value.password === registerForm.value.confirmPassword &&
    agreedToTerms.value
  )
})

const switchTab = (tab: 'login' | 'register') => {
  activeTab.value = tab
  loginErrors.value = { phone: '', password: '' }
  registerErrors.value = { phone: '', password: '', confirmPassword: '' }
}

const validatePhone = (type: 'login' | 'register') => {
  const phone = type === 'login' ? loginForm.value.phone : registerForm.value.phone
  const errors = type === 'login' ? loginErrors : registerErrors

  if (!phone) {
    errors.value.phone = '请输入手机号'
    return false
  }
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    errors.value.phone = '请输入正确的手机号'
    return false
  }
  errors.value.phone = ''
  return true
}

const validatePassword = (type: 'login' | 'register') => {
  const password = type === 'login' ? loginForm.value.password : registerForm.value.password
  const errors = type === 'login' ? loginErrors : registerErrors

  if (!password) {
    errors.value.password = '请输入密码'
    return false
  }
  if (password.length < 6) {
    errors.value.password = '密码至少6位'
    return false
  }
  errors.value.password = ''
  return true
}

const validateConfirmPassword = () => {
  if (!registerForm.value.confirmPassword) {
    registerErrors.value.confirmPassword = '请确认密码'
    return false
  }
  if (registerForm.value.confirmPassword !== registerForm.value.password) {
    registerErrors.value.confirmPassword = '两次密码不一致'
    return false
  }
  registerErrors.value.confirmPassword = ''
  return true
}

const checkPasswordStrength = () => {
  const password = registerForm.value.password
  let level = 0

  if (password.length >= 6) level++
  if (password.length >= 10) level++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) level++
  if (/\d/.test(password) && /[!@#$%^&*]/.test(password)) level++

  const strengthConfig = [
    { text: '', color: '' },
    { text: '弱', color: '#FF8A80' },
    { text: '一般', color: '#FFB74D' },
    { text: '较强', color: '#81C784' },
    { text: '强', color: '#4CAF50' }
  ]

  passwordStrength.value = {
    level,
    text: strengthConfig[level].text,
    color: strengthConfig[level].color
  }
}

const sendVerificationCode = () => {
  if (codeCountdown.value > 0) return

  codeCountdown.value = 60
  const timer = setInterval(() => {
    codeCountdown.value--
    if (codeCountdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)

  alert(`验证码已发送至 ${registerForm.value.phone}`)
}

const handleLogin = async () => {
  if (!isLoginFormValid.value) return

  isLoading.value = true
  try {
    await authStore.login(loginForm.value.phone, loginForm.value.password)
    router.push('/profile')
  } catch (error: any) {
    alert(error.message || '登录失败，请重试')
  } finally {
    isLoading.value = false
  }
}

const handleRegister = async () => {
  if (!isRegisterFormValid.value) return

  isLoading.value = true
  try {
    await authStore.register(
      registerForm.value.phone,
      registerForm.value.password,
      registerForm.value.name
    )
    router.push('/profile')
  } catch (error: any) {
    alert(error.message || '注册失败，请重试')
  } finally {
    isLoading.value = false
  }
}

const forgotPassword = () => {
  alert('跳转到忘记密码页面')
}

const socialLogin = (platform: string) => {
  if (!agreedToTerms.value) {
    alert('请先同意用户协议和隐私政策')
    return
  }
  alert(`${platform} 登录`)
}

const showTerms = (type: string) => {
  alert(`查看${type === 'user' ? '用户协议' : '隐私政策'}`)
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(180deg, var(--primary-light) 0%, var(--bg-primary) 40%);
  position: relative;
  overflow: hidden;
}

.login-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.bg-circle {
  position: absolute;
  border-radius: var(--radius-full);
  opacity: 0.5;
}

.bg-circle-1 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, rgba(91, 141, 239, 0.2) 0%, rgba(126, 215, 193, 0.1) 100%);
  top: -100px;
  right: -100px;
}

.bg-circle-2 {
  width: 200px;
  height: 200px;
  background: linear-gradient(135deg, rgba(155, 138, 251, 0.15) 0%, rgba(255, 140, 105, 0.1) 100%);
  top: 20%;
  left: -80px;
}

.bg-circle-3 {
  width: 150px;
  height: 150px;
  background: linear-gradient(135deg, rgba(126, 215, 193, 0.2) 0%, rgba(91, 141, 239, 0.1) 100%);
  bottom: 30%;
  right: -50px;
}

.login-content {
  position: relative;
  z-index: 1;
  padding: calc(var(--safe-area-top) + var(--space-8)) var(--space-5) var(--space-6);
  max-width: var(--max-content-width);
  margin: 0 auto;
}

.login-header {
  text-align: center;
  margin-bottom: var(--space-8);
}

.logo-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
}

.logo-icon {
  width: 72px;
  height: 72px;
  background: var(--primary-gradient);
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  box-shadow: var(--shadow-glow-primary);
}

.logo-text {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  letter-spacing: 2px;
}

.slogan {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  letter-spacing: 1px;
}

.form-container {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-lg);
}

.tab-container {
  display: flex;
  position: relative;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  padding: var(--space-1);
  margin-bottom: var(--space-5);
}

.tab-btn {
  flex: 1;
  padding: var(--space-3);
  background: transparent;
  border: none;
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
  cursor: pointer;
  transition: color var(--transition-fast);
  position: relative;
  z-index: 1;
}

.tab-btn.active {
  color: var(--primary);
}

.tab-indicator {
  position: absolute;
  top: var(--space-1);
  bottom: var(--space-1);
  width: calc(50% - var(--space-1));
  background: var(--bg-primary);
  border-radius: calc(var(--radius-md) - var(--space-1));
  box-shadow: var(--shadow-sm);
  transition: left var(--transition-base);
}

.input-group {
  display: flex;
  align-items: center;
  background: var(--bg-secondary);
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  margin-bottom: var(--space-3);
  transition: all var(--transition-fast);
}

.input-group:focus-within {
  border-color: var(--primary);
  background: var(--bg-primary);
  box-shadow: 0 0 0 4px rgba(91, 141, 239, 0.1);
}

.input-group.has-error {
  border-color: var(--emotion-angry);
}

.input-icon {
  width: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.input-group input {
  flex: 1;
  padding: var(--space-4) var(--space-2);
  padding-right: var(--space-4);
  background: transparent;
  border: none;
  font-size: var(--text-base);
  color: var(--text-primary);
  outline: none;
}

.input-group input::placeholder {
  color: var(--text-tertiary);
}

.toggle-password {
  width: 44px;
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  opacity: 0.6;
  transition: opacity var(--transition-fast);
}

.toggle-password:hover {
  opacity: 1;
}

.verification-group {
  padding-right: var(--space-2);
}

.send-code-btn {
  padding: var(--space-2) var(--space-3);
  background: var(--primary-gradient);
  color: var(--text-inverse);
  border: none;
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  cursor: pointer;
  white-space: nowrap;
  transition: all var(--transition-fast);
}

.send-code-btn:disabled {
  background: var(--bg-tertiary);
  color: var(--text-tertiary);
  cursor: not-allowed;
}

.error-text {
  font-size: var(--text-xs);
  color: var(--emotion-angry);
  margin-top: calc(var(--space-3) * -1);
  margin-bottom: var(--space-3);
  padding-left: var(--space-4);
}

.password-strength {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: calc(var(--space-3) * -1);
  margin-bottom: var(--space-3);
  padding-left: var(--space-4);
}

.strength-bars {
  display: flex;
  gap: 4px;
}

.strength-bar {
  width: 24px;
  height: 4px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  transition: background-color var(--transition-fast);
}

.strength-bar.active {
  background: var(--emotion-happy);
}

.strength-text {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-5);
}

.remember-me {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  cursor: pointer;
}

.remember-me input {
  width: 16px;
  height: 16px;
  accent-color: var(--primary);
}

.forgot-password {
  background: none;
  border: none;
  font-size: var(--text-sm);
  color: var(--primary);
  cursor: pointer;
}

.submit-btn {
  width: 100%;
  padding: var(--space-4);
  background: var(--primary-gradient);
  color: var(--text-inverse);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  cursor: pointer;
  box-shadow: var(--shadow-glow-primary);
  transition: all var(--transition-fast);
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
}

.submit-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  box-shadow: none;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: var(--radius-full);
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.divider {
  display: flex;
  align-items: center;
  margin: var(--space-5) 0;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}

.divider-text {
  padding: 0 var(--space-3);
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

.social-login {
  display: flex;
  justify-content: center;
  gap: var(--space-5);
  margin-bottom: var(--space-5);
}

.social-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  background: none;
  border: none;
  cursor: pointer;
  padding: var(--space-2);
}

.social-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  transition: transform var(--transition-fast);
}

.social-btn:active .social-icon {
  transform: scale(0.95);
}

.social-btn.wechat .social-icon {
  background: #07C160;
}

.social-btn.qq .social-icon {
  background: #12B7F5;
}

.social-btn.apple .social-icon {
  background: #000000;
}

.social-label {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.agreement {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
}

.agreement-checkbox {
  display: flex;
  align-items: center;
  cursor: pointer;
  flex-shrink: 0;
}

.agreement-checkbox input {
  display: none;
}

.checkmark {
  width: 18px;
  height: 18px;
  border: 2px solid var(--border);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.agreement-checkbox input:checked + .checkmark {
  background: var(--primary);
  border-color: var(--primary);
}

.agreement-checkbox input:checked + .checkmark::after {
  content: '✓';
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.agreement-text {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  line-height: 1.5;
}

.agreement-text a {
  color: var(--primary);
  text-decoration: none;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
