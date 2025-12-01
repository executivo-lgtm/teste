<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 md:ml-64">
    <div class="pt-16 md:pt-6 p-4 md:p-6">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Relatórios</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-1">Análises detalhadas do seu negócio</p>
      </div>

      <!-- Filters -->
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-4 sm:p-6 mb-8">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <div>
            <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">Produto</label>
            <select v-model="filters.product" class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-slate-700 dark:text-white">
              <option value="">Todos os produtos</option>
              <option v-for="product in products" :key="product.id" :value="product.id">{{ product.name }}</option>
            </select>
          </div>
          
          <div>
            <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">Categoria</label>
            <select v-model="filters.category" class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-slate-700 dark:text-white">
              <option value="">Todas as categorias</option>
              <option value="sales">Vendas</option>
              <option value="subscriptions">Assinaturas</option>
              <option value="contracts">Contratos</option>
              <option value="recovery">Recuperação/Devolutivas</option>
              <option value="engagement">Engajamento</option>
              <option value="affiliates">Afiliações</option>
              <option value="coproduction">Coprodução</option>
              <option value="referrals">Indicações</option>
            </select>
          </div>
          
          <div>
            <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">Período</label>
            <select v-model="filters.period" class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-slate-700 dark:text-white">
              <option value="7d">Últimos 7 dias</option>
              <option value="30d">Últimos 30 dias</option>
              <option value="90d">Últimos 90 dias</option>
              <option value="12m">Últimos 12 meses</option>
              <option value="custom">Período personalizado</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Dashboard Cards -->
      <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-6 md:mb-8">
        <!-- Skeleton Cards -->
        <div v-for="i in 4" :key="i" class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-4 sm:p-6 animate-pulse">
          <div class="flex items-center justify-between mb-3 sm:mb-4">
            <div class="w-10 h-10 sm:w-12 sm:h-12 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
          </div>
          <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-2"></div>
          <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-32 mb-4"></div>
          <div class="flex items-center justify-between">
            <div class="h-6 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
            <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
          </div>
        </div>
      </div>
      
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-6 md:mb-8">
        <div v-for="dashboard in dashboards" :key="dashboard.id" class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-4 sm:p-6 hover:shadow-xl transition-all duration-300 group">
          <div class="flex items-center justify-between mb-3 sm:mb-4">
            <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                 :class="getColorClass(dashboard.color)">
              <component :is="dashboard.icon" class="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
          </div>
          
          <h3 class="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-1 sm:mb-2">{{ dashboard.name }}</h3>
          <p class="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mb-3 sm:mb-4">{{ dashboard.description }}</p>
          
          <div class="flex items-center justify-between">
            <div class="text-xl sm:text-2xl font-bold" :class="getTextColorClass(dashboard.color)">{{ dashboard.value }}</div>
            <div class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{{ dashboard.count }} total</div>
          </div>
        </div>
      </div>

      <!-- Main Chart -->
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-4 sm:p-6 mb-8">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-6">
          <h3 class="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">{{ getChartTitle() }}</h3>
          <div class="flex flex-wrap gap-2">
            <button 
              v-for="metric in chartMetrics" 
              :key="metric.id" 
              @click="activeMetric = metric.id"
              :disabled="isLoadingChart"
              :class="[
                'px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap',
                activeMetric === metric.id
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600',
                isLoadingChart && 'opacity-50 cursor-not-allowed'
              ]">
              {{ metric.name }}
            </button>
          </div>
        </div>
        
        <div class="h-80 relative">
          <div v-if="isLoadingChart" class="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-slate-800/50 z-10">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
          <canvas ref="chartCanvas"></canvas>
        </div>
      </div>

      <!-- Quick Reports -->
      <div v-if="loading" class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
        <!-- Skeleton Top Products -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-4 sm:p-6 animate-pulse">
          <div class="h-5 bg-slate-200 dark:bg-slate-700 rounded w-48 mb-4"></div>
          <div class="space-y-3 sm:space-y-4">
            <div v-for="i in 5" :key="i" class="flex items-center justify-between p-3 sm:p-4">
              <div class="flex items-center space-x-2 sm:space-x-3 flex-1">
                <div class="w-8 h-8 sm:w-10 sm:h-10 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
                <div class="flex-1">
                  <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32 mb-2"></div>
                  <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
                </div>
              </div>
              <div class="ml-2">
                <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-20 mb-2"></div>
                <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-12"></div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Skeleton Recent Activity -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-4 sm:p-6 animate-pulse">
          <div class="h-5 bg-slate-200 dark:bg-slate-700 rounded w-40 mb-4"></div>
          <div class="space-y-3 sm:space-y-4">
            <div v-for="i in 5" :key="i" class="flex items-start space-x-2 sm:space-x-3">
              <div class="w-7 h-7 sm:w-8 sm:h-8 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
              <div class="flex-1">
                <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full mb-2"></div>
                <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-24"></div>
              </div>
              <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
            </div>
          </div>
        </div>
      </div>
      
      <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
        <!-- Top Products -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-4 sm:p-6">
          <h3 class="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white mb-3 sm:mb-4">Produtos Mais Vendidos</h3>
          <div class="space-y-3 sm:space-y-4">
            <div v-for="product in topProducts" :key="product.id" class="flex items-center justify-between p-3 sm:p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <div class="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                <div class="w-8 h-8 sm:w-10 sm:h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span class="text-purple-600 font-medium text-xs sm:text-sm">{{ product.name.charAt(0) }}</span>
                </div>
                <div class="min-w-0 flex-1">
                  <div class="font-medium text-slate-900 dark:text-white text-sm sm:text-base truncate">{{ product.name }}</div>
                  <div class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{{ product.sales }} vendas</div>
                </div>
              </div>
              <div class="text-right ml-2 flex-shrink-0">
                <div class="font-semibold text-slate-900 dark:text-white text-sm sm:text-base">R$ {{ formatCurrency(product.revenue) }}</div>
                <div class="text-xs sm:text-sm text-green-600">+{{ product.growth }}%</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-4 sm:p-6">
          <h3 class="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white mb-3 sm:mb-4">Atividade Recente</h3>
          <div class="space-y-3 sm:space-y-4">
            <div v-for="activity in recentActivity" :key="activity.id" class="flex items-start space-x-2 sm:space-x-3">
              <div class="w-7 h-7 sm:w-8 sm:h-8 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center flex-shrink-0">
                <component :is="activity.icon" class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600 dark:text-slate-400" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-xs sm:text-sm text-slate-900 dark:text-white">{{ activity.description }}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400">{{ formatDate(activity.date) }}</p>
              </div>
              <div class="text-xs sm:text-sm font-medium text-slate-900 dark:text-white flex-shrink-0">
                {{ activity.value }}
              </div>
            </div>
          </div>
        </div>
      </div>


    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { 
  ArrowRightIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  DocumentChartBarIcon,
  ArrowTrendingUpIcon as TrendingUpIcon,
  ShoppingCartIcon
} from '@heroicons/vue/24/outline'
import { Chart, registerables } from 'chart.js'
import api from '@/services/api'

