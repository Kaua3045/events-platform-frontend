import { ref, onMounted } from "vue";
import type { EventWithFullAddress } from "~/server/types/event";
import type { ApiResponse } from "~/server/utils/useApi";
import { useApi } from "~/server/utils/useApi";

export const useEvent = (
  eventId: string,
  validateFn?: (event: EventWithFullAddress) => boolean
) => {
  const event = ref<EventWithFullAddress | null>(null);
  const loading = ref(true);
  const error = ref(false);
  const errorResponse = ref<ApiResponse<EventWithFullAddress> | null>(null);

  const fetchTicket = async () => {
    const response = await useApi<EventWithFullAddress>(
      `/api/events/${eventId}`,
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
          message: "Invalid event data",
          errors: [],
          timestamp: new Date().toISOString(),
        };
        return;
      }

      event.value = fetched;
    } else {
      error.value = true;
      errorResponse.value = response;
    }
  };

  onMounted(fetchTicket);

  return {
    event,
    isLoading: loading,
    isError: error,
    errorResponse,
    refetch: fetchTicket,
  };
};
