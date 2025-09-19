<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useApi } from "~/server/utils/useApi";
import { useDebounceFn } from "@vueuse/core";

import type { Pagination } from "~/server/types/pagination";
import type { Ticket } from "~/server/types/ticket";

import Header from "~/components/header.vue";
import TicketFilter from "~/components/tickets/ticket-filter.vue";
import TicketList from "~/components/tickets/ticket-list.vue";
import PaginationControls from "~/components/pagination-controls.vue";
import { useAuth } from "~/composables/useAuth";
import { useCart } from "~/composables/useCart";

const route = useRoute();
const router = useRouter();

const { user } = useAuth();
const { addItem } = useCart(user.value?.id);

const eventId = computed(() => route.params.eventId as string | undefined);
const tickets = ref<Ticket[]>([]);

function addToCart(payload: { ticket: Ticket; quantity: number }) {
  addItem({
    eventId: eventId.value,
    ticketId: payload.ticket.id,
    name: payload.ticket.name,
    price: payload.ticket.price,
    quantity: payload.quantity,
  });
}

// function confirmAdd() {
//   if (selectedTicket.value) {
//     addItem({
//       eventId: eventId.value,
//       ticketId: selectedTicket.value.id,
//       name: selectedTicket.value.name,
//       price: selectedTicket.value.price,
//       quantity: quantity.value,
//     });
//   }
//   showModal.value = false;
// }

const searchQuery = ref("");
const statusFilter = ref("");
const typeFilter = ref("");
const sortOption = ref("");
const direction = ref("desc");
const currentPage = ref(1);
const perPage = ref(10);
const totalPages = ref(0);

const getSortOption = computed(() => {
  switch (sortOption.value) {
    case "sold":
      return "sold";
    case "price_asc":
      return "price";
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

  if (statusFilter.value) {
    filters["filters.status"] = statusFilter.value;
  }

  if (typeFilter.value) {
    filters["filters.type"] = typeFilter.value;
  }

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

  if (response.status === "error") {
    // TODO handle error
    console.error("Erro ao buscar tickets:", response);
    return;
  }

  tickets.value = response.data.items;
  totalPages.value = response.data.metadata.total_pages;
}

onMounted(async () => {
  searchQuery.value = (route.query.search as string) || "";
  statusFilter.value =
    (route.query.status === undefined ? "" : (route.query.status as string)) ||
    "";
  typeFilter.value =
    (route.query.type === undefined ? "" : (route.query.type as string)) || "";
  sortOption.value = (route.query.sort as string) || "";
  direction.value = (route.query.direction as string) || "";
  currentPage.value = parseInt((route.query.page as string) || "1");

  if (eventId.value) {
    await fetchTickets();
  }
});

watch(
  [searchQuery, statusFilter, typeFilter, sortOption, direction, currentPage],
  useDebounceFn(() => {
    router.replace({
      query: {
        search: searchQuery.value || undefined,
        status: statusFilter.value || undefined,
        type: typeFilter.value || undefined,
        sort: sortOption.value || undefined,
        direction: direction.value || undefined,
        page: currentPage.value !== 1 ? String(currentPage.value) : undefined,
      },
    });

    if (eventId.value) {
      fetchTickets();
    }
  }, 300)
);
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="max-w-5xl mx-auto space-y-6">
      <Header />

      <header class="flex justify-between items-center mb-6">
        <h1 class="text-3xl font-semibold text-text-primary mb-2">
          Ingressos do Evento
        </h1>
      </header>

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
    </div>
  </div>
</template>
