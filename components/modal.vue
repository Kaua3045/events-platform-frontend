<template>
  <Teleport to="body">
    <Transition name="fade" appear>
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      >
        <div
          class="bg-surface rounded-xl p-6 relative max-w-lg w-full shadow-lg"
        >
          <slot />
          <button
            class="absolute top-2 right-2 text-text-primary hover:text-text-secondary"
            @click="close"
          >
            <Icon name="ph:x-bold" size="25" />
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{ modelValue: boolean }>();
const emit = defineEmits(["update:modelValue"]);
const close = () => emit("update:modelValue", false);
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
