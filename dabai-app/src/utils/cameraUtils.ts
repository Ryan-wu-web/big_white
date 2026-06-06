import type { CameraConfig } from '../types'

const defaultConfig: CameraConfig = {
  quality: 0.8,
  allowEditing: false,
  resultType: 'dataUrl',
  width: 640,
  height: 480,
  facingMode: 'user'
}

export const startCamera = async (config: Partial<CameraConfig> = {}): Promise<MediaStream> => {
  const finalConfig = { ...defaultConfig, ...config }
  
  try {
    // 首先尝试获取前置摄像头
    const constraints: MediaStreamConstraints = {
      video: {
        facingMode: finalConfig.facingMode,
        width: { ideal: finalConfig.width },
        height: { ideal: finalConfig.height }
      },
      audio: false
    }
    
    const stream = await navigator.mediaDevices.getUserMedia(constraints)
    console.log('摄像头启动成功:', stream.getVideoTracks()[0]?.label)
    return stream
  } catch (error) {
    console.error('摄像头访问失败:', error)
    
    // 如果失败，尝试更宽松的约束
    try {
      console.log('尝试使用宽松约束...')
      const fallbackConstraints: MediaStreamConstraints = {
        video: true,
        audio: false
      }
      const stream = await navigator.mediaDevices.getUserMedia(fallbackConstraints)
      console.log('使用宽松约束启动成功:', stream.getVideoTracks()[0]?.label)
      return stream
    } catch (fallbackError) {
      console.error('宽松约束也失败:', fallbackError)
      throw new Error('无法访问摄像头，请检查权限设置')
    }
  }
}

export const stopCamera = (stream: MediaStream | null): void => {
  if (stream) {
    stream.getTracks().forEach(track => {
      track.stop()
      console.log('摄像头已停止:', track.label)
    })
  }
}

export const captureFrame = (video: HTMLVideoElement, quality: number = 0.7): string => {
  // 确保视频有有效尺寸
  const width = video.videoWidth || video.clientWidth || 640
  const height = video.videoHeight || video.clientHeight || 480
  
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('无法创建canvas上下文')
  }
  
  // 绘制视频帧
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  
  // 转换为base64，限制大小
  const base64 = canvas.toDataURL('image/jpeg', quality)
  console.log('帧捕获成功，大小:', Math.round(base64.length / 1024), 'KB')
  
  return base64
}

export const checkCameraPermission = async (): Promise<boolean> => {
  try {
    const result = await navigator.permissions.query({ name: 'camera' as PermissionName })
    return result.state === 'granted'
  } catch (error) {
    console.warn('无法检查摄像头权限:', error)
    // 尝试直接获取来检查权限
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      stopCamera(stream)
      return true
    } catch {
      return false
    }
  }
}

// 移动端特定的摄像头初始化
export const initMobileCamera = async (): Promise<MediaStream> => {
  // 移动端特定的配置
  const mobileConfig: CameraConfig = {
    quality: 0.8,
    allowEditing: false,
    resultType: 'dataUrl',
    width: 480,  // 移动端使用较小分辨率
    height: 640,
    facingMode: 'user'
  }
  
  return startCamera(mobileConfig)
}

// 检查是否在移动设备上
export const isMobileDevice = (): boolean => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

// 获取设备信息
export const getDeviceInfo = (): { isMobile: boolean; platform: string } => {
  const userAgent = navigator.userAgent
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)
  
  let platform = 'unknown'
  if (/Android/i.test(userAgent)) platform = 'Android'
  else if (/iPhone|iPad|iPod/i.test(userAgent)) platform = 'iOS'
  else if (/Windows/i.test(userAgent)) platform = 'Windows'
  else if (/Mac/i.test(userAgent)) platform = 'macOS'
  else if (/Linux/i.test(userAgent)) platform = 'Linux'
  
  return { isMobile, platform }
}
