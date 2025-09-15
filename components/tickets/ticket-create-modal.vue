<template>
  <Modal
    :model-value="modelValue"
    @update:model-value="(val) => emit('update:modelValue', val)"
  >
    <div class="p-6 bg-surface rounded-xl shadow-lg w-full max-w-lg mx-auto">
      <h2 class="text-xl font-semibold mb-4 text-text-primary">Criar ticket</h2>

      <form class="space-y-4" @submit.prevent="onSubmit">
        <div class="space-y-4">
          <input
            v-model="name"
            v-bind="nameAttr"
            placeholder="Nome do Ticket"
            class="input"
          />
          <p v-if="errors.name" class="error">{{ errors.name }}</p>

          <textarea
            v-model="description"
            v-bind="descriptionAttr"
            placeholder="Descrição"
            class="input resize-none"
          />
          <p v-if="errors.description" class="error">
            {{ errors.description }}
          </p>

          <input
            v-model="price"
            v-bind="priceAttr"
            type="number"
            step="0.01"
            min="1"
            placeholder="Preço"
            class="input"
          />
          <p v-if="errors.price" class="error">{{ errors.price }}</p>

          <input
            v-model="quantity"
            v-bind="quantityAttr"
            type="number"
            placeholder="Quantidade disponível"
            class="input"
          />
          <p v-if="errors.quantity" class="error">{{ errors.quantity }}</p>

          <div class="relative w-full sm:w-auto">
            <select
              v-model="ticketType"
              v-bind="ticketTypeAttr"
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
          </div>

          <div class="relative w-full sm:w-auto">
            <select
              v-model="ticketStatus"
              v-bind="ticketStatusAttr"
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
          </div>
        </div>

        <div class="flex justify-between space-x-2 mt-4">
          <div class="flex-1"></div>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="px-4 py-2 rounded bg-primary text-white hover:bg-primary-light transition cursor-pointer"
          >
            {{ isSubmitting ? "Carregando..." : "Criar" }}
          </button>
        </div>
      </form>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { v4 as uuidv4 } from "uuid";
import { useForm } from "vee-validate";
import { z } from "zod";
import { toast } from "vue-sonner";
import { useApi } from "~/server/utils/useApi";
import { toTypedSchema } from "@vee-validate/zod";

const props = defineProps<{
  modelValue: boolean;
  eventId: string | undefined;
}>();
const emit = defineEmits(["update:modelValue", "created"]);

const idempotencyKey = ref<string | null>(null);

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      idempotencyKey.value = uuidv4();
    } else {
      idempotencyKey.value = null;
    }
  }
);

const TicketCreateSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().max(255).optional(),
  price: z.number().min(1),
  quantity: z.number().min(0),
  ticketType: z.enum(["STANDARD", "VIP", "STUDENT", "PROMOTIONAL"]),
  ticketStatus: z.enum(["AVAILABLE", "INACTIVE", "SOLD_OUT"]),
});

type FormSchema = z.infer<typeof TicketCreateSchema>;
type SubmitSchema = FormSchema & { eventId?: string };

const { handleSubmit, errors, defineField, isSubmitting, setFieldError } =
  useForm<FormSchema>({
    validationSchema: toTypedSchema(TicketCreateSchema),
  });

const [name, nameAttr] = defineField("name");
const [description, descriptionAttr] = defineField("description");
const [price, priceAttr] = defineField("price");
const [quantity, quantityAttr] = defineField("quantity");
const [ticketType, ticketTypeAttr] = defineField("ticketType");
const [ticketStatus, ticketStatusAttr] = defineField("ticketStatus");

const fieldMapping: Record<string, keyof FormSchema> = {
  name: "name",
  description: "description",
  price: "price",
  quantity: "quantity",
  type: "ticketType",
  status: "ticketStatus",
};

const fields = [
  "name",
  "description",
  "price",
  "quantity",
  "ticketType",
  "ticketStatus",
];

const submit = async (values: SubmitSchema) => {
  if (!idempotencyKey.value) {
    idempotencyKey.value = uuidv4();
  }

  try {
    const response = await useApi(
      "/api/tickets",
      "POST",
      {
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": idempotencyKey.value,
        },
        body: values,
      },
      true
    );

    if (response.status === "error") {
      if (response.statusCode >= 400 && response.statusCode < 500) {
        idempotencyKey.value = null;
      }

      response.errors.forEach((e) => {
        const field = fieldMapping[e.property] || e.property;
        const fieldExists = fields.includes(field);

        if (fieldExists) {
          setFieldError(field, e.message);
        } else {
          toast.error(e.message || "Erro ao criar o ticket!", {
            classes: {
              toast: "bg-danger",
              title: "text-white",
            },
          });
        }
      });
      return;
    }

    if (response.status === "success") {
      toast.success("Ticket criado com sucesso!", {
        classes: { toast: "bg-accent", title: "text-white" },
      });
      emit("created", response.data);
      emit("update:modelValue", false);
      idempotencyKey.value = null;
      return;
    }
  } catch (error) {
    console.error("Error submitting form:", error); // TODO send to sentry
    toast.error("Erro inesperado ao criar o ticket!", {
      classes: { toast: "bg-danger", title: "text-white" },
    });
  }
};

const onSubmit = handleSubmit((values) => {
  submit({
    ...values,
    eventId: props.eventId,
  });
});
</script>

<style scoped>
.input {
  @apply w-full px-4 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-primary placeholder-text-secondary;
}

.radio-input {
  @apply appearance-none w-4 h-4 rounded-full border-2 border-border checked:border-4 checked:border-primary transition-colors duration-200;
}

.radio-label {
  @apply inline-flex items-center gap-2 cursor-pointer text-text-primary text-sm font-medium;
}

.radio-input:focus-visible {
  @apply outline-none ring-2 ring-primary-light;
}

.error {
  @apply text-danger text-sm;
}
</style>
