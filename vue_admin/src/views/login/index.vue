<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-left">
        <div class="brand">
          <span class="brand-icon">🤍</span>
          <h1 class="brand-name">大白管理后台</h1>
          <p class="brand-desc">温暖治愈，守护每一颗心</p>
        </div>
        <div class="features">
          <div class="feature-item"><span class="feature-icon">📊</span>数据可视化看板</div>
          <div class="feature-item"><span class="feature-icon">👤</span>用户情绪档案</div>
          <div class="feature-item"><span class="feature-icon">⚠️</span>智能预警系统</div>
          <div class="feature-item"><span class="feature-icon">📈</span>多维数据分析</div>
        </div>
      </div>
      
      <div class="login-right">
        <el-card class="login-card">
          <h2 class="login-title">管理员登录</h2>
          <el-form :model="loginForm" :rules="rules" ref="formRef" @submit.prevent="handleLogin">
            <el-form-item prop="username">
              <el-input v-model="loginForm.username" placeholder="用户名" prefix-icon="User" size="large" />
            </el-form-item>
            <el-form-item prop="password">
              <el-input v-model="loginForm.password" type="password" placeholder="密码" prefix-icon="Lock" size="large" show-password />
            </el-form-item>
            <el-form-item>
              <el-checkbox v-model="rememberMe">记住我</el-checkbox>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" size="large" class="login-btn" @click="handleLogin" :loading="loading">登 录</el-button>
            </el-form-item>
          </el-form>
          <div class="login-tip">
            <p>测试账号: admin / 123456</p>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { authApi } from '@/api'
import { toast } from '@/utils/message'

const router = useRouter()
const authStore = useAuthStore()

const formRef = ref()
const loading = ref(false)
const rememberMe = ref(false)

const loginForm = reactive({ username: '', password: '' })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

onMounted(() => {
  const savedUsername = localStorage.getItem('admin_username')
  if (savedUsername) {
    loginForm.username = savedUsername
    rememberMe.value = true
  }
})

const handleLogin = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  
  loading.value = true
  
  try {
    const result = await authApi.login({
      username: loginForm.username,
      password: loginForm.password
    })
    
    // 清除旧的 localStorage 数据，避免缓存问题
    localStorage.removeItem('admin_user')
    localStorage.removeItem('admin_token')
    
    authStore.login(
      { 
        id: String(result.data.admin.id), 
        username: result.data.admin.username, 
        name: result.data.admin.name, 
        role: result.data.admin.role as any, 
        avatar: '👤' 
      }, 
      result.data.token
    )
    
    if (rememberMe.value) {
      localStorage.setItem('admin_username', loginForm.username)
    } else {
      localStorage.removeItem('admin_username')
    }
    
    toast.success('登录成功，欢迎回来')
    router.push('/dashboard')
  } catch (error: any) {
    toast.error(error.message || '登录失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, $primary-light 0%, $bg-secondary 100%);
}

.login-container {
  display: flex;
  background: $bg-primary;
  border-radius: $radius-xl;
  box-shadow: $shadow-xl;
  overflow: hidden;
  max-width: 900px;
  width: 90%;
}

.login-left {
  flex: 1;
  background: $primary-gradient;
  padding: $space-10;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: $text-inverse;
}

.brand {
  margin-bottom: $space-8;
  
  .brand-icon { font-size: 48px; display: block; margin-bottom: $space-4; }
  .brand-name { font-size: $text-2xl; font-weight: $font-bold; margin-bottom: $space-2; }
  .brand-desc { opacity: 0.9; }
}

.features {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: $space-3;
  font-size: $text-base;
  
  .feature-icon { font-size: 24px; }
}

.login-right {
  flex: 1;
  padding: $space-10;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-card {
  width: 100%;
  max-width: 360px;
  border: none;
  box-shadow: none;
  
  :deep(.el-card__body) { padding: 0; }
}

.login-title {
  font-size: $text-xl;
  font-weight: $font-semibold;
  text-align: center;
  margin-bottom: $space-6;
  color: $text-primary;
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: $text-base;
}

.login-tip {
  margin-top: $space-4;
  text-align: center;
  font-size: $text-sm;
  color: $text-tertiary;
}

@media (max-width: 768px) {
  .login-container { flex-direction: column; }
  .login-left { padding: $space-6; }
  .login-right { padding: $space-6; }
}
</style>
