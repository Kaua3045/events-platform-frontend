<template>
  <div class="min-h-screen bg-background p-6">
    <div class="max-w-4xl mx-auto space-y-6">
      <Header />

      <BackButton />

      <div v-if="purchase">
        <!-- Título e status -->
        <div class="flex justify-between items-center mb-4">
          <h1 class="text-3xl font-bold text-text-primary">
            Purchase #{{ purchase.orderId }}
          </h1>

          <span
            class="text-sm px-3 py-1 rounded-full"
            :class="{
              'bg-green-100 text-green-800': purchase.status === 'PAID',
              'bg-yellow-100 text-yellow-800':
                purchase.status === 'PAYMENT_PENDING',
              'bg-gray-200 text-gray-700': purchase.status === 'CREATED',
              'bg-red-100 text-red-800': purchase.status === 'REFUNDED',
            }"
          >
            {{ convertPurchaseStatus(purchase.status) }}
          </span>
        </div>

        <!-- Informações detalhadas -->
        <div
          class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white rounded-xl p-6 shadow"
        >
          <div>
            <h2 class="text-sm text-gray-500">Preço Total</h2>
            <p class="text-lg font-medium">
              ${{ purchase.totalAmount.toFixed(2) }}
            </p>
          </div>

          <div>
            <h2 class="text-sm text-gray-500">Criado em</h2>
            <p class="text-lg font-medium">
              {{ new Date(purchase.createdAt).toLocaleString() }}
            </p>
          </div>

          <div>
            <h2 class="text-sm text-gray-500">Pagamento</h2>
            <p class="text-lg font-medium">
              {{ convertPaymentMethod(purchase.paymentMethod) }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import Header from "~/components/header.vue";
import BackButton from "~/components/back-button.vue";
import { usePurchase } from "~/composables/usePurchase";

const route = useRoute();
const purchaseId = computed(() => route.params.purchaseId as string);
const { purchase } = usePurchase(purchaseId.value);

const convertPurchaseStatus = (status: string) => {
  switch (status) {
    case "CREATED":
      return "Criada";
    case "PAYMENT_PENDING":
      return "Pagamento pendente";
    case "PAZYMENT_APPROVED":
      return "Pagamento aprovado";
    case "PAID":
      return "Pago";
    case "REFUNDED":
      return "Reembolsado";
    default:
      return "Desconhecido";
  }
};

const convertPaymentMethod = (method: string) => {
  switch (method) {
    case "CREDIT_CARD":
      return "Cartão de Crédito";
    case "PIX":
      return "PIX";
    case "BOLETO":
      return "Boleto";
    default:
      return "Desconhecido";
  }
};
</script>
