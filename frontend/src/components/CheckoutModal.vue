<template>
  <BaseModal :model-value="show" @update:model-value="$emit('close')" title="Finalizar Compra" size="lg">
    <div>
      <!-- Product Info -->
      <div class="mb-6">
        <p class="text-slate-600 dark:text-slate-400 mb-1">{{ product?.name }}</p>
        <div class="text-2xl font-bold text-purple-600">R$ {{ formatCurrency(product?.price) }}</div>
      </div>

      <!-- Loading -->
      <div v-if="loadingSavedData" class="mb-4 p-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
        <p class="text-purple-600 dark:text-purple-400 text-sm flex items-center">
          <svg class="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Carregando...
        </p>
      </div>

      <!-- Payment Methods (quando tem dados salvos) -->
      <div v-else-if="hasSavedData && !showForm" class="space-y-4">
        <!-- User Info Summary -->
        <div class="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 mb-4">
          <div class="flex items-center justify-between mb-2">
            <p class="text-sm font-medium text-slate-700 dark:text-slate-300">Dados da compra:</p>
            <button @click="showForm = true" class="text-xs text-purple-600 dark:text-purple-400 hover:underline">
              Editar
            </button>
          </div>
          <div class="space-y-1 text-sm text-slate-600 dark:text-slate-400">
            <p>{{ formData.clienteNome }}</p>
            <p>{{ formData.clienteEmail }}</p>
            <p>{{ formData.clienteCpf }}</p>
          </div>
        </div>

        <!-- Payment Methods -->
        <div class="space-y-3">
          <h3 class="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Escolha o método de pagamento:</h3>
          
          <!-- PIX -->
          <button
            @click="selectPaymentMethod('pix')"
            :disabled="loading"
            class="w-full p-4 border-2 rounded-lg transition-all hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20"
            :class="selectedMethod === 'pix' ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 'border-slate-200 dark:border-slate-700'"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                  <svg class="w-6 h-6 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                  </svg>
                </div>
                <div class="text-left">
                  <p class="font-semibold text-slate-900 dark:text-white">PIX</p>
                  <p class="text-xs text-slate-600 dark:text-slate-400">Aprovação instantânea</p>
                </div>
              </div>
              <div class="text-right">
                <p class="text-lg font-bold text-purple-600 dark:text-purple-400">R$ {{ formatCurrency(product?.price) }}</p>
              </div>
            </div>
          </button>

          <!-- Cartão de Crédito (futuro) -->
          <button
            disabled
            class="w-full p-4 border-2 border-slate-200 dark:border-slate-700 rounded-lg opacity-50 cursor-not-allowed"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
                  <svg class="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                  </svg>
                </div>
                <div class="text-left">
                  <p class="font-semibold text-slate-900 dark:text-white">Cartão de Crédito</p>
                  <p class="text-xs text-slate-600 dark:text-slate-400">Em breve</p>
                </div>
              </div>
            </div>
          </button>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
          <p class="text-red-600 dark:text-red-400 text-sm">{{ errorMessage }}</p>
        </div>

        <!-- Buttons -->
        <div class="flex gap-3 pt-4">
          <button
            type="button"
            @click="$emit('close')"
            class="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            :disabled="loading"
          >
            Cancelar
          </button>
          <button
            @click="processPayment"
            :disabled="!selectedMethod || loading"
            class="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="loading" class="flex items-center justify-center">
              <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processando...
            </span>
            <span v-else>Continuar</span>
          </button>
        </div>
      </div>

      <!-- Form (quando não tem dados ou usuário quer editar) -->
      <form v-else @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Nome Completo -->
        <div>
          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Nome Completo *
          </label>
          <input
            v-model="formData.clienteNome"
            type="text"
            required
            placeholder="Digite seu nome completo"
            class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            :class="{ 'border-red-500': errors.clienteNome }"
          />
          <p v-if="errors.clienteNome" class="text-red-500 text-sm mt-1">{{ errors.clienteNome }}</p>
        </div>

        <!-- Email -->
        <div>
          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            E-mail *
          </label>
          <input
            v-model="formData.clienteEmail"
            type="email"
            required
            placeholder="seu@email.com"
            class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            :class="{ 'border-red-500': errors.clienteEmail }"
          />
          <p v-if="errors.clienteEmail" class="text-red-500 text-sm mt-1">{{ errors.clienteEmail }}</p>
        </div>

        <!-- CPF -->
        <div>
          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            CPF *
          </label>
          <input
            v-model="formData.clienteCpf"
            type="text"
            required
            placeholder="000.000.000-00"
            maxlength="14"
            @input="handleCpfInput"
            class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            :class="{ 'border-red-500': errors.clienteCpf }"
          />
          <p v-if="errors.clienteCpf" class="text-red-500 text-sm mt-1">{{ errors.clienteCpf }}</p>
        </div>

        <!-- Telefone -->
        <div>
          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Telefone *
          </label>
          <input
            v-model="formData.clienteTelefone"
            type="text"
            required
            placeholder="(00) 00000-0000"
            maxlength="15"
            @input="handlePhoneInput"
            class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            :class="{ 'border-red-500': errors.clienteTelefone }"
          />
          <p v-if="errors.clienteTelefone" class="text-red-500 text-sm mt-1">{{ errors.clienteTelefone }}</p>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
          <p class="text-red-600 dark:text-red-400 text-sm">{{ errorMessage }}</p>
        </div>

        <!-- Buttons -->
        <div class="flex gap-3 pt-4">
          <button
            type="button"
            @click="$emit('close')"
            class="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            :disabled="loading"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="loading"
          >
            <span v-if="loading" class="flex items-center justify-center">
              <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processando...
            </span>
            <span v-else>Gerar PIX</span>
          </button>
        </div>
      </form>
    </div>
  </BaseModal>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import BaseModal from './BaseModal.vue'
