import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTicket } from "@/lib/store";
import TicketCard from "@/components/TicketCard";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const ticket = await getTicket(id);
  if (!ticket) return { title: "Ticket not found" };
  return {
    title: `${ticket.eventName} — Ticket`,
    description: `${ticket.eventName} at ${ticket.venue}`,
  };
}

export default async function TicketPage({ params }: PageProps) {
  const { id } = await params;
  const ticket = await getTicket(id);
  if (!ticket) notFound();

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center px-4 py-12">
      <TicketCard ticket={ticket} />
    </main>
  );
}
