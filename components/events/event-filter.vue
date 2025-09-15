<template>
  <div
    class="mb-4 flex flex-wrap gap-4 p-4 bg-surface border border-border rounded-lg shadow-sm"
  >
    <!-- Campo de busca -->
    <input
      v-model="searchQuery"
      type="text"
      placeholder="Buscar por título ou descrição..."
      class="px-3 py-2 rounded-md border border-border bg-surface text-text-primary w-full md:w-64 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition"
    />

    <!-- Filtro de status -->
    <div class="relative w-full md:w-48">
      <select
        v-model="statusFilter"
        class="appearance-none w-full px-3 py-2 pr-10 rounded-md border border-border bg-surface text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition"
      >
        <option value="">Todos status</option>
        <option value="SCHEDULED">Agendado</option>
        <option value="STARTED">Iniciado</option>
        <option value="FINISHED">Finalizado</option>
        <option value="DELETED">Cancelado</option>
      </select>
      <div
        class="pointer-events-none absolute inset-y-0 right-2 flex items-center text-text-secondary"
      >
        <Icon name="ph:caret-down" size="16" />
      </div>
    </div>

    <!-- Filtro de tipo -->
    <div class="relative w-full md:w-48">
      <select
        v-model="typeFilter"
        class="appearance-none w-full px-3 py-2 pr-10 rounded-md border border-border bg-surface text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition"
      >
        <option value="">Todos tipos</option>
        <option value="IN_PERSON">Presencial</option>
        <option value="REMOTE">Online</option>
      </select>
      <div
        class="pointer-events-none absolute inset-y-0 right-2 flex items-center text-text-secondary"
      >
        <Icon name="ph:caret-down" size="16" />
      </div>
    </div>

    <!-- Data de início e fim -->
    <div class="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
      <input
        v-model="startDate"
        type="datetime-local"
        placeholder="Data de início"
        class="px-3 py-2 rounded-md border border-border bg-surface text-text-primary sm:w-64 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition"
      />

      <input
        v-model="endDate"
        type="datetime-local"
        placeholder="Data de término"
        class="px-3 py-2 rounded-md border border-border bg-surface text-text-primary sm:w-64 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const searchQuery = defineModel<string>("searchQuery");
const statusFilter = defineModel<string>("statusFilter");
const typeFilter = defineModel<string>("typeFilter");
const startDate = defineModel<string | null>("startDate");
const endDate = defineModel<string | null>("endDate");
</script>
