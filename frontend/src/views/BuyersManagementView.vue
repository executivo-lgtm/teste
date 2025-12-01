<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 md:ml-64">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 md:pt-8 pb-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">
          Gerenciamento de Compradores
        </h1>
        <p class="mt-2 text-slate-600 dark:text-slate-400">
          Gerencie os usuários que compraram seus produtos
        </p>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loading" class="space-y-4">
        <div v-for="i in 5" :key="i" class="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-6 animate-pulse">
          <div class="flex items-start justify-between">
            <div class="flex-1 flex items-center gap-3">
              <div class="h-12 w-12 rounded-full bg-slate-200 dark:bg-slate-700"></div>
              <div class="flex-1">
                <div class="h-5 bg-slate-200 dark:bg-slate-700 rounded w-40 mb-2"></div>
                <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-56"></div>
              </div>
            </div>
            <div class="h-9 w-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
          </div>
          <div class="mt-4 grid grid-cols-3 gap-4">
            <div>
              <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-20 mb-2"></div>
              <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
            </div>
            <div>
              <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-2"></div>
              <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
            </div>
            <div>
              <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-28 mb-2"></div>
              <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="buyers.length === 0" class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-slate-900 dark:text-white">Nenhum comprador</h3>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Quando alguém comprar seus produtos, aparecerá aqui.
        </p>
      </div>

      <!-- Buyers List -->
      <div v-else class="space-y-4">
        <div
          v-for="buyer in buyers"
          :key="buyer.id"
          class="bg-white dark:bg-slate-800 rounded-lg shadow-sm hover:shadow-md transition-shadow p-6"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-3">
                <div class="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                  <span class="text-lg font-semibold text-blue-600 dark:text-blue-400">
                    {{ buyer.name.charAt(0).toUpperCase() }}
                  </span>
                </div>
                <div>
                  <h3 class="text-lg font-semibold text-slate-900 dark:text-white">
                    {{ buyer.name }}
                  </h3>
                  <p class="text-sm text-slate-600 dark:text-slate-400">
                    {{ buyer.email }}
                  </p>
                </div>
              </div>

              <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p class="text-xs text-slate-500 dark:text-slate-400">CPF/CNPJ</p>
                  <p class="text-sm font-medium text-slate-900 dark:text-white">
                    {{ buyer.cpfCnpj || 'Não informado' }}
                  </p>
                </div>
                <div>
                  <p class="text-xs text-slate-500 dark:text-slate-400">Telefone</p>
                  <p class="text-sm font-medium text-slate-900 dark:text-white">
                    {{ buyer.telefone || 'Não informado' }}
                  </p>
                </div>
                <div>
                  <p class="text-xs text-slate-500 dark:text-slate-400">Cadastro</p>
                  <p class="text-sm font-medium text-slate-900 dark:text-white">
                    {{ formatDate(buyer.createdAt) }}
                  </p>
                </div>
              </div>

              <div class="mt-4">
                <p class="text-xs text-slate-500 dark:text-slate-400 mb-2">Produtos com Acesso</p>
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="access in buyer.productAccess"
                    :key="access.productId"
                    class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                  >
                    {{ access.product.name }}
                  </span>
                  <span
                    v-if="buyer.productAccess.length === 0"
                    class="text-sm text-slate-500 dark:text-slate-400"
                  >
                    Nenhum produto
                  </span>
                </div>
              </div>

              <div class="mt-4 flex flex-wrap gap-2">
                <span
                  v-if="buyer.hasPassword"
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                >
                  🔑 Com senha
                </span>
                <span
                  v-else
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                >
                  ⚠️ Sem senha
                </span>
                <span
                  :class="[
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                    buyer.status
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  ]"
                >
                  {{ buyer.status ? '✓ Ativo' : '✗ Inativo' }}
                </span>
              </div>
            </div>

            <div class="ml-4 flex flex-col gap-2">
              <button
                @click="viewDetails(buyer.id)"
                class="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                Ver Detalhes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Details Modal -->
    <BuyerDetailsModal
      v-if="selectedBuyerId"
      :buyer-id="selectedBuyerId"
      @close="selectedBuyerId = null"
      @updated="loadBuyers"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BuyerDetailsModal from '../components/BuyerDetailsModal.vue'
import api from '@/services/api'

const router = useRouter()
const buyers = ref([])
const loading = ref(true)
const selectedBuyerId = ref(null)

const loadBuyers = async () => {
  try {
    loading.value = true
    console.log('🔍 Carregando compradores...')
    
    const response = await api.get('/buyers')

    console.log('📡 Response status:', response.status)
    console.log('✅ Compradores recebidos:', response.data)
    buyers.value = response.data
  } catch (error) {
    console.error('❌ Erro:', error)
    alert('Erro ao carregar compradores: ' + error.message)
  } finally {
    loading.value = false
  }
}

const viewDetails = (buyerId) => {
  selectedBuyerId.value = buyerId
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

onMounted(() => {
  loadBuyers()
})
</script>