Chart.register(...registerables)

const products = ref([])
const topProducts = ref([])
const recentActivity = ref([])
const chartCanvas = ref(null)
const chart = ref(null)
const activeMetric = ref('sales')
const isLoadingChart = ref(false)
const chartData = ref(null) // Armazena os dados do gráfico
let chartAbortController = null
let renderTimeout = null
const loading = ref(true) // Estado de loading geral

const filters = ref({
  product: '',
  category: '',
  period: '30d'
})

const dashboards = ref([
  {
    id: 'sales',
    name: 'Vendas',
    description: 'Receitas e transações',
    icon: CurrencyDollarIcon,
    value: 'R$ 0',
    count: 0,
    color: 'purple'
  },
  {
    id: 'subscriptions',
    name: 'Assinaturas',
    description: 'Receitas recorrentes',
    icon: DocumentChartBarIcon,
    value: 'R$ 0',
    count: 0,
    color: 'blue'
  },
  {
    id: 'affiliates',
    name: 'Afiliados',
    description: 'Indicados ativos',
    icon: UserGroupIcon,
    value: '0',
    count: 0,
    color: 'green'
  },
  {
    id: 'engagement',
    name: 'Compradores',
    description: 'Clientes únicos',
    icon: ChartBarIcon,
    value: '0',
    count: 0,
    color: 'orange'
  }
])

