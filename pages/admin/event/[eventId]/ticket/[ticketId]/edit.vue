<script setup lang="ts">
import { v4 as uuidv4 } from "uuid";
import { useRoute, useRouter } from "vue-router";
import { ref } from "vue";
import { useAuth } from "~/composables/useAuth";
import { useApi } from "~/server/utils/useApi";
import Header from "~/components/header.vue";
import { toast } from "vue-sonner";
import { useTicket } from "~/composables/useTicket";
import BackButton from "~/components/back-button.vue";

const route = useRoute();
const router = useRouter();

const { isAuthenticated } = useAuth();

const isSubmitting = ref(false);
const errors = ref<Record<string, string>>({});
const idempotencyKey = ref<string | null>(null);

const ticketId = route.params.ticketId as string;
const eventId = route.params.eventId as string;

const { isError, isLoading, ticket } = useTicket(ticketId, (fetchedTicket) => {
  if (fetchedTicket.eventId !== eventId) {
    return false;
  }

  return true;
});

// TODO verify if status = 4xx clear idempotency key, in all methods
const saveChanges = async () => {
  if (!ticket.value) return;
  if (!idempotencyKey.value) {
    idempotencyKey.value = uuidv4();
  }
  errors.value = {};

  if (!isAuthenticated.value) {
    toast.error("Você precisa estar logado para editar um ticket.", {
      classes: { toast: "bg-danger", title: "text-white" },
    });
    idempotencyKey.value = null;
    router.push("/");
    return;
  }

  try {
    const response = await useApi(
      `/api/tickets/update`,
      "PATCH",
      {
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": idempotencyKey.value,
        },
        body: {
          ...ticket.value,
        },
        isSubmitting,
      },
      true
    );

    if (response.status === "error") {
      if (response.statusCode >= 400 && response.statusCode < 500) {
        idempotencyKey.value = null;
      }
      const notContainsMessage = response.errors.length === 0;

      if (notContainsMessage) {
        errors.value["default"] = response.message;
        toast.error(
          "Erro ao atualizar o ticket. Corrija os campos e tente novamente.",
          {
            classes: { toast: "bg-danger", title: "text-white" },
          }
        );
        return;
      }

      for (const err of response.errors) {
        errors.value[err.property] = err.message;
      }

      toast.error(
        "Erro ao atualizar o ticket. Corrija os campos e tente novamente.",
        {
          classes: { toast: "bg-danger", title: "text-white" },
        }
      );
      return;
    }

    if (response.status === "success") {
      toast.success("Ticket atualizado com sucesso!", {
        classes: { toast: "bg-accent", title: "text-white" },
      });
      errors.value = {};
      router.push(`/admin/event/${eventId}/ticket`);
      return;
    }
  } catch (error) {
    console.error("Error submitting form:", error); // TODO send to sentry
    toast.error("Erro inesperado ao atualizar o ticket!", {
      classes: { toast: "bg-danger", title: "text-white" },
    });
  }
};

const handleDelete = async () => {
  try {
    const response = await useApi(
      `/api/tickets/delete`,
      "DELETE",
      {
        headers: { "Content-Type": "application/json" },
        body: {
          ticketId: ticket.value?.id,
        },
        isSubmitting,
      },
      true
    );

    if (response.status === "error") {
      toast.error("Erro ao deletar o ticket", {
        classes: { toast: "bg-danger", title: "text-white" },
      });
      return;
    }

    if (response.status === "success") {
      toast.success("Ticket deletado com sucesso!", {
        classes: { toast: "bg-accent", title: "text-white" },
      });
      router.push(`/admin/event/${eventId}/ticket`);
      return;
    }
  } catch (error) {
    console.error("Error submitting form:", error); // TODO send to sentry
    toast.error("Erro inesperado ao deletar o ticket!", {
      classes: { toast: "bg-danger", title: "text-white" },
    });
  }
};
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <Header />
    <div class="max-w-4xl mx-auto">
      <div
        v-if="isLoading"
        class="text-text-secondary text-center py-10 font-medium"
      >
        Carregando evento...
      </div>
      <div
        v-else-if="isError"
        class="text-danger text-center py-10 font-semibold"
      >
        Erro ao carregar evento.
      </div>

      <div
        v-else-if="ticket"
        class="bg-surface rounded-2xl shadow-md p-8 space-y-8"
      >
        <div
          class="flex items-center justify-between border-b border-border pb-3 mb-6"
        >
          <BackButton :is-submitting="isSubmitting" />
          <h1
            class="text-3xl font-extrabold text-text-primary border-b border-border pb-3"
          >
            Editar Ticket
          </h1>
        </div>

        <form class="space-y-4" @submit.prevent="saveChanges">
          <div>
            <p v-if="errors.default" class="error">{{ errors.default }}</p>
          </div>
          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Nome</label
            >
            <input v-model="ticket.name" class="input" />
            <p v-if="errors.name" class="error">{{ errors.name }}</p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Descrição</label
            >
            <textarea v-model="ticket.description" class="input" />
            <p v-if="errors.description" class="error">
              {{ errors.description }}
            </p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Preço</label
            >
            <input
              v-model="ticket.price"
              type="number"
              step="0.01"
              min="1"
              class="input"
            />
            <p v-if="errors.price" class="error">{{ errors.price }}</p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Quantity</label
            >
            <input v-model="ticket.quantity" type="number" class="input" />
            <p v-if="errors.quantity" class="error">{{ errors.quantity }}</p>
          </div>

          <div class="relative w-full sm:w-auto">
            <select
              v-model="ticket.ticketType"
              class="appearance-none w-full px-3 py-2 pr-10 rounded-md border border-border bg-surface text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition"
            >
              <option value="STANDARD">Padrão</option>
              <option value="VIP">Vip</option>
              <option value="STUDENT">Estudante</option>
              <option value="PROMOTIONAL">Promocional</option>
            </select>
            <div
              class="pointer-events-none absolute inset-y-0 right-2 flex items-center text-text-secondary"
            >
              <Icon name="ph:caret-down" size="16" />
            </div>
            <p v-if="errors.type" class="error">{{ errors.type }}</p>
          </div>

          <div class="relative w-full sm:w-auto">
            <select
              v-model="ticket.ticketStatus"
              class="appearance-none w-full px-3 py-2 pr-10 rounded-md border border-border bg-surface text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition"
            >
              <option value="AVAILABLE">Disponível</option>
              <option value="INACTIVE">Inativo</option>
              <option value="SOLD_OUT">Esgotado</option>
            </select>
            <div
              class="pointer-events-none absolute inset-y-0 right-2 flex items-center text-text-secondary"
            >
              <Icon name="ph:caret-down" size="16" />
            </div>
            <p v-if="errors.status" class="error">{{ errors.status }}</p>
          </div>

          <div class="flex justify-between">
            <button
              type="button"
              :disabled="isSubmitting"
              class="bg-danger hover:bg-red-400 active:bg-red-800 text-white font-semibold px-5 py-2 rounded-lg shadow transition"
              @click="handleDelete"
            >
              Excluir
            </button>

            <button
              type="submit"
              :disabled="isSubmitting"
              class="bg-primary hover:bg-primary-light text-white px-4 py-2 rounded-lg shadow"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.input {
  @apply w-full px-4 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-primary placeholder-text-secondary;
}

.error {
  @apply text-danger text-sm;
}
</style>
