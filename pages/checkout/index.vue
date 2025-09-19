<!-- <script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useApi } from "~/server/utils/useApi";
import { useAuth } from "~/composables/useAuth";
import { toast } from "vue-sonner";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "vue-router";

type CartItem = {
  eventId: string;
  ticketId: string;
  name: string;
  price: number;
  quantity: number;
};

type PixResponse = {
  qrCode: string;
  qrCodeImageUrl: string;
  expiresIn: number;
};

const cart = ref<CartItem[]>([]);
const paymentMethod = ref<"pix" | "credit_card">("pix");
const loading = ref(true);
const error = ref<string | null>(null);
const idempotencyKey = ref<string>("");
const router = useRouter();

const { user } = useAuth();
const userId = user.value?.id;

// Dados do cartão
const cardNumber = ref("");
const cardHolder = ref("");
const cardExpMonth = ref("");
const cardExpYear = ref("");
const cardCvv = ref("");

const total = computed(() =>
  cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
);

const fetchCart = async () => {
  loading.value = true;
  const response = await useApi<{ items: CartItem[] }>(
    `/api/cart/${userId}`,
    "GET",
    {},
    true
  );
  if (response.status === "error") {
    error.value = "Erro ao carregar o carrinho";
  } else {
    cart.value = response.data.items || [];
    idempotencyKey.value = uuidv4();
  }
  loading.value = false;
};

const checkout = async () => {
  if (paymentMethod.value === "pix") {
    const response = await useApi<PixResponse>(
      `/api/checkout/${userId}/pix`,
      "POST",
      {
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": idempotencyKey.value,
        },
        body: { items: cart.value },
      },
      true
    );
    if (response.status === "error") {
      toast.error("Aconteceu um erro ao gerar o qrcode", {
        classes: { toast: "bg-danger", title: "text-white" },
      });
    } else {
      toast.success("Qrcode gerado com sucesso", {
        classes: { toast: "bg-accent", title: "text-white" },
      });
      router.push({
        path: "/checkout/success",
        query: {
          method: "pix",
          qrCode: response.data.qrCode,
          qrCodeImageUrl: response.data.qrCodeImageUrl,
          expiresIn: response.data.expiresIn.toString(),
        },
      });
    }
  }

  if (paymentMethod.value === "credit_card") {
    toast.warning(
      "Pagamento via cartão de credito ainda não foi implementado",
      {
        classes: { toast: "bg-warning", title: "text-white" },
      }
    );
    //   try {
    //     // Exemplo de uso da SDK Efí JS (frontend):
    //     // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    //     // @ts-ignore
    //     const paymentToken = await EfiJs.CreditCard.getPaymentToken({
    //       brand: "visa", // você pode detectar a bandeira pelo número
    //       number: cardNumber.value,
    //       cvv: cardCvv.value,
    //       expiration_month: cardExpMonth.value,
    //       expiration_year: cardExpYear.value,
    //       holder_name: cardHolder.value,
    //     });

    //     const response = await useApi(
    //       `/api/checkout/${userId}/credit-card`,
    //       "POST",
    //       {
    //         body: {
    //           items: cart.value,
    //           paymentToken,
    //         },
    //       }
    //     );

    //     if (response.status === "error") {
    //       alert("Erro no pagamento com cartão!");
    //     } else {
    //       alert("Pagamento com cartão aprovado!");
    //     }
    //   } catch (err) {
    //     console.error("Erro ao gerar payment token", err);
    //     alert("Erro ao processar cartão");
    //   }
  }
};

