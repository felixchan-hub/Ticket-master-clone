"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

interface FormState {
  eventName: string;
  eventDate: string; // datetime-local value
  venue: string;
  section: string;
  row: string;
  seat: string;
  holderName: string;
}

const EMPTY_FORM: FormState = {
  eventName: "",
  eventDate: "",
  venue: "",
  section: "",
  row: "",
  seat: "",
  holderName: "",
};

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function CreateForm() {
  const router = useRouter();
  const [sourceUrl, setSourceUrl] = useState("");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [scraping, setScraping] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handlePopulate() {
    if (!sourceUrl.trim()) return;
    setScraping(true);
    setError(null);
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: sourceUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to read that URL");

      setForm((prev) => ({
        ...prev,
        eventName: data.eventName || prev.eventName,
        eventDate: toDatetimeLocal(data.eventDate) || prev.eventDate,
        venue: data.venue || prev.venue,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read that URL");
    } finally {
      setScraping(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: form.eventName,
          eventDate: form.eventDate ? new Date(form.eventDate).toISOString() : "",
          venue: form.venue,
          section: form.section,
          row: form.row,
          seat: form.seat,
          holderName: form.holderName,
          sourceUrl: sourceUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create ticket");
      router.push(`/t/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create ticket");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-md space-y-6">
      <div className="space-y-2 rounded-xl border border-neutral-200 p-4">
        <label className="block text-sm font-medium text-neutral-700">
          Paste a Ticketmaster event URL
        </label>
        <div className="flex gap-2">
          <input
            type="url"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://www.ticketmaster.com/..."
            className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={handlePopulate}
            disabled={scraping || !sourceUrl.trim()}
            className="whitespace-nowrap rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {scraping ? "Reading..." : "Populate"}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-neutral-700">Event name</label>
          <input
            required
            value={form.eventName}
            onChange={(e) => updateField("eventName", e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700">Date & time</label>
            <input
              required
              type="datetime-local"
              value={form.eventDate}
              onChange={(e) => updateField("eventDate", e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700">Venue</label>
            <input
              required
              value={form.venue}
              onChange={(e) => updateField("venue", e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700">Section</label>
            <input
              value={form.section}
              onChange={(e) => updateField("section", e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700">Row</label>
            <input
              value={form.row}
              onChange={(e) => updateField("row", e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700">Seat</label>
            <input
              value={form.seat}
              onChange={(e) => updateField("seat", e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700">Ticket holder</label>
          <input
            value={form.holderName}
            onChange={(e) => updateField("holderName", e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        {submitting ? "Creating..." : "Create shareable ticket"}
      </button>
    </form>
  );
}
