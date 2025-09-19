import { logger } from "../../../utils/logger";
import type { Purchase } from "~/server/types/purchase";

type PurchaseResponse = {
  order_id: string;
  user_id: string;
  payment_id?: string;
  items: PurchaseItemsResponse[];
  total_amount: string;
  status: string;
  created_at: string;
  updated_at: string;
  failed_at?: string;
};

type PurchaseItemsResponse = {
  item_id: string;
  event_id: string;
  ticket_id: string;
  quantity: number;
};

export default defineEventHandler(async (event) => {
  const session = event.context.authSession.userSession;
  const purchaseId = getRouterParam(event, "purchaseId");

  logger.debug(`Fetching purchase for id ${purchaseId}`);

  const response = await useApi<PurchaseResponse>(
    `/v1/orders/${purchaseId}`,
    "GET",
    {
      headers: {
        Authorization: `Bearer ${session?.accessToken}`,
      },
    }
  );

  if (response.status === "error") {
    logger.warn(
      `Error on fetching purchase for id ${purchaseId} and returned ${response.message} - ${response.errors}`
    );
    return createError({
      statusCode: 400, // TODO get status code from response
      statusMessage: "Failed to fetch purchase",
      data: {
        message: response.message,
        errors: response.errors,
      },
    });
  }

  const data: Purchase = {
    orderId: response.data.order_id,
    userId: response.data.user_id,
    paymentId: response.data.payment_id,
    items: response.data.items.map((it) => ({
      itemId: it.item_id,
      eventId: it.event_id,
      ticketId: it.ticket_id,
      quantity: it.quantity,
    })),
    totalAmount: parseFloat(response.data.total_amount),
    status: response.data.status,
    createdAt: response.data.created_at,
    updatedAt: response.data.updated_at,
    failedAt: response.data.failed_at ?? "",
  };

  logger.debug(`Success fetched purchase for id ${purchaseId} ${data}`);
  return data;
});
