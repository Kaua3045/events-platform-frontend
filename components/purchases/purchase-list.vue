<template>
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <div
      v-for="purchase in purchases"
      :key="purchase.orderId"
      class="border border-border bg-surface rounded-lg p-4 mb-3 flex flex-col gap-2 shadow-sm"
    >
      <div class="text-sm text-text-secondary flex flex-col gap-1 mt-2">
        <div>
          <span class="font-medium text-text-primary">Total: </span>
          <span>R$ {{ purchase.totalAmount.toFixed(2) }}</span>
        </div>

        <div>
          <span class="font-medium text-text-primary">Status: </span>
          <span class="uppercase">{{ purchase.status }}</span>
        </div>

        <div>
          <span class="font-medium text-text-primary">Data do pedido: </span>
          <span class="uppercase">{{
            new Date(purchase.createdAt).toLocaleString()
          }}</span>
        </div>

        <div v-if="purchase.failedAt">
          <span class="font-medium text-text-primary"
            >Pedido não autorizado:
          </span>
          <span class="uppercase">{{
            new Date(purchase.failedAt).toLocaleString()
          }}</span>
        </div>
      </div>

      <div class="mt-auto flex justify-end pt-4">
        <button
          class="flex items-center gap-2 px-3 py-1.5 rounded-md text-white bg-primary hover:bg-primary-light transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
          @click="$emit('view-purchase', purchase.orderId)"
        >
          Ver detalhes
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PurchaseList } from "~/server/types/purchase";

defineProps<{
  purchases: PurchaseList[];
}>();

defineEmits<{
  (e: "view-purchase", purchaseId: string): void;
}>();
</script>
