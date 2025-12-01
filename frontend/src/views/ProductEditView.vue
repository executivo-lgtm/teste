<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 md:ml-64 overflow-x-hidden">
    <div class="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 pt-16 md:pt-8 pb-4 sm:pb-6 md:pb-8">
      <!-- Header -->
      <div class="mb-4 sm:mb-6 md:mb-8">
        <button 
          @click="$router.back()" 
          class="mb-3 sm:mb-4 inline-flex items-center px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          <svg class="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Voltar
        </button>

        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {{ isEditing ? 'Editar Produto' : 'Novo Produto' }}
        </h1>
        <p class="mt-1 sm:mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {{ isEditing ? 'Atualize as informações do seu produto' : 'Crie um novo produto para vender' }}
        </p>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-8">
        <div class="animate-pulse space-y-4">
          <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
          <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
          <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
        </div>
      </div>

      <!-- Form -->
      <div v-else class="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-4 sm:p-6 md:p-8 overflow-y-auto max-h-[calc(100vh-12rem)]">
        <form @submit.prevent="handleSubmit" class="space-y-6 sm:space-y-8">
          <!-- Informações Básicas -->
          <div>
            <h3 class="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-3 sm:mb-4">
              Informações Básicas
            </h3>
            
            <div class="space-y-3 sm:space-y-4">
              <div>
                <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">
                  Nome do Produto *
                </label>
                <input 
                  v-model="form.name" 
                  type="text" 
                  required 
                  class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white" 
                  placeholder="Ex: Curso de Vue.js Avançado"
                />
              </div>
              
              <div>
                <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">
                  Descrição
                </label>
                <textarea 
                  v-model="form.description" 
                  rows="3" 
                  class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white resize-none" 
                  placeholder="Descreva seu produto..."
                ></textarea>
              </div>
              
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">
                    Categoria *
                  </label>
                  <select 
                    v-model="form.category" 
                    required 
                    class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  >
                    <option value="">Selecione uma categoria</option>
                    <option value="Curso Online">Curso Online</option>
                    <option value="E-book">E-book</option>
                    <option value="Software">Software</option>
                    <option value="Consultoria">Consultoria</option>
                    <option value="Mentoria">Mentoria</option>
                    <option value="Serviço">Serviço</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
                
                <div>
                  <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">
                    Preço (R$) *
                  </label>
                  <input 
                    v-model="form.price" 
                    type="number" 
                    step="0.01" 
                    min="0" 
                    required 
                    class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white" 
                    placeholder="0.00"
                  />
                </div>
              </div>
              
              <div>
                <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">
                  URL da Imagem
                </label>
                <input 
                  v-model="form.image" 
                  type="url" 
                  class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white" 
                  placeholder="https://exemplo.com/imagem.jpg"
                />
                <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Cole a URL de uma imagem hospedada online
                </p>
              </div>

              <!-- Preview da Imagem -->
              <div v-if="form.image" class="mt-3 sm:mt-4">
                <p class="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Preview:</p>
                <img :src="form.image" alt="Preview" class="w-full max-w-md h-32 sm:h-48 object-cover rounded-lg" />
              </div>
              
              <div>
                <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">
                  URL da Página de Vendas
                </label>
                <input 
                  v-model="form.salesUrl" 
                  type="url" 
                  class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white" 
                  placeholder="https://exemplo.com/produto"
                />
                <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Link para onde o cliente será redirecionado após a compra
                </p>
              </div>

              <div>
                <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">
                  Status
                </label>
                <select 
                  v-model="form.status" 
                  class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="active">Ativo</option>
                  <option value="inactive">Inativo</option>
                  <option value="draft">Rascunho</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Programa de Afiliados -->
          <div class="border-t border-slate-200 dark:border-slate-700 pt-6 sm:pt-8">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-3 sm:mb-4">
              <div>
                <h3 class="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                  Programa de Afiliados
                </h3>
                <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Permita que outros promovam seu produto
                </p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input v-model="form.affiliateEnabled" type="checkbox" class="sr-only peer" />
                <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 dark:peer-focus:ring-purple-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-purple-600"></div>
              </label>
            </div>
            
            <div v-if="form.affiliateEnabled" class="space-y-3 sm:space-y-4 mt-3 sm:mt-4">
              <div>
                <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">
                  Tipo de Afiliação
                </label>
                <select 
                  v-model="form.affiliateType" 
                  class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="open">Aberto - Qualquer um pode se afiliar</option>
                  <option value="approval">Aprovação - Requer autorização</option>
                </select>
              </div>
              
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">
                    Comissão (%)</label>
                  <input 
                    v-model="form.affiliateCommission" 
                    type="number" 
                    min="0" 
                    max="100" 
                    step="0.01" 
                    class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white" 
                    placeholder="0.00"
                  />
                </div>
                
                <div>
                  <label class="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">
                    Comissão Recorrente (%)
                  </label>
                  <input 
                    v-model="form.affiliateRecurringCommission" 
                    type="number" 
                    min="0" 
                    max="100" 
                    step="0.01" 
                    class="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white" 
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-4 sm:pt-6 border-t border-slate-200 dark:border-slate-700 sticky bottom-0 bg-white dark:bg-slate-800 -mx-4 sm:-mx-6 md:-mx-8 px-4 sm:px-6 md:px-8 pb-4 sm:pb-0">
            <button 
              type="button" 
              @click="$router.back()" 
              class="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 font-medium transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              :disabled="saving"
              class="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ saving ? 'Salvando...' : (isEditing ? 'Atualizar Produto' : 'Criar Produto') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/services/api'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const saving = ref(false)

const isEditing = computed(() => !!route.params.id)

const form = reactive({
  name: '',
  description: '',
  category: '',
  price: '',
  image: '',
  salesUrl: '',
  status: 'active',
  affiliateEnabled: false,
  affiliateType: 'open',
  affiliateCommission: 0,
  affiliateRecurringCommission: 0
})

const loadProduct = async () => {
  if (!isEditing.value) return

  try {
    loading.value = true
    const response = await api.get(`/products/${route.params.id}`)
    const product = response.data
    
    // Preenche o formulário
    Object.assign(form, {
      name: product.name,
      description: product.description || '',
      category: product.category,
      price: product.price,
      image: product.image || '',
      salesUrl: product.salesUrl || '',
      status: product.status || 'active',
      affiliateEnabled: product.affiliateEnabled || false,
      affiliateType: product.affiliateType || 'open',
      affiliateCommission: product.affiliateCommission || 0,
      affiliateRecurringCommission: product.affiliateRecurringCommission || 0
    })
  } catch (error) {
    console.error('Erro:', error)
    alert('Erro ao carregar produto')
    router.push('/products')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  try {
    saving.value = true
    
    if (isEditing.value) {
      await api.put(`/products/${route.params.id}`, form)
    } else {
      await api.post('/products', form)
    }

    alert(isEditing.value ? 'Produto atualizado com sucesso!' : 'Produto criado com sucesso!')
    router.push('/products')
  } catch (error) {
    console.error('Erro:', error)
    alert('Erro ao salvar produto')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadProduct()
})
</script>
