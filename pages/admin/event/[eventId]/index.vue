<script setup lang="ts">
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "~/composables/useAuth";
import { useEvent } from "~/composables/useEvent";
import Header from "~/components/header.vue";
import TicketCreateModal from "~/components/tickets/ticket-create-modal.vue";
import BackButton from "~/components/back-button.vue";

const route = useRoute();
const router = useRouter();
const { isOrganization } = useAuth();

const showCreateTicketModal = ref(false);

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

const eventId = computed(() => route.params.eventId as string);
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
  ].filter(Boolean); // remove undefined ou vazio

  return parts.join(" - ");
});

const { event } = useEvent(eventId.value);

const goToEditPage = () => {
  router.push(`/admin/event/${eventId.value}/edit`);
};

const goToTicketsPage = () => {
  router.push(`/admin/event/${eventId.value}/ticket`);
};
</script>

<template>
  <!-- TODO BACK BUTTON -->
  <div class="min-h-screen bg-background p-6">
    <div class="max-w-4xl mx-auto space-y-6">
      <Header />

      <BackButton />

      <div v-if="event">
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
            <h2 class="text-sm text-gray-500">Inicio</h2>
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

        <!-- Se for organizador, mostra opções -->
        <div v-if="isOrganization" class="mt-8 space-x-4">
          <button
            class="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-light transition"
            @click="goToEditPage"
          >
            Editar evento
          </button>
          <button
            class="bg-accent text-white px-4 py-2 rounded-lg hover:opacity-60 transition"
            @click="showCreateTicketModal = true"
          >
            Criar ticket
          </button>
          <button
            class="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition"
            @click="goToTicketsPage"
          >
            Ver tickets
          </button>
        </div>

        <TicketCreateModal
          v-if="showCreateTicketModal"
          v-model="showCreateTicketModal"
          :event-id="event.eventId"
          @created="() => (showCreateTicketModal = false)"
        />
      </div>
    </div>
  </div>
</template>
