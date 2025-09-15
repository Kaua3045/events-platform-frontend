<script setup lang="ts">
import { v4 as uuidv4 } from "uuid";
import { useRoute, useRouter } from "vue-router";
import { ref } from "vue";
import { useAuth } from "~/composables/useAuth";
import { useEvent } from "~/composables/useEvent";
import { useApi } from "~/server/utils/useApi";
import Header from "~/components/header.vue";
import { toast } from "vue-sonner";
import BackButton from "~/components/back-button.vue";

const route = useRoute();
const router = useRouter();
const { userOrganizationMember } = useAuth();

const isSubmitting = ref(false);
const errors = ref<Record<string, string>>({});
const idempotencyKey = ref<string | null>(null);

const eventId = route.params.eventId as string;

const { event, isLoading, isError } = useEvent(eventId, (fetchedEvent) => {
  if (
    fetchedEvent.organizationId !== userOrganizationMember.value?.organizationId
  ) {
    router.replace("/unauthorized"); // TODO verify this
    return false;
  } else {
    return true;
  }
});

const saveChanges = async () => {
  if (!idempotencyKey.value) {
    idempotencyKey.value = uuidv4();
  }
  errors.value = {};

  try {
    const response = await useApi(
      `/api/events`,
      "PATCH",
      {
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": idempotencyKey.value || "",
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
      router.push(`/admin/event/${event.value?.eventId}`);
      return;
    }
  } catch (error) {
    console.error("Error submitting form:", error); // TODO send to sentry
    toast.error("Erro inesperado ao atualizar o evento!", {
      classes: { toast: "bg-danger", title: "text-white" },
    });
  }
};

const goBack = async () => {
  if (!event.value) return;

  router.push(`/admin/event/${event.value.eventId}/edit`);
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
        v-else-if="event && event.address"
        class="bg-surface rounded-2xl shadow-md p-8 space-y-8"
      >
        <div
          class="flex items-center justify-between border-b border-border pb-3 mb-6"
        >
          <BackButton :is-submitting="isSubmitting" />
          <h1
            class="text-3xl font-extrabold text-text-primary border-b border-border pb-3"
          >
            Editar Endereço do Evento
          </h1>
        </div>

        <form class="space-y-4" @submit.prevent="saveChanges">
          <div>
            <p v-if="errors.default" class="error">{{ errors.default }}</p>
          </div>
          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Rua</label
            >
            <input v-model="event.address.street" class="input" />
            <p v-if="errors.street" class="error">{{ errors.street }}</p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Número</label
            >
            <input v-model="event.address.number" class="input" />
            <p v-if="errors.number" class="error">{{ errors.number }}</p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Complemento</label
            >
            <input v-model="event.address.complement" class="input" />
            <p v-if="errors.complement" class="error">
              {{ errors.complement }}
            </p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Bairro</label
            >
            <input v-model="event.address.neighborhood" class="input" />
            <p v-if="errors.neighborhood" class="error">
              {{ errors.neighborhood }}
            </p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Cidade</label
            >
            <input v-model="event.address.city" class="input" />
            <p v-if="errors.city" class="error">{{ errors.city }}</p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >Estado</label
            >
            <input v-model="event.address.state" class="input" />
            <p v-if="errors.state" class="error">{{ errors.state }}</p>
          </div>

          <div>
            <!-- TODO se o cep mudar precisamos re-buscar os dados e atualizar os campos corretamente -->
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >CEP</label
            >
            <input v-model="event.address.postalCode" class="input" />
            <p v-if="errors.postalCode" class="error">
              {{ errors.postalCode }}
            </p>
          </div>

          <div>
            <label class="block mb-2 text-sm font-semibold text-text-secondary"
              >País</label
            >
            <input v-model="event.address.country" class="input" />
            <p v-if="errors.country" class="error">{{ errors.country }}</p>
          </div>

          <div class="flex justify-between">
            <button
              type="button"
              :disabled="isSubmitting"
              class="px-4 py-2 rounded border border-border text-text-secondary hover:bg-gray-100 transition cursor-pointer"
              @click="goBack"
            >
              Voltar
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
