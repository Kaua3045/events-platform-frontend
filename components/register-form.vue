<template>
  <form
    class="max-w-md mx-auto mt-10 bg-surface p-6 shadow rounded-xl"
    @submit.prevent="step === 0 ? nextStep() : finalStep()"
  >
    <h2 class="text-2xl font-bold mb-4">Cadastro</h2>

    <template v-if="step === 0">
      <input
        v-model="firstName"
        v-bind="firstNameAttr"
        placeHolder="Primeiro nome"
        class="input mb-2"
      />
      <p v-if="errors.firstName" class="error">
        {{ errors.firstName }}
      </p>

      <input
        v-model="lastName"
        v-bind="lastNameAttr"
        placeHolder="Último nome"
        class="input mb-2"
      />
      <p v-if="errors.lastName" class="error">
        {{ errors.lastName }}
      </p>

      <input
        v-model="email"
        v-bind="emailAttr"
        placeHolder="Email"
        class="input mb-2"
      />
      <p v-if="errors.email" class="error">{{ errors.email }}</p>

      <div>
        <div class="relative mb-2">
          <input
            v-model="password"
            v-bind="passwordAttr"
            :type="showPassword ? 'text' : 'password'"
            placeHolder="Senha"
            class="input mb-2 pr-10"
          />
          <button
            type="button"
            class="absolute right-0 top-1/2 flex items-center pr-3 text-gray-500 hover:text-gray-700 focus:outline-none"
            aria-label="Mostrar ou ocultar senha"
            style="transform: translateY(-65%)"
            @click="toggleShowPassword"
          >
            <Icon :name="showPassword ? 'ph:eye-slash' : 'ph:eye'" size="20" />
          </button>
        </div>
        <p v-if="errors.password" class="error mb-1 -mt-2">
          {{ errors.password }}
        </p>
      </div>

      <div class="mb-2">
        <label
          ><input
            v-model="accountType"
            type="radio"
            value="user"
            v-bind="accountTypeAttr"
          />
          Usuário</label
        >
        <label class="ml-4"
          ><input
            v-model="accountType"
            type="radio"
            value="organizer"
            v-bind="accountTypeAttr"
          />
          Organização</label
        >
      </div>
      <p v-if="errors.accountType" class="error">
        {{ errors.accountType }}
      </p>
      <button type="submit" class="btn-primary w-full" :disabled="isSubmitting">
        {{
          accountType === "organizer"
            ? isSubmitting
              ? "Carregando..."
              : "Próximo"
            : isSubmitting
            ? "Carregando..."
            : "Cadastrar"
        }}
      </button>
    </template>

    <template v-else>
      <input
        v-model="organizationName"
        v-bind="organizationNameAttr"
        placeHolder="Nome da Organização"
        class="input mb-2"
      />
      <p v-if="errors.organizationName" class="error">
        {{ errors.organizationName }}
      </p>

      <textarea
        v-model="organizationDescription"
        v-bind="organizationDescriptionAttr"
        placeHolder="Descrição da Organização"
        class="input mb-2"
      />
      <p v-if="errors.organizationDescription" class="error">
        {{ errors.organizationDescription }}
      </p>
      <div class="flex justify-between space-x-2 mt-4">
        <button
          type="button"
          class="px-4 py-2 rounded border border-border text-text-secondary hover:bg-gray-100 transition"
          @click="prevStep"
        >
          Voltar
        </button>
        <button
          v-if="accountType === 'organizer'"
          type="submit"
          class="px-4 py-2 rounded bg-primary text-white hover:bg-primary-light transition cursor-pointer"
          :disabled="isSubmitting"
        >
          {{ isSubmitting ? "Criando..." : "Cadastrar" }}
        </button>
      </div>
    </template>
  </form>
</template>

<script setup lang="ts">
import { v4 as uuidv4 } from "uuid";
import { ref, computed } from "vue";
import { useForm } from "vee-validate";
import { z } from "zod";
import { toTypedSchema } from "@vee-validate/zod";
import { toast } from "vue-sonner";
import type { RegisterUserResponse } from "~/server/api/register.post";
import { useApi } from "~/server/utils/useApi";

const step = ref(0);
const isOrganizer = ref(false);
const showPassword = ref(false);

const idempotencyKey = ref<string | null>(null);

const formData = ref<FormSchema>({
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  accountType: "user",
  organizationName: "",
  organizationDescription: "",
});

const UserStepSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  password: z
    .string()
    .min(6)
    .regex(
      new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&]).*$"),
      "should have at least one lowercase letter, one uppercase letter, one digit and one special character"
    ),
  accountType: z.enum(["user", "organizer"]),
});

