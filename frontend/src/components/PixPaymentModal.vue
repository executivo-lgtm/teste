<template>
  <BaseModal :model-value="show" @update:model-value="handleClose" title="Pagamento PIX" size="lg">
    <div>
      <!-- Info -->
      <div class="text-center mb-6">
        <div class="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </div>
        <p class="text-slate-600 dark:text-slate-400">Escaneie o QR Code ou copie o código</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-8">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
        <p class="text-slate-600 dark:text-slate-400 mt-4">Gerando PIX...</p>
      </div>

      <!-- Payment Info -->
      <div v-else-if="pixData" class="space-y-6">
        <!-- QR Code -->
        <div class="bg-white dark:bg-slate-700 rounded-lg p-6 text-center">
          <img 
            :src="pixData.qrCodeImage" 
            alt="QR Code PIX" 
            class="w-64 h-64 mx-auto mb-4"
          />
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Abra o app do seu banco e escaneie o QR Code
          </p>
        </div>

        <!-- PIX Code -->
        <div>
          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Ou copie o código PIX:
          </label>
          <div class="flex gap-2">
            <input
              :value="pixData.qrCode"
              readonly
              class="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white text-sm"
            />
            <button
              @click="copyPixCode"
              class="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
            >
              {{ copied ? 'Copiado!' : 'Copiar' }}
            </button>
          </div>
        </div>

        <!-- Payment Status -->
        <div :class="paymentStatus === 'paid' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'" class="border rounded-lg p-4">
          <div class="flex items-start">
            <svg v-if="paymentStatus === 'paid'" class="w-5 h-5 text-green-600 mt-0.5 mr-3" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
            </svg>
            <svg v-else class="w-5 h-5 text-blue-600 mt-0.5 mr-3" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path>
            </svg>
            <div class="flex-1">
              <p class="text-sm font-medium" :class="paymentStatus === 'paid' ? 'text-green-900 dark:text-green-300' : 'text-blue-900 dark:text-blue-300'">
                {{ paymentStatus === 'paid' ? '✅ Pagamento confirmado!' : 'Aguardando pagamento...' }}
              </p>
              <p class="text-sm mt-1" :class="paymentStatus === 'paid' ? 'text-green-700 dark:text-green-400' : 'text-blue-700 dark:text-blue-400'">
                {{ paymentStatus === 'paid' 
                  ? 'Redirecionando para seus cursos em 3 segundos...' 
                  : 'Verificando pagamento automaticamente...' 
                }}
              </p>
            </div>
          </div>
        </div>

        <!-- Expiration -->
        <div v-if="pixData.expiresAt" class="text-center text-sm text-slate-600 dark:text-slate-400">
          <p>Este PIX expira em: {{ formatDate(pixData.expiresAt) }}</p>
        </div>

        <!-- Actions -->
        <div class="flex gap-3">
          <button
            v-if="paymentStatus === 'paid'"
            @click="goToProduct"
            class="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
          >
            Acessar Produto
          </button>
          <button
            v-else
            @click="checkPayment"
            class="flex-1 px-4 py-3 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            :disabled="checkingPayment"
          >
            {{ checkingPayment ? 'Verificando...' : 'Verificar Pagamento' }}
          </button>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="text-center py-8">
        <div class="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-2">Erro ao gerar PIX</h3>
        <p class="text-slate-600 dark:text-slate-400">{{ error }}</p>
        <button
          @click="$emit('close')"
          class="mt-4 px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
        >
          Fechar
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import BaseModal from './BaseModal.vue'
import { checkoutApi } from '@/services/api'

const props = defineProps({
  show: Boolean,
  pixData: Object,
  orderId: Number,
  error: String
})

const emit = defineEmits(['close', 'payment-confirmed'])

const router = useRouter()
const loading = ref(false)
const copied = ref(false)
const paymentStatus = ref('pending')
const checkingPayment = ref(false)
let checkInterval = null

const formatDate = (date) => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date))
}

const copyPixCode = async () => {
  try {
    await navigator.clipboard.writeText(props.pixData.qrCode)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (error) {
    console.error('Erro ao copiar:', error)
  }
}

const checkPayment = async () => {
  if (!props.orderId) return

  checkingPayment.value = true
  try {
    const response = await checkoutApi.checkPaymentStatus(props.orderId)
    
    if (response.data.paid) {
      paymentStatus.value = 'paid'
      emit('payment-confirmed')
      stopCheckingPayment()
      
      // Redireciona automaticamente após 3 segundos
      setTimeout(() => {
        goToProduct()
      }, 3000)
    }
  } catch (error) {
    console.error('Erro ao verificar pagamento:', error)
  } finally {
    checkingPayment.value = false
  }
}

const startCheckingPayment = () => {
  // Verifica a cada 5 segundos
  checkInterval = setInterval(() => {
    checkPayment()
  }, 5000)
}

const stopCheckingPayment = () => {
  if (checkInterval) {
    clearInterval(checkInterval)
    checkInterval = null
  }
}

const goToProduct = () => {
  router.push('/aluno/meus-cursos')
  emit('close')
}

const handleClose = () => {
  stopCheckingPayment()
  emit('close')
}

onMounted(() => {
  if (props.show && props.orderId) {
    startCheckingPayment()
  }
})

onUnmounted(() => {
  stopCheckingPayment()
})
</script>
