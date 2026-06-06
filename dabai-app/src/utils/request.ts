import { CapacitorHttp } from '@capacitor/core'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://10.163.131.193:8080/api'

const request = {
  async get(url: string, params?: any) {
    const token = localStorage.getItem('token')
    const options = {
      url: API_BASE_URL + url,
      method: 'GET' as const,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      params
    }
    const response = await CapacitorHttp.request(options)
    return handleResponse(response)
  },

  async post(url: string, data?: any) {
    const token = localStorage.getItem('token')
    const options = {
      url: API_BASE_URL + url,
      method: 'POST' as const,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      data
    }
    const response = await CapacitorHttp.request(options)
    return handleResponse(response)
  },

  async put(url: string, data?: any) {
    const token = localStorage.getItem('token')
    const options = {
      url: API_BASE_URL + url,
      method: 'PUT' as const,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      data
    }
    const response = await CapacitorHttp.request(options)
    return handleResponse(response)
  },

  async delete(url: string) {
    const token = localStorage.getItem('token')
    const options = {
      url: API_BASE_URL + url,
      method: 'DELETE' as const,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    }
    const response = await CapacitorHttp.request(options)
    return handleResponse(response)
  }
}

function handleResponse(response: any) {
  const res = response.data
  if (res.code === 200 || res.code === 0) {
    return res
  } else {
    console.error('API Error:', res.message)
    throw new Error(res.message || '请求失败')
  }
}

export default request
