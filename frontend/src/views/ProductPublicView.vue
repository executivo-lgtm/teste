<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
    <div class="max-w-4xl mx-auto px-4 py-8">
      <div v-if="loading" class="text-center py-16">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
        <p class="text-slate-600 dark:text-slate-400 mt-4">Carregando produto...</p>
      </div>

      <div v-else-if="product" class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <!-- Product Header -->
        <div class="relative">
          <div v-if="!product.image" class="w-full h-64 md:h-80 bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
            <span class="text-white font-bold text-4xl">{{ product.name.charAt(0) }}</span>
          </div>
          <img v-else :src="product.image" :alt="product.name" class="w-full h-64 md:h-80 object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
          <div class="absolute bottom-6 left-6 text-white">
            <span class="bg-purple-600 px-3 py-1 rounded-full text-sm font-medium">{{ product.category }}</span>
            <h1 class="text-3xl md:text-4xl font-bold mt-2">{{ product.name }}</h1>
          </div>
        </div>

        <!-- Product Content -->
        <div class="p-6 md:p-8">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Product Info -->
            <div class="lg:col-span-2">
              <h2 class="text-2xl font-bold text-slate-900 dark:text-white mb-4">Sobre o Produto</h2>
              <p class="text-slate-600 dark:text-slate-400 leading-relaxed mb-6">{{ product.description }}</p>
              
              <!-- Features -->
              <div class="space-y-3">
                <div class="flex items-center">
                  <CheckCircleIcon class="w-5 h-5 text-green-600 mr-3" />
                  <span class="text-slate-700 dark:text-slate-300">Acesso imediato após pagamento</span>
                </div>
                <div class="flex items-center">
                  <CheckCircleIcon class="w-5 h-5 text-green-600 mr-3" />
                  <span class="text-slate-700 dark:text-slate-300">Suporte especializado</span>
                </div>
                <div class="flex items-center">
                  <CheckCircleIcon class="w-5 h-5 text-green-600 mr-3" />
                  <span class="text-slate-700 dark:text-slate-300">Garantia de satisfação</span>
                </div>
              </div>
            </div>

            <!-- Purchase Card -->
            <div class="lg:col-span-1">
              <div class="bg-slate-50 dark:bg-slate-700 rounded-xl p-6 sticky top-6">
                <div class="text-center mb-6">
                  <div class="text-3xl font-bold text-purple-600 mb-2">R$ {{ formatCurrency(product.price) }}</div>
                  <p class="text-slate-600 dark:text-slate-400">Pagamento único</p>
                </div>

                <button 
                  @click="openCheckout"
                  class="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-6 rounded-lg font-semibold text-lg transition-colors mb-4"
                >
                  Comprar Agora
                </button>

                <div class="text-center">
                  <p class="text-xs text-slate-500 dark:text-slate-400">Pagamento seguro via PIX</p>
                </div>

                <!-- Seller Info -->
                <div class="border-t border-slate-200 dark:border-slate-600 pt-4 mt-6">
                  <p class="text-sm text-slate-600 dark:text-slate-400 mb-2">Vendido por:</p>
                  <div class="flex items-center">
                    <div class="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                      <span class="text-white text-sm font-medium">{{ seller?.name?.charAt(0) }}</span>
                    </div>
                    <span class="ml-2 font-medium text-slate-900 dark:text-white">{{ seller?.name }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-16">
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">Produto não encontrado</h1>
        <p class="text-slate-600 dark:text-slate-400">O produto que você está procurando não existe ou foi removido.</p>
      </div>
    </div>

    <!-- Checkout Modal -->
    <CheckoutModal
      :show="showCheckoutModal"
      :product="product"
      @close="showCheckoutModal = false"
      @success="handleCheckoutSuccess"
    />

    <!-- PIX Payment Modal -->
    <PixPaymentModal
      :show="showPixModal"
      :pix-data="pixData"
      :order-id="orderId"
      :error="pixError"
      @close="showPixModal = false"
      @payment-confirmed="handlePaymentConfirmed"
    />

    <!-- Success Toast -->
    <Teleport to="body">
      <div v-if="showSuccessToast" class="fixed top-4 right-4 z-50">
        <div class="flex items-center p-4 rounded-xl shadow-lg backdrop-blur-sm border bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200">
          <CheckCircleIcon class="w-5 h-5 mr-3" />
          <div class="flex-1">
            <p class="font-medium">Pagamento confirmado!</p>
            <p class="text-sm opacity-90">Acesso liberado ao produto.</p>
          </div>
          <button @click="showSuccessToast = false" class="ml-3 opacity-70 hover:opacity-100">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted, Teleport } from 'vue'
import { useRoute } from 'vue-router'
import { CheckCircleIcon } from '@heroicons/vue/24/outline'
import api, { checkoutApi, handleApiError } from '@/services/api'
import CheckoutModal from '@/components/CheckoutModal.vue'
import PixPaymentModal from '@/components/PixPaymentModal.vue'

const route = useRoute()
const product = ref(null)
const seller = ref(null)
const loading = ref(true)

// Checkout state
const showCheckoutModal = ref(false)
const showPixModal = ref(false)
const showSuccessToast = ref(false)
const pixData = ref(null)
const orderId = ref(null)
const pixError = ref('')

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)
}

const loadProduct = async () => {
  try {
    const { userId, productId } = route.params
    const response = await api.get(`/products/public/${userId}/${productId}`)
    product.value = response.data.product
    seller.value = response.data.seller
  } catch (error) {
    console.error('Erro ao carregar produto:', error)
  } finally {
    loading.value = false
  }
}

const openCheckout = () => {
  showCheckoutModal.value = true
}

const handleCheckoutSuccess = async (checkoutData) => {
  try {
    // Fechar modal de checkout
    showCheckoutModal.value = false

    // Adicionar productId aos dados
    const purchaseData = {
      ...checkoutData,
      productId: product.value.id
    }

    // Criar compra e gerar PIX
    const response = await checkoutApi.createPurchase(product.value.id, purchaseData)

    // Armazenar dados do PIX
    pixData.value = response.data.pixPayment
    orderId.value = response.data.orderId
    pixError.value = ''

    // Abrir modal de PIX
    showPixModal.value = true
  } catch (error) {
    console.error('Erro ao processar compra:', error)
    pixError.value = handleApiError(error)
    showPixModal.value = true
  }
}

const handlePaymentConfirmed = () => {
  showSuccessToast.value = true
  setTimeout(() => {
    showSuccessToast.value = false
  }, 5000)
}

onMounted(() => {
  loadProduct()
})
</script>