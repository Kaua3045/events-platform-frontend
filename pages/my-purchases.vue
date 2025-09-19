<template>
  <div class="min-h-screen bg-background p-6">
    <div class="max-w-5xl mx-auto space-y-6">
      <Header />

      <header class="flex justify-between items-center mb-6">
        <h1 class="text-3xl font-semibold text-text-primary mb-2">
          Minhas Compras
        </h1>
      </header>

      <!-- Filtros -->
      <div class="flex flex-wrap gap-4 mb-6">
        <select
          v-model="statusFilter"
          class="border border-border rounded-lg px-4 py-2"
        >
          <option value="">Todos os status</option>
          <option value="created">Criada</option>
          <option value="payment_pending">Pagamento pendente</option>
          <option value="payment_approved">Pagamento aprovado</option>
          <option value="paid">Pago</option>
          <option value="refunded">Reembolsado</option>
        </select>

        <input
          v-model="startDate"
          type="date"
          class="border border-border rounded-lg px-4 py-2"
          placeholder="Data inicial"
        />
        <input
          v-model="endDate"
          type="date"
          class="border border-border rounded-lg px-4 py-2"
          placeholder="Data final"
        />

        <select
          v-model="sort"
          class="border border-border rounded-lg px-4 py-2"
        >
          <option value="created_at">Mais recentes</option>
          <option value="total_amount">Preço</option>
        </select>

        <select
          v-model="direction"
          class="border border-border rounded-lg px-4 py-2"
        >
          <option value="asc">Ascendente</option>
          <option value="desc">Descendente</option>
        </select>
      </div>

      <PurchaseList
        :purchases="purchases"
        @view-purchase="goToPurchaseDetails"
      />

      <PaginationControls
        :current-page="currentPage"
        :total-pages="totalPages"
        @prev="prevPage"
        @next="nextPage"
        @go="goToPage"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useAuth } from "~/composables/useAuth";
import { useApi } from "~/server/utils/useApi";
import type { Pagination } from "~/server/types/pagination";
import type { Purchase as PurchaseType } from "~/server/types/purchase";
import Header from "~/components/header.vue";
import PurchaseList from "~/components/purchases/purchase-list.vue";
import PaginationControls from "~/components/pagination-controls.vue";
import { useDebounceFn } from "@vueuse/core";

const { user } = useAuth();
const router = useRouter();
const route = useRoute();

const purchases = ref<PurchaseType[]>([]);
const currentPage = ref(1);
const perPage = ref(10);
const totalPages = ref(0);

const searchQuery = ref("");
const statusFilter = ref("");
const sort = ref("createdAt");
const direction = ref("asc");
const startDate = ref<string | null>(null);
const endDate = ref<string | null>(null);

// Função de busca com filtros, sort e paginação
async function fetchPurchases() {
  if (!user.value) return;

  const params: Record<string, string | number> = {
    page: currentPage.value,
    perPage: perPage.value,
    sort: sort.value,
    direction: direction.value,
  };

  if (searchQuery.value) params["search"] = searchQuery.value;
  if (statusFilter.value) params["status"] = statusFilter.value;
  if (startDate.value) params["startDate"] = startDate.value;
  if (endDate.value) params["endDate"] = endDate.value;

  const response = await useApi<Pagination<PurchaseType>>(
    `/api/orders/${user.value.id}/purchases`,
    "GET",
    { headers: { "Content-Type": "application/json" }, params },
    true
  );

  if (response.status === "error") {
    console.error("Erro ao buscar compras:", response);
    return;
  }

  purchases.value = response.data.items;
  totalPages.value = response.data.metadata.total_pages;
}

// Controle de paginação
function prevPage() {
  if (currentPage.value > 1) currentPage.value--;
}

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++;
}

function goToPage(page: number) {
  currentPage.value = page;
}

// Redirecionamento para detalhes da compra
function goToPurchaseDetails(purchaseId: string) {
  router.push(`/purchases/${purchaseId}`);
}

onMounted(() => {
  const query = route.query;
  searchQuery.value = (query.search as string) || "";
  statusFilter.value = (query.status as string) || "";
  sort.value = (query.sort as string) || "createdAt";
  direction.value = (query.direction as string) || "asc";
  startDate.value = (query.startDate as string) || null;
  endDate.value = (query.endDate as string) || null;
  currentPage.value = parseInt((query.page as string) || "1");

  fetchPurchases();
});

watch(
  [searchQuery, statusFilter, sort, direction, startDate, endDate, currentPage],
  useDebounceFn(() => {
    router.replace({
      query: {
        search: searchQuery.value || undefined,
        status: statusFilter.value || undefined,
        sort: sort.value || undefined,
        direction: direction.value || undefined,
        startDate: startDate.value || undefined,
        endDate: endDate.value || undefined,
        page: currentPage.value !== 1 ? String(currentPage.value) : undefined,
      },
    });

    fetchPurchases();
  }, 300)
);
</script>
