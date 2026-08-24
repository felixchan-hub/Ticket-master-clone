export interface Ticket {
  id: string;
  eventName: string;
  eventDate: string; // ISO 8601
  venue: string;
  section?: string;
  row?: string;
  seat?: string;
  holderName?: string;
  sourceUrl?: string;
  createdAt: string; // ISO 8601
}

export type CreateTicketInput = Omit<Ticket, "id" | "createdAt">;

export interface ScrapedEvent {
  eventName: string;
  eventDate: string | null;
  venue: string | null;
}
