<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { toast } from "vue-sonner";
import Header from "~/components/header.vue";

type PixInfo = {
  qrCode: string;
  qrCodeImageUrl: string;
  expiresIn: number;
};

const route = useRoute();
const router = useRouter();

const method = ref((route.query.method as string) || "credit_card");
const pixInfo = ref<PixInfo | null>(null);

onMounted(() => {
  if (method.value === "pix") {
    const qrCode = (route.query.qrCode as string) || "";
    const qrCodeImageUrl = (route.query.qrCodeImageUrl as string) || "";
    const expiresIn = Number(route.query.expiresIn) || 300;

    if (!qrCode || !qrCodeImageUrl) {
      toast.error("Informações do Pix não encontradas");
      router.push("/");
      return;
    }

    pixInfo.value = { qrCode, qrCodeImageUrl, expiresIn };
  }
});

const copyToClipboard = async (text: string) => {
  if (import.meta.client && window.navigator?.clipboard) {
    try {
      await window.navigator.clipboard.writeText(text);
      toast.success("Código copiado!");
    } catch {
      toast.error("Não foi possível copiar o código");
    }
  } else {
    toast.error("Clipboard não disponível no servidor");
  }
};

const formatTime = (seconds: number): string => {
  if (seconds < 60) return `${seconds} segundos`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minuto${minutes > 1 ? "s" : ""}`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours} hora${hours > 1 ? "s" : ""}${
    remainingMinutes > 0
      ? ` e ${remainingMinutes} minuto${remainingMinutes > 1 ? "s" : ""}`
      : ""
  }`;
};
</script>

<template>
  <div class="min-h-screen bg-background flex flex-col">
    <Header class="w-full" />

    <div class="flex-1 flex justify-center items-center p-6">
      <div class="max-w-xl w-full bg-surface rounded-xl shadow p-6 text-center">
        <h1 class="text-2xl font-bold mb-4">Pagamento Realizado!</h1>

        <div v-if="method === 'pix' && pixInfo">
          <p class="mb-4">
            Use o QR Code abaixo para concluir o pagamento via PIX:
          </p>
          <img
            :src="pixInfo.qrCodeImageUrl"
            alt="QR Code Pix"
            class="mx-auto mb-4"
          />
          <p class="break-all mb-2">{{ pixInfo.qrCode }}</p>
          <p class="text-sm text-gray-500">
            Expira em {{ formatTime(pixInfo.expiresIn) }}
          </p>
          <button
            class="mt-4 bg-primary text-white rounded py-2 px-4 hover:bg-primary/90 transition"
            @click="copyToClipboard(pixInfo.qrCode)"
          >
            Copiar código Pix
          </button>
        </div>

        <div v-else>
          <p class="text-lg">Seu pagamento foi concluído com sucesso!</p>
        </div>

        <button
          class="mt-6 bg-secondary text-white rounded py-2 px-4 hover:bg-secondary/90 transition"
          @click="router.push('/')"
        >
          Voltar para a home
        </button>
      </div>
    </div>
  </div>
</template>