const OrganizationStepSchema = z.object({
  organizationName: z.string().min(2),
  organizationDescription: z.string().optional(),
});

type FormSchema = z.infer<typeof UserStepSchema> &
  z.infer<typeof OrganizationStepSchema>;

const currentSchema = computed(() =>
  toTypedSchema(step.value === 0 ? UserStepSchema : OrganizationStepSchema)
);

const { handleSubmit, errors, defineField, isSubmitting, setFieldError } =
  useForm<FormSchema>({
    validationSchema: currentSchema,
  });

const fieldMapping: Record<string, keyof FormSchema> = {
  firstName: "firstName",
  lastName: "lastName",
  email: "email",
  password: "password",
  name: "organizationName",
  description: "organizationDescription",
};

const fields = [
  "firstName",
  "lastName",
  "email",
  "password",
  "organizationName",
  "organizationDescription",
];

const [firstName, firstNameAttr] = defineField("firstName");
const [lastName, lastNameAttr] = defineField("lastName");
const [email, emailAttr] = defineField("email");
const [password, passwordAttr] = defineField("password");
const [_accountType, accountTypeAttr] = defineField("accountType");
const [organizationName, organizationNameAttr] =
  defineField("organizationName");
const [organizationDescription, organizationDescriptionAttr] = defineField(
  "organizationDescription"
);

const accountType = computed({
  get: () => _accountType.value,
  set: (val: "user" | "organizer") => {
    _accountType.value = val;

    if (val === "user") {
      organizationName.value = "";
      organizationDescription.value = "";
    }
  },
});

function toggleShowPassword() {
  showPassword.value = !showPassword.value;
}

const nextStep = handleSubmit((values) => {
  Object.assign(formData.value, values);
  if (values.accountType === "user") {
    submit(formData.value);
  } else {
    // TODO valida first
    const partialData = {
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      password: values.password,
    };
    const stepOne = UserStepSchema.pick({
      firstName: true,
      lastName: true,
      email: true,
      password: true,
    });

    const result = stepOne.safeParse(partialData);
    if (!result.success) {
      result.error.errors.forEach((e) => {
        setFieldError(e.path.join(".") as keyof FormSchema, e.message);
      });
      return;
    }
    isOrganizer.value = true;
    step.value = 1;
  }
});

const finalStep = handleSubmit((values) => {
  Object.assign(formData.value, values);
  submit({
    ...formData.value,
    ...{ isOrganizer: true },
  });
});

const prevStep = () => {
  if (step.value > 0) step.value--;
};

const submit = async (values: FormSchema) => {
  if (!idempotencyKey.value) {
    idempotencyKey.value = uuidv4(); // gera só 1 vez por tentativa
  }

  try {
    const response = await useApi<RegisterUserResponse>(
      "/api/register",
      "POST",
      {
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": idempotencyKey.value || "",
        },
        body: values,
      },
      true
    );

    if (response.status === "success") {
      toast.success("Cadastro realizado com sucesso!", {
        classes: {
          toast: "bg-accent",
          title: "text-white",
        },
      });
      idempotencyKey.value = null;
      navigateTo("/");
      return;
    }

    if (response.status === "error") {
      if (response.statusCode >= 400 && response.statusCode < 500) {
        idempotencyKey.value = null;
      }

      let hasStep1Error = false;

      response.errors.forEach((e) => {
        const field = fieldMapping[e.property] || e.property;
        const fieldExists = fields.includes(field);
        if (fieldExists) {
          setFieldError(field, e.message); // TODO translate this
          if (
            [
              "firstName",
              "lastName",
              "email",
              "password",
              "accountType",
            ].includes(field)
          ) {
            hasStep1Error = true;
          }
        } else {
          toast.error(e.message || "Erro ao cadastrar o usuário!", {
            classes: {
              toast: "bg-danger",
              title: "text-white",
            },
          });
        }
      });
      if (isOrganizer.value && hasStep1Error) {
        prevStep();
        // TODO quando retornar para o step 1, exibir qual foi o erro
      }
    }
  } catch (error) {
    console.error("Error submitting form:", error); // Handle unexpected errors
    // send error to sentry
    toast.error("Erro inesperado ao cadastrar o usuário!", {
      classes: {
        toast: "bg-danger",
        title: "text-white",
      },
    });
  }
};
</script>

<style scoped>
.input {
  @apply w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary;
}

.btn-primary {
  @apply bg-primary hover:bg-primary-light text-white font-bold py-2 px-4 rounded disabled:opacity-50;
}

.error {
  @apply text-danger text-sm;
}
</style>
