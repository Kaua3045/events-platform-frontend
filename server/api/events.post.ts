import { defineEventHandler, readBody } from "h3";
import { useApi } from "../utils/useApi";
import { logger } from "../utils/logger";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  logger.info("Received event creation request", JSON.stringify(body));

  const response = await useApi("/v1/events", "POST", {
    headers: {
      Authorization: `Bearer ${event.context.authSession.userSession?.accessToken}`,
      "x-idempotency-key": event.headers.get("x-idempotency-key") || "",
    },
    body: {
      organization_id: body.organizationId,
      title: body.title,
      description: body.description,
      event_type: body.eventType,
      address:
        body.address === undefined || body.address === null
          ? null
          : {
              street: body.address.street,
              number: body.address.number,
              complement: body.address.complement,
              neighborhood: body.address.neighborhood,
              city: body.address.city,
              state: body.address.state,
              postal_code: body.address.postalCode,
              country: body.address.country,
            },
      category_id: body.categoryId,
      start_at: body.startAt,
      finish_at: body.endAt,
    },
  });

  if (response.status === "error") {
    logger.error("Error creating event: ", response.message, response.errors);
    return response;
  }

  logger.info("Event created successfully", response.data);
  return response.data;
});
