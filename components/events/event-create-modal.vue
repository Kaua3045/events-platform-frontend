<template>
  <Modal
    :model-value="modelValue"
    @update:model-value="(val) => emit('update:modelValue', val)"
  >
    <div class="p-6 bg-surface rounded-xl shadow-lg w-full max-w-lg mx-auto">
      <h2 class="text-xl font-semibold mb-4 text-text-primary">Criar evento</h2>

      <form class="space-y-3" @submit.prevent="onSubmit">
        <template v-if="currentStep === 1">
          <input
            v-model="title"
            v-bind="titleAttr"
            placeholder="Título do evento"
            class="input"
          />
          <p v-if="errors.title" class="error">{{ errors.title }}</p>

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
            v-model="categoryId"
            v-bind="categoryIdAttr"
            placeholder="Categoria"
            class="input"
          />
          <p v-if="errors.categoryId" class="error">{{ errors.categoryId }}</p>

          <input
            v-model="startAt"
            v-bind="startAtAttr"
            type="datetime-local"
            placeholder="Início"
            class="input"
          />
          <p v-if="errors.startAt" class="error">{{ errors.startAt }}</p>

          <input
            v-model="finishAt"
            v-bind="finishAtAttr"
            type="datetime-local"
            placeholder="Fim"
            class="input"
          />
          <p v-if="errors.finishAt" class="error">{{ errors.finishAt }}</p>

          <div class="mb-2 flex items-center gap-1">
            <label class="flex items-center gap-1 radio-label">
              <input
                v-model="eventTypeValue"
                class="radio-input"
                type="radio"
                value="REMOTE"
              />
              Remoto
            </label>
            <label class="ml-4 flex items-center gap-1 radio-label">
              <input
                v-model="eventTypeValue"
                class="radio-input"
                type="radio"
                value="IN_PERSON"
              />
              Presencial
            </label>
            <p v-if="errors.eventType" class="error">{{ errors.eventType }}</p>
          </div>
        </template>

        <template v-if="currentStep === 2 && eventTypeValue === 'IN_PERSON'">
          <input
            v-model="address.postalCode"
            placeholder="CEP"
            class="input"
            @blur="onPostalCodeBlur"
          />
          <p v-if="errors['address.postalCode']" class="error">
            {{ errors["address.postalCode"] }}
          </p>

          <input v-model="address.street" placeholder="Rua" class="input" />
          <p v-if="errors['address.street']" class="error">
            {{ errors["address.street"] }}
          </p>

          <input v-model="address.number" placeholder="Número" class="input" />
          <p v-if="errors['address.number']" class="error">
            {{ errors["address.number"] }}
          </p>

          <input
            v-model="address.complement"
            placeholder="Complemento"
            class="input"
          />
          <p v-if="errors['address.complement']" class="error">
            {{ errors["address.complement"] }}
          </p>

          <input
            v-model="address.neighborhood"
            placeholder="Bairro"
            class="input"
          />
          <p v-if="errors['address.neighborhood']" class="error">
            {{ errors["address.neighborhood"] }}
          </p>

          <input v-model="address.city" placeholder="Cidade" class="input" />
          <p v-if="errors['address.city']" class="error">
            {{ errors["address.city"] }}
          </p>

          <input v-model="address.state" placeholder="Estado" class="input" />
          <p v-if="errors['address.state']" class="error">
            {{ errors["address.state"] }}
          </p>

          <input v-model="address.country" placeholder="País" class="input" />
          <p v-if="errors['address.country']" class="error">
            {{ errors["address.country"] }}
          </p>
        </template>

        <div class="flex justify-between space-x-2 mt-4">
          <button
            v-if="currentStep > 1"
            type="button"
            :disabled="isSubmitting"
            class="px-4 py-2 rounded border border-border text-text-secondary hover:bg-gray-100 transition cursor-pointer"
            @click="prevStep"
          >
            Voltar
          </button>
          <div class="flex-1"></div>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="px-4 py-2 rounded bg-primary text-white hover:bg-primary-light transition cursor-pointer"
          >
            {{
              isSubmitting
                ? "Carregando..."
                : currentStep === maxStep
                ? "Criar"
                : "Próximo"
            }}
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
import { toISOStringWithSeconds } from "~/server/utils/date-utils";

const props = defineProps<{
  modelValue: boolean;
  organizationId: string | undefined;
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

const AddressSchema = z.object({
  street: z.string().min(1, "Rua é obrigatória"),
  number: z.string().min(1, "Número é obrigatório"),
  complement: z.string().optional(),
  neighborhood: z.string().min(1).max(100),
  city: z.string().min(1).max(100),
  state: z.string().min(1).max(60),
  postalCode: z.string().min(8, "CEP é obrigatório"),
  country: z.string().min(1).max(10),
});

const EventCreateBaseSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().max(255).optional(),
  eventType: z.enum(["REMOTE", "IN_PERSON"]),
  categoryId: z.string().max(26),
  startAt: z.string(),
  finishAt: z.string(),
  address: AddressSchema.optional(),
});

const EventCreateSchema = EventCreateBaseSchema.superRefine((data, ctx) => {
  if (data.eventType === "IN_PERSON" && !data.address) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Endereço é obrigatório para eventos presenciais",
      path: ["address"],
    });
  }
});

type FormSchema = z.infer<typeof EventCreateSchema>;

const currentStep = ref(1);
const maxStep = computed(() => (eventType.value === "IN_PERSON" ? 2 : 1));

const address = reactive({
  postalCode: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
  country: "Brasil",
});

