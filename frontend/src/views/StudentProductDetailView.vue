<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 md:ml-64">
    <div class="px-3 md:px-4 pt-16 md:pt-6 pb-6">
      <!-- Loading -->
      <div v-if="loading" class="animate-pulse">
        <div class="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3 mb-4"></div>
        <div class="h-64 bg-slate-200 dark:bg-slate-700 rounded mb-4"></div>
        <div class="h-6 bg-slate-200 dark:bg-slate-700 rounded w-2/3 mb-2"></div>
        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
      </div>

      <!-- Produto -->
      <div v-else-if="product">
        <!-- Botão Voltar -->
        <button 
          @click="$router.back()" 
          class="mb-6 inline-flex items-center px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          <svg class="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Voltar
        </button>

        <!-- Card Principal -->
        <div class="bg-white dark:bg-slate-800 rounded-lg shadow-sm overflow-hidden">
          <!-- Imagem -->
          <div v-if="product.image" class="aspect-video bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <img 
              :src="product.image" 
              :alt="product.name"
              class="w-full h-full object-cover"
            />
          </div>
          
          <!-- Conteúdo -->
          <div class="p-6 sm:p-8">
            <!-- Título e Info -->
            <h1 class="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              {{ product.name }}
            </h1>
            
            <div class="flex flex-wrap items-center gap-3 text-sm mb-6">
              <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                {{ product.category }}
              </span>
              <span class="text-slate-600 dark:text-slate-400">
                📅 Comprado em {{ formatDate(product.purchase.date) }}
              </span>
              <span class="font-semibold text-purple-600 dark:text-purple-400">
                💰 R$ {{ formatMoney(product.purchase.amount) }}
              </span>
            </div>

            <!-- Descrição -->
            <div class="mb-8">
              <p class="text-slate-700 dark:text-slate-300 text-lg leading-relaxed">
                {{ product.description }}
              </p>
            </div>

            <!-- Informações do Produtor -->
            <div class="border-t border-slate-200 dark:border-slate-700 pt-6 mb-6">
              <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Produtor
              </h3>
              <div class="flex items-center gap-3">
                <div v-if="product.producer.avatar" class="w-12 h-12 rounded-full overflow-hidden">
                  <img :src="product.producer.avatar" :alt="product.producer.name" class="w-full h-full object-cover" />
                </div>
                <div v-else class="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                  {{ product.producer.name.charAt(0).toUpperCase() }}
                </div>
                <div>
                  <p class="font-semibold text-slate-900 dark:text-white">
                    {{ product.producer.name }}
                  </p>
                  <p class="text-sm text-slate-600 dark:text-slate-400">
                    {{ product.producer.email }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Informações de Acesso -->
            <div class="border-t border-slate-200 dark:border-slate-700 pt-6 mb-8">
              <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Informações de Acesso
              </h3>
              <div class="bg-slate-50 dark:bg-slate-900 rounded-lg p-4 space-y-3">
                <div class="flex justify-between items-center">
                  <span class="text-slate-600 dark:text-slate-400">Data de acesso:</span>
                  <span class="font-semibold text-slate-900 dark:text-white">
                    {{ formatDate(product.access.grantedAt) }}
                  </span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-slate-600 dark:text-slate-400">Validade:</span>
                  <span class="font-semibold text-slate-900 dark:text-white">
                    {{ product.access.expiresAt ? formatDate(product.access.expiresAt) : '♾️ Vitalício' }}
                  </span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-slate-600 dark:text-slate-400">Método de pagamento:</span>
                  <span class="font-semibold text-slate-900 dark:text-white uppercase">
                    {{ product.purchase.paymentMethod }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Botão de Acesso ao Conteúdo -->
            <button 
              @click="accessContent" 
              class="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
            >
              <span class="flex items-center justify-center gap-2">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Acessar Conteúdo do Produto
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- Erro -->
      <div v-else class="text-center py-16">
        <div class="text-6xl mb-4">⚠️</div>
        <h3 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Produto não encontrado
        </h3>
        <p class="text-slate-600 dark:text-slate-400 mb-6">
          Você não tem acesso a este produto
        </p>
        <button 
          @click="$router.push('/aluno/meus-cursos')" 
          class="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors"
        >
          Voltar para Meus Produtos
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { studentApi } from '@/services/api'

export default {
  name: 'StudentProductDetailView',
  data() {
    return {
      product: null,
      loading: true
    }
  },
  async mounted() {
    await this.loadProduct()
  },
  methods: {
    async loadProduct() {
      this.loading = true
      try {
        const { data } = await studentApi.getProduct(this.$route.params.id)
        this.product = data
      } catch (error) {
        console.error('Erro ao carregar produto:', error)
        this.product = null
      } finally {
        this.loading = false
      }
    },
    
    async accessContent() {
      try {
        const { data } = await studentApi.getProductContent(this.$route.params.id)
        // Aqui você pode redirecionar para a área de conteúdo
        // ou abrir o link do produto
        if (data.salesUrl) {
          window.open(data.salesUrl, '_blank')
        } else {
          alert('Conteúdo disponível!')
          console.log('Conteúdo:', data)
        }
      } catch (error) {
        console.error('Erro ao acessar conteúdo:', error)
        alert('Erro ao acessar conteúdo do produto')
      }
    },
    
    formatMoney(value) {
      return new Intl.NumberFormat('pt-BR', { 
        minimumFractionDigits: 2,
        maximumFractionDigits: 2 
      }).format(value || 0)
    },
    
    formatDate(date) {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).format(new Date(date))
    }
  }
}
</script>
