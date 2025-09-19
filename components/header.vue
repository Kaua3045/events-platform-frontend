<template>
  <header
    class="flex justify-between items-center mb-10 bg-surface shadow-sm rounded-lg px-4 py-3"
  >
    <h1 class="text-2xl font-bold text-primary">Eventos+</h1>

    <div v-if="!isAuthenticated" class="flex items-center gap-5">
      <template v-for="link in linksNotAuthenticated" :key="link.to">
        <NuxtLink
          :to="link.to"
          :class="
            link.isButton
              ? 'bg-primary hover:bg-primary-light text-white px-3 py-1.5 rounded-lg transition-colors'
              : route.path === link.to
              ? 'text-primary pointer-events-none cursor-default'
              : 'text-text-secondary hover:text-primary transition-colors'
          "
          >{{ link.label }}</NuxtLink
        >
      </template>
    </div>
    <div
      v-else-if="isAuthenticated && isOrganization"
      class="flex items-center gap-5"
    >
      <NuxtLink
        v-for="link in linksOrganization"
        :key="link.to"
        :to="link.to"
        :class="
          route.path === link.to
            ? 'text-primary pointer-events-none cursor-default'
            : 'text-text-secondary hover:text-primary transition-colors'
        "
      >
        {{ link.label }}
      </NuxtLink>
    </div>
    <div v-else class="flex items-center gap-5">
      <NuxtLink
        v-for="link in linksAuthenticated"
        :key="link.to"
        :to="link.to"
        :class="
          route.path === link.to
            ? 'text-primary pointer-events-none cursor-default'
            : 'text-text-secondary hover:text-primary transition-colors'
        "
      >
        {{ link.label }}
      </NuxtLink>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useAuth } from "~/composables/useAuth";
import { useRoute } from "vue-router";

const { isOrganization, isAuthenticated } = useAuth();
const route = useRoute();

const linksNotAuthenticated = [
  { to: "/login", label: "Login" },
  { to: "/register", label: "Cadastrar", isButton: true },
];

const linksOrganization = [
  { to: "/", label: "Home" },
  { to: "/admin/organization/admin", label: "Painel Admin" },
  { to: "/profile", label: "Perfil" },
];

const linksAuthenticated = [
  { to: "/", label: "Home" },
  { to: "/events", label: "Eventos" },
  { to: "/profile", label: "Perfil" },
  { to: "/my-purchases", label: "Minhas compras" },
  { to: "/cart", label: "Meu carrinho" },
];
</script>
