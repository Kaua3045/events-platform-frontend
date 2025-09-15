import { defineEventHandler, readBody } from "h3";
import { useApi } from "../utils/useApi";
import { logger } from "../utils/logger";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  logger.info("Received delete event request", JSON.stringify(body));

  const response = await useApi(`/v1/events/${body.eventId}`, "DELETE", {
    headers: {
      Authorization: `Bearer ${event.context.authSession.userSession?.accessToken}`,
    },
  });

  if (response.status === "error") {
    logger.error(
      "Error on deleting event: ",
      response.message,
      response.errors
    );
    return response;
  }

  logger.info(`Event ${body.eventId} deleted successfully`);
  return response.data;
});
