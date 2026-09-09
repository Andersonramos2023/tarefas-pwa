
<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>


<template>
  <header class="app-header">
    <h1>Meus gestor de Tarefas</h1>
    <nav>
      <router-link to="/">Início</router-link>
      <router-link to="/about">Sobre</router-link>
      <router-link to="/register">Criar conta</router-link>
      <button
        v-if="authStore.isAuthenticated"
        class="logout-btn"
        @click="handleLogout"
      >
        Sair
      </button>
    </nav>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 2px solid #4a90d9;
  margin-bottom: 24px;
 }

.app-header h1 {
  font-size: 1rem;
  color: #4a90d9;
}

nav {
  display: flex;
  align-items: center;
  gap: 16px;
}

nav a {
  text-decoration: none;
  color: #666;
  font-weight: 500;
  font-size: 0.9rem;
}

nav a.router-link-active {
  color: #4a90d9;
}

.logout-btn {
  border: none;
  background: #fef2f2;
  color: #dc2626;

  padding: 8px 14px;

  border-radius: 8px;

  font-size: 0.85rem;
  font-weight: 600;

  cursor: pointer;

  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.logout-btn:hover {
  background: #fee2e2;
  color: #b91c1c;
  transform: translateY(-1px);
}

.logout-btn:active {
  transform: translateY(0);
}
</style>