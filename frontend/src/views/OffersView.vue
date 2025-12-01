<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 md:ml-64">
    <div class="container mx-auto px-4 pt-16 md:pt-8 pb-8">
    <!-- Header -->
    <div class="mb-8 flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Ofertas</h1>
        <p class="text-gray-600 mt-2">Gerencie suas ofertas de venda</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition flex items-center"
      >
        <span class="mr-2">➕</span> Nova Oferta
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Lista de Ofertas -->
      <div v-if="offers.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="offer in offers"
          :key="offer.id"
          class="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition"
        >
          <!-- Imagem -->
          <div v-if="offer.produtoImage" class="h-48 overflow-hidden">
            <img :src="offer.produtoImage" :alt="offer.produtoName" class="w-full h-full object-cover" />
          </div>
          <div v-else class="h-48 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span class="text-6xl">🎯</span>
          </div>

          <!-- Conteúdo -->
          <div class="p-6">
            <h3 class="text-xl font-bold text-gray-900 mb-2">{{ offer.produtoName }}</h3>
            <p class="text-gray-600 text-sm mb-4 line-clamp-2">{{ offer.produtoDescricao }}</p>

            <!-- Preço -->
            <div class="mb-4">
              <div v-if="offer.produtoDeValor" class="text-sm text-gray-500 line-through">
                R$ {{ formatMoney(offer.produtoDeValor) }}
              </div>
              <div class="text-2xl font-bold text-green-600">
                R$ {{ formatMoney(offer.produtoValor) }}
              </div>
            </div>

            <!-- Status -->
            <div class="mb-4">
              <span
                :class="offer.status ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'"
                class="px-3 py-1 text-xs rounded-full font-medium"
              >
                {{ offer.status ? 'Ativa' : 'Inativa' }}
              </span>
            </div>

            <!-- Ações -->
            <div class="flex space-x-2">
              <button
                @click="copyCheckoutLink(offer)"
                class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
              >
                📋 Copiar Link
              </button>
              <button
                @click="editOffer(offer)"
                class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                ✏️
              </button>
              <button
                @click="deleteOffer(offer)"
                class="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition"
              >
                🗑️
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="bg-white rounded-lg shadow-lg p-12 text-center">
        <div class="text-6xl mb-4">🎯</div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Nenhuma oferta criada</h2>
        <p class="text-gray-600 mb-6">Crie sua primeira oferta para começar a vender</p>
        <button
          @click="showCreateModal = true"
          class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition inline-flex items-center"
        >
          <span class="mr-2">➕</span> Criar Primeira Oferta
        </button>
      </div>
    </div>

    <!-- Modal de Criar/Editar Oferta -->
    <div v-if="showCreateModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 my-8">
        <h3 class="text-2xl font-bold text-gray-900 mb-6">
          {{ editingOffer ? 'Editar Oferta' : 'Nova Oferta' }}
        </h3>

        <form @submit.prevent="submitOffer">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Nome da Oferta</label>
              <input
                v-model="offerForm.produtoName"
                type="text"
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: Curso Completo de Marketing Digital"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
              <textarea
                v-model="offerForm.produtoDescricao"
                rows="3"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Descreva sua oferta..."
              ></textarea>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Preço (R$)</label>
                <input
                  v-model="offerForm.produtoValor"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Preço Original (opcional)</label>
                <input
                  v-model="offerForm.produtoDeValor"
                  type="number"
                  step="0.01"
                  min="0"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">URL da Imagem (opcional)</label>
              <input
                v-model="offerForm.produtoImage"
                type="url"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://exemplo.com/imagem.jpg"
              />
            </div>

            <div>
              <label class="flex items-center">
                <input
                  v-model="offerForm.status"
                  type="checkbox"
                  class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span class="ml-2 text-sm text-gray-700">Oferta ativa</span>
              </label>
            </div>
          </div>

          <div class="flex space-x-3 mt-6">
            <button
              type="button"
              @click="closeModal"
              class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="submitting"
              class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {{ submitting ? 'Salvando...' : (editingOffer ? 'Atualizar' : 'Criar Oferta') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import api from '@/services/api'

export default {
  name: 'OffersView',
  data() {
    return {
      offers: [],
      showCreateModal: false,
      editingOffer: null,
      offerForm: {
        produtoName: '',
        produtoDescricao: '',
        produtoValor: '',
        produtoDeValor: '',
        produtoImage: '',
        status: true,
      },
      loading: true,
      submitting: false,
    }
  },
  async mounted() {
    await this.loadOffers()
  },
  methods: {
    async loadOffers() {
      this.loading = true
      try {
        const { data } = await api.get('/checkouts')
        this.offers = data
      } catch (error) {
        console.error('Erro ao carregar ofertas:', error)
        this.offers = []
      } finally {
        this.loading = false
      }
    },

    async submitOffer() {
      this.submitting = true
      try {
        const offerData = {
          produtoName: this.offerForm.produtoName,
          produtoDescricao: this.offerForm.produtoDescricao,
          produtoValor: parseFloat(this.offerForm.produtoValor),
          produtoDeValor: this.offerForm.produtoDeValor ? parseFloat(this.offerForm.produtoDeValor) : null,
          produtoImage: this.offerForm.produtoImage || null,
          status: this.offerForm.status,
        }

        if (this.editingOffer) {
          await api.put(`/checkout/${this.editingOffer.id}`, offerData)
          alert('Oferta atualizada com sucesso!')
        } else {
          await api.post('/checkout', offerData)
          alert('Oferta criada com sucesso!')
        }

        this.closeModal()
        await this.loadOffers()
      } catch (error) {
        console.error('Erro ao salvar oferta:', error)
        alert('Erro ao salvar oferta. Tente novamente.')
      } finally {
        this.submitting = false
      }
    },

    editOffer(offer) {
      this.editingOffer = offer
      this.offerForm = {
        produtoName: offer.produtoName,
        produtoDescricao: offer.produtoDescricao || '',
        produtoValor: offer.produtoValor,
        produtoDeValor: offer.produtoDeValor || '',
        produtoImage: offer.produtoImage || '',
        status: offer.status,
      }
      this.showCreateModal = true
    },

    async deleteOffer(offer) {
      if (!confirm(`Tem certeza que deseja excluir a oferta "${offer.produtoName}"?`)) {
        return
      }

      try {
        await api.delete(`/checkout/${offer.id}`)
        alert('Oferta excluída com sucesso!')
        await this.loadOffers()
      } catch (error) {
        console.error('Erro ao excluir oferta:', error)
        alert('Erro ao excluir oferta. Tente novamente.')
      }
    },

    copyCheckoutLink(offer) {
      const link = `${window.location.origin}/checkout/public/${offer.idUnico}`
      navigator.clipboard.writeText(link).then(() => {
        alert('Link copiado para a área de transferência!')
      }).catch(() => {
        alert(`Link do checkout:\n${link}`)
      })
    },

    closeModal() {
      this.showCreateModal = false
      this.editingOffer = null
      this.offerForm = {
        produtoName: '',
        produtoDescricao: '',
        produtoValor: '',
        produtoDeValor: '',
        produtoImage: '',
        status: true,
      }
    },

    formatMoney(value) {
      return new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value)
    },
  },
}
</script>

<style scoped>
.container {
  max-width: 1400px;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
