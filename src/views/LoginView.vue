<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <div class="logo">
          <span>✦</span>
        </div>

        <h1>Bem-vindo de volta</h1>
        <p>Entre na sua conta para continuar</p>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <div v-if="errorMessage" class="error-message">
          <i class="ti ti-alert-circle"></i>
          <span>{{ errorMessage }}</span>
        </div>

        <div class="field">
          <label for="email">Email</label>

          <div class="input-wrapper">
            <i class="ti ti-mail"></i>

            <input
              id="email"
              v-model="email"
              type="email"
              placeholder="seu@email.com"
              required
              autocomplete="email"
            />
          </div>
        </div>

        <div class="field">
          <label for="password">Senha</label>

          <div class="input-wrapper">
            <i class="ti ti-lock"></i>

            <input
              id="password"
              v-model="password"
              type="password"
              placeholder="Digite sua senha"
              required
              autocomplete="current-password"
            />
          </div>
        </div>

        <button type="submit" :disabled="loading">
          <span v-if="loading" class="spinner"></span>

          <span>
            {{ loading ? 'Entrando...' : 'Entrar' }}
          </span>

          <i v-if="!loading" class="ti ti-arrow-right"></i>
        </button>
      </form>

      <div class="register-link">
        <span>Ainda não possui uma conta?</span>
        <router-link to="/register">Criar conta</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')

async function handleLogin() {
  loading.value = true
  errorMessage.value = ''

  try {
    await authStore.login(email.value, password.value)
    router.push('/')
  } catch (err) {
    errorMessage.value =
      err.response?.data?.detail ??
      'Erro ao entrar. Verifique suas credenciais.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  width: 100%;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 10px 24px 24px;
  box-sizing: border-box;

  background:
    radial-gradient(
      circle at 10% 10%,
      rgba(74, 144, 217, 0.12),
      transparent 30%
    ),
    radial-gradient(
      circle at 90% 90%,
      rgba(53, 122, 189, 0.1),
      transparent 30%
    ),
}


.login-card {
  width: 100%;
  max-width: 430px;

  padding: 42px;

  box-sizing: border-box;

  background: #ffffff;

  border: 1px solid #e5edf5;
  border-radius: 22px;

  box-shadow:
    0 25px 70px rgba(30, 80, 130, 0.12),
    0 8px 25px rgba(30, 80, 130, 0.06);

  position: relative;
  overflow: hidden;
}

/* BARRA AZUL SUPERIOR */

.login-card::before {
  content: '';

  position: absolute;
  top: 0;
  left: 0;
  right: 0;

  height: 5px;

  background: linear-gradient(
    90deg,
    #4a90d9,
    #357abd,
    #2563eb
  );
}

/* HEADER */

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.logo {
  width: 60px;
  height: 60px;

  margin: 0 auto 20px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 17px;

  background: linear-gradient(
    135deg,
    #4a90d9,
    #357abd
  );

  box-shadow:
    0 10px 25px rgba(74, 144, 217, 0.28);
}

.logo span {
  color: #ffffff;
  font-size: 28px;
}

.login-header h1 {
  margin: 0;

  color: #172b4d;

  font-size: 30px;
  font-weight: 750;

  letter-spacing: -0.7px;
}

.login-header p {
  margin: 9px 0 0;

  color: #718096;

  font-size: 14px;
}

/* FORM */

.login-form {
  display: flex;
  flex-direction: column;
  gap: 19px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field label {
  color: #334155;

  font-size: 13px;
  font-weight: 650;
}

/* INPUT */

.input-wrapper {
  position: relative;

  display: flex;
  align-items: center;
}

.input-wrapper i {
  position: absolute;
  left: 15px;

  color: #94a3b8;

  font-size: 18px;

  pointer-events: none;

  transition: color 0.2s ease;
}

.input-wrapper input {
  width: 100%;
  height: 51px;

  padding: 0 16px 0 45px;

  box-sizing: border-box;

  border: 1px solid #dbe4ee;
  border-radius: 11px;

  outline: none;

  background: #f8fafc;

  color: #172b4d;

  font-size: 14px;

  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;
}

.input-wrapper input::placeholder {
  color: #a0aec0;
}

.input-wrapper input:hover {
  border-color: #b8c8d9;
}

.input-wrapper input:focus {
  border-color: #4a90d9;

  background: #ffffff;

  box-shadow:
    0 0 0 3px rgba(74, 144, 217, 0.12);
}

.input-wrapper:focus-within i {
  color: #4a90d9;
}

/* ERRO */

.error-message {
  display: flex;
  align-items: center;
  gap: 9px;

  padding: 12px 14px;

  border: 1px solid #fecaca;
  border-radius: 10px;

  background: #fff5f5;

  color: #dc2626;

  font-size: 13px;
}

.error-message i {
  font-size: 17px;
  flex-shrink: 0;
}

/* BOTÃO */

.login-form button {
  width: 100%;
  height: 51px;

  margin-top: 3px;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;

  border: none;
  border-radius: 11px;

  background: linear-gradient(
    135deg,
    #4a90d9,
    #357abd
  );

  color: #ffffff;

  font-size: 14px;
  font-weight: 700;

  cursor: pointer;

  box-shadow:
    0 8px 20px rgba(74, 144, 217, 0.25);

  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    filter 0.2s ease;
}

.login-form button:hover:not(:disabled) {
  transform: translateY(-2px);

  filter: brightness(1.05);

  box-shadow:
    0 12px 28px rgba(74, 144, 217, 0.32);
}

.login-form button:active:not(:disabled) {
  transform: translateY(0);
}

.login-form button:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

.login-form button i {
  font-size: 18px;
}

/* LOADING */

.spinner {
  width: 16px;
  height: 16px;

  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;

  border-radius: 50%;

  animation: spin 0.7s linear infinite;
}

/* REGISTRO */

.register-link {
  margin-top: 27px;

  display: flex;
  justify-content: center;
  gap: 5px;

  color: #718096;

  font-size: 13px;
}

.register-link a {
  color: #357abd;

  font-weight: 700;

  text-decoration: none;

  transition: color 0.2s ease;
}

.register-link a:hover {
  color: #2563eb;
}

/* ANIMAÇÃO */

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* MOBILE */

@media (max-width: 480px) {
  .login-page {
    padding: 16px;
  }

  .login-card {
    padding: 34px 24px;
    border-radius: 19px;
  }

  .login-header h1 {
    font-size: 27px;
  }

  .logo {
    width: 56px;
    height: 56px;
  }
}
</style>