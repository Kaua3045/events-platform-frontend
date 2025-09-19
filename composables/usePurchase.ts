import { ref, onMounted } from "vue";
import type { Purchase } from "~/server/types/purchase";
import type { ApiResponse } from "~/server/utils/useApi";
import { useApi } from "~/server/utils/useApi";

export const usePurchase = (
  purchaseId: string,
  validateFn?: (purchase: Purchase) => boolean
) => {
  const purchase = ref<Purchase | null>(null);
  const loading = ref(true);
  const error = ref(false);
  const errorResponse = ref<ApiResponse<Purchase> | null>(null);

  const fetchTicket = async () => {
    const response = await useApi<Purchase>(
      `/api/orders/get/${purchaseId}`,
      "GET",
      {
        headers: { "Content-Type": "application/json" },
        isSubmitting: loading,
      },
      true
    );

    if (response.status === "success") {
      const fetched = response.data;

      if (validateFn && !validateFn(fetched)) {
        error.value = true;
        errorResponse.value = {
          // TODO verify this
          status: "error",
          statusCode: 400,
          message: "Invalid purchase data",
          errors: [],
          timestamp: new Date().toISOString(),
        };
        return;
      }

      purchase.value = fetched;
    } else {
      error.value = true;
      errorResponse.value = response;
    }
  };

  onMounted(fetchTicket);

  return {
    purchase,
    isLoading: loading,
    isError: error,
    errorResponse,
    refetch: fetchTicket,
  };
};
