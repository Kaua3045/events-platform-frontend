<script setup lang="ts">
import { v4 as uuidv4 } from "uuid";
import { useRoute, useRouter } from "vue-router";
import { ref } from "vue";
import { useAuth } from "~/composables/useAuth";
import { useEvent } from "~/composables/useEvent";
import { useApi } from "~/server/utils/useApi";
import Header from "~/components/header.vue";
import {
  toDateTimeLocal,
  toISOStringWithSeconds,
} from "~/server/utils/date-utils";
import { toast } from "vue-sonner";
import BackButton from "~/components/back-button.vue";

const route = useRoute();
const router = useRouter();
const { userOrganizationMember } = useAuth();

const isSubmitting = ref(false);
const errors = ref<Record<string, string>>({});
const idempotencyKey = ref<string | null>(null);

const startAtLocal = ref("");
const finishAtLocal = ref("");

const eventId = route.params.eventId as string;

const { event, isLoading, isError } = useEvent(eventId, (fetchedEvent) => {
  if (
    fetchedEvent.organizationId !== userOrganizationMember.value?.organizationId
  ) {
    router.replace("/unauthorized"); // TODO verify this
    return false;
  } else {
    startAtLocal.value = toDateTimeLocal(fetchedEvent.startAt);
    finishAtLocal.value = toDateTimeLocal(fetchedEvent.finishAt);
    return true;
  }
});

const saveChanges = async () => {
  if (!event.value) return;
  if (!idempotencyKey.value) {
    idempotencyKey.value = uuidv4();
  }
  errors.value = {};

  try {
    event.value.startAt = toISOStringWithSeconds(startAtLocal.value);
    event.value.finishAt = toISOStringWithSeconds(finishAtLocal.value);

    const response = await useApi(
      `/api/events`,
      "PATCH",
      {
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": idempotencyKey.value,
        },
        body: {
          ...event.value,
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
          "Erro ao atualizar o evento. Corrija os campos e tente novamente.",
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
        "Erro ao atualizar o evento. Corrija os campos e tente novamente.",
        {
          classes: { toast: "bg-danger", title: "text-white" },
        }
      );
      return;
    }

    if (response.status === "success") {
      toast.success("Evento atualizado com sucesso!", {
        classes: { toast: "bg-accent", title: "text-white" },
      });
      router.push(`/admin/event/${event.value.eventId}`);
      return;
    }
  } catch (error) {
    console.error("Error submitting form:", error); // TODO send to sentry
    toast.error("Erro inesperado ao atualizar o evento!", {
      classes: { toast: "bg-danger", title: "text-white" },
    });
  }
};

const handleDelete = async () => {
  try {
    const response = await useApi(
      `/api/events`,
      "DELETE",
      {
        headers: { "Content-Type": "application/json" },
        body: {
          eventId: event.value?.eventId,
        },
        isSubmitting,
      },
      true
    );

    if (response.status === "error") {
      toast.error("Erro ao deletar o evento", {
        classes: { toast: "bg-danger", title: "text-white" },
      });
      return;
    }

    if (response.status === "success") {
      toast.success("Evento deletado com sucesso!", {
        classes: { toast: "bg-accent", title: "text-white" },
      });
      router.push("/admin/organization/admin");
      return;
    }
  } catch (error) {
    console.error("Error submitting form:", error); // TODO send to sentry
    toast.error("Erro inesperado ao deletar o evento!", {
      classes: { toast: "bg-danger", title: "text-white" },
    });
  }
};

const editAddress = () => {
  if (!eventId) return;

  router.push(`/admin/event/${eventId}/address`);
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
        v-else-if="event"
        class="bg-surface rounded-2xl shadow-md p-8 space-y-8"
      >
        <div
          class="flex items-center justify-between border-b border-border pb-3 mb-6"
        >
          <BackButton :is-submitting="isSubmitting" />
          <h1 class="text-2xl sm:text-3xl font-extrabold text-text-primary">
            Editar Evento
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
            <input v-model="event.title" class="input" />
            <p v-if="errors.title" class="error">{{ errors.title }}</p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Descrição</label
            >
            <textarea v-model="event.description" class="input" />
            <p v-if="errors.description" class="error">
              {{ errors.description }}
            </p>
          </div>

          <!-- TODO change to select categories -->
          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Categoria</label
            >
            <input v-model="event.categoryId" class="input" />
            <p v-if="errors.categoryId" class="error">
              {{ errors.categoryId }}
            </p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Início</label
            >
            <input v-model="startAtLocal" type="datetime-local" class="input" />
            <p v-if="errors.startAt" class="error">{{ errors.startAt }}</p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Fim</label
            >
            <input
              v-model="finishAtLocal"
              type="datetime-local"
              class="input"
            />
            <p v-if="errors.finishAt" class="error">{{ errors.finishAt }}</p>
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
              v-if="event.eventType === 'IN_PERSON'"
              type="button"
              :disabled="isSubmitting"
              class="bg-accent hover:bg-teal-600 active:bg-teal-700 text-white font-semibold px-5 py-2 rounded-lg shadow transition"
              @click="editAddress"
            >
              Editar Endereço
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
