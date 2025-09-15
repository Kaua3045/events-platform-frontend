import { logger } from "../../../utils/logger";
import type { Ticket } from "~/server/types/ticket";

type TicketResponse = {
  ticket_id: string;
  event_id: string;
  name: string;
  description: string;
  status: string;
  type: string;
  price: number;
  quantity: number;
  sold: number;
  created_at: string;
  updated_at: string;
};

export default defineEventHandler(async (event) => {
  const session = event.context.authSession.userSession;
  const ticketId = getRouterParam(event, "ticketId");

  logger.debug(`Fetching ticket data for ticketId ${ticketId}`);
  const response = await useApi<TicketResponse>(
    `/v1/tickets/${ticketId}`,
    "GET",
    {
      headers: {
        Authorization: `Bearer ${session?.accessToken}`,
      },
    }
  );

  if (response.status === "error") {
    logger.warn(`Error on fetching 
      ticket data for ticketId ${ticketId} and returned ${response.message} - ${response.errors}`);
    return createError({
      statusCode: response.statusCode, // TODO change this
      statusMessage: "Error on fetching ticket",
      data: {
        message: response.message,
        errors: response.errors,
      },
    });
  }

  const data: Ticket = {
    id: response.data.ticket_id,
    eventId: response.data.event_id,
    name: response.data.name,
    description: response.data.description,
    ticketStatus: response.data.status,
    ticketType: response.data.type,
    price: response.data.price,
    quantity: response.data.quantity,
    sold: response.data.sold,
    createdAt: response.data.created_at,
    updatedAt: response.data.updated_at,
  };

  logger.info(
    `Success fetch ticket data for ticketId ${ticketId} - ${JSON.stringify(
      data
    )}`
  );
  return data;
});
