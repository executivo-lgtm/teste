<template>
  <div class="container mx-auto px-4 py-8">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Meus Cursos</h1>
      <p class="text-gray-600 mt-2">Acesse seus produtos comprados</p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="i in 3" :key="i" class="card animate-pulse">
        <div class="h-48 bg-gray-200 rounded-lg mb-4"></div>
        <div class="h-6 bg-gray-200 rounded mb-2"></div>
        <div class="h-4 bg-gray-200 rounded w-2/3"></div>
      </div>
    </div>

    <!-- Produtos -->
    <div v-else-if="products.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="product in products" :key="product.id" class="card hover:shadow-lg transition-shadow">
        <img 
          v-if="product.image" 
          :src="product.image" 
          :alt="product.name"
          class="w-full h-48 object-cover rounded-lg mb-4"
        />
        <div v-else class="w-full h-48 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg mb-4 flex items-center justify-center">
          <span class="text-white text-4xl">📚</span>
        </div>
        
        <h3 class="text-xl font-bold text-gray-900 mb-2">{{ product.name }}</h3>
        <p class="text-gray-600 text-sm mb-2 line-clamp-2">{{ product.description }}</p>
        
        <div class="flex items-center justify-between text-sm text-gray-500 mb-4">
          <span>{{ product.category }}</span>
          <span>{{ formatDate(product.purchaseDate) }}</span>
        </div>
        
        <div class="flex items-center justify-between">
          <span class="text-primary-600 font-semibold">R$ {{ formatMoney(product.amount) }}</span>
          <button 
            @click="accessProduct(product.id)" 
            class="btn-primary"
          >
            Acessar
          </button>
        </div>
      </div>
    </div>

    <!-- Vazio -->
    <div v-else class="text-center py-16">
      <div class="text-6xl mb-4">📚</div>
      <h3 class="text-2xl font-bold text-gray-900 mb-2">Nenhum produto encontrado</h3>
      <p class="text-gray-600">Você ainda não possui produtos comprados</p>
    </div>
  </div>
</template>

<script>
import { studentApi } from '@/services/api'

export default {
  name: 'StudentAreaView',
  data() {
    return {
      products: [],
      loading: true
    }
  },
  async mounted() {
    await this.loadProducts()
  },
  methods: {
    async loadProducts() {
      this.loading = true
      try {
        const { data } = await studentApi.getProducts()
        this.products = data
      } catch (error) {
        console.error('Erro ao carregar produtos:', error)
        alert('Erro ao carregar produtos')
      } finally {
        this.loading = false
      }
    },
    
    accessProduct(productId) {
      this.$router.push(`/aluno/produto/${productId}`)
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
