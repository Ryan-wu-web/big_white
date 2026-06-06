import request from '@/utils/request'

export const authApi = {
  login(data: { phone: string; password: string }) {
    return request.post('/user/login', data)
  },

  register(data: { phone: string; password: string; name?: string }) {
    return request.post('/user/register', data)
  },

  getProfile() {
    return request.get('/user/profile')
  },

  updateProfile(data: any) {
    return request.put('/user/profile', data)
  }
}

export const moodApi = {
  recordMood(data: any) {
    return request.post('/user/mood/record', data)
  },

  getHistory(page = 1, pageSize = 10) {
    return request.get('/user/mood/history', { page, pageSize })
  },

  getStats() {
    return request.get('/user/mood/stats')
  },

  getTodayMood() {
    return request.get('/user/mood/today')
  }
}

export const chatApi = {
  createSession(data?: any) {
    return request.post('/user/chat/session', data)
  },

  getSessions(page = 1, pageSize = 10) {
    return request.get('/user/chat/sessions', { page, pageSize })
  },

  getSession(sessionId: number) {
    return request.get(`/user/chat/session/${sessionId}`)
  },

  sendMessage(data: any) {
    return request.post('/user/chat/message', data)
  },

  getMessages(sessionId: number) {
    return request.get(`/user/chat/messages/${sessionId}`)
  },

  endSession(sessionId: number) {
    return request.put(`/user/chat/session/${sessionId}/end`)
  }
}
