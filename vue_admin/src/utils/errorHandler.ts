import { toast } from './message'

export interface AppError {
  code: number
  message: string
  type: ErrorType
  retryable: boolean
}

export type ErrorType = 
  | 'network' 
  | 'timeout' 
  | 'server' 
  | 'auth' 
  | 'forbidden' 
  | 'notfound' 
  | 'validation' 
  | 'business' 
  | 'unknown'

const errorMessages: Record<ErrorType, string> = {
  network: '网络连接失败，请检查网络设置',
  timeout: '请求超时，请稍后重试',
  server: '服务器错误，请稍后重试',
  auth: '登录已过期，请重新登录',
  forbidden: '没有权限执行此操作',
  notfound: '请求的资源不存在',
  validation: '参数验证失败',
  business: '操作失败',
  unknown: '发生未知错误'
}

const errorRetryable: Record<ErrorType, boolean> = {
  network: true,
  timeout: true,
  server: true,
  auth: false,
  forbidden: false,
  notfound: false,
  validation: false,
  business: false,
  unknown: false
}

export function getErrorType(status: number): ErrorType {
  if (status === 0) return 'network'
  if (status === 401) return 'auth'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'notfound'
  if (status === 422) return 'validation'
  if (status >= 500) return 'server'
  if (status === -1) return 'timeout'
  return 'unknown'
}

export function parseError(error: any): AppError {
  if (!error) {
    return createError('unknown', '未知错误')
  }

  if (error.response) {
    const status = error.response.status
    const type = getErrorType(status)
    const message = error.response.data?.message || errorMessages[type]
    return createError(type, message, status)
  }

  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    return createError('timeout', errorMessages.timeout)
  }

  if (error.message === 'Network Error') {
    return createError('network', errorMessages.network)
  }

  return createError('unknown', error.message || errorMessages.unknown)
}

export function createError(type: ErrorType, message: string, code: number = 0): AppError {
  return {
    code,
    message: message || errorMessages[type],
    type,
    retryable: errorRetryable[type]
  }
}

export function handleApiError(error: any, showToast: boolean = true): AppError {
  const appError = parseError(error)
  
  if (showToast) {
    toast.error(appError.message)
  }
  
  if (appError.type === 'auth') {
    setTimeout(() => {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_user')
      window.location.href = '/login'
    }, 1500)
  }
  
  return appError
}

export function getErrorMessage(error: any): string {
  const appError = parseError(error)
  return appError.message
}

export function isRetryable(error: any): boolean {
  const appError = parseError(error)
  return appError.retryable
}
