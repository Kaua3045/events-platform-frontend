export type Purchase = {
  orderId: string;
  userId: string;
  paymentId?: string;
  items: PurchaseItems[];
  totalAmount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  failedAt?: string;
};

export type PurchaseItems = {
  itemId: string;
  eventId: string;
  ticketId: string;
  quantity: number;
};
