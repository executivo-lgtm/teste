<template>
  <div class="container mx-auto px-4 py-8">
    <!-- Loading -->
    <div v-if="loading" class="animate-pulse">
      <div class="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
      <div class="h-64 bg-gray-200 rounded mb-4"></div>
      <div class="h-6 bg-gray-200 rounded w-2/3 mb-2"></div>
      <div class="h-4 bg-gray-200 rounded w-1/2"></div>
    </div>

    <!-- Produto -->
    <div v-else-if="product" class="max-w-4xl mx-auto">
      <button @click="$router.back()" class="btn-secondary mb-6">
        ← Voltar
      </button>

      <div class="card">
        <img 
          v-if="product.image" 
          :src="product.image" 
          :alt="product.name"
          class="w-full h-96 object-cover rounded-lg mb-6"
        />
        
        <h1 class="text-4xl font-bold text-gray-900 mb-4">{{ product.name }}</h1>
        
        <div class="flex items-center space-x-4 text-sm text-gray-600 mb-6">
          <span class="px-3 py-1 bg-primary-100 text-primary-700 rounded-full">
            {{ product.category }}
          </span>
          <span>Comprado em {{ formatDate(product.purchase.date) }}</span>
          <span class="font-semibold text-primary-600">
            R$ {{ formatMoney(product.purchase.amount) }}
          </span>
        </div>

        <div class="prose max-w-none mb-8">
          <p class="text-gray-700 text-lg">{{ product.description }}</p>
        </div>

        <!-- Informações do Produtor -->
        <div class="border-t pt-6 mb-6">
          <h3 class="text-lg font-semibold mb-3">Produtor</h3>
          <div class="flex items-center space-x-3">
            <div v-if="product.producer.avatar" class="w-12 h-12 rounded-full overflow-hidden">
              <img :src="product.producer.avatar" :alt="product.producer.name" class="w-full h-full object-cover" />
            </div>
            <div v-else class="w-12 h-12 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold">
              {{ product.producer.name.charAt(0) }}
            </div>
            <div>
              <p class="font-semibold">{{ product.producer.name }}</p>
              <p class="text-sm text-gray-600">{{ product.producer.email }}</p>
            </div>
          </div>
        </div>

        <!-- Informações de Acesso -->
        <div class="border-t pt-6">
          <h3 class="text-lg font-semibold mb-3">Informações de Acesso</h3>
          <div class="bg-gray-50 rounded-lg p-4 space-y-2">
            <div class="flex justify-between">
              <span class="text-gray-600">Data de acesso concedido:</span>
              <span class="font-semibold">{{ formatDate(product.access.grantedAt) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Validade:</span>
              <span class="font-semibold">
                {{ product.access.expiresAt ? formatDate(product.access.expiresAt) : 'Vitalício' }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Método de pagamento:</span>
              <span class="font-semibold uppercase">{{ product.purchase.paymentMethod }}</span>
            </div>
          </div>
        </div>

        <!-- Botão de Acesso ao Conteúdo -->
        <div class="mt-8">
          <button @click="accessContent" class="btn-primary w-full text-lg py-4">
            Acessar Conteúdo do Curso
          </button>
        </div>
      </div>
    </div>

    <!-- Erro -->
    <div v-else class="text-center py-16">
      <div class="text-6xl mb-4">⚠️</div>
      <h3 class="text-2xl font-bold text-gray-900 mb-2">Produto não encontrado</h3>
      <p class="text-gray-600 mb-6">Você não tem acesso a este produto</p>
      <button @click="$router.push('/aluno/meus-cursos')" class="btn-primary">
        Voltar para Meus Cursos
      </button>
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
