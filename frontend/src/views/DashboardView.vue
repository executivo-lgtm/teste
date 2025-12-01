<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 md:ml-64">
    <div class="pt-16 md:pt-6 p-4 md:p-6">
      <!-- Welcome Header -->
      <div class="mb-6 md:mb-8">
        <h2 class="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">Bem-vindo de volta, {{ authStore.user?.name }}!</h2>
        <p class="text-slate-600 dark:text-slate-400 mt-1 text-sm md:text-base">Aqui está um resumo da sua conta</p>
      </div>

    <!-- Stats Cards -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
      <!-- Skeleton Cards -->
      <div v-for="i in 4" :key="i" class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-6 animate-pulse">
        <div class="flex items-center">
          <div class="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
          <div class="ml-4 flex-1">
            <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-2"></div>
            <div class="h-6 bg-slate-200 dark:bg-slate-700 rounded w-32"></div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-6 hover:shadow-md transition-shadow group">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <div class="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <BanknotesIcon class="w-6 h-6 text-white" />
            </div>
          </div>
          <div class="ml-4">
            <p class="text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400">Saldo Disponível</p>
            <p class="text-lg md:text-2xl font-bold text-slate-900 dark:text-white">{{ formatCurrency(stats.balance) }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-6 hover:shadow-md transition-shadow group">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <div class="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <ArrowDownIcon class="w-6 h-6 text-white" />
            </div>
          </div>
          <div class="ml-4">
            <p class="text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400">Recebido Hoje</p>
            <p class="text-lg md:text-2xl font-bold text-slate-900 dark:text-white">{{ formatCurrency(stats.todayReceived) }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-6 hover:shadow-md transition-shadow group">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <div class="w-12 h-12 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <ArrowUpIcon class="w-6 h-6 text-white" />
            </div>
          </div>
          <div class="ml-4">
            <p class="text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400">Sacado Hoje</p>
            <p class="text-lg md:text-2xl font-bold text-slate-900 dark:text-white">{{ formatCurrency(stats.todayWithdrawn) }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-6 hover:shadow-md transition-shadow group">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <div class="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <ShoppingCartIcon class="w-6 h-6 text-white" />
            </div>
          </div>
          <div class="ml-4">
            <p class="text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400">Vendas do Mês</p>
            <p class="text-lg md:text-2xl font-bold text-slate-900 dark:text-white">{{ stats.monthSales }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div v-if="loading" class="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-6 md:mb-8">
      <!-- Skeleton Quick Actions -->
      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-6 animate-pulse">
        <div class="h-5 bg-slate-200 dark:bg-slate-700 rounded w-32 mb-4"></div>
        <div class="space-y-3">
          <div v-for="i in 4" :key="i" class="flex items-center p-3">
            <div class="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
            <div class="ml-3 flex-1">
              <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-2"></div>
              <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-32"></div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Skeleton Transactions -->
      <div class="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-6 animate-pulse">
        <div class="flex items-center justify-between mb-4">
          <div class="h-5 bg-slate-200 dark:bg-slate-700 rounded w-40"></div>
          <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
        </div>
        <div class="space-y-3">
          <div v-for="i in 5" :key="i" class="flex items-center justify-between p-3">
            <div class="flex items-center flex-1">
              <div class="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
              <div class="ml-3 flex-1">
                <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32 mb-2"></div>
                <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-24"></div>
              </div>
            </div>
            <div class="ml-4">
              <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-20 mb-2"></div>
              <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-6 md:mb-8">
      <!-- Quick Actions Card -->
      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-6">
        <h3 class="text-base md:text-lg font-semibold text-slate-900 dark:text-white mb-4">Ações Rápidas</h3>
        <div class="space-y-3">
          <router-link 
            to="/deposit" 
            class="flex items-center p-3 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors group"
          >
            <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition-colors">
              <PlusIcon class="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div class="ml-3">
              <p class="font-medium text-slate-900 dark:text-white text-sm md:text-base">Novo Depósito</p>
              <p class="text-xs md:text-sm text-slate-500 dark:text-slate-400">Receber pagamento PIX</p>
            </div>
          </router-link>

          <router-link 
            to="/withdraw" 
            class="flex items-center p-3 rounded-xl hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition-colors group"
          >
            <div class="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center group-hover:bg-yellow-200 dark:group-hover:bg-yellow-900/50 transition-colors">
              <MinusIcon class="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div class="ml-3">
              <p class="font-medium text-slate-900 dark:text-white text-sm md:text-base">Novo Saque</p>
              <p class="text-xs md:text-sm text-slate-500 dark:text-slate-400">Sacar para sua conta</p>
            </div>
          </router-link>

          <router-link 
            to="/products" 
            class="flex items-center p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors group"
          >
            <div class="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center group-hover:bg-slate-200 dark:group-hover:bg-slate-600 transition-colors">
              <DocumentPlusIcon class="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </div>
            <div class="ml-3">
              <p class="font-medium text-slate-900 dark:text-white text-sm md:text-base">Novo Produto</p>
              <p class="text-xs md:text-sm text-slate-500 dark:text-slate-400">Criar produto para venda</p>
            </div>
          </router-link>

          <router-link 
            to="/affiliate-market" 
            class="flex items-center p-3 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors group"
          >
            <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition-colors">
              <ShareIcon class="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div class="ml-3">
              <p class="font-medium text-slate-900 dark:text-white text-sm md:text-base">Mercado de Afiliação</p>
              <p class="text-xs md:text-sm text-slate-500 dark:text-slate-400">Encontrar produtos para afiliar</p>
            </div>
          </router-link>
        </div>
      </div>

      <!-- Recent Transactions -->
      <div class="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base md:text-lg font-semibold text-slate-900 dark:text-white">Transações Recentes</h3>
          <router-link 
            to="/transactions" 
            class="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 text-sm font-medium"
          >
            Ver todas
          </router-link>
        </div>
        
        <div class="space-y-3">
          <div 
            v-for="transaction in recentTransactions" 
            :key="transaction.id"
            class="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
          >
            <div class="flex items-center">
              <div class="w-10 h-10 rounded-lg flex items-center justify-center"
                   :class="transaction.type === 'deposit' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-yellow-100 dark:bg-yellow-900/30'">
                <ArrowDownIcon v-if="transaction.type === 'deposit'" class="w-5 h-5 text-green-600 dark:text-green-400" />
                <ArrowUpIcon v-else class="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div class="ml-3">
                <p class="font-medium text-slate-900 dark:text-white text-sm md:text-base">{{ transaction.description }}</p>
                <p class="text-xs md:text-sm text-slate-500 dark:text-slate-400">{{ formatDate(transaction.createdAt) }}</p>
              </div>
            </div>
            <div class="text-right">
              <p class="font-semibold text-sm md:text-base" 
                 :class="transaction.type === 'deposit' ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'">
                {{ transaction.type === 'deposit' ? '+' : '-' }}{{ formatCurrency(transaction.amount) }}
              </p>
              <StatusBadge :status="transaction.status" :type="transaction.type" />
            </div>
          </div>
          
          <div v-if="recentTransactions.length === 0" class="text-center py-8">
            <div class="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <DocumentIcon class="w-8 h-8 text-slate-400" />
            </div>
            <p class="text-slate-500 dark:text-slate-400">Nenhuma transação encontrada</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
      <!-- Revenue Chart -->
      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-6">
        <h3 class="text-base md:text-lg font-semibold text-slate-900 dark:text-white mb-4">Receita dos Últimos 7 Dias</h3>
        <div ref="chartRef" class="h-64"></div>
      </div>

      <!-- Payment Methods -->
      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-6">
        <h3 class="text-base md:text-lg font-semibold text-slate-900 dark:text-white mb-4">Métodos de Pagamento</h3>
        <div v-if="paymentMethods.length > 0" class="space-y-4">
          <div 
            v-for="method in paymentMethods" 
            :key="method.method"
            class="flex items-center justify-between"
          >
            <div class="flex items-center">
              <div class="w-8 h-8 rounded-lg flex items-center justify-center"
                   :class="getMethodColor(method.method).bg">
                <span v-if="method.method === 'pix'" class="text-xs font-bold" :class="getMethodColor(method.method).text">PIX</span>
                <CreditCardIcon v-else class="w-4 h-4" :class="getMethodColor(method.method).text" />
              </div>
              <span class="ml-3 text-slate-900 dark:text-white text-sm md:text-base">{{ getMethodName(method.method) }}</span>
            </div>
            <div class="flex items-center">
              <div class="w-32 bg-slate-200 dark:bg-slate-600 rounded-full h-2 mr-3">
                <div class="h-2 rounded-full" :class="getMethodColor(method.method).bar" :style="`width: ${method.percentage}%`"></div>
              </div>
              <span class="text-sm text-slate-600 dark:text-slate-400">{{ method.percentage }}%</span>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-8">
          <p class="text-slate-500 dark:text-slate-400">Nenhuma venda registrada ainda</p>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed, nextTick } from 'vue'
import { useAuthStore } from '../stores/auth'
import { formatCurrency, formatDate } from '../services/api'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge.vue'
import * as echarts from 'echarts'
import {
  BanknotesIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  ShoppingCartIcon,
  PlusIcon,
  MinusIcon,
  DocumentPlusIcon,
  DocumentIcon,
  CreditCardIcon,
  ShareIcon
} from '@heroicons/vue/24/outline'

export default {
  name: 'DashboardView',
  components: {
    StatusBadge,
    BanknotesIcon,
    ArrowDownIcon,
    ArrowUpIcon,
    ShoppingCartIcon,
    PlusIcon,
    MinusIcon,
    DocumentPlusIcon,
    DocumentIcon,
    CreditCardIcon,
    ShareIcon
  },
  setup() {
    const authStore = useAuthStore()
    const stats = ref({
      balance: 0,
      todayReceived: 0,
      todayWithdrawn: 0,
      monthSales: 0
    })
    const recentTransactions = ref([])
    const paymentMethods = ref([])
    const chartRef = ref(null)
    const loading = ref(false)
    let chartInstance = null

    const initChart = async () => {
      try {
        const { data } = await api.get('/dashboard/chart-data')
        
        await nextTick()
        
        if (!chartRef.value) return
        
        // Inicializa o gráfico
        chartInstance = echarts.init(chartRef.value)
        
        const option = {
          tooltip: {
            trigger: 'axis',
            formatter: (params) => {
              const date = new Date(params[0].axisValue).toLocaleDateString('pt-BR')
              return `${date}<br/>Receita: R$ ${params[0].value.toFixed(2)}`
            }
          },
          xAxis: {
            type: 'category',
            data: data.days.map(d => d.date),
            axisLabel: {
              formatter: (value) => {
                const date = new Date(value)
                return `${date.getDate()}/${date.getMonth() + 1}`
              }
            }
          },
          yAxis: {
            type: 'value',
            axisLabel: {
              formatter: (value) => `R$ ${value.toFixed(0)}`
            }
          },
          series: [{
            data: data.days.map(d => d.revenue),
            type: 'line',
            smooth: true,
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [{
                  offset: 0,
                  color: 'rgba(147, 51, 234, 0.3)'
                }, {
                  offset: 1,
                  color: 'rgba(147, 51, 234, 0.05)'
                }]
              }
            },
            lineStyle: {
              color: '#9333ea',
              width: 2
            },
            itemStyle: {
              color: '#9333ea'
            }
          }],
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: '3%',
            containLabel: true
          }
        }
        
        chartInstance.setOption(option)
        
        // Responsivo
        window.addEventListener('resize', () => {
          chartInstance?.resize()
        })
      } catch (error) {
        console.error('Erro ao carregar dados do gráfico:', error)
      }
    }

    const fetchPaymentMethods = async () => {
      try {
        const { data } = await api.get('/dashboard/payment-methods')
        paymentMethods.value = data
      } catch (error) {
        console.error('Erro ao carregar métodos de pagamento:', error)
      }
    }

    const getMethodName = (method) => {
      const names = {
        pix: 'PIX',
        credit_card: 'Cartão de Crédito',
        boleto: 'Boleto'
      }
      return names[method] || method
    }

    const getMethodColor = (method) => {
      const colors = {
        pix: {
          bg: 'bg-purple-100 dark:bg-purple-900/30',
          text: 'text-purple-600 dark:text-purple-400',
          bar: 'bg-purple-600'
        },
        credit_card: {
          bg: 'bg-green-100 dark:bg-green-900/30',
          text: 'text-green-600 dark:text-green-400',
          bar: 'bg-green-600'
        },
        boleto: {
          bg: 'bg-yellow-100 dark:bg-yellow-900/30',
          text: 'text-yellow-600 dark:text-yellow-400',
          bar: 'bg-yellow-600'
        }
      }
      return colors[method] || colors.pix
    }

    const fetchDashboardData = async () => {
      loading.value = true
      try {
        // Fetch stats e vendas recentes
        const [statsResponse, salesResponse] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/recent-sales')
        ])
        
        stats.value = statsResponse.data
        recentTransactions.value = salesResponse.data || []
        
        // Atualiza saldo do usuário no store
        if (authStore.user) {
          authStore.user.saldo = statsResponse.data.balance
        }

        // Carrega gráfico e métodos de pagamento
        await Promise.all([
          initChart(),
          fetchPaymentMethods()
        ])
      } catch (error) {
        console.error('Erro ao carregar dados do dashboard:', error)
        // Define valores padrão em caso de erro
        stats.value = {
          balance: authStore.user?.saldo || 0,
          todayReceived: 0,
          todayWithdrawn: 0,
          monthSales: 0
        }
      } finally {
        loading.value = false
      }
    }

    onMounted(() => {
      fetchDashboardData()
    })

    return {
      authStore,
      stats,
      recentTransactions,
      paymentMethods,
      chartRef,
      loading,
      formatCurrency,
      formatDate,
      getMethodName,
      getMethodColor
    }
  }
}
</script>