import { maskCPF, maskPhone, validateCPF, validateEmail, checkoutApi } from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  show: Boolean,
  product: Object
})

const emit = defineEmits(['close', 'success'])

const authStore = useAuthStore()

const formData = reactive({
  clienteNome: '',
  clienteEmail: '',
  clienteCpf: '',
  clienteTelefone: ''
})

const errors = reactive({
  clienteNome: '',
  clienteEmail: '',
  clienteCpf: '',
  clienteTelefone: ''
})

const loading = ref(false)
const errorMessage = ref('')
const loadingSavedData = ref(false)
const hasSavedData = ref(false)
const showForm = ref(false)
const selectedMethod = ref('pix')

// Busca dados salvos quando o modal abre
watch(() => props.show, async (newValue) => {
  if (newValue) {
    // Reset
    showForm.value = false
    selectedMethod.value = 'pix'
    errorMessage.value = ''
    
    if (authStore.isAuthenticated) {
      await loadSavedData()
    } else {
      showForm.value = true
    }
  }
})

// Carrega dados salvos do usuário
const loadSavedData = async () => {
  try {
    loadingSavedData.value = true
    const { data } = await checkoutApi.getUserSavedData()
    
    if (data && data.hasSavedData) {
      formData.clienteNome = data.clienteNome || ''
      formData.clienteEmail = data.clienteEmail || ''
      formData.clienteCpf = data.clienteCpf ? maskCPF(data.clienteCpf) : ''
      formData.clienteTelefone = data.clienteTelefone ? maskPhone(data.clienteTelefone) : ''
      hasSavedData.value = true
      showForm.value = false
    } else {
      hasSavedData.value = false
      showForm.value = true
    }
  } catch (error) {
    console.log('Nenhum dado salvo encontrado ou erro ao carregar:', error)
    hasSavedData.value = false
    showForm.value = true
  } finally {
    loadingSavedData.value = false
  }
}

// Seleciona método de pagamento
const selectPaymentMethod = (method) => {
  selectedMethod.value = method
}

// Processa pagamento com dados salvos
const processPayment = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    const checkoutData = {
      clienteNome: formData.clienteNome,
      clienteEmail: formData.clienteEmail,
      clienteCpf: formData.clienteCpf.replace(/\D/g, ''),
      clienteTelefone: formData.clienteTelefone.replace(/\D/g, ''),
      valor: props.product?.price || 0,
      gateway: 'asaas',
      paymentMethod: selectedMethod.value
    }

    emit('success', checkoutData)
  } catch (error) {
    console.error('Erro ao processar checkout:', error)
    errorMessage.value = error.response?.data?.message || 'Erro ao processar pagamento'
  } finally {
    loading.value = false
  }
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)
}

const handleCpfInput = (e) => {
  formData.clienteCpf = maskCPF(e.target.value)
  errors.clienteCpf = ''
}

const handlePhoneInput = (e) => {
  formData.clienteTelefone = maskPhone(e.target.value)
  errors.clienteTelefone = ''
}

const validateForm = () => {
  let isValid = true
  errorMessage.value = ''

  // Reset errors
  Object.keys(errors).forEach(key => errors[key] = '')

  // Validate nome
  const words = formData.clienteNome.trim().split(/\s+/)
  if (words.length < 2) {
    errors.clienteNome = 'Informe nome e sobrenome'
    isValid = false
  }

  // Validate email
  if (!validateEmail(formData.clienteEmail)) {
    errors.clienteEmail = 'Digite um e-mail válido'
    isValid = false
  }

  // Validate CPF
  if (!validateCPF(formData.clienteCpf)) {
    errors.clienteCpf = 'CPF inválido'
    isValid = false
  }

  // Validate phone
  const cleanPhone = formData.clienteTelefone.replace(/\D/g, '')
  if (cleanPhone.length < 10) {
    errors.clienteTelefone = 'Telefone deve ter DDD e número completo'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (!validateForm()) {
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    const checkoutData = {
      clienteNome: formData.clienteNome,
      clienteEmail: formData.clienteEmail,
      clienteCpf: formData.clienteCpf.replace(/\D/g, ''),
      clienteTelefone: formData.clienteTelefone.replace(/\D/g, ''),
      valor: props.product?.price || 0,
      gateway: 'asaas'
    }

    emit('success', checkoutData)
  } catch (error) {
    console.error('Erro ao processar checkout:', error)
    errorMessage.value = error.response?.data?.message || 'Erro ao processar pagamento'
  } finally {
    loading.value = false
  }
}
</script>