onMounted(fetchCart);
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="max-w-3xl mx-auto bg-surface rounded-xl shadow p-6">
      <h1 class="text-2xl font-bold mb-6">Checkout</h1>

      <div v-if="loading" class="text-gray-500">Carregando...</div>
      <div v-else-if="error" class="text-red-500">{{ error }}</div>
      <div v-else>
        <div v-if="cart.length === 0" class="text-gray-500">
          Seu carrinho está vazio.
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="item in cart"
            :key="item.ticketId"
            class="flex justify-between border-b pb-2"
          >
            <div>
              <p class="font-medium">{{ item.name }}</p>
              <p class="text-sm text-gray-500">
                {{ item.quantity }} × R$ {{ item.price.toFixed(2) }}
              </p>
            </div>
            <p class="font-semibold">
              R$ {{ (item.quantity * item.price).toFixed(2) }}
            </p>
          </div>

          <div class="flex justify-between items-center mt-6 text-lg font-bold">
            <span>Total:</span>
            <span>R$ {{ total.toFixed(2) }}</span>
          </div>

          <div class="mt-6 space-y-4">
            <h2 class="text-lg font-semibold">Forma de Pagamento</h2>

            <div class="flex gap-4">
              <label class="flex items-center gap-2">
                <input v-model="paymentMethod" type="radio" value="pix" />
                PIX
              </label>
              <label class="flex items-center gap-2">
                <input
                  v-model="paymentMethod"
                  type="radio"
                  value="credit_card"
                />
                Cartão de Crédito
              </label>
            </div>
          </div>

          <div v-if="paymentMethod === 'credit_card'" class="mt-4 space-y-3">
            <input
              v-model="cardNumber"
              placeholder="Número do Cartão"
              class="w-full border rounded p-2"
            />
            <div class="flex gap-2">
              <input
                v-model="cardExpMonth"
                placeholder="Mês (MM)"
                class="w-1/2 border rounded p-2"
              />
              <input
                v-model="cardExpYear"
                placeholder="Ano (YYYY)"
                class="w-1/2 border rounded p-2"
              />
            </div>
            <input
              v-model="cardCvv"
              placeholder="CVV"
              class="w-full border rounded p-2"
            />
            <input
              v-model="cardHolder"
              placeholder="Nome do Titular"
              class="w-full border rounded p-2"
            />
          </div>

          <button
            class="w-full bg-primary text-white rounded-lg py-3 mt-6 hover:bg-primary/90 transition"
            @click="checkout"
          >
            Finalizar Compra
          </button>
        </div>
      </div>
    </div>
  </div>
</template> -->
<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useApi } from "~/server/utils/useApi";
import { useAuth } from "~/composables/useAuth";
import { toast } from "vue-sonner";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "vue-router";

type CartItem = {
  eventId: string;
  ticketId: string;
  name: string;
  price: number;
  quantity: number;
};

type PixResponse = {
  order_id: string;
  payment_details: {
    qr_code: string;
    qr_code_image_url: string;
    expires_in: number;
  };
};

const cart = ref<CartItem[]>([]);
const paymentMethod = ref<"pix" | "credit_card">("pix");
const loading = ref(true);
const error = ref<string | null>(null);
const idempotencyKey = ref<string>("");
const processing = ref(false); // estado de carregamento do botão
const router = useRouter();

const { user } = useAuth();
const userId = user.value?.id;

// Dados do cartão
const cardNumber = ref("");
const cardHolder = ref("");
const cardExpMonth = ref("");
const cardExpYear = ref("");
const cardCvv = ref("");

const total = computed(() =>
  cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
);

const fetchCart = async () => {
  loading.value = true;
  const response = await useApi<{ items: CartItem[] }>(
    `/api/cart/${userId}`,
    "GET",
    {},
    true
  );
  if (response.status === "error") {
    error.value = "Erro ao carregar o carrinho";
  } else {
    cart.value = response.data.items || [];
    idempotencyKey.value = uuidv4();
  }
  loading.value = false;
};

const checkout = async () => {
  if (processing.value) return;
  processing.value = true;

  if (paymentMethod.value === "pix") {
    const response = await useApi<PixResponse>(
      `/api/checkout/${userId}/pix`,
      "POST",
      {
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": idempotencyKey.value,
        },
        body: { items: cart.value },
      },
      true
    );
    if (response.status === "error") {
      console.log(response);
      toast.error("Erro ao gerar o QR Code", {
        classes: { toast: "bg-danger", title: "text-white" },
      });
    } else {
      toast.success("QR Code gerado com sucesso", {
        classes: { toast: "bg-accent", title: "text-white" },
      });
      console.log(response.data);
      router.push({
        path: "/checkout/success",
        query: {
          method: "pix",
          qrCode: response.data.payment_details.qr_code,
          qrCodeImageUrl: response.data.payment_details.qr_code_image_url,
          expiresIn: response.data.payment_details.expires_in.toString(),
        },
      });
    }
  }

  if (paymentMethod.value === "credit_card") {
    toast.warning("Pagamento via cartão de crédito ainda não está disponível", {
      classes: { toast: "bg-warning", title: "text-white" },
    });
  }

  processing.value = false;
};

