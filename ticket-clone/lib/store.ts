import { promises as fs } from "fs";
import os from "os";
import path from "path";
import type { CreateTicketInput, Ticket } from "./types";

// Swap this module for a Postgres-backed implementation on deploy —
// serverless functions only allow writes under os.tmpdir(), and that
// storage doesn't persist across cold starts or multiple instances.
const DATA_DIR = path.join(os.tmpdir(), "ticket-clone-data");
const DATA_FILE = path.join(DATA_DIR, "tickets.json");

async function readAll(): Promise<Ticket[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as Ticket[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw err;
  }
}

async function writeAll(tickets: Ticket[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(tickets, null, 2), "utf-8");
}

export async function createTicket(input: CreateTicketInput): Promise<Ticket> {
  const ticket: Ticket = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  const tickets = await readAll();
  tickets.push(ticket);
  await writeAll(tickets);

  return ticket;
}

export async function getTicket(id: string): Promise<Ticket | null> {
  const tickets = await readAll();
  return tickets.find((t) => t.id === id) ?? null;
}
