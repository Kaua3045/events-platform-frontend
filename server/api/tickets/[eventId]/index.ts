import type { Pagination } from "~/server/types/pagination";
import { logger } from "../../../utils/logger";
import type { Ticket } from "~/server/types/ticket";

type TicketResponse = {
  ticket_id: string;
  event_id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  sold: number;
  type: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export default defineEventHandler(async (event) => {
  const session = event.context.authSession.userSession;
  const eventId = getRouterParam(event, "eventId");
  const query = getQuery(event);

  const search = query.search ?? "";
  const page = parseInt(query.page as string) || 0;
  const perPage = parseInt(query.perPage as string) || 10;
  const sort = (query.sort as string) || "createdAt";
  const direction = (query.direction as string) || "asc";
  const startDate = query.startDate as string | null;
  const endDate = query.endDate as string | null;

  const filters = Object.keys(query)
    .filter((key) => key.startsWith("filters."))
    .reduce((acc, key) => {
      acc[key] = query[key] as string;
      return acc;
    }, {} as Record<string, string>);

  filters["filters.eventId"] = eventId ?? "";

  logger.debug(`Fetching tickets for event ${eventId} with filters`, {
    search,
    page,
    perPage,
    sort,
    direction,
    startDate,
    endDate,
    filters,
  });
  const response = await useApi<Pagination<TicketResponse>>(
    `/v1/tickets`,
    "GET",
    {
      headers: {
        Authorization: `Bearer ${session?.accessToken}`,
      },
      params: {
        search,
        page,
        perPage,
        sort,
        direction,
        startDate,
        endDate,
        ...filters,
      },
    }
  );

  if (response.status === "error") {
    logger.warn(
      `Error on fetching tickets for event ${eventId} and returned ${response.message} - ${response.errors}`
    );
    return createError({
      statusCode: response.statusCode,
      statusMessage: "Failed to fetch tickets",
      data: {
        message: response.message,
        errors: response.errors,
      },
    });
  }

  const data: Pagination<Ticket> = {
    items: response.data.items.map((item) => ({
      id: item.ticket_id,
      eventId: item.event_id,
      name: item.name,
      description: item.description,
      price: item.price,
      quantity: item.quantity,
      sold: item.sold,
      ticketStatus: item.status,
      ticketType: item.type,
      createdAt: item.created_at, // TODO convert to Date if needed
      updatedAt: item.updated_at, // TODO convert to Date if needed
    })),
    metadata: response.data.metadata,
  };

  logger.debug(`Success fetched tickets for event ${eventId} - ${data}`);
  return data;
});
