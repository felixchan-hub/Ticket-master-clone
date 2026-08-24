import type { Ticket } from "@/lib/types";
import AnimatedBarcode from "./AnimatedBarcode";

function formatDate(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    time: d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }),
  };
}

export default function TicketCard({ ticket }: { ticket: Ticket }) {
  const { date, time } = formatDate(ticket.eventDate);
  const details = [
    { label: "Section", value: ticket.section },
    { label: "Row", value: ticket.row },
    { label: "Seat", value: ticket.seat },
  ].filter((d) => d.value);

  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="overflow-hidden rounded-2xl bg-neutral-900 text-white shadow-2xl">
        <div className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
            Admit One
          </p>
          <h1 className="mt-1 text-2xl font-bold leading-tight">{ticket.eventName}</h1>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="flex items-center justify-between text-sm">
            <div>
              <p className="text-white/50">Date</p>
              <p className="font-medium">{date}</p>
            </div>
            <div className="text-right">
              <p className="text-white/50">Time</p>
              <p className="font-medium">{time}</p>
            </div>
          </div>

          <div className="text-sm">
            <p className="text-white/50">Venue</p>
            <p className="font-medium">{ticket.venue}</p>
          </div>

          {details.length > 0 && (
            <div className="flex gap-4 border-t border-white/10 pt-4 text-sm">
              {details.map((d) => (
                <div key={d.label}>
                  <p className="text-white/50">{d.label}</p>
                  <p className="font-medium">{d.value}</p>
                </div>
              ))}
            </div>
          )}

          {ticket.holderName && (
            <div className="border-t border-white/10 pt-4 text-sm">
              <p className="text-white/50">Ticket Holder</p>
              <p className="font-medium">{ticket.holderName}</p>
            </div>
          )}
        </div>

        <div className="relative border-t-2 border-dashed border-white/20 px-6 py-5">
          <div className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#0a0a0a]" />
          <div className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#0a0a0a]" />
          <AnimatedBarcode seed={ticket.id} />
          <p className="mt-2 text-center text-[10px] tracking-[0.3em] text-white/40">
            {ticket.id.toUpperCase()}
          </p>
        </div>
      </div>
    </div>
  );
}
