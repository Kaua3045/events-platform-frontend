<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import EventList from "~/components/events/event-list.vue";
import { useApi } from "~/server/utils/useApi";
import type { Pagination } from "~/server/types/pagination";
import type { Event } from "~/server/types/event";
import Header from "~/components/header.vue";
import EventFilter from "~/components/events/event-filter.vue";
import PaginationControls from "~/components/pagination-controls.vue";
import { useDebounceFn } from "@vueuse/core";
import {
  toISOStringWithSeconds,
  toDateTimeLocal,
} from "~/server/utils/date-utils";

const route = useRoute();
const router = useRouter();

const events = ref<Event[]>([]);

const searchQuery = ref("");
const statusFilter = ref("");
const typeFilter = ref("");
const startDate = ref<string | null>(null);
const endDate = ref<string | null>(null);
const currentPage = ref(1);
const perPage = ref(10);
const totalPages = ref(0);

async function fetchEvents() {
  const filters: Record<string, string> = {};

  if (statusFilter.value) {
    filters["filters.status"] = statusFilter.value;
  }

  if (typeFilter.value) {
    filters["filters.eventType"] = typeFilter.value;
  }

  const response = await useApi<Pagination<Event>>(
    `/api/events/list`,
    "GET",
    {
      headers: { "Content-Type": "application/json" },
      params: {
        search: searchQuery.value,
        page: currentPage.value,
        perPage: perPage.value,
        sort: "createdAt", // TODO change to receive this param
        direction: "asc", // TODO change to receive this param
        startDate:
          startDate.value != null
            ? toISOStringWithSeconds(startDate.value)
            : null,
        endDate:
          endDate.value != null ? toISOStringWithSeconds(endDate.value) : null,
        ...filters,
      },
    },
    true
  );

  if (response.status === "error") {
    console.error("Erro ao buscar eventos:", response);
    return;
  }

  events.value = response.data.items;
  totalPages.value = response.data.metadata.total_pages;
}

// Ao montar a página, busca user e eventos
onMounted(async () => {
  // isLoadingUser.value = true;
  // await fetchUser();
  // isLoadingUser.value = false;

  searchQuery.value = (route.query.search as string) || "";
  statusFilter.value =
    (route.query.status === undefined ? "" : (route.query.status as string)) ||
    "";
  typeFilter.value =
    (route.query.type === undefined ? "" : (route.query.type as string)) || "";
  startDate.value = toDateTimeLocal(route.query.startDate as string) || null;
  endDate.value = toDateTimeLocal(route.query.endDate as string) || null;
  currentPage.value = parseInt((route.query.page as string) || "1");

  await fetchEvents();
});

// Observe mudanças no organizationId para disparar a busca de eventos (se mudar dinamicamente)
// watch(organizationId, (newOrgId) => {
//   if (newOrgId && !isLoading.value) {
//     console.log("Organization ID changed, fetching events for:", newOrgId);
//     fetchEvents(newOrgId);
//   }
// });

// TODO implement debounce
watch(
  [searchQuery, statusFilter, typeFilter, startDate, endDate, currentPage],
  useDebounceFn(() => {
    router.replace({
      query: {
        search: searchQuery.value || undefined,
        status: statusFilter.value || undefined,
        type: typeFilter.value || undefined,
        startDate: startDate.value || undefined,
        endDate: endDate.value || undefined,
        page: currentPage.value !== 1 ? String(currentPage.value) : undefined, // TODO verify this logic
      },
    });

    fetchEvents();
  }, 300)
);

const goToViewEventPage = (eventId: string) => {
  if (!eventId) return;

  router.push(`/events/${eventId}`);
};
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="max-w-5xl mx-auto space-y-6">
      <Header />
      <header class="flex justify-between items-center mb-6">
        <h1 class="text-3xl font-semibold text-text-primary mb-2">Eventos</h1>
      </header>

      <EventFilter
        v-model:search-query="searchQuery"
        v-model:status-filter="statusFilter"
        v-model:type-filter="typeFilter"
        v-model:start-date="startDate"
        v-model:end-date="endDate"
        @filter="
          currentPage = 1;
          fetchEvents();
        "
      />

      <EventList
        :events="events"
        :is-organizer="false"
        @view-event="goToViewEventPage"
      />

      <PaginationControls
        :current-page="currentPage"
        :total-pages="totalPages"
        @prev="
          currentPage--;
          fetchEvents();
        "
        @next="
          currentPage++;
          fetchEvents();
        "
        @go="
        (p: number) => {
          currentPage = p;
          fetchEvents();
        }
        "
      />
    </div>
  </div>
</template>
