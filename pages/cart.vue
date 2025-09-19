<!-- <template>
  <div class="min-h-screen bg-background text-text-primary p-6">
    <h1 class="text-2xl font-bold mb-6">Carrinho</h1>

    <div v-if="cart.items.length" class="space-y-4">
      <div
        v-for="(item, index) in cart.items"
        :key="index"
        class="flex items-center justify-between p-4 bg-surface rounded-2xl shadow-sm border border-border"
      >
        <div>
          <h2 class="text-lg font-semibold">{{ item.name }}</h2>
          <p class="text-sm text-text-secondary">Qtd: {{ item.quantity }}</p>
        </div>
        <p class="font-bold">
          R$ {{ (item.price * item.quantity).toFixed(2) }}
        </p>
      </div>

      <div class="p-4 bg-surface rounded-2xl shadow border border-border">
        <div class="flex justify-between text-lg font-semibold mb-2">
          <span>Total:</span>
          <span>R$ {{ total.toFixed(2) }}</span>
        </div>
        <NuxtLink
          to="/checkout"
          class="block w-full text-center bg-primary text-white py-3 rounded-2xl font-semibold hover:bg-primary-light transition"
        >
          Ir para Checkout
        </NuxtLink>
      </div>
    </div>

    <div v-else class="text-text-secondary text-center mt-20">
      Seu carrinho está vazio <Icon name="heroicons:shopping-cart" size="20" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useAuth } from "~/composables/useAuth";
import { useCart } from "~/composables/useCart";

const { user } = useAuth();
const { cart, loadCart } = useCart(user.value?.id);

onMounted(loadCart);

const total = computed(() =>
  cart.value.items.reduce((acc, item) => acc + item.price * item.quantity, 0)
);
</script> -->
<template>
  <div class="min-h-screen bg-background text-text-primary p-6">
    <!-- Título -->
    <h1 class="text-3xl font-extrabold mb-8 text-center">🛒 Meu Carrinho</h1>

    <!-- Lista de itens -->
    <div v-if="cart.items.length" class="space-y-6 max-w-2xl mx-auto">
      <div
        v-for="(item, index) in cart.items"
        :key="index"
        class="flex items-center justify-between p-5 bg-surface rounded-2xl shadow-sm border border-border hover:shadow-md transition"
      >
        <div class="space-y-1">
          <h2 class="text-lg font-semibold">{{ item.name }}</h2>
          <p class="text-sm text-text-secondary">Qtd: {{ item.quantity }}</p>
        </div>
        <p class="text-xl font-bold text-primary">
          R$ {{ (item.price * item.quantity).toFixed(2) }}
        </p>
      </div>

      <!-- Resumo -->
      <div class="p-6 bg-surface rounded-2xl shadow-md border border-border">
        <div class="flex justify-between text-xl font-semibold mb-4">
          <span>Total:</span>
          <span class="text-primary">R$ {{ total.toFixed(2) }}</span>
        </div>
        <NuxtLink
          to="/checkout"
          class="block w-full text-center bg-primary text-white py-3 rounded-2xl font-semibold hover:bg-primary-light transition transform hover:scale-[1.02] active:scale-[0.98]"
        >
          Ir para Checkout →
        </NuxtLink>
      </div>
    </div>

    <!-- Vazio -->
    <div
      v-else
      class="flex flex-col items-center justify-center mt-20 text-text-secondary"
    >
      <Icon name="heroicons:shopping-cart" size="40" class="mb-3 text-border" />
      <p class="text-lg">Seu carrinho está vazio</p>
      <NuxtLink to="/" class="mt-6 text-primary font-semibold hover:underline">
        Voltar às compras
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useAuth } from "~/composables/useAuth";
import { useCart } from "~/composables/useCart";

const { user } = useAuth();
const { cart, loadCart } = useCart(user.value?.id);

onMounted(loadCart);

const total = computed(() =>
  cart.value.items.reduce((acc, item) => acc + item.price * item.quantity, 0)
);
</script>
