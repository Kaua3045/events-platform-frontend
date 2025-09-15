import type { Pagination } from "~/server/types/pagination";
import { logger } from "../../../utils/logger";
import type { Event } from "~/server/types/event";

type EventResponse = {
  event_id: string;
  organization_id: string;
  title: string;
  description: string;
  image_url?: string;
  category_id: string;
  event_type: string; // e.g., "conference", "workshop"
  event_status: string; // e.g., "upcoming", "ongoing", "completed"
  address_city?: string;
  start_at: string; // ISO date string
  finish_at: string; // ISO date string
};

export default defineEventHandler(async (event) => {
  const session = event.context.authSession.userSession;
  const organizationId = getRouterParam(event, "organizationId");
  const query = getQuery(event);

  const search = query.search ?? "";
  const page = parseInt(query.page as string) || 0;
  const perPage = parseInt(query.perPage as string) || 10;
  const sort = (query.sort as string) || "createdAt";
  const direction = (query.direction as string) || "asc";
  const startDate = query.startDate as string | null;
  const endDate = query.endDate as string | null;

  // Monta filters (pega os que vieram na query + adiciona o organizationId fixo)
  console.log(JSON.stringify(query));
  const filters = Object.keys(query)
    .filter((key) => key.startsWith("filters."))
    .reduce((acc, key) => {
      acc[key] = query[key] as string;
      return acc;
    }, {} as Record<string, string>);

  filters["filters.organizationId"] = organizationId ?? "";

  logger.debug(
    `Fetching events for organization ${organizationId} with filters`,
    {
      search,
      page,
      perPage,
      sort,
      direction,
      startDate,
      endDate,
      filters,
    }
  );
  const response = await useApi<Pagination<EventResponse>>(
    `/v1/events`,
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
      `Error on fetching events for organization ${organizationId} and returned ${response.message} - ${response.errors}`
    );
    return createError({
      statusCode: 400, // TODO get status code from response
      statusMessage: "Failed to fetch events",
      data: {
        message: response.message,
        errors: response.errors,
      },
    });
  }

  const data: Pagination<Event> = {
    items: response.data.items.map((item) => ({
      eventId: item.event_id,
      organizationId: item.organization_id,
      title: item.title,
      description: item.description,
      imageUrl: item.image_url ?? "",
      categoryId: item.category_id,
      eventType: item.event_type,
      eventStatus: item.event_status,
      addressCity: item.address_city ?? "",
      startAt: item.start_at, // TODO convert to Date if needed
      finishAt: item.finish_at, // TODO convert to Date if needed
    })),
    metadata: response.data.metadata,
  };

  logger.debug(
    `Success fetched events for organization ${organizationId} ${data}`
  );
  return data;
});
