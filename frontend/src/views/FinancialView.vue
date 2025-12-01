<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 md:ml-64">
    <div class="container mx-auto px-4 pt-16 md:pt-8 pb-8">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Financeiro</h1>
      <p class="text-gray-600 mt-2">Gerencie seu saldo e saques</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Cards de Saldo -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <!-- Saldo Disponível -->
        <div class="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <p class="text-sm opacity-90 mb-2">Saldo Disponível</p>
          <p class="text-3xl font-bold">R$ {{ formatMoney(balance.available || 0) }}</p>
          <button 
            @click="showWithdrawalModal = true"
            class="mt-4 bg-white text-green-600 px-4 py-2 rounded-lg font-medium hover:bg-green-50 transition w-full"
          >
            Solicitar Saque
          </button>
        </div>

        <!-- Saldo Pendente -->
        <div class="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg shadow-lg p-6 text-white">
          <p class="text-sm opacity-90 mb-2">Saldo Pendente</p>
          <p class="text-3xl font-bold">R$ {{ formatMoney(balance.pending || 0) }}</p>
          <p class="text-xs opacity-75 mt-4">Aguardando confirmação</p>
        </div>

        <!-- Total de Vendas -->
        <div class="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <p class="text-sm opacity-90 mb-2">Total de Vendas</p>
          <p class="text-3xl font-bold">R$ {{ formatMoney(balance.totalSales || 0) }}</p>
          <p class="text-xs opacity-75 mt-4">Todas as vendas confirmadas</p>
        </div>
      </div>

      <!-- Tabs -->
      <div class="bg-white rounded-lg shadow-lg">
        <div class="border-b border-gray-200">
          <nav class="flex -mb-px">
            <button
              @click="activeTab = 'transactions'"
              :class="[
                'px-6 py-4 text-sm font-medium border-b-2 transition',
                activeTab === 'transactions'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              ]"
            >
              Transações
            </button>
            <button
              @click="activeTab = 'withdrawals'"
              :class="[
                'px-6 py-4 text-sm font-medium border-b-2 transition',
                activeTab === 'withdrawals'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              ]"
            >
              Saques
            </button>
          </nav>
        </div>

        <!-- Tab Content -->
        <div class="p-6">
          <!-- Transações -->
          <div v-if="activeTab === 'transactions'">
            <div v-if="transactions.length > 0" class="space-y-3">
              <div
                v-for="transaction in transactions"
                :key="transaction.id"
                class="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <p class="font-semibold text-gray-900">{{ transaction.reference }}</p>
                  <p class="text-sm text-gray-600">{{ formatDateTime(transaction.date) }}</p>
                </div>
                <div class="text-right">
                  <p class="font-bold text-gray-900">R$ {{ formatMoney(transaction.amount) }}</p>
                  <span :class="getStatusClass(transaction.status)" class="px-2 py-1 text-xs rounded-full">
                    {{ getStatusLabel(transaction.status) }}
                  </span>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-12 text-gray-500">
              <div class="text-5xl mb-3">📊</div>
              <p>Nenhuma transação encontrada</p>
            </div>
          </div>

          <!-- Saques -->
          <div v-if="activeTab === 'withdrawals'">
            <div v-if="withdrawals.length > 0" class="space-y-3">
              <div
                v-for="withdrawal in withdrawals"
                :key="withdrawal.id"
                class="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <p class="font-semibold text-gray-900">Saque #{{ withdrawal.id }}</p>
                  <p class="text-sm text-gray-600">{{ formatDateTime(withdrawal.createdAt) }}</p>
                  <p class="text-xs text-gray-500">PIX: {{ withdrawal.pixKey }}</p>
                </div>
                <div class="text-right">
                  <p class="font-bold text-gray-900">R$ {{ formatMoney(withdrawal.amount) }}</p>
                  <p class="text-xs text-gray-600">Líquido: R$ {{ formatMoney(withdrawal.netAmount) }}</p>
                  <span :class="getWithdrawalStatusClass(withdrawal.status)" class="px-2 py-1 text-xs rounded-full mt-1 inline-block">
                    {{ getWithdrawalStatusLabel(withdrawal.status) }}
                  </span>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-12 text-gray-500">
              <div class="text-5xl mb-3">💸</div>
              <p>Nenhum saque solicitado</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de Saque -->
    <div v-if="showWithdrawalModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h3 class="text-xl font-bold text-gray-900 mb-4">Solicitar Saque</h3>
        
        <form @submit.prevent="submitWithdrawal">
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">Valor do Saque</label>
            <input
              v-model="withdrawalForm.amount"
              type="number"
              step="0.01"
              min="10"
              :max="balance.available"
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0.00"
            />
            <p class="text-xs text-gray-500 mt-1">Disponível: R$ {{ formatMoney(balance.available || 0) }}</p>
          </div>

          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">Chave PIX</label>
            <input
              v-model="withdrawalForm.pixKey"
              type="text"
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Digite sua chave PIX"
            />
          </div>

          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">Tipo de Chave</label>
            <select
              v-model="withdrawalForm.pixKeyType"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="cpf">CPF</option>
              <option value="email">Email</option>
              <option value="phone">Telefone</option>
              <option value="random">Chave Aleatória</option>
            </select>
          </div>

          <div class="flex space-x-3">
            <button
              type="button"
              @click="showWithdrawalModal = false"
              class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="submitting"
              class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {{ submitting ? 'Processando...' : 'Solicitar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { financialApi } from '@/services/api'

export default {
  name: 'FinancialView',
  data() {
    return {
      balance: {
        available: 0,
        pending: 0,
        totalSales: 0,
      },
      transactions: [],
      withdrawals: [],
      activeTab: 'transactions',
      showWithdrawalModal: false,
      withdrawalForm: {
        amount: '',
        pixKey: '',
        pixKeyType: 'cpf',
      },
      loading: true,
      submitting: false,
    }
  },
  async mounted() {
    await this.loadFinancialData()
  },
  methods: {
    async loadFinancialData() {
      this.loading = true
      try {
        // Carregar saldo
        const { data: balance } = await financialApi.getBalance()
        this.balance = balance

        // Carregar transações
        const { data: transactions } = await financialApi.getTransactions()
        this.transactions = transactions

        // Carregar saques
        const { data: withdrawals } = await financialApi.getWithdrawals()
        this.withdrawals = withdrawals
      } catch (error) {
        console.error('Erro ao carregar dados financeiros:', error)
      } finally {
        this.loading = false
      }
    },

    async submitWithdrawal() {
      this.submitting = true
      try {
        await financialApi.requestWithdrawal({
          amount: parseFloat(this.withdrawalForm.amount),
          pixKey: this.withdrawalForm.pixKey,
          pixKeyType: this.withdrawalForm.pixKeyType,
        })

        alert('Saque solicitado com sucesso!')
        this.showWithdrawalModal = false
        this.withdrawalForm = { amount: '', pixKey: '', pixKeyType: 'cpf' }
        await this.loadFinancialData()
      } catch (error) {
        console.error('Erro ao solicitar saque:', error)
        alert('Erro ao solicitar saque. Verifique os dados e tente novamente.')
      } finally {
        this.submitting = false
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
        0: 'bg-yellow-100 text-yellow-800',
        1: 'bg-green-100 text-green-800',
        2: 'bg-red-100 text-red-800',
      }
      return classes[status] || 'bg-gray-100 text-gray-800'
    },

    getStatusLabel(status) {
      const labels = {
        0: 'Pendente',
        1: 'Aprovado',
        2: 'Rejeitado',
      }
      return labels[status] || 'Desconhecido'
    },

    getWithdrawalStatusClass(status) {
      const classes = {
        pending: 'bg-yellow-100 text-yellow-800',
        approved: 'bg-green-100 text-green-800',
        rejected: 'bg-red-100 text-red-800',
      }
      return classes[status] || 'bg-gray-100 text-gray-800'
    },

    getWithdrawalStatusLabel(status) {
      const labels = {
        pending: 'Pendente',
        approved: 'Aprovado',
        rejected: 'Rejeitado',
      }
      return labels[status] || status
    },
  },
}
</script>

<style scoped>
.container {
  max-width: 1200px;
}
</style>
