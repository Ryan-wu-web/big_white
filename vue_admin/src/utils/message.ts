import { ElMessage, ElMessageBox, type MessageParams } from 'element-plus'

type MessageType = 'success' | 'warning' | 'info' | 'error'

interface ToastOptions {
  message: string
  type?: MessageType
  duration?: number
  showClose?: boolean
}

const defaultDuration = 3000

export const toast = {
  success(message: string, options?: Partial<ToastOptions>) {
    ElMessage.success({
      message,
      duration: options?.duration || defaultDuration,
      showClose: options?.showClose ?? true
    })
  },

  error(message: string, options?: Partial<ToastOptions>) {
    ElMessage.error({
      message,
      duration: options?.duration || defaultDuration,
      showClose: options?.showClose ?? true
    })
  },

  warning(message: string, options?: Partial<ToastOptions>) {
    ElMessage.warning({
      message,
      duration: options?.duration || defaultDuration,
      showClose: options?.showClose ?? true
    })
  },

  info(message: string, options?: Partial<ToastOptions>) {
    ElMessage.info({
      message,
      duration: options?.duration || defaultDuration,
      showClose: options?.showClose ?? true
    })
  },

  show(options: ToastOptions) {
    ElMessage({
      message: options.message,
      type: options.type || 'info',
      duration: options.duration || defaultDuration,
      showClose: options.showClose ?? true
    } as MessageParams)
  }
}

export const confirm = {
  async danger(message: string, title: string = '确认操作'): Promise<boolean> {
    try {
      await ElMessageBox.confirm(message, title, {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      })
      return true
    } catch {
      return false
    }
  },

  async warning(message: string, title: string = '确认操作'): Promise<boolean> {
    try {
      await ElMessageBox.confirm(message, title, {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      })
      return true
    } catch {
      return false
    }
  },

  async info(message: string, title: string = '确认操作'): Promise<boolean> {
    try {
      await ElMessageBox.confirm(message, title, {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      })
      return true
    } catch {
      return false
    }
  },

  async delete(itemName: string = '此项目'): Promise<boolean> {
    return this.danger(`删除后数据将无法恢复，确定要删除${itemName}吗？`, '确认删除')
  }
}

export const alert = {
  success(message: string, title: string = '成功') {
    ElMessageBox.alert(message, title, {
      confirmButtonText: '确定',
      type: 'success'
    })
  },

  error(message: string, title: string = '错误') {
    ElMessageBox.alert(message, title, {
      confirmButtonText: '确定',
      type: 'error'
    })
  },

  warning(message: string, title: string = '警告') {
    ElMessageBox.alert(message, title, {
      confirmButtonText: '确定',
      type: 'warning'
    })
  },

  info(message: string, title: string = '提示') {
    ElMessageBox.alert(message, title, {
      confirmButtonText: '确定',
      type: 'info'
    })
  }
}

export default {
  toast,
  confirm,
  alert
}
