<template>
  <div class="flex flex-col gap-4">
    <div
      class="flex flex-wrap gap-3 p-4 bg-surface border border-primary-light rounded-xl shadow-sm items-end"
    >
      <!-- Search -->
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Buscar por título ou descrição..."
        class="px-4 py-2 h-11 rounded-md border border-primary-light bg-surface text-text-primary w-full sm:w-64 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition"
      />

      <!-- Status -->
      <select
        v-model="statusFilter"
        class="appearance-none px-4 py-2 h-11 pr-10 rounded-md border border-primary-light bg-surface text-text-primary w-full sm:w-52 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition bg-[url('data:image/svg+xml;utf8,<svg fill=\'%23999\' height=\'20\' viewBox=\'0 0 24 24\' width=\'20\' xmlns=\'http://www.w3.org/2000/svg\'><path d=\'M7 10l5 5 5-5z\'/></svg>')] bg-no-repeat bg-[right_0.75rem_center] bg-[length:1rem]"
      >
        <option value="">Todos status</option>
        <option value="AVAILABLE">Disponível</option>
        <option value="INACTIVE">Inativo</option>
        <option value="SOLD_OUT">Esgotado</option>
        <option value="DELETED">Cancelado</option>
      </select>

      <!-- Tipo -->
      <select
        v-model="typeFilter"
        class="appearance-none px-4 py-2 h-11 pr-10 rounded-md border border-primary-light bg-surface text-text-primary w-full sm:w-52 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition bg-[url('data:image/svg+xml;utf8,<svg fill=\'%23999\' height=\'20\' viewBox=\'0 0 24 24\' width=\'20\' xmlns=\'http://www.w3.org/2000/svg\'><path d=\'M7 10l5 5 5-5z\'/></svg>')] bg-no-repeat bg-[right_0.75rem_center] bg-[length:1rem]"
      >
        <option value="">Todos tipos</option>
        <option value="STANDARD">Comum</option>
        <option value="VIP">VIP</option>
        <option value="STUDENT">Estudante</option>
        <option value="PROMOTIONAL">Promocional</option>
      </select>

      <!-- Ordenar -->
      <div class="flex flex-col sm:w-52 w-full">
        <label class="text-sm font-medium text-text-secondary mb-1">
          Ordenar por
        </label>
        <select
          v-model="sortOption"
          class="appearance-none px-4 py-2 h-11 pr-10 rounded-md border borderprimary-light bg-surface text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition bg-[url('data:image/svg+xml;utf8,<svg fill=\'%23999\' height=\'20\' viewBox=\'0 0 24 24\' width=\'20\' xmlns=\'http://www.w3.org/2000/svg\'><path d=\'M7 10l5 5 5-5z\'/></svg>')] bg-no-repeat bg-[right_0.75rem_center] bg-[length:1rem]"
        >
          <option value="">Padrão</option>
          <option value="sold">Mais vendidos</option>
          <option value="price_asc">Preço: menor para maior</option>
          <option value="price_desc">Preço: maior para menor</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const searchQuery = defineModel<string>("searchQuery");
const statusFilter = defineModel<string>("statusFilter");
const typeFilter = defineModel<string>("typeFilter");
const sortOption = defineModel<string>("sortOption");
</script>
