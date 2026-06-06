import { ref, computed } from 'vue'

export function useLoading(initialState: boolean = false) {
  const loading = ref(initialState)
  
  const startLoading = () => {
    loading.value = true
  }
  
  const stopLoading = () => {
    loading.value = false
  }
  
  const withLoading = async <T>(fn: () => Promise<T>): Promise<T> => {
    startLoading()
    try {
      return await fn()
    } finally {
      stopLoading()
    }
  }
  
  return {
    loading: computed(() => loading.value),
    startLoading,
    stopLoading,
    withLoading
  }
}