onMounted(fetchCart);
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="max-w-3xl mx-auto bg-surface rounded-2xl shadow-lg p-8">
      <h1 class="text-3xl font-extrabold mb-8 text-center">💳 Checkout</h1>

      <!-- Loading & Error -->
      <div v-if="loading" class="text-gray-500 text-center">Carregando...</div>
      <div v-else-if="error" class="text-red-500 text-center">{{ error }}</div>

      <!-- Conteúdo -->
      <div v-else>
        <div v-if="cart.length === 0" class="text-gray-500 text-center">
          Seu carrinho está vazio.
        </div>

        <div v-else class="space-y-8">
          <!-- Resumo do carrinho -->
          <div class="space-y-4">
            <h2 class="text-xl font-semibold border-b pb-2">
              Resumo do Pedido
            </h2>

            <div
              v-for="item in cart"
              :key="item.ticketId"
              class="flex justify-between items-center py-2 border-b last:border-none"
            >
              <div>
                <p class="font-medium">{{ item.name }}</p>
                <p class="text-sm text-gray-500">
                  {{ item.quantity }} × R$ {{ item.price.toFixed(2) }}
                </p>
              </div>
              <p class="font-semibold text-primary">
                R$ {{ (item.quantity * item.price).toFixed(2) }}
              </p>
            </div>

            <div
              class="flex justify-between items-center mt-6 text-lg font-bold"
            >
              <span>Total:</span>
              <span class="text-primary text-xl"
                >R$ {{ total.toFixed(2) }}</span
              >
            </div>
          </div>

          <!-- Forma de pagamento -->
          <div>
            <h2 class="text-xl font-semibold border-b pb-2">
              Forma de Pagamento
            </h2>

            <div class="mt-4 flex gap-6">
              <label
                class="flex items-center gap-2 cursor-pointer px-4 py-2 rounded-lg border hover:border-primary transition"
              >
                <input v-model="paymentMethod" type="radio" value="pix" />
                PIX
              </label>
              <label
                class="flex items-center gap-2 cursor-pointer px-4 py-2 rounded-lg border hover:border-primary transition"
              >
                <input
                  v-model="paymentMethod"
                  type="radio"
                  value="credit_card"
                />
                Cartão de Crédito
              </label>
            </div>
          </div>

          <!-- Campos do cartão -->
          <div
            v-if="paymentMethod === 'credit_card'"
            class="mt-4 grid gap-3 sm:grid-cols-2"
          >
            <input
              v-model="cardNumber"
              placeholder="Número do Cartão"
              class="col-span-2 w-full border rounded-lg p-3 focus:ring-2 focus:ring-primary outline-none"
            />
            <input
              v-model="cardExpMonth"
              placeholder="Mês (MM)"
              class="w-full border rounded-lg p-3 focus:ring-2 focus:ring-primary outline-none"
            />
            <input
              v-model="cardExpYear"
              placeholder="Ano (YYYY)"
              class="w-full border rounded-lg p-3 focus:ring-2 focus:ring-primary outline-none"
            />
            <input
              v-model="cardCvv"
              placeholder="CVV"
              class="w-full border rounded-lg p-3 focus:ring-2 focus:ring-primary outline-none"
            />
            <input
              v-model="cardHolder"
              placeholder="Nome do Titular"
              class="col-span-2 w-full border rounded-lg p-3 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <!-- Botão Finalizar -->
          <button
            class="w-full bg-primary text-white rounded-xl py-4 mt-6 font-semibold text-lg hover:bg-primary/90 transition transform hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="processing"
            @click="checkout"
          >
            {{ processing ? "Processando..." : "Finalizar Compra" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
