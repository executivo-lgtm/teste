<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
    <div class="max-w-md w-full">
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8">
        <!-- Logo -->
        <div class="text-center mb-8">
          <img src="/src/assets/logo.png" alt="Plenna" class="h-16 mx-auto mb-4" />
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">
            Acesso via Magic Link
          </h1>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="text-center py-8">
          <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p class="text-slate-600 dark:text-slate-400">
            Validando seu acesso...
          </p>
        </div>

        <!-- Success -->
        <div v-else-if="success" class="text-center py-8">
          <div class="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 class="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            Login realizado com sucesso!
          </h2>
          <p class="text-slate-600 dark:text-slate-400 mb-6">
            Redirecionando para sua área...
          </p>
        </div>

        <!-- Error -->
        <div v-else-if="error" class="text-center py-8">
          <div class="w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 class="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            Erro ao fazer login
          </h2>
          <p class="text-slate-600 dark:text-slate-400 mb-6">
            {{ errorMessage }}
          </p>
          <button
            @click="goToLogin"
            class="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Ir para Login
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import api from '@/services/api'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const loading = ref(true)
const success = ref(false)
const error = ref(false)
const errorMessage = ref('')

const loginWithMagicLink = async () => {
  try {
    const token = route.query.token

    if (!token) {
      throw new Error('Token não fornecido')
    }

    console.log('🔑 Fazendo login com magic link...')

    const response = await api.post('/auth/login-magic-link', { magicToken: token })
    const data = response.data
    console.log('✅ Login realizado:', data)

    // Salva token e usuário
    localStorage.setItem('token', data.token)
    authStore.user = data.user
    authStore.token = data.token

    success.value = true

    // Redireciona após 2 segundos
    setTimeout(() => {
      // Redireciona para área do aluno
      router.push('/aluno/meus-cursos')
    }, 2000)

  } catch (err) {
    console.error('❌ Erro:', err)
    error.value = true
    errorMessage.value = err.message || 'Link inválido ou expirado'
  } finally {
    loading.value = false
  }
}

const goToLogin = () => {
  router.push('/login')
}

onMounted(() => {
  loginWithMagicLink()
})
</script>
