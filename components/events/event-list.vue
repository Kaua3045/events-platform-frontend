<template>
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <div
      v-for="event in events"
      :key="event.eventId"
      class="cursor-pointer border border-border bg-surface rounded-lg p-4 mb-3 flex flex-col gap-2 justify-between items-center shadow-sm hover:shadow-md hover:scale-105 transition-transform duration-200"
      @click="$emit('view-event', event.eventId)"
    >
      <img
        :src="event.imageUrl || '/image-default.jpg'"
        alt="Imagem do evento"
        class="w-full h-40 object-cover rounded-md mb-3"
      />

      <h3 class="font-semibold text-text-primary text-lg">
        {{ event.title }}
      </h3>
      <p class="text-sm text-text-secondary mb-2">
        {{
          event.description
            ? event.description.length > 100
              ? event.description.substring(100, event.description.length - 1) +
                "..."
              : event.description
            : ""
        }}
      </p>

      <div class="mt-auto flex gap-2">
        <button
          v-if="isOrganizer"
          class="flex items-center gap-2 px-3 py-1.5 rounded-md text-white bg-primary hover:bg-primary-light transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
          @click.stop="$emit('edit', event.eventId)"
        >
          <Icon name="ph:pencil" size="20" />
          <span class="font-medium">Editar</span>
        </button>
        <button
          v-if="isOrganizer"
          class="flex items-center gap-2 px-3 py-1.5 rounded-md text-white bg-accent hover:bg-teal-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent"
          @click.stop="$emit('create-ticket', event)"
        >
          <Icon name="ph:ticket" size="20" />
          <span class="font-medium">Criar ticket</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Event } from "~/server/types/event";

defineProps<{ events: Event[]; isOrganizer: boolean }>();
defineEmits<{
  (e: "view-event" | "edit", eventId: string): void;
  (e: "create-ticket", event: Event): void;
}>();
</script>
