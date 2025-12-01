<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 md:ml-64">
    <div class="container mx-auto px-4 pt-16 md:pt-8 pb-8">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Início</h1>
      <p class="text-gray-600 mt-2">Visão geral do seu negócio</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Métricas Principais -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <!-- Vendas Hoje -->
        <div class="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Vendas Hoje</p>
              <p class="text-3xl font-bold mt-2">{{ metrics.salesToday || 0 }}</p>
            </div>
            <div class="text-4xl opacity-75">💰</div>
          </div>
        </div>

        <!-- Receita Mensal -->
        <div class="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Receita Mensal</p>
              <p class="text-3xl font-bold mt-2">R$ {{ formatMoney(metrics.monthlyRevenue || 0) }}</p>
            </div>
            <div class="text-4xl opacity-75">📈</div>
          </div>
        </div>

        <!-- Produtos Ativos -->
        <div class="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Produtos Ativos</p>
              <p class="text-3xl font-bold mt-2">{{ metrics.activeProducts || 0 }}</p>
            </div>
            <div class="text-4xl opacity-75">📦</div>
          </div>
        </div>

        <!-- Alunos Ativos -->
        <div class="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-6 text-white">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Alunos Ativos</p>
              <p class="text-3xl font-bold mt-2">{{ metrics.activeStudents || 0 }}</p>
            </div>
            <div class="text-4xl opacity-75">👥</div>
          </div>
        </div>
      </div>

      <!-- Gráficos e Ações Rápidas -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Vendas Recentes -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-lg shadow-lg p-6">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-xl font-bold text-gray-900">Vendas Recentes</h3>
              <router-link to="/produtor/vendas" class="text-blue-600 hover:text-blue-700 font-medium">
                Ver todas →
              </router-link>
            </div>
            
            <!-- Lista de Vendas -->
            <div v-if="recentSales.length > 0" class="space-y-4">
              <div 
                v-for="sale in recentSales" 
                :key="sale.id" 
                class="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                <div class="flex-1">
                  <p class="font-semibold text-gray-900">{{ sale.product.name }}</p>
                  <p class="text-sm text-gray-600">{{ sale.buyer.name }}</p>
                  <p class="text-xs text-gray-500">{{ formatDateTime(sale.purchaseDate) }}</p>
                </div>
                <div class="text-right">
                  <p class="font-bold text-green-600">R$ {{ formatMoney(sale.amount) }}</p>
                  <span :class="getStatusClass(sale.status)" class="px-2 py-1 text-xs rounded-full">
                    {{ getStatusLabel(sale.status) }}
                  </span>
                </div>
              </div>
            </div>
            
            <div v-else class="text-center py-12 text-gray-500">
              <div class="text-5xl mb-3">📊</div>
              <p class="text-lg">Nenhuma venda ainda</p>
              <p class="text-sm mt-2">Crie seu primeiro produto para começar a vender</p>
            </div>
          </div>
        </div>

        <!-- Ações Rápidas e Produtos em Destaque -->
        <div class="space-y-6">
          <!-- Ações Rápidas -->
          <div class="bg-white rounded-lg shadow-lg p-6">
            <h3 class="text-lg font-bold text-gray-900 mb-4">Ações Rápidas</h3>
            <div class="space-y-3">
              <button 
                @click="$router.push('/produtor/produtos')" 
                class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition flex items-center justify-center"
              >
                <span class="mr-2">➕</span> Criar Produto
              </button>
              <button 
                @click="$router.push('/produtor/ofertas')" 
                class="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-4 rounded-lg transition flex items-center justify-center"
              >
                <span class="mr-2">🎯</span> Criar Oferta
              </button>
              <button 
                @click="$router.push('/produtor/financeiro')" 
                class="w-full border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-3 px-4 rounded-lg transition flex items-center justify-center"
              >
                <span class="mr-2">💳</span> Ver Financeiro
              </button>
            </div>
          </div>

          <!-- Produtos em Destaque -->
          <div class="bg-white rounded-lg shadow-lg p-6">
            <h3 class="text-lg font-bold text-gray-900 mb-4">Produtos em Destaque</h3>
            <div v-if="topProducts.length > 0" class="space-y-3">
              <div 
                v-for="product in topProducts" 
                :key="product.id" 
                class="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition"
              >
                <div v-if="product.image" class="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                  <img :src="product.image" :alt="product.name" class="w-full h-full object-cover" />
                </div>
                <div v-else class="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span class="text-2xl">📦</span>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-semibold text-sm truncate">{{ product.name }}</p>
                  <p class="text-xs text-gray-600">{{ product.salesCount || 0 }} vendas</p>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-6 text-gray-500">
              <p class="text-sm">Nenhum produto criado</p>
              <button 
                @click="$router.push('/produtor/produtos')" 
                class="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Criar primeiro produto
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Gráfico de Vendas (Placeholder) -->
      <div class="mt-8">
        <div class="bg-white rounded-lg shadow-lg p-6">
          <h3 class="text-xl font-bold text-gray-900 mb-6">Vendas dos Últimos 30 Dias</h3>
          <div class="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            <div class="text-center text-gray-500">
              <div class="text-5xl mb-3">📊</div>
              <p class="text-lg">Gráfico de vendas</p>
              <p class="text-sm mt-2">Visualização será implementada em breve</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { dashboardApi } from '@/services/api'

export default {
  name: 'DashboardHomeView',
  data() {
    return {
      metrics: {
        salesToday: 0,
        monthlyRevenue: 0,
        activeProducts: 0,
        activeStudents: 0,
      },
      recentSales: [],
      topProducts: [],
      loading: true,
    }
  },
  async mounted() {
    await this.loadDashboardData()
  },
  methods: {
    async loadDashboardData() {
      this.loading = true
      try {
        // Carregar métricas
        const { data: metrics } = await dashboardApi.getMetrics()
        this.metrics = metrics

        // Carregar vendas recentes
        const { data: sales } = await dashboardApi.getRecentSales(5)
        this.recentSales = sales

        // Carregar produtos em destaque
        const { data: products } = await dashboardApi.getTopProducts(3)
        this.topProducts = products
      } catch (error) {
        console.error('Erro ao carregar dashboard:', error)
        // Mostrar dados vazios em caso de erro
        this.metrics = {
          salesToday: 0,
          monthlyRevenue: 0,
          activeProducts: 0,
          activeStudents: 0,
        }
        this.recentSales = []
        this.topProducts = []
      } finally {
        this.loading = false
      }
    },
    
    formatMoney(value) {
      return new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value)
    },
    
    formatDateTime(date) {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(date))
    },
    
    getStatusClass(status) {
      const classes = {
        completed: 'bg-green-100 text-green-800',
        pending: 'bg-yellow-100 text-yellow-800',
        cancelled: 'bg-red-100 text-red-800',
        refunded: 'bg-gray-100 text-gray-800',
      }
      return classes[status] || 'bg-gray-100 text-gray-800'
    },
    
    getStatusLabel(status) {
      const labels = {
        completed: 'Pago',
        pending: 'Pendente',
        cancelled: 'Cancelado',
        refunded: 'Reembolsado',
      }
      return labels[status] || status
    },
  },
}
</script>

<style scoped>
.container {
  max-width: 1400px;
}
</style>
