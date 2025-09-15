import { ref, onMounted } from "vue";
import type { Ticket } from "~/server/types/ticket";
import type { ApiResponse } from "~/server/utils/useApi";
import { useApi } from "~/server/utils/useApi";

export const useTicket = (
  ticketId: string,
  validateFn?: (ticket: Ticket) => boolean
) => {
  const ticket = ref<Ticket | null>(null);
  const loading = ref(true);
  const error = ref(false);
  const errorResponse = ref<ApiResponse<Ticket> | null>(null);

  const fetchTicket = async () => {
    const response = await useApi<Ticket>(
      `/api/tickets/retrieve/${ticketId}`,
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
          message: "Invalid ticket data",
          errors: [],
          timestamp: new Date().toISOString(),
        };
        return;
      }

      ticket.value = fetched;
    } else {
      error.value = true;
      errorResponse.value = response;
    }
  };

  onMounted(fetchTicket);

  return {
    ticket,
    isLoading: loading,
    isError: error,
    errorResponse,
    refetch: fetchTicket,
  };
};
