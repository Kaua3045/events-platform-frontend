<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { OrganizationMemberRole } from "~/server/types/organization";
import EventList from "~/components/events/event-list.vue";
import EventCreateModal from "~/components/events/event-create-modal.vue";
import { useAuth } from "~/composables/useAuth";
import { useApi } from "~/server/utils/useApi";
import type { Pagination } from "~/server/types/pagination";
import type { Event } from "~/server/types/event";
import Header from "~/components/header.vue";
import EventFilter from "~/components/events/event-filter.vue";
import PaginationControls from "~/components/pagination-controls.vue";
import { useDebounceFn } from "@vueuse/core";
import TicketCreateModal from "~/components/tickets/ticket-create-modal.vue";
import {
  toISOStringWithSeconds,
  toDateTimeLocal,
} from "~/server/utils/date-utils";

const { userOrganizationMember, isOrganization } = useAuth();
const route = useRoute();
const router = useRouter();

const organizationId = computed(
  () => userOrganizationMember.value?.organizationId ?? null
);
const canCreateEvent = computed(
  () => userOrganizationMember.value?.role === OrganizationMemberRole.OWNER
);

const events = ref<Event[]>([]);
const showCreateModal = ref(false);
const showCreateTicketModal = ref(false);
const selectedEvent = ref<Event | undefined>(undefined);

const searchQuery = ref("");
const statusFilter = ref("");
const typeFilter = ref("");
const startDate = ref<string | null>(null);
const endDate = ref<string | null>(null);
const currentPage = ref(1);
const perPage = ref(10);
const totalPages = ref(0);

async function fetchEvents(orgId: string | undefined) {
  const filters: Record<string, string> = {};

  if (statusFilter.value) {
    filters["filters.status"] = statusFilter.value;
  }

  if (typeFilter.value) {
    filters["filters.eventType"] = typeFilter.value;
  }

  const response = await useApi<Pagination<Event>>(
    `/api/organizations/${orgId}/events`,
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

  if (organizationId.value) {
    await fetchEvents(organizationId.value);
  }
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

    if (organizationId.value) {
      fetchEvents(organizationId.value);
    }
  }, 300)
);

function handleEventCreated() {
  fetchEvents(userOrganizationMember.value?.organizationId);
  showCreateModal.value = false;
}

function handleTicketCreated() {
  showCreateTicketModal.value = false;
}

const goToEditPage = (eventId: string) => {
  if (!eventId) return;

  router.push(`/admin/event/${eventId}/edit`);
};

const goToViewEventPage = (eventId: string) => {
  if (!eventId) return;

  router.push(`/admin/event/${eventId}`);
};
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="max-w-5xl mx-auto space-y-6">
      <Header />
      <header class="flex justify-between items-center mb-6">
        <h1 class="text-3xl font-semibold text-text-primary mb-2">
          Eventos da Organização
        </h1>
        <button
          v-if="canCreateEvent"
          class="bg-primary hover:bg-primary-light text-white px-4 py-2 rounded-lg shadow transition font-medium"
          @click="showCreateModal = true"
        >
          + Criar evento
        </button>
      </header>

      <EventFilter
        v-model:search-query="searchQuery"
        v-model:status-filter="statusFilter"
        v-model:type-filter="typeFilter"
        v-model:start-date="startDate"
        v-model:end-date="endDate"
        @filter="
          currentPage = 1;
          fetchEvents(userOrganizationMember?.organizationId);
        "
      />

      <EventList
        :events="events"
        :is-organizer="isOrganization"
        @edit="goToEditPage"
        @view-event="goToViewEventPage"
        @create-ticket="
          (event: Event) => {
            selectedEvent = event;
            showCreateTicketModal = true;
          }
        "
      />

      <PaginationControls
        :current-page="currentPage"
        :total-pages="totalPages"
        @prev="
          currentPage--;
          fetchEvents(userOrganizationMember?.organizationId);
        "
        @next="
          currentPage++;
          fetchEvents(userOrganizationMember?.organizationId);
        "
        @go="
        (p: number) => {
          currentPage = p;
          fetchEvents(userOrganizationMember?.organizationId);
        }
        "
      />

      <EventCreateModal
        v-if="showCreateModal"
        v-model="showCreateModal"
        :organization-id="userOrganizationMember?.organizationId"
        @created="handleEventCreated"
      />

      <TicketCreateModal
        v-if="showCreateTicketModal"
        v-model="showCreateTicketModal"
        :event-id="selectedEvent?.eventId"
        @created="handleTicketCreated"
      />
    </div>
  </div>
</template>
