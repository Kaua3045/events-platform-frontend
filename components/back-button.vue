<template>
  <button
    type="button"
    :disabled="props.isSubmitting"
    class="flex items-center text-primary hover:text-primary-light text-sm font-medium gap-2"
    @click="router.back()"
  >
    <Icon name="heroicons:chevron-left" size="20" />
    Voltar
  </button>
</template>

<script setup>
import { useRouter } from "vue-router";

const props = defineProps({
  isSubmitting: {
    type: Boolean,
    default: false,
  },
});

const router = useRouter();
</script>
