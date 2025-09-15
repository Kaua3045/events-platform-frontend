export type Event = {
  eventId: string;
  organizationId: string;
  title: string;
  description: string;
  imageUrl?: string;
  categoryId: string;
  eventType: string;
  eventStatus: string;
  addressCity?: string;
  startAt: string;
  finishAt: string;
};

export type EventWithFullAddress = {
  eventId: string;
  organizationId: string;
  title: string;
  description: string;
  imageUrl?: string;
  categoryId: string;
  eventType: string;
  eventStatus: string;
  address?: EventAddress;
  startAt: string;
  finishAt: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
};

export type EventAddress = {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};