const chartMetrics = ref([
  { id: 'sales', name: 'Vendas' },
  { id: 'revenue', name: 'Receita' },
  { id: 'users', name: 'Usuários' },
  { id: 'conversion', name: 'Conversão' }
])

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('pt-BR')
}

const loadData = async () => {
  try {
    loading.value = true
    const [productsRes, topProductsRes, activityRes, overviewRes] = await Promise.all([
      api.get('/products'),
      api.get('/reports/top-products'),
      api.get('/reports/recent-activity'),
      api.get('/reports/overview')
    ])
    
    products.value = productsRes.data
    topProducts.value = topProductsRes.data
    recentActivity.value = activityRes.data
    
    // Atualiza dashboards com dados reais
    dashboards.value[0].value = `R$ ${formatCurrency(overviewRes.data.sales.value)}`
    dashboards.value[0].count = overviewRes.data.sales.count
    
    dashboards.value[1].value = `R$ ${formatCurrency(overviewRes.data.subscriptions.value)}`
    dashboards.value[1].count = overviewRes.data.subscriptions.count
    
    dashboards.value[2].value = overviewRes.data.affiliates.value.toString()
    dashboards.value[2].count = overviewRes.data.affiliates.count
    
    dashboards.value[3].value = overviewRes.data.engagement.value.toString()
    dashboards.value[3].count = overviewRes.data.engagement.count
  } catch (error) {
    console.error('Erro ao carregar dados:', error)
  } finally {
    loading.value = false
  }
}

const loadChartData = async () => {
  // Aguarda o canvas estar disponível
  await nextTick()
  
  if (!chartCanvas.value) {
    console.warn('Canvas não disponível ainda')
    return
  }
  
  // Cancela requisição anterior se existir
  if (chartAbortController) {
    chartAbortController.abort()
  }
  
  // Cria novo AbortController para esta requisição
  chartAbortController = new AbortController()
  
  try {
    isLoadingChart.value = true
    
    // Monta query params com os filtros
    const params = new URLSearchParams()
    params.append('period', filters.value.period)
    if (filters.value.product) params.append('product', filters.value.product)
    if (filters.value.category) params.append('category', filters.value.category)
    
    const { data } = await api.get(`/reports/chart-data?${params.toString()}`, {
      signal: chartAbortController.signal
    })
    
    if (!data || data.length === 0) {
      console.warn('Nenhum dado retornado para o gráfico')
      chartData.value = null
      return
    }
    
    // Armazena os dados
    chartData.value = data
    
    // Renderiza o gráfico
    renderChart()
  } catch (error) {
    // Ignora erros de requisições canceladas
    if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
      console.log('Requisição de gráfico cancelada')
      return
    }
    console.error('Erro ao carregar dados do gráfico:', error)
  } finally {
    isLoadingChart.value = false
  }
}

