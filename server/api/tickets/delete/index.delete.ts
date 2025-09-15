import { defineEventHandler, readBody } from "h3";
import { useApi } from "../../../utils/useApi";
import { logger } from "../../../utils/logger";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  logger.info("Received ticket delete request", JSON.stringify(body));

  const response = await useApi(`/v1/tickets/${body.ticketId}`, "DELETE", {
    headers: {
      Authorization: `Bearer ${event.context.authSession.userSession?.accessToken}`,
    },
  });

  if (response.status === "error") {
    logger.error("Error on delete ticket: ", response.message, response.errors);
    return response;
  }

  logger.info(`Ticket deleted successfully with id ${body.ticketId}`);
  return response.data;
});
