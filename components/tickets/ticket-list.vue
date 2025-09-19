<template>
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <div
      v-for="ticket in tickets"
      :key="ticket.id"
      class="border border-border bg-surface rounded-lg p-4 mb-3 min-h-[200px] min-w-[200px] w-full flex flex-col gap-2 shadow-sm hover:shadow transition cursor-pointer"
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

      <div class="mt-auto flex flex-col gap-2 pt-4">
        <div v-if="!isOrganizer" class="flex items-center gap-2 justify-center">
          <button
            class="px-3 py-1 border rounded-md hover:bg-muted"
            @click.stop="decrement(ticket.id)"
          >
            -
          </button>
          <span class="w-6 text-center">
            {{ quantities[ticket.id] || 0 }}
          </span>
          <button
            class="px-3 py-1 border rounded-md hover:bg-muted"
            @click.stop="increment(ticket.id)"
          >
            +
          </button>
        </div>

        <button
          v-if="isOrganizer"
          class="flex items-center gap-2 px-3 py-1.5 rounded-md text-white bg-primary hover:bg-primary-light transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
          @click.stop="$emit('edit-ticket', ticket.id)"
        >
          <Icon name="ph:pencil" size="18" />
          <span class="text-sm font-medium">Editar</span>
        </button>

        <button
          v-else
          class="flex items-center gap-2 px-3 py-1.5 rounded-md text-white bg-primary hover:bg-primary-light transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary disabled:opacity-50"
          :disabled="(quantities[ticket.id] || 0) === 0"
          @click.stop="addToCart(ticket)"
        >
          Adicionar
        </button>
      </div>

      <!-- <div class="mt-auto flex justify-end pt-4">
        <button
          v-if="isOrganizer"
          class="flex items-center gap-2 px-3 py-1.5 rounded-md text-white bg-primary hover:bg-primary-light transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
          @click.stop="$emit('edit-ticket', ticket.id)"
        >
          <Icon name="ph:pencil" size="18" />
          <span class="text-sm font-medium">Editar</span>
        </button>
        <button
          v-else
          class="flex items-center gap-2 px-3 py-1.5 rounded-md text-white bg-primary hover:bg-primary-light transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
          @click="$emit('add-to-cart', ticket)"
        >
          Adicionar
        </button>
      </div> -->
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Ticket } from "~/server/types/ticket";

defineProps<{
  tickets: Ticket[];
  isOrganizer: boolean;
}>();

const emit = defineEmits<{
  (e: "edit-ticket" | "view-ticket", ticketId: string): void;
  (e: "add-to-cart", ticket: { ticket: Ticket; quantity: number }): void;
}>();

const quantities = ref<Record<string, number>>({});

function increment(ticketId: string) {
  quantities.value[ticketId] = (quantities.value[ticketId] || 0) + 1;
}

function decrement(ticketId: string) {
  if ((quantities.value[ticketId] || 0) > 0) {
    quantities.value[ticketId]--;
  }
}

function addToCart(ticket: Ticket) {
  const qty = quantities.value[ticket.id] || 0;
  if (qty > 0) {
    emit("add-to-cart", { ticket, quantity: qty });
    quantities.value[ticket.id] = 0;
  }
}
</script>
