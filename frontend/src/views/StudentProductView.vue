<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 md:ml-64">
    <div class="px-3 md:px-4 pt-16 md:pt-6 pb-6">
      <!-- Botão Voltar -->
      <button 
        @click="router.back()" 
        class="mb-6 flex items-center text-slate-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
      >
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
        </svg>
        Voltar
      </button>

      <!-- Loading -->
      <div v-if="loading" class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden animate-pulse">
        <div class="h-96 bg-slate-200 dark:bg-slate-700"></div>
        <div class="p-8">
          <div class="h-8 bg-slate-200 dark:bg-slate-700 rounded mb-4"></div>
          <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3 mb-6"></div>
          <div class="h-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
        </div>
      </div>

      <!-- Produto -->
      <div v-else-if="product" class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <!-- Imagem -->
        <div class="relative h-96">
          <img 
            v-if="product.image" 
            :src="product.image" 
            :alt="product.name"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
            <svg class="w-32 h-32 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
            </svg>
          </div>
          <!-- Overlay gradient -->
          <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
          <!-- Badge -->
          <div class="absolute top-6 left-6">
            <span class="px-4 py-2 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm text-purple-600 dark:text-purple-400 rounded-full text-sm font-semibold">
              {{ product.category }}
            </span>
          </div>
        </div>
        
        <!-- Conteúdo -->
        <div class="p-8">
          <!-- Título e Info -->
          <h1 class="text-4xl font-bold text-slate-900 dark:text-white mb-4">
            {{ product.name }}
          </h1>
          
          <div class="flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400 mb-6">
            <div class="flex items-center">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
              </svg>
              Comprado em {{ formatDate(product.purchase.date) }}
            </div>
            <div class="flex items-center font-semibold text-purple-600 dark:text-purple-400">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              R$ {{ formatMoney(product.purchase.amount) }}
            </div>
          </div>

          <!-- Descrição -->
          <div class="prose prose-slate dark:prose-invert max-w-none mb-8">
            <p class="text-lg text-slate-700 dark:text-slate-300">
              {{ product.description }}
            </p>
          </div>

          <!-- Produtor -->
          <div class="border-t border-slate-200 dark:border-slate-700 pt-6 mb-6">
            <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">Produtor</h3>
            <div class="flex items-center gap-4">
              <div v-if="product.producer.avatar" class="w-16 h-16 rounded-full overflow-hidden">
                <img :src="product.producer.avatar" :alt="product.producer.name" class="w-full h-full object-cover" />
              </div>
              <div v-else class="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                {{ product.producer.name.charAt(0) }}
              </div>
              <div>
                <p class="font-semibold text-slate-900 dark:text-white">{{ product.producer.name }}</p>
                <p class="text-sm text-slate-600 dark:text-slate-400">{{ product.producer.email }}</p>
              </div>
            </div>
          </div>

          <!-- Informações de Acesso -->
          <div class="border-t border-slate-200 dark:border-slate-700 pt-6 mb-8">
            <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">Informações de Acesso</h3>
            <div class="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-6 space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-slate-600 dark:text-slate-400">Data de acesso concedido:</span>
                <span class="font-semibold text-slate-900 dark:text-white">
                  {{ formatDate(product.access.grantedAt) }}
                </span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-slate-600 dark:text-slate-400">Validade:</span>
                <span class="font-semibold text-slate-900 dark:text-white">
                  {{ product.access.expiresAt ? formatDate(product.access.expiresAt) : 'Vitalício ♾️' }}
                </span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-slate-600 dark:text-slate-400">Método de pagamento:</span>
                <span class="font-semibold text-slate-900 dark:text-white uppercase">
                  {{ product.purchase.paymentMethod }}
                </span>
              </div>
            </div>
          </div>

          <!-- Botão de Acesso -->
          <button 
            @click="accessContent" 
            class="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 px-6 rounded-xl font-semibold text-lg transition-colors flex items-center justify-center"
          >
            <svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
            </svg>
            Acessar Conteúdo do Produto
          </button>
        </div>
      </div>

      <!-- Erro -->
      <div v-else class="text-center py-20">
        <div class="w-24 h-24 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg class="w-12 h-12 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
        </div>
        <h3 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">Produto não encontrado</h3>
        <p class="text-slate-600 dark:text-slate-400 mb-6">Você não tem acesso a este produto</p>
        <button 
          @click="router.push('/student/products')"
          class="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-colors"
        >
          Voltar para Meus Produtos
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { studentApi } from '@/services/api'

const route = useRoute()
const router = useRouter()
const product = ref(null)
const loading = ref(true)

const loadProduct = async () => {
  loading.value = true
  try {
    const { data } = await studentApi.getProduct(route.params.id)
    product.value = data
  } catch (error) {
    console.error('Erro ao carregar produto:', error)
    product.value = null
  } finally {
    loading.value = false
  }
}

const accessContent = async () => {
  try {
    const { data } = await studentApi.getProductContent(route.params.id)
    
    if (data.salesUrl) {
      window.open(data.salesUrl, '_blank')
    } else {
      alert('Conteúdo disponível! Em breve você terá acesso completo.')
      console.log('Conteúdo:', data)
    }
  } catch (error) {
    console.error('Erro ao acessar conteúdo:', error)
    alert('Erro ao acessar conteúdo do produto')
  }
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
  loadProduct()
})
</script>
