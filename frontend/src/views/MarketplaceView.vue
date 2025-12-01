<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 md:ml-64">
    <div class="px-3 md:px-4 pt-16 md:pt-6 pb-6">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">
          Marketplace
        </h1>
        <p class="mt-2 text-slate-600 dark:text-slate-400">
          Descubra novos produtos e cursos disponíveis
        </p>
      </div>

      <!-- Search and Filters -->
      <div class="mb-6 flex flex-col sm:flex-row gap-4">
        <div class="flex-1">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Buscar produtos..."
            class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        <select
          v-model="selectedCategory"
          class="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="">Todas as categorias</option>
          <option v-for="category in categories" :key="category" :value="category">
            {{ category }}
          </option>
        </select>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="i in 6" :key="i" class="bg-white dark:bg-slate-800 rounded-lg shadow-sm overflow-hidden animate-pulse">
          <!-- Skeleton Image -->
          <div class="aspect-video bg-slate-200 dark:bg-slate-700"></div>
          <!-- Skeleton Content -->
          <div class="p-6">
            <div class="h-5 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-3"></div>
            <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full mb-2"></div>
            <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3 mb-4"></div>
            <div class="flex items-center justify-between mb-4">
              <div class="h-6 bg-slate-200 dark:bg-slate-700 rounded w-24"></div>
              <div class="h-5 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
            </div>
            <div class="h-10 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="filteredProducts.length === 0" class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-slate-900 dark:text-white">Nenhum produto encontrado</h3>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Tente ajustar os filtros de busca.
        </p>
      </div>

      <!-- Products Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="product in filteredProducts"
          :key="product.id"
          class="bg-white dark:bg-slate-800 rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden"
        >
          <!-- Product Image -->
          <div class="aspect-video bg-slate-200 dark:bg-slate-700 relative overflow-hidden">
            <img
              v-if="product.image"
              :src="product.image"
              :alt="product.name"
              class="w-full h-full object-cover"
            />
            <div v-else class="w-full h-full flex items-center justify-center">
              <svg class="w-16 h-16 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
          </div>

          <!-- Product Info -->
          <div class="p-6">
            <div class="flex items-start justify-between mb-2">
              <h3 class="text-lg font-semibold text-slate-900 dark:text-white line-clamp-2">
                {{ product.name }}
              </h3>
            </div>

            <p class="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-4">
              {{ product.description || 'Sem descrição' }}
            </p>

            <div class="flex items-center justify-between mb-4">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                {{ product.category }}
              </span>
              <span class="text-lg font-bold text-purple-600 dark:text-purple-400">
                R$ {{ formatCurrency(product.price) }}
              </span>
            </div>

            <div class="flex items-center text-sm text-slate-500 dark:text-slate-400 mb-4">
              <svg class="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {{ product.user?.name || 'Produtor' }}
            </div>

            <button
              @click="viewProduct(product)"
              class="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Ver Detalhes
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

const router = useRouter()
const products = ref([])
const loading = ref(true)
const searchQuery = ref('')
const selectedCategory = ref('')

const categories = computed(() => {
  const cats = new Set(products.value.map(p => p.category))
  return Array.from(cats).sort()
})

const filteredProducts = computed(() => {
  let filtered = products.value

  // Filtro de busca
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(query) ||
      p.description?.toLowerCase().includes(query)
    )
  }

  // Filtro de categoria
  if (selectedCategory.value) {
    filtered = filtered.filter(p => p.category === selectedCategory.value)
  }

  return filtered
})

const loadProducts = async () => {
  try {
    loading.value = true
    const response = await api.get('/products/marketplace')
    products.value = response.data
  } catch (error) {
    console.error('Erro:', error)
    alert('Erro ao carregar produtos do marketplace')
  } finally {
    loading.value = false
  }
}

const formatCurrency = (value) => {
  const numValue = typeof value === 'string' ? parseFloat(value) : value
  return numValue.toFixed(2)
}

const viewProduct = (product) => {
  // Redireciona para página pública do produto
  router.push(`/product/${product.userId}/${product.id}`)
}

onMounted(() => {
  loadProducts()
})
</script>
