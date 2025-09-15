import { defineEventHandler, readBody } from "h3";
import { useApi } from "../../../utils/useApi";
import { logger } from "../../../utils/logger";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  logger.info("Received ticket update request", JSON.stringify(body));

  const response = await useApi(`/v1/tickets/${body.id}`, "PATCH", {
    headers: {
      Authorization: `Bearer ${event.context.authSession.userSession?.accessToken}`,
      "x-idempotency-key": event.headers.get("x-idempotency-key") || "",
    },
    body: {
      event_id: body.eventId,
      name: body.name,
      description: body.description,
      price: body.price,
      quantity: body.quantity,
      type: body.ticketType,
      status: body.ticketStatus,
    },
  });

  if (response.status === "error") {
    logger.error(
      "Error on updating ticket: ",
      response.message,
      response.errors
    );
    return response;
  }

  logger.info("Ticket updated successfully", response.data);
  return response.data;
});
