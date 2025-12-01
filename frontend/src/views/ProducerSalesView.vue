<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 md:ml-64">
    <div class="container mx-auto px-4 pt-16 md:pt-8 pb-8">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Minhas Vendas</h1>
      <p class="text-gray-600 mt-2">Acompanhe suas vendas e métricas</p>
    </div>

    <!-- Métricas -->
    <div v-if="stats" class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
        <div class="text-sm opacity-90 mb-1">Total de Vendas</div>
        <div class="text-3xl font-bold">{{ stats.totalSales }}</div>
      </div>
      <div class="card bg-gradient-to-br from-green-500 to-green-600 text-white">
        <div class="text-sm opacity-90 mb-1">Vendas Concluídas</div>
        <div class="text-3xl font-bold">{{ stats.completedSales }}</div>
      </div>
      <div class="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
        <div class="text-sm opacity-90 mb-1">Vendas Pendentes</div>
        <div class="text-3xl font-bold">{{ stats.pendingSales }}</div>
      </div>
      <div class="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
        <div class="text-sm opacity-90 mb-1">Receita Total</div>
        <div class="text-2xl font-bold">R$ {{ formatMoney(stats.totalRevenue) }}</div>
      </div>
    </div>

    <!-- Filtros -->
    <div class="card mb-6">
      <div class="flex items-center space-x-4">
        <label class="text-sm font-medium text-gray-700">Filtrar por status:</label>
        <select v-model="selectedStatus" @change="loadSales" class="input-field">
          <option value="">Todos</option>
          <option value="completed">Concluídas</option>
          <option value="pending">Pendentes</option>
          <option value="failed">Falhas</option>
        </select>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div v-for="i in 3" :key="i" class="card animate-pulse">
        <div class="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
        <div class="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    </div>

    <!-- Vendas -->
    <div v-else-if="sales.length > 0" class="space-y-4">
      <div v-for="sale in sales" :key="sale.id" class="card hover:shadow-lg transition-shadow cursor-pointer" @click="viewSaleDetails(sale.id)">
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center space-x-3 mb-2">
              <h3 class="text-lg font-semibold text-gray-900">{{ sale.product.name }}</h3>
              <span :class="getStatusClass(sale.status)" class="px-2 py-1 text-xs rounded-full">
                {{ getStatusLabel(sale.status) }}
              </span>
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span class="text-gray-600">Comprador:</span>
                <p class="font-medium">{{ sale.buyer.name }}</p>
              </div>
              <div>
                <span class="text-gray-600">Email:</span>
                <p class="font-medium">{{ sale.buyer.email }}</p>
              </div>
              <div>
                <span class="text-gray-600">Valor:</span>
                <p class="font-medium text-green-600">R$ {{ formatMoney(sale.amount) }}</p>
              </div>
              <div>
                <span class="text-gray-600">Data:</span>
                <p class="font-medium">{{ formatDate(sale.purchaseDate) }}</p>
              </div>
            </div>
          </div>
          
          <button class="text-primary-600 hover:text-primary-700">
            Ver detalhes →
          </button>
        </div>
      </div>
    </div>

    <!-- Vazio -->
    <div v-else class="text-center py-16">
      <div class="text-6xl mb-4">💰</div>
      <h3 class="text-2xl font-bold text-gray-900 mb-2">Nenhuma venda encontrada</h3>
      <p class="text-gray-600">Suas vendas aparecerão aqui</p>
    </div>

    <!-- Modal de Detalhes -->
    <div v-if="selectedSale" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" @click.self="selectedSale = null">
      <div class="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-2xl font-bold">Detalhes da Venda</h3>
          <button @click="selectedSale = null" class="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        
        <div class="space-y-6">
          <!-- Produto -->
          <div>
            <h4 class="font-semibold text-gray-700 mb-2">Produto</h4>
            <p class="text-lg">{{ selectedSale.product.name }}</p>
            <p class="text-primary-600 font-semibold">R$ {{ formatMoney(selectedSale.product.price) }}</p>
          </div>

          <!-- Comprador -->
          <div>
            <h4 class="font-semibold text-gray-700 mb-2">Comprador</h4>
            <div class="bg-gray-50 rounded-lg p-4 space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-600">Nome:</span>
                <span class="font-medium">{{ selectedSale.buyer.name }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Email:</span>
                <span class="font-medium">{{ selectedSale.buyer.email }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Telefone:</span>
                <span class="font-medium">{{ selectedSale.buyer.phone || 'N/A' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">CPF:</span>
                <span class="font-medium">{{ selectedSale.buyer.cpf || 'N/A' }}</span>
              </div>
            </div>
          </div>

          <!-- Pagamento -->
          <div>
            <h4 class="font-semibold text-gray-700 mb-2">Pagamento</h4>
            <div class="bg-gray-50 rounded-lg p-4 space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-600">Valor:</span>
                <span class="font-semibold text-green-600">R$ {{ formatMoney(selectedSale.amount) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Método:</span>
                <span class="font-medium uppercase">{{ selectedSale.paymentMethod }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Gateway:</span>
                <span class="font-medium uppercase">{{ selectedSale.paymentGateway }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Status:</span>
                <span :class="getStatusClass(selectedSale.status)">
                  {{ getStatusLabel(selectedSale.status) }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Data:</span>
                <span class="font-medium">{{ formatDateTime(selectedSale.purchaseDate) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { producerSalesApi } from '@/services/api'

export default {
  name: 'ProducerSalesView',
  data() {
    return {
      sales: [],
      stats: null,
      selectedStatus: '',
      loading: true,
      selectedSale: null
    }
  },
  async mounted() {
    await Promise.all([
      this.loadSales(),
      this.loadStats()
    ])
  },
  methods: {
    async loadSales() {
      this.loading = true
      try {
        const { data } = await producerSalesApi.getSales(this.selectedStatus || null)
        this.sales = data
      } catch (error) {
        console.error('Erro ao carregar vendas:', error)
        alert('Erro ao carregar vendas')
      } finally {
        this.loading = false
      }
    },
    
    async loadStats() {
      try {
        const { data } = await producerSalesApi.getSalesStats()
        this.stats = data
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error)
      }
    },
    
    async viewSaleDetails(purchaseId) {
      try {
        const { data } = await producerSalesApi.getSaleDetails(purchaseId)
        this.selectedSale = data
      } catch (error) {
        console.error('Erro ao carregar detalhes:', error)
        alert('Erro ao carregar detalhes da venda')
      }
    },
    
    getStatusClass(status) {
      const classes = {
        completed: 'bg-green-100 text-green-700',
        pending: 'bg-yellow-100 text-yellow-700',
        failed: 'bg-red-100 text-red-700'
      }
      return classes[status] || 'bg-gray-100 text-gray-700'
    },
    
    getStatusLabel(status) {
      const labels = {
        completed: 'Concluída',
        pending: 'Pendente',
        failed: 'Falha'
      }
      return labels[status] || status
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
    },
    
    formatDateTime(date) {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(date))
    }
  }
}
</script>
