import { ref, computed, watch } from 'vue'
import type { Ref } from 'vue'

interface PaginationOptions {
  defaultPage?: number
  defaultPageSize?: number
  pageSizes?: number[]
}

export function usePagination(options: PaginationOptions = {}) {
  const {
    defaultPage = 1,
    defaultPageSize = 10,
    pageSizes = [10, 20, 50, 100]
  } = options

  const page = ref(defaultPage)
  const pageSize = ref(defaultPageSize)
  const total = ref(0)

  const pageCount = computed(() => Math.ceil(total.value / pageSize.value))
  
  const offset = computed(() => (page.value - 1) * pageSize.value)
  
  const isFirstPage = computed(() => page.value === 1)
  
  const isLastPage = computed(() => page.value >= pageCount.value)

  const goToPage = (p: number) => {
    page.value = Math.max(1, Math.min(p, pageCount.value || 1))
  }

  const nextPage = () => {
    if (!isLastPage.value) {
      page.value++
    }
  }

  const prevPage = () => {
    if (!isFirstPage.value) {
      page.value--
    }
  }

  const firstPage = () => {
    page.value = 1
  }

  const lastPage = () => {
    page.value = pageCount.value || 1
  }

  const reset = () => {
    page.value = defaultPage
    pageSize.value = defaultPageSize
    total.value = 0
  }

  const setTotal = (t: number) => {
    total.value = t
    if (page.value > pageCount.value && pageCount.value > 0) {
      page.value = pageCount.value
    }
  }

  watch(pageSize, () => {
    page.value = 1
  })

  return {
    page,
    pageSize,
    total,
    pageCount,
    offset,
    isFirstPage,
    isLastPage,
    pageSizes,
    goToPage,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
    reset,
    setTotal
  }
}

export function useTablePagination<T>(
  fetchData: (params: { page: number; pageSize: number }) => Promise<{ list: T[]; total: number }>,
  options?: PaginationOptions
) {
  const pagination = usePagination(options)
  const list = ref<T[]>([]) as Ref<T[]>
  const loading = ref(false)

  const refresh = async () => {
    loading.value = true
    try {
      const result = await fetchData({
        page: pagination.page.value,
        pageSize: pagination.pageSize.value
      })
      list.value = result.list
      pagination.setTotal(result.total)
    } finally {
      loading.value = false
    }
  }

  const search = () => {
    pagination.page.value = 1
    refresh()
  }

  return {
    ...pagination,
    list,
    loading,
    refresh,
    search
  }
}
