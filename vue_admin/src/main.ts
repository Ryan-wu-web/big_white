import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'

import App from './App.vue'
import router from './router'
import pinia from './stores'
import { useAuthStore } from '@/stores/auth'

import '@/styles/global.scss'

const app = createApp(App)

app.use(ElementPlus, { locale: zhCn })
app.use(router)
app.use(pinia)

// 初始化认证状态
const authStore = useAuthStore()
authStore.initAuth()

app.mount('#app')
