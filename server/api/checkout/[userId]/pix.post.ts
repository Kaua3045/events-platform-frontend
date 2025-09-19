import { defineEventHandler, readBody } from "h3";
import { useApi } from "../../../utils/useApi";
import { logger } from "../../../utils/logger";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  logger.info("Received checkout creation request", JSON.stringify(body));

  const response = await useApi("/v1/orders", "POST", {
    headers: {
      Authorization: `Bearer ${event.context.authSession.userSession?.accessToken}`,
      "x-idempotency-key": event.headers.get("x-idempotency-key") || "",
    },
    body: {
      items: body.items.map((item: any) => ({
        event_id: item.eventId,
        ticket_id: item.ticketId,
        quantity: item.quantity,
      })),
      payment_details: {
        method: "pix",
      },
    },
  });

  if (response.status === "error") {
    logger.error(
      "Error creating checkout: ",
      response.message,
      response.errors
    );
    return response;
  }

  logger.info("Checkout created successfully", response.data);
  return response.data;
});
