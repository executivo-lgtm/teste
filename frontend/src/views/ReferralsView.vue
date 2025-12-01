<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 md:ml-64">
    <div class="p-4 md:p-6">
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Quem Indica</h1>
          <p class="text-slate-600 dark:text-slate-400 mt-1">Programa de indicação de novos produtores para a Plenna</p>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 mb-8">
        <div class="animate-pulse space-y-4">
          <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
          <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
        </div>
      </div>

      <!-- Referral Link Card -->
      <div v-else-if="referralLink" class="bg-gradient-to-r from-purple-600 to-purple-700 rounded-2xl shadow-lg p-6 mb-8 text-white">
        <div class="flex items-center justify-between">
          <div class="flex-1">
            <h3 class="text-xl font-semibold mb-2">Seu Link de Indicação</h3>
            <div class="bg-white/10 rounded-lg p-4 mb-4">
              <div class="flex items-center justify-between">
                <code class="text-white/90 text-sm break-all">{{ referralLink }}</code>
                <button @click="copyLink" class="ml-4 p-2 hover:bg-white/10 rounded-lg transition-colors">
                  <ClipboardIcon class="w-5 h-5" />
                </button>
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div>
                <div class="text-2xl font-bold">{{ stats.totalReferrals }}</div>
                <div class="text-white/80 text-sm">Indicações</div>
              </div>
              <div>
                <div class="text-2xl font-bold">R$ {{ formatCurrency(stats.totalEarnings) }}</div>
                <div class="text-white/80 text-sm">Ganhos Totais</div>
              </div>
              <div>
                <div class="text-2xl font-bold">{{ stats.activeReferrals }}</div>
                <div class="text-white/80 text-sm">Ativos</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Benefits Card -->
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 mb-8">
        <h3 class="text-xl font-semibold text-slate-900 dark:text-white mb-4">Vantagens do Programa</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div class="flex items-start space-x-3">
            <div class="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <CurrencyDollarIcon class="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h4 class="font-semibold text-slate-900 dark:text-white">Comissões Vitalícias</h4>
              <p class="text-slate-600 dark:text-slate-400 text-sm">Ganhe comissão sobre todas as vendas dos produtores indicados</p>
            </div>
          </div>
          
          <div class="flex items-start space-x-3">
            <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <ChartBarIcon class="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h4 class="font-semibold text-slate-900 dark:text-white">Renda Passiva</h4>
              <p class="text-slate-600 dark:text-slate-400 text-sm">Construa uma fonte de renda recorrente</p>
            </div>
          </div>
          
          <div class="flex items-start space-x-3">
            <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <UserGroupIcon class="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h4 class="font-semibold text-slate-900 dark:text-white">Rede de Contatos</h4>
              <p class="text-slate-600 dark:text-slate-400 text-sm">Expanda sua rede de produtores digitais</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Referrals Table -->
      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <h3 class="text-lg font-medium text-slate-900 dark:text-white">Histórico de Indicações</h3>
        </div>
        
        <div v-if="referrals.length === 0" class="p-8 text-center">
          <UserGroupIcon class="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 class="text-lg font-medium text-slate-900 dark:text-white mb-2">Nenhuma indicação encontrada</h3>
          <p class="text-slate-600 dark:text-slate-400 mb-4">Compartilhe seu link acima e comece a indicar produtores</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Data</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Produtor</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Origem</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Valor da Venda</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Comissão</th>
                <th class="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
              <tr v-for="referral in referrals" :key="referral.id" class="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                  {{ formatDate(referral.date) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center">
                      <span class="text-purple-600 font-medium text-xs">{{ referral.producer.name.charAt(0).toUpperCase() }}</span>
                    </div>
                    <div class="ml-3">
                      <div class="text-sm font-medium text-slate-900 dark:text-white">{{ referral.producer.name }}</div>
                      <div class="text-sm text-slate-500 dark:text-slate-400">{{ referral.producer.email }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                  {{ referral.origin }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">
                  R$ {{ formatCurrency(referral.saleValue) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                  R$ {{ formatCurrency(referral.commission) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button @click="viewDetails(referral)" class="text-purple-600 hover:text-purple-900 dark:hover:text-purple-400">
                    Ver detalhes
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>


    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { 
  ShareIcon, 
  ClipboardIcon, 
  CurrencyDollarIcon, 
  ChartBarIcon, 
  UserGroupIcon 
} from '@heroicons/vue/24/outline'

const referrals = ref([])
const referralLink = ref('')
const loading = ref(true)

const stats = ref({
  totalReferrals: 0,
  totalEarnings: 0,
  activeReferrals: 0
})

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('pt-BR')
}

const loadReferrals = async () => {
  try {
    loading.value = true
    const token = localStorage.getItem('token')
    const response = await fetch('http://localhost:3000/api/users/profile', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    
    if (!response.ok) throw new Error('Erro ao carregar dados')
    
    const user = await response.json()
    
    console.log('User data:', user)
    
    // Se o usuário tem código de referência, monta o link
    if (user.codeRef) {
      referralLink.value = `${window.location.origin}/register/${user.codeRef}`
      console.log('Link de referência gerado:', referralLink.value)
      
      // Busca indicados
      const indicadosRes = await fetch('http://localhost:3000/api/users/indicados', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (indicadosRes.ok) {
        const indicados = await indicadosRes.json()
        
        console.log('Indicados:', indicados)
        
        // Busca dados de referral para estatísticas
        const referralRes = await fetch('http://localhost:3000/api/users/referral-stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        
        let referralSales = []
        let totalEarnings = 0
        
        if (referralRes.ok) {
          const referralData = await referralRes.json()
          referralSales = referralData.sales || []
          totalEarnings = referralData.totalEarnings || 0
        }
        
        // Transforma dados para exibição na tabela
        referrals.value = referralSales.length > 0 
          ? referralSales 
          : indicados.map(ind => ({
              id: ind.id,
              date: ind.createdAt,
              producer: {
                name: ind.name,
                email: ind.email
              },
              origin: 'Cadastro',
              saleValue: 0,
              commission: 0
            }))
        
        stats.value = {
          totalReferrals: indicados.length,
          totalEarnings: totalEarnings,
          activeReferrals: indicados.filter(i => i.status).length
        }
      }
    } else {
      console.error('Usuário não tem codeRef:', user)
      alert('Erro: Código de referência não encontrado. Faça logout e login novamente.')
    }
  } catch (error) {
    console.error('Erro ao carregar indicações:', error)
  } finally {
    loading.value = false
  }
}



const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(referralLink.value)
    alert('Link copiado para a área de transferência!')
  } catch (error) {
    console.error('Erro ao copiar link:', error)
    alert('Erro ao copiar link')
  }
}

const viewDetails = (referral) => {
  // Implement view details functionality
  console.log('View details:', referral)
}

onMounted(() => {
  loadReferrals()
})
</script>