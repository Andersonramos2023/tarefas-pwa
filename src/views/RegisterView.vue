<template>
  <div class="register-page">
    <div class="register-card">
      <div class="register-header">
        <div class="logo">
          <span>✦</span>
        </div>

        <h1>Criar conta</h1>
        <p>Preencha seus dados para começar</p>
      </div>

      <form @submit.prevent="handleRegister" class="register-form">
        <div class="input-group">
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

        <div class="input-group">
          <label for="password">Senha</label>

          <div class="input-wrapper">
            <i class="ti ti-lock"></i>

            <input
              id="password"
              v-model="password"
              type="password"
              placeholder="Digite sua senha"
              required
              autocomplete="new-password"
            />
          </div>
        </div>

        <div class="input-group">
          <label for="confirmPassword">Confirmar senha</label>

          <div class="input-wrapper">
            <i class="ti ti-lock-check"></i>

            <input
              id="confirmPassword"
              v-model="confirmPassword"
              type="password"
              placeholder="Digite sua senha novamente"
              required
              autocomplete="new-password"
            />
          </div>
        </div>

        <p v-if="errorMessage" class="error">
          <i class="ti ti-alert-circle"></i>
          <span>{{ errorMessage }}</span>
        </p>

        <button
          type="submit"
          class="register-button"
        >
          <span>Criar minha conta</span>
          <i class="ti ti-arrow-right"></i>
        </button>
      </form>

      <div class="login-link">
        <span>Já tem uma conta?</span>
        <router-link to="/login">Entrar</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import authApi from '@/api/authApi'

const router = useRouter()

const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const errorMessage = ref('')

const handleRegister = async () => {
  errorMessage.value = ''

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'As senhas não coincidem'
    return
  }

  try {
    await authApi.register(email.value, password.value)

    router.push('/login?registered=true')
  } catch (err) {
    errorMessage.value =
      err.response?.data?.detail || 'Erro ao cadastrar'
  }
}
</script>

<style scoped>
.register-page {
  width: 100%;

  display: flex;
  align-items: flex-start;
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
    ),;
}

.register-card {
  width: 100%;
  max-width: 430px;

  padding: 42px;

  box-sizing: border-box;

  position: relative;
  overflow: hidden;

  background: #ffffff;

  border: 1px solid #e5edf5;
  border-radius: 22px;

  box-shadow:
    0 25px 70px rgba(30, 80, 130, 0.12),
    0 8px 25px rgba(30, 80, 130, 0.06);
}

.register-card::before {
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


.register-header {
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

.register-header h1 {
  margin: 0;

  color: #172b4d;

  font-size: 30px;
  font-weight: 750;

  letter-spacing: -0.7px;
}

.register-header p {
  margin: 9px 0 0;

  color: #718096;

  font-size: 14px;
}

/* FORM */

.register-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-group label {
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

.error {
  display: flex;
  align-items: center;
  gap: 9px;

  margin: -2px 0 0;

  padding: 12px 14px;

  border: 1px solid #fecaca;
  border-radius: 10px;

  background: #fff5f5;

  color: #dc2626;

  font-size: 13px;
}

.error i {
  font-size: 17px;
  flex-shrink: 0;
}

/* BOTÃO */

.register-button {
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

.register-button:hover {
  transform: translateY(-2px);

  filter: brightness(1.05);

  box-shadow:
    0 12px 28px rgba(74, 144, 217, 0.32);
}

.register-button:active {
  transform: translateY(0);
}

.register-button i {
  font-size: 18px;
}

/* LOGIN */

.login-link {
  margin-top: 27px;

  display: flex;
  justify-content: center;
  gap: 5px;

  color: #718096;

  font-size: 13px;
}

.login-link a {
  color: #357abd;

  font-weight: 700;

  text-decoration: none;

  transition: color 0.2s ease;
}

.login-link a:hover {
  color: #2563eb;
}

/* MOBILE */

@media (max-width: 480px) {
  .register-page {
    padding: 16px;
  }

  .register-card {
    padding: 34px 24px;
    border-radius: 19px;
  }

  .register-header h1 {
    font-size: 27px;
  }

  .logo {
    width: 56px;
    height: 56px;
  }
}
</style>