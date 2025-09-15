<template>
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <div
      v-for="ticket in tickets"
      :key="ticket.id"
      class="border border-border bg-surface rounded-lg p-4 mb-3 flex flex-col gap-2 shadow-sm hover:shadow transition cursor-pointer"
      @click="$emit('view-ticket', ticket.id)"
    >
      <h3 class="font-semibold text-text-primary text-lg">
        {{ ticket.name }}
      </h3>

      <p class="text-sm text-text-secondary line-clamp-3">
        {{ ticket.description }}
      </p>

      <div class="text-sm text-text-secondary flex flex-col gap-1 mt-2">
        <div>
          <span class="font-medium text-text-primary">Status: </span>
          <span class="uppercase">{{ ticket.ticketStatus }}</span>
        </div>

        <div>
          <span class="font-medium text-text-primary">Tipo: </span>
          <span>{{ ticket.ticketType }}</span>
        </div>

        <div>
          <span class="font-medium text-text-primary">Disponíveis: </span>
          <span>{{ ticket.quantity - ticket.sold }}</span>
        </div>
      </div>

      <div class="mt-auto flex justify-end pt-4">
        <button
          v-if="isOrganizer"
          class="flex items-center gap-2 px-3 py-1.5 rounded-md text-white bg-primary hover:bg-primary-light transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
          @click.stop="$emit('edit-ticket', ticket.id)"
        >
          <Icon name="ph:pencil" size="18" />
          <span class="text-sm font-medium">Editar</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Ticket } from "~/server/types/ticket";

defineProps<{
  tickets: Ticket[];
  isOrganizer: boolean;
}>();

defineEmits<{
  (e: "edit-ticket" | "view-ticket", ticketId: string): void;
}>();
</script>
