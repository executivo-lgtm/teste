<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div class="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
      <!-- Header -->
      <div class="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-slate-900 dark:text-white">
          Detalhes do Comprador
        </h2>
        <button
          @click="$emit('close')"
          class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
        >
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Content -->
      <div v-else-if="buyer" class="p-6 space-y-6">
        <!-- Informações Básicas -->
        <div class="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Informações Básicas
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Nome</p>
              <p class="text-sm font-medium text-slate-900 dark:text-white">{{ buyer.name }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Email</p>
              <p class="text-sm font-medium text-slate-900 dark:text-white">{{ buyer.email }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">CPF/CNPJ</p>
              <p class="text-sm font-medium text-slate-900 dark:text-white">{{ buyer.cpfCnpj || 'Não informado' }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Telefone</p>
              <p class="text-sm font-medium text-slate-900 dark:text-white">{{ buyer.telefone || 'Não informado' }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">User ID</p>
              <p class="text-sm font-medium text-slate-900 dark:text-white">{{ buyer.userId }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Cliente ID</p>
              <p class="text-sm font-medium text-slate-900 dark:text-white">{{ buyer.clienteId }}</p>
            </div>
          </div>
        </div>

        <!-- Endereço -->
        <div v-if="buyer.cep" class="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Endereço
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">CEP</p>
              <p class="text-sm font-medium text-slate-900 dark:text-white">{{ buyer.cep }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Rua</p>
              <p class="text-sm font-medium text-slate-900 dark:text-white">{{ buyer.rua }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Cidade</p>
              <p class="text-sm font-medium text-slate-900 dark:text-white">{{ buyer.cidade }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Estado</p>
              <p class="text-sm font-medium text-slate-900 dark:text-white">{{ buyer.estado }}</p>
            </div>
          </div>
        </div>

        <!-- Status e Acesso -->
        <div class="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Status e Acesso
          </h3>
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-slate-900 dark:text-white">Status da Conta</p>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                  {{ buyer.status ? 'Conta ativa' : 'Conta inativa' }}
                </p>
              </div>
              <button
                @click="toggleStatus"
                :class="[
                  'px-4 py-2 rounded-lg font-medium text-sm transition-colors',
                  buyer.status
                    ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-200'
                    : 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900 dark:text-green-200'
                ]"
              >
                {{ buyer.status ? 'Desativar' : 'Ativar' }}
              </button>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-slate-900 dark:text-white">Senha</p>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                  {{ buyer.hasPassword ? 'Usuário possui senha' : 'Usuário sem senha' }}
                </p>
              </div>
              <button
                @click="showPasswordModal = true"
                class="px-4 py-2 bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-200 rounded-lg font-medium text-sm"
              >
                Definir Senha
              </button>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-slate-900 dark:text-white">Magic Link</p>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                  Gerar link de acesso temporário
                </p>
              </div>
              <button
                @click="generateMagicLink"
                class="px-4 py-2 bg-purple-100 text-purple-700 hover:bg-purple-200 dark:bg-purple-900 dark:text-purple-200 rounded-lg font-medium text-sm"
              >
                Gerar Link
              </button>
            </div>
          </div>
        </div>

        <!-- Produtos com Acesso -->
        <div class="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Produtos com Acesso
          </h3>
          <div v-if="buyer.productAccess.length > 0" class="space-y-3">
            <div
              v-for="access in buyer.productAccess"
              :key="access.productId"
              class="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-lg"
            >
              <div class="flex items-center gap-3">
                <img
                  v-if="access.product.image"
                  :src="access.product.image"
                  :alt="access.product.name"
                  class="w-12 h-12 rounded object-cover"
                />
                <div>
                  <p class="text-sm font-medium text-slate-900 dark:text-white">
                    {{ access.product.name }}
                  </p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">
                    Acesso desde {{ formatDate(access.grantedAt) }}
                  </p>
                </div>
              </div>
              <button
                @click="revokeAccess(access.productId)"
                class="px-3 py-1 text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400"
              >
                Revogar
              </button>
            </div>
          </div>
          <p v-else class="text-sm text-slate-500 dark:text-slate-400">
            Nenhum produto com acesso
          </p>
        </div>

        <!-- Histórico de Compras -->
        <div class="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Histórico de Compras
          </h3>
          <div v-if="buyer.purchases.length > 0" class="space-y-3">
            <div
              v-for="purchase in buyer.purchases"
              :key="purchase.id"
              class="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-lg"
            >
              <div class="flex items-center gap-3">
                <img
                  v-if="purchase.product.image"
                  :src="purchase.product.image"
                  :alt="purchase.product.name"
                  class="w-12 h-12 rounded object-cover"
                />
                <div>
                  <p class="text-sm font-medium text-slate-900 dark:text-white">
                    {{ purchase.product.name }}
                  </p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">
                    {{ formatDate(purchase.purchaseDate) }} • {{ purchase.paymentMethod.toUpperCase() }}
                  </p>
                </div>
              </div>
              <div class="text-right">
                <p class="text-sm font-semibold text-slate-900 dark:text-white">
                  R$ {{ formatCurrency(purchase.amount) }}
                </p>
                <span
                  :class="[
                    'text-xs px-2 py-1 rounded-full',
                    purchase.status === 'completed'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  ]"
                >
                  {{ purchase.status }}
                </span>
              </div>
            </div>
          </div>
          <p v-else class="text-sm text-slate-500 dark:text-slate-400">
            Nenhuma compra registrada
          </p>
        </div>
      </div>
    </div>

    <!-- Password Modal -->
    <div v-if="showPasswordModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Definir Senha
        </h3>
        <input
          v-model="newPassword"
          type="password"
          placeholder="Nova senha"
          class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white mb-4"
        />
        <div class="flex gap-2">
          <button
            @click="setPassword"
            class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Confirmar
          </button>
          <button
            @click="showPasswordModal = false; newPassword = ''"
            class="flex-1 px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>

    <!-- Magic Link Modal -->
    <div v-if="magicLink" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Magic Link Gerado
        </h3>
        <p class="text-sm text-slate-600 dark:text-slate-400 mb-4">
          Copie e envie este link para o usuário. Válido por 24 horas.
        </p>
        <div class="bg-slate-100 dark:bg-slate-900 p-3 rounded-lg mb-4 break-all text-sm">
          {{ magicLink }}
        </div>
        <div class="flex gap-2">
          <button
            @click="copyMagicLink"
            class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Copiar Link
          </button>
          <button
            @click="magicLink = null"
            class="flex-1 px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  buyerId: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['close', 'updated'])

const buyer = ref(null)
const loading = ref(true)
const showPasswordModal = ref(false)
const newPassword = ref('')
const magicLink = ref(null)

const loadBuyerDetails = async () => {
  try {
    loading.value = true
    const token = localStorage.getItem('token')
    const response = await fetch(`http://localhost:3000/api/buyers/${props.buyerId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (!response.ok) throw new Error('Erro ao carregar detalhes')

    buyer.value = await response.json()
  } catch (error) {
    console.error('Erro:', error)
    alert('Erro ao carregar detalhes do comprador')
  } finally {
    loading.value = false
  }
}

const toggleStatus = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`http://localhost:3000/api/buyers/${props.buyerId}/toggle-status`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (!response.ok) throw new Error('Erro ao alterar status')

    buyer.value.status = !buyer.value.status
    emit('updated')
  } catch (error) {
    console.error('Erro:', error)
    alert('Erro ao alterar status')
  }
}

const setPassword = async () => {
  if (!newPassword.value || newPassword.value.length < 6) {
    alert('Senha deve ter no mínimo 6 caracteres')
    return
  }

  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`http://localhost:3000/api/buyers/${props.buyerId}/set-password`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ password: newPassword.value })
    })

    if (!response.ok) throw new Error('Erro ao definir senha')

    buyer.value.hasPassword = true
    showPasswordModal.value = false
    newPassword.value = ''
    alert('Senha definida com sucesso!')
    emit('updated')
  } catch (error) {
    console.error('Erro:', error)
    alert('Erro ao definir senha')
  }
}

const generateMagicLink = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`http://localhost:3000/api/buyers/${props.buyerId}/magic-link`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (!response.ok) throw new Error('Erro ao gerar magic link')

    const data = await response.json()
    magicLink.value = data.magicLink
  } catch (error) {
    console.error('Erro:', error)
    alert('Erro ao gerar magic link')
  }
}

const copyMagicLink = () => {
  navigator.clipboard.writeText(magicLink.value)
  alert('Link copiado!')
}

const revokeAccess = async (productId) => {
  if (!confirm('Tem certeza que deseja revogar o acesso a este produto?')) return

  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`http://localhost:3000/api/buyers/${props.buyerId}/products/${productId}/access`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (!response.ok) throw new Error('Erro ao revogar acesso')

    await loadBuyerDetails()
    emit('updated')
    alert('Acesso revogado com sucesso!')
  } catch (error) {
    console.error('Erro:', error)
    alert('Erro ao revogar acesso')
  }
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

const formatCurrency = (value) => {
  // Converte para número se for string
  const numValue = typeof value === 'string' ? parseFloat(value) : value
  return numValue.toFixed(2)
}

onMounted(() => {
  loadBuyerDetails()
})
</script>