const renderChart = async () => {
  try {
    // Validações robustas
    if (!chartCanvas.value || !chartData.value) {
      console.warn('Canvas ou dados não disponíveis')
      return
    }
    
    // Destrói gráfico anterior se existir
    if (chart.value) {
      try {
        chart.value.destroy()
      } catch (e) {
        console.warn('Erro ao destruir gráfico anterior:', e)
      }
      chart.value = null
    }
    
    // Aguarda o DOM estar pronto
    await nextTick()
    
    // Verifica novamente se o canvas ainda existe
    if (!chartCanvas.value) {
      console.warn('Canvas foi removido do DOM')
      return
    }
    
    const ctx = chartCanvas.value.getContext('2d')
    if (!ctx) {
      console.error('Não foi possível obter contexto do canvas')
      return
    }
    
    const metricData = {
      sales: chartData.value.map(d => d.sales || 0),
      revenue: chartData.value.map(d => d.revenue || 0),
      users: chartData.value.map(d => d.users || 0),
      conversion: chartData.value.map(d => d.conversion || 0)
    }
    
    // Define labels e cores baseado na métrica ativa
    const metricConfig = {
      sales: { label: 'Vendas', color: 'rgb(147, 51, 234)' },
      revenue: { label: 'Receita (R$)', color: 'rgb(59, 130, 246)' },
      users: { label: 'Usuários', color: 'rgb(34, 197, 94)' },
      conversion: { label: 'Taxa de Conversão (%)', color: 'rgb(249, 115, 22)' }
    }
    
    const config = metricConfig[activeMetric.value]
    
    chart.value = new Chart(ctx, {
      type: 'line',
      data: {
        labels: chartData.value.map(d => d.month),
        datasets: [{
          label: config.label,
          data: metricData[activeMetric.value],
          borderColor: config.color,
          backgroundColor: config.color.replace('rgb', 'rgba').replace(')', ', 0.1)'),
          tension: 0.4,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 300 // Animação mais rápida
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                let label = config.label + ': '
                if (activeMetric.value === 'revenue') {
                  label += 'R$ ' + context.parsed.y.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
                } else if (activeMetric.value === 'conversion') {
                  label += context.parsed.y.toFixed(2) + '%'
                } else {
                  label += context.parsed.y
                }
                return label
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(148, 163, 184, 0.1)'
            },
            ticks: {
              callback: function(value) {
                if (activeMetric.value === 'revenue') {
                  return 'R$ ' + value.toLocaleString('pt-BR')
                } else if (activeMetric.value === 'conversion') {
                  return value + '%'
                }
                return value
              }
            }
          },
          x: {
            grid: {
              color: 'rgba(148, 163, 184, 0.1)'
            }
          }
        }
      }
    })
  } catch (error) {
    console.error('Erro ao renderizar gráfico:', error)
    // Limpa o gráfico em caso de erro
    if (chart.value) {
      try {
        chart.value.destroy()
      } catch (e) {
        // Ignora erros ao destruir
      }
      chart.value = null
    }
  }
}

const getChartTitle = () => {
  const periodLabels = {
    '7d': 'Últimos 7 Dias',
    '30d': 'Últimos 30 Dias',
    '90d': 'Últimos 90 Dias',
    '12m': 'Últimos 12 Meses',
    'custom': 'Período Personalizado'
  }
  return `Evolução - ${periodLabels[filters.value.period] || 'Últimos 12 Meses'}`
}

const getColorClass = (color) => {
  const colors = {
    purple: 'bg-gradient-to-r from-purple-500 to-purple-600',
    blue: 'bg-gradient-to-r from-blue-500 to-blue-600',
    green: 'bg-gradient-to-r from-green-500 to-green-600',
    orange: 'bg-gradient-to-r from-orange-500 to-orange-600'
  }
  return colors[color] || colors.purple
}

const getTextColorClass = (color) => {
  const colors = {
    purple: 'text-purple-600 dark:text-purple-400',
    blue: 'text-blue-600 dark:text-blue-400',
    green: 'text-green-600 dark:text-green-400',
    orange: 'text-orange-600 dark:text-orange-400'
  }
  return colors[color] || colors.purple
}

// Watchers para atualizar gráfico quando filtros ou métrica mudarem
watch(activeMetric, () => {
  // Cancela renderização pendente
  if (renderTimeout) {
    clearTimeout(renderTimeout)
  }
  
  // Agenda nova renderização com pequeno delay
  renderTimeout = setTimeout(async () => {
    await nextTick()
    renderChart()
  }, 50) // 50ms de debounce
})

watch(filters, async () => {
  // Quando muda os filtros, recarrega dados do overview e do gráfico
  await loadData()
  await nextTick()
  await loadChartData()
}, { deep: true })

onMounted(async () => {
  await loadData()
  await nextTick()
  await loadChartData()
})

onBeforeUnmount(() => {
  // Limpa timeouts
  if (renderTimeout) {
    clearTimeout(renderTimeout)
  }
  
  // Cancela requisições pendentes
  if (chartAbortController) {
    chartAbortController.abort()
  }
  
  // Destrói o gráfico
  if (chart.value) {
    try {
      chart.value.destroy()
    } catch (e) {
      console.warn('Erro ao destruir gráfico no unmount:', e)
    }
    chart.value = null
  }
})
</script>