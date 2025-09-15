import type { EventWithFullAddress } from "~/server/types/event";
import { logger } from "../../utils/logger";

type EventResponse = {
  event_id: string;
  organization_id: string;
  title: string;
  description: string;
  status: string;
  type: string;
  address?: EventAddressResponse;
  image_url?: string;
  category_id: string;
  start_at: string;
  finish_at: string;
  created_at: string;
  updated_at: string;
  deleted_at: string;
};

type EventAddressResponse = {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

export default defineEventHandler(async (event) => {
  const session = event.context.authSession.userSession;
  const eventId = getRouterParam(event, "eventId");

  logger.debug(`Fetching event data for eventId ${eventId}`);
  const response = await useApi<EventResponse>(`/v1/events/${eventId}`, "GET", {
    headers: {
      Authorization: `Bearer ${session?.accessToken}`,
    },
  });

  if (response.status === "error") {
    logger.warn(`Error on fetching 
      event data for eventId ${eventId} and returned ${response.message} - ${response.errors}`);
    return createError({
      statusCode: response.statusCode, // TODO change this
      statusMessage: "Error on fetching event",
      data: {
        message: response.message,
        errors: response.errors,
      },
    });
  }

  const data: EventWithFullAddress = {
    eventId: response.data.event_id,
    organizationId: response.data.organization_id,
    title: response.data.title,
    description: response.data.description,
    address: response.data.address
      ? {
          street: response.data.address.street,
          number: response.data.address.number,
          complement: response.data.address.complement,
          neighborhood: response.data.address.neighborhood,
          city: response.data.address.city,
          state: response.data.address.state,
          postalCode: response.data.address.postal_code,
          country: response.data.address.country,
        }
      : undefined,
    imageUrl: response.data.image_url,
    categoryId: response.data.category_id,
    eventType: response.data.type,
    eventStatus: response.data.status,
    startAt: response.data.start_at,
    finishAt: response.data.finish_at,
    createdAt: response.data.created_at,
    updatedAt: response.data.updated_at,
    deletedAt: response.data.deleted_at,
  };

  logger.info(
    `Success fetch event data for eventId ${eventId} - ${JSON.stringify(data)}`
  );
  return data;
});
