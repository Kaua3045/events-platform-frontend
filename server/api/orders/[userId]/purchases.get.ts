import type { Pagination } from "~/server/types/pagination";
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
  const userId = getRouterParam(event, "userId");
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

  logger.debug(`Fetching purchases for user ${userId} with filters`, {
    search,
    page,
    perPage,
    sort,
    direction,
    startDate,
    endDate,
    filters,
  });
  const response = await useApi<Pagination<PurchaseResponse>>(
    `/v1/orders`,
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
      `Error on fetching purchases for user ${userId} and returned ${response.message} - ${response.errors}`
    );
    return createError({
      statusCode: 400, // TODO get status code from response
      statusMessage: "Failed to fetch purchases",
      data: {
        message: response.message,
        errors: response.errors,
      },
    });
  }

  const data: Pagination<Purchase> = {
    items: response.data.items.map((item) => ({
      orderId: item.order_id,
      userId: item.user_id,
      paymentId: item.payment_id,
      items: item.items.map((it) => ({
        itemId: it.item_id,
        eventId: it.event_id,
        ticketId: it.ticket_id,
        quantity: it.quantity,
      })),
      totalAmount: parseFloat(item.total_amount),
      status: item.status,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
      failedAt: item.failed_at ?? "",
    })),
    metadata: response.data.metadata,
  };

  logger.debug(`Success fetched purchases for user ${userId} ${data}`);
  return data;
});
