<template>
  <div class="mt-6 flex flex-wrap gap-2 justify-center items-center text-sm">
    <button
      :disabled="currentPage <= 1"
      class="px-3 py-1 rounded border border-border bg-surface disabled:opacity-50"
      @click="$emit('prev')"
    >
      ← Anterior
    </button>

    <button v-if="totalPages > 1" :class="pageClass(1)" @click="$emit('go', 1)">
      1
    </button>

    <span v-if="startPage > 2">...</span>

    <button
      v-for="page in middlePages"
      :key="page"
      :class="pageClass(page)"
      @click="$emit('go', page)"
    >
      {{ page }}
    </button>

    <span v-if="endPage < totalPages - 1">...</span>

    <button
      v-if="totalPages > 1 && totalPages !== 1"
      :class="pageClass(totalPages)"
      @click="$emit('go', totalPages)"
    >
      {{ totalPages }}
    </button>

    <button
      :disabled="currentPage >= totalPages"
      class="px-3 py-1 rounded border border-border bg-surface disabled:opacity-50"
      @click="$emit('next')"
    >
      Próxima →
    </button>
  </div>
  <!-- <div
    v-if="totalPages > 1"
    class="mt-4 flex gap-2 justify-center items-center text-sm"
  >
    <button
      :disabled="currentPage <= 1"
      class="px-3 py-1 rounded border border-border bg-surface disabled:opacity-50"
      @click="$emit('prev')"
    >
      ← Anterior
    </button>
    <span class="text-text-secondary"
      >Página {{ currentPage }} de {{ totalPages }}</span
    >
    <button
      :disabled="currentPage >= totalPages"
      class="px-3 py-1 rounded border border-border bg-surface disabled:opacity-50"
      @click="$emit('next')"
    >
      Próxima →
    </button>
  </div> -->
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  currentPage: number;
  totalPages: number;
}>();
defineEmits<{
  (e: "prev" | "next"): void;
  (e: "go", page: number): void;
}>();

const visibleRange = 10;

const startPage = computed(() => {
  if (props.currentPage <= 5) return 2;
  return Math.max(2, props.currentPage - 4);
});

const endPage = computed(() => {
  return Math.min(props.totalPages - 1, startPage.value + visibleRange - 1);
});

const middlePages = computed(() => {
  const pages = [];
  for (let i = startPage.value; i <= endPage.value; i++) {
    pages.push(i);
  }
  return pages;
});

const pageClass = (page: number) => {
  return [
    "px-3 py-1 rounded border border-border",
    page === props.currentPage ? "bg-primary text-white" : "bg-surface",
  ];
};
</script>
