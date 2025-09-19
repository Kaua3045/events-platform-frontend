<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { useEvent } from "~/composables/useEvent";
import { useApi } from "~/server/utils/useApi";
import { useDebounceFn } from "@vueuse/core";

import type { Pagination } from "~/server/types/pagination";
import type { Ticket } from "~/server/types/ticket";

import Header from "~/components/header.vue";
import BackButton from "~/components/back-button.vue";
import TicketFilter from "~/components/tickets/ticket-filter.vue";
import TicketList from "~/components/tickets/ticket-list.vue";
import PaginationControls from "~/components/pagination-controls.vue";
import { useAuth } from "~/composables/useAuth";
import { useCart } from "~/composables/useCart";

const route = useRoute();

const { user } = useAuth();
const { addItem } = useCart(user.value?.id);

const eventId = computed(() => route.params.eventId as string);
const { event } = useEvent(eventId.value);

const location = computed(() => {
  if (!event.value) return "";
  if (event.value.eventType !== "IN_PERSON") return undefined;
  if (event.value.address === undefined) return "Localização não definida";

  const addr = event.value.address;
  const parts = [
    `${addr.street}, ${addr.number}`,
    addr.complement,
    addr.neighborhood,
    `${addr.city}/${addr.state}`,
    `CEP: ${addr.postalCode}`,
    addr.country,
  ].filter(Boolean);

  return parts.join(" - ");
});

const tickets = ref<Ticket[]>([]);
const searchQuery = ref("");
const statusFilter = ref("");
const typeFilter = ref("");
const sortOption = ref("");
const direction = ref("desc");
const currentPage = ref(1);
const perPage = ref(10);
const totalPages = ref(0);

function addToCart(payload: { ticket: Ticket; quantity: number }) {
  addItem({
    eventId: eventId.value,
    ticketId: payload.ticket.id,
    name: payload.ticket.name,
    price: payload.ticket.price,
    quantity: payload.quantity,
  });
}

const getSortOption = computed(() => {
  switch (sortOption.value) {
    case "sold":
      return "sold";
    case "price_asc":
    case "price_desc":
      return "price";
    default:
      return "created_at";
  }
});

const getDirection = computed(() => {
  if (sortOption.value === "price_asc") return "asc";
  if (sortOption.value === "price_desc") return "desc";
  return direction.value;
});

async function fetchTickets() {
  const filters: Record<string, string> = {};
  if (statusFilter.value) filters["filters.status"] = statusFilter.value;
  if (typeFilter.value) filters["filters.type"] = typeFilter.value;

  const response = await useApi<Pagination<Ticket>>(
    `/api/tickets/${eventId.value}`,
    "GET",
    {
      headers: { "Content-Type": "application/json" },
      params: {
        search: searchQuery.value,
        page: currentPage.value,
        perPage: perPage.value,
        sort: getSortOption.value,
        direction: getDirection.value,
        ...filters,
      },
    },
    true
  );

  if (response.status === "success") {
    tickets.value = response.data.items;
    totalPages.value = response.data.metadata.total_pages;
  } else {
    console.error("Erro ao buscar tickets:", response);
  }
}

onMounted(async () => {
  await fetchTickets();
});

watch(
  [searchQuery, statusFilter, typeFilter, sortOption, direction, currentPage],
  useDebounceFn(() => {
    if (eventId.value) fetchTickets();
  }, 300)
);

const convertEventStatus = (status: string) => {
  switch (status) {
    case "SCHEDULED":
      return "Agendado";
    case "STARTED":
      return "Iniciado";
    case "FINISHED":
      return "Finalizado";
    case "DELETED":
      return "Cancelado";
    default:
      return "Desconhecido";
  }
};

const convertEventType = (type: string) => {
  switch (type) {
    case "IN_PERSON":
      return "Presencial";
    case "REMOTE":
      return "Online";
    default:
      return "Desconhecido";
  }
};
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="max-w-6xl mx-auto space-y-8">
      <Header />
      <BackButton />

      <div v-if="event" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside class="lg:col-span-1 space-y-6">
          <h2 class="text-2xl font-semibold text-text-primary">
            Ingressos disponíveis
          </h2>

          <TicketFilter
            v-model:search-query="searchQuery"
            v-model:status-filter="statusFilter"
            v-model:type-filter="typeFilter"
            v-model:sort-option="sortOption"
            v-model:direction="direction"
            @filter="
              currentPage = 1;
              fetchTickets();
            "
          />

          <TicketList
            :tickets="tickets"
            :is-organizer="false"
            @add-to-cart="addToCart"
          />

          <PaginationControls
            :current-page="currentPage"
            :total-pages="totalPages"
            @prev="
              currentPage--;
              fetchTickets();
            "
            @next="
              currentPage++;
              fetchTickets();
            "
            @go="
              (p: number) => {
                currentPage = p;
                fetchTickets();
              }
            "
          />
        </aside>

        <main class="lg:col-span-2 space-y-6">
          <div class="flex justify-between items-center mb-4">
            <h1 class="text-3xl font-bold text-text-primary">
              {{ event.title }}
            </h1>

            <span
              class="text-sm px-3 py-1 rounded-full"
              :class="{
                'bg-green-100 text-green-800': event.eventStatus === 'STARTED',
                'bg-danger opacity-10 text-text-secondary':
                  event.eventStatus === 'DELETED',
                'bg-gray-200 text-gray-700': event.eventStatus !== 'STARTED',
              }"
            >
              {{ convertEventStatus(event.eventStatus) }}
            </span>
          </div>

          <img
            :src="event.imageUrl || '/image-default.jpg'"
            alt="Imagem do evento"
            class="w-full h-48 object-cover rounded-md mb-3"
          />

          <div
            class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white rounded-xl p-6 shadow"
          >
            <div>
              <p class="text-lg font-medium">{{ event.description }}</p>
            </div>
            <div>
              <h2 class="text-sm text-gray-500">Tipo</h2>
              <p class="text-lg font-medium">
                {{ convertEventType(event.eventType) }}
              </p>
            </div>
            <div>
              <h2 class="text-sm text-gray-500">Início</h2>
              <p class="text-lg font-medium">
                {{ new Date(event.startAt).toLocaleString() }}
              </p>
            </div>
            <div>
              <h2 class="text-sm text-gray-500">Fim</h2>
              <p class="text-lg font-medium">
                {{ new Date(event.finishAt).toLocaleString() }}
              </p>
            </div>
            <div v-if="event.eventType === 'IN_PERSON'">
              <h2 class="text-sm text-gray-500">Local</h2>
              <p class="text-lg font-medium">{{ location }}</p>
            </div>
            <div>
              <h2 class="text-sm text-gray-500">Criado em</h2>
              <p class="text-lg font-medium">
                {{ new Date(event.createdAt).toLocaleDateString() }}
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>