const {
  handleSubmit,
  errors,
  defineField,
  isSubmitting,
  setFieldError,
  setFieldValue,
  values,
} = useForm<FormSchema>({
  validationSchema: toTypedSchema(EventCreateSchema),
});

const [title, titleAttr] = defineField("title");
const [description, descriptionAttr] = defineField("description");
const [eventType, _] = defineField("eventType");
const [categoryId, categoryIdAttr] = defineField("categoryId");
const [startAt, startAtAttr] = defineField("startAt");
const [finishAt, finishAtAttr] = defineField("finishAt");

const fieldMapping: Partial<Record<string, string>> = {
  title: "title",
  description: "description",
  eventType: "eventType",
  categoryId: "categoryId",
  startAt: "startAt",
  finishAt: "finishAt",
  city: "address.city",
  state: "address.state",
  street: "address.street",
  postalCode: "address.postalCode",
  number: "address.number",
  complement: "address.complement",
  neighborhood: "address.neighborhood",
  country: "address.country",
};

const eventTypeValue = computed({
  get: () => values.eventType,
  set: (val: "REMOTE" | "IN_PERSON") => {
    setFieldValue("eventType", val);
    if (val === "REMOTE") {
      setFieldValue("address", undefined);
      Object.assign(address, {
        postalCode: "",
        street: "",
        number: "",
        complement: "",
        neighborhood: "",
        city: "",
        state: "",
        country: "Brasil",
      });
    }
  },
});

async function onPostalCodeBlur() {
  const cep = address.postalCode.replace(/\D/g, "");
  if (cep.length !== 8) {
    setFieldError("address.postalCode", "CEP inválido");
    return;
  }

  try {
    const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const data = await res.json();

    if (data.erro) {
      setFieldError("address.postalCode", "CEP não encontrado");
      return;
    }

    Object.assign(address, {
      street: data.logradouro || "",
      neighborhood: data.bairro || "",
      city: data.localidade || "",
      state: data.uf || "",
      country: "Brasil",
    });
  } catch (error) {
    console.log(error); // TODO send to Sentry
    setFieldError("address.postalCode", "Erro ao buscar CEP");
  }
}

async function nextStep() {
  if (currentStep.value === 1) {
    const partialData = {
      title: values.title,
      description: values.description,
      eventType: values.eventType,
      categoryId: values.categoryId,
      startAt: values.startAt,
      finishAt: values.finishAt,
    };

    const StepOneSchema = EventCreateBaseSchema.pick({
      title: true,
      description: true,
      eventType: true,
      categoryId: true,
      startAt: true,
      finishAt: true,
    });

    const result = StepOneSchema.safeParse(partialData);
    if (!result.success) {
      result.error.errors.forEach((e) => {
        setFieldError(e.path.join(".") as keyof FormSchema, e.message);
      });
      return;
    }

    currentStep.value++;
  } else if (currentStep.value === 2 && eventTypeValue.value === "IN_PERSON") {
    const result = AddressSchema.safeParse(address);
    if (!result.success) {
      result.error.errors.forEach((e) => {
        setFieldError(
          `address.${e.path.join(".")}` as keyof FormSchema,
          e.message
        );
      });
      return;
    }
    values.address = { ...address };
    await submit(values);
  }
}

const prevStep = () => {
  if (currentStep.value > 1) currentStep.value--;
};

const submit = async (values: FormSchema) => {
  if (!idempotencyKey.value) {
    idempotencyKey.value = uuidv4();
  }

  try {
    const response = await useApi(
      "/api/events",
      "POST",
      {
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": idempotencyKey.value,
        },
        body: {
          organizationId: props.organizationId,
          title: values.title,
          description: values.description,
          eventType: values.eventType,
          categoryId: values.categoryId,
          startAt: toISOStringWithSeconds(values.startAt),
          endAt: toISOStringWithSeconds(values.finishAt),
          address: values.address,
        },
      },
      true
    );

    if (response.status === "error") {
      if (response.statusCode >= 400 && response.statusCode < 500) {
        idempotencyKey.value = null;
      }

      response.errors.forEach((e) => {
        const field = fieldMapping[e.property] || e.property;

        if (field.startsWith("address.")) {
          setFieldError(field as keyof FormSchema, e.message);
        } else if (field in values) {
          setFieldError(field as keyof FormSchema, e.message);
        } else {
          toast.error(e.message || "Erro ao cadastrar o evento!", {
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
      toast.success("Evento criado com sucesso!", {
        classes: { toast: "bg-accent", title: "text-white" },
      });
      emit("created", response.data);
      emit("update:modelValue", false);
      idempotencyKey.value = null;
      return;
    }
  } catch (error) {
    console.error("Error submitting form:", error); // TODO send to sentry
    toast.error("Erro inesperado ao criar o evento!", {
      classes: { toast: "bg-danger", title: "text-white" },
    });
  }
};

const onSubmit = async () => {
  if (currentStep.value < maxStep.value) {
    await nextStep();
  } else {
    if (eventTypeValue.value === "IN_PERSON") {
      const result = AddressSchema.safeParse(address);
      if (!result.success) {
        result.error.errors.forEach((e) => {
          setFieldError(
            `address.${e.path.join(".")}` as keyof FormSchema,
            e.message
          );
        });
        return;
      }
      setFieldValue("address", { ...address });
    } else {
      setFieldValue("address", undefined);
    }

    // Validar todo o formulário antes de enviar
    handleSubmit(async (validatedValues) => {
      await submit(validatedValues);
    })();
  }
};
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
