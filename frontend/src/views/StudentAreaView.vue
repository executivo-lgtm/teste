<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 md:ml-64">
    <div class="px-3 md:px-4 pt-16 md:pt-6 pb-6">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-slate-900 dark:text-white mb-2">Meus Produtos</h1>
        <p class="text-slate-600 dark:text-slate-400">Acesse seus produtos comprados</p>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="i in 3" :key="i" class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg overflow-hidden animate-pulse">
          <div class="h-48 bg-slate-200 dark:bg-slate-700"></div>
          <div class="p-6">
            <div class="h-6 bg-slate-200 dark:bg-slate-700 rounded mb-3"></div>
            <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3 mb-4"></div>
            <div class="h-10 bg-slate-200 dark:bg-slate-700 rounded"></div>
          </div>
        </div>
      </div>

      <!-- Produtos -->
      <div v-else-if="products.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          v-for="product in products" 
          :key="product.id" 
          class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <!-- Imagem -->
          <div class="relative h-48 overflow-hidden">
            <img 
              v-if="product.image" 
              :src="product.image" 
              :alt="product.name"
              class="w-full h-full object-cover"
            />
            <div v-else class="w-full h-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
              <svg class="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
              </svg>
            </div>
            <!-- Badge de categoria -->
            <div class="absolute top-3 left-3">
              <span class="px-3 py-1 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm text-purple-600 dark:text-purple-400 rounded-full text-xs font-semibold">
                {{ product.category }}
              </span>
            </div>
          </div>
          
          <!-- Conteúdo -->
          <div class="p-6">
            <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-2 line-clamp-1">
              {{ product.name }}
            </h3>
            <p class="text-slate-600 dark:text-slate-400 text-sm mb-4 line-clamp-2">
              {{ product.description }}
            </p>
            
            <!-- Info -->
            <div class="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 mb-4">
              <div class="flex items-center">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
                {{ formatDate(product.purchaseDate) }}
              </div>
              <span class="font-semibold text-purple-600 dark:text-purple-400">
                R$ {{ formatMoney(product.amount) }}
              </span>
            </div>
            
            <!-- Botão -->
            <button 
              @click="accessProduct(product.id)" 
              class="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
              </svg>
              Acessar Produto
            </button>
          </div>
        </div>
      </div>

      <!-- Vazio -->
      <div v-else class="text-center py-20">
        <div class="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg class="w-12 h-12 text-slate-400 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
          </svg>
        </div>
        <h3 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">Nenhum produto encontrado</h3>
        <p class="text-slate-600 dark:text-slate-400 mb-2">Você ainda não possui produtos comprados</p>
        <p class="text-purple-600 dark:text-purple-400 font-semibold mb-6">Redirecionando para o marketplace...</p>
        <div class="flex items-center justify-center">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { studentApi } from '@/services/api'

const router = useRouter()
const products = ref([])
const loading = ref(true)

const loadProducts = async () => {
  loading.value = true
  try {
    const { data } = await studentApi.getProducts()
    products.value = data
    
    // Redireciona para marketplace se não tiver produtos
    if (!data || data.length === 0) {
      setTimeout(() => {
        router.push('/marketplace')
      }, 1500) // Aguarda 1.5s para mostrar mensagem antes de redirecionar
    }
  } catch (error) {
    console.error('Erro ao carregar produtos:', error)
  } finally {
    loading.value = false
  }
}

const accessProduct = (productId) => {
  router.push(`/aluno/produto/${productId}`)
}

const formatMoney = (value) => {
  return new Intl.NumberFormat('pt-BR', { 
    minimumFractionDigits: 2,
    maximumFractionDigits: 2 
  }).format(value || 0)
}

const formatDate = (date) => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date(date))
}

onMounted(() => {
  loadProducts()
})
</script>
