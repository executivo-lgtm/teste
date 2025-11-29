<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100" v-if="checkout">
    <div class="max-w-4xl mx-auto py-12 px-4">
      <div class="card animate-fade-in">
        <div v-if="checkout.checkoutHeaderImage" class="mb-6">
          <img :src="checkout.checkoutHeaderImage" class="w-full h-64 object-cover rounded-xl" />
        </div>

        <div class="text-center mb-8">
          <h1 class="text-4xl font-bold text-gray-900 mb-4">{{ checkout.produtoName }}</h1>
          <p class="text-xl text-gray-600 mb-6">{{ checkout.produtoDescricao }}</p>
          
          <div class="flex justify-center items-baseline space-x-2 mb-6">
            <span v-if="checkout.produtoDeValor" class="text-2xl text-gray-400 line-through">R$ {{ formatMoney(checkout.produtoDeValor) }}</span>
            <span class="text-5xl font-bold text-primary-600">R$ {{ formatMoney(checkout.produtoValor) }}</span>
          </div>

          <button @click="showPaymentModal = true" class="btn-primary text-xl px-12 py-4">Comprar Agora</button>
        </div>

        <div v-if="checkout.depoimentos?.length" class="mt-12">
          <h3 class="text-2xl font-bold text-center mb-6">Depoimentos</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-for="dep in checkout.depoimentos" :key="dep.id" class="p-4 bg-gray-50 rounded-lg">
              <p class="text-gray-700 mb-2">"{{ dep.depoimento }}"</p>
              <p class="font-semibold text-primary-600">- {{ dep.nome }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de Pagamento -->
    <div v-if="showPaymentModal && !pixPayment" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" @click.self="closePaymentModal">
      <div class="bg-white rounded-2xl p-6 max-w-md w-full">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-2xl font-bold">Finalizar Compra</h3>
          <button @click="closePaymentModal" class="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form @submit.prevent="createPurchase" class="space-y-4">
          <div><input v-model="orderForm.clienteNome" placeholder="Nome Completo" required class="input-field" /></div>
          <div><input v-model="orderForm.clienteEmail" type="email" placeholder="Email" required class="input-field" /></div>
          <div><input v-model="orderForm.clienteCpf" placeholder="CPF" required class="input-field" @input="formatCpfInput" /></div>
          <div><input v-model="orderForm.clienteTelefone" placeholder="Telefone" required class="input-field" @input="formatPhoneInput" /></div>
          <button type="submit" :disabled="loading" class="btn-primary w-full">
            {{ loading ? 'Gerando PIX...' : 'Gerar PIX' }}
          </button>
        </form>
      </div>
    </div>

    <!-- Modal de PIX -->
    <div v-if="pixPayment" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" @click.self="closePixModal">
      <div class="bg-white rounded-2xl p-6 max-w-md w-full">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-2xl font-bold">Pagamento PIX</h3>
          <button @click="closePixModal" class="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        
        <div class="text-center space-y-4">
          <!-- QR Code -->
          <div v-if="pixPayment.qrCodeImage" class="flex justify-center">
            <img :src="pixPayment.qrCodeImage" alt="QR Code PIX" class="w-64 h-64" />
          </div>
          
          <!-- Código PIX -->
          <div class="bg-gray-50 p-4 rounded-lg">
            <p class="text-sm text-gray-600 mb-2">Código PIX Copia e Cola:</p>
            <div class="flex items-center space-x-2">
              <input 
                :value="pixPayment.qrCode" 
                readonly 
                class="input-field text-xs flex-1" 
              />
              <button @click="copyPixCode" class="btn-secondary">
                {{ copied ? '✓ Copiado' : 'Copiar' }}
              </button>
            </div>
          </div>

          <!-- Status -->
          <div class="text-sm text-gray-600">
            <p>Aguardando pagamento...</p>
            <p class="text-xs mt-2">Verificando automaticamente a cada 5 segundos</p>
          </div>

          <!-- Valor -->
          <div class="text-2xl font-bold text-primary-600">
            R$ {{ formatMoney(checkout.produtoValor) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { checkoutApi, maskCPF, maskPhone } from '@/services/api'

export default {
  name: 'CheckoutPublicView',
  data() {
    return {
      checkout: null,
      showPaymentModal: false,
      pixPayment: null,
      orderId: null,
      loading: false,
      copied: false,
      paymentCheckInterval: null,
      orderForm: { 
        clienteNome: '', 
        clienteEmail: '', 
        clienteCpf: '', 
        clienteTelefone: '' 
      }
    }
  },
  async mounted() {
    try {
      const { data } = await checkoutApi.getPublicCheckout(this.$route.params.id)
      this.checkout = data
    } catch (error) {
      console.error('Erro ao carregar checkout:', error)
      alert('Erro ao carregar checkout')
    }
  },
  beforeUnmount() {
    if (this.paymentCheckInterval) {
      clearInterval(this.paymentCheckInterval)
    }
  },
  methods: {
    async createPurchase() {
      this.loading = true
      try {
        const { data } = await checkoutApi.createPurchase(this.checkout.id, {
          ...this.orderForm,
          valor: this.checkout.produtoValor,
          gateway: 'asaas'
        })
        
        this.pixPayment = data.pixPayment
        this.orderId = data.orderId
        
        // Inicia verificação de pagamento
        this.startPaymentCheck()
      } catch (error) {
        console.error('Erro ao criar compra:', error)
        alert(error.response?.data?.message || 'Erro ao gerar PIX')
      } finally {
        this.loading = false
      }
    },
    
    startPaymentCheck() {
      this.paymentCheckInterval = setInterval(async () => {
        try {
          const { data } = await checkoutApi.checkPaymentStatus(this.orderId)
          
          if (data.paid || data.status === 'completed') {
            clearInterval(this.paymentCheckInterval)
            alert('Pagamento confirmado! Você receberá um email com as instruções de acesso.')
            this.closePixModal()
          }
        } catch (error) {
          console.error('Erro ao verificar pagamento:', error)
        }
      }, 5000) // Verifica a cada 5 segundos
    },
    
    copyPixCode() {
      navigator.clipboard.writeText(this.pixPayment.qrCode)
      this.copied = true
      setTimeout(() => {
        this.copied = false
      }, 2000)
    },
    
    formatCpfInput(event) {
      this.orderForm.clienteCpf = maskCPF(event.target.value)
    },
    
    formatPhoneInput(event) {
      this.orderForm.clienteTelefone = maskPhone(event.target.value)
    },
    
    closePaymentModal() {
      this.showPaymentModal = false
      this.orderForm = { 
        clienteNome: '', 
        clienteEmail: '', 
        clienteCpf: '', 
        clienteTelefone: '' 
      }
    },
    
    closePixModal() {
      if (this.paymentCheckInterval) {
        clearInterval(this.paymentCheckInterval)
      }
      this.pixPayment = null
      this.orderId = null
      this.showPaymentModal = false
    },
    
    formatMoney(value) {
      return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(value || 0)
    }
  }
}
</script>
