import type { ScrapedEvent } from "./types";

const MONTHS = 12;
const MAX_DAY = 31;
const MIN_YEAR = 2000;
const MAX_YEAR = 2100;

// US state names as their hyphenated-slug word lists, longest first so a
// two-word state (e.g. "new-york") is matched before a false single-word hit.
const US_STATES: string[][] = [
  "alabama", "alaska", "arizona", "arkansas", "california", "colorado",
  "connecticut", "delaware", "florida", "georgia", "hawaii", "idaho",
  "illinois", "indiana", "iowa", "kansas", "kentucky", "louisiana", "maine",
  "maryland", "massachusetts", "michigan", "minnesota", "mississippi",
  "missouri", "montana", "nebraska", "nevada", "ohio", "oklahoma", "oregon",
  "pennsylvania", "tennessee", "texas", "utah", "vermont", "virginia",
  "washington", "wisconsin", "wyoming",
  "new-hampshire", "new-jersey", "new-mexico", "new-york",
  "north-carolina", "north-dakota", "south-carolina", "south-dakota",
  "rhode-island", "west-virginia",
].map((s) => s.split("-")).sort((a, b) => b.length - a.length);

function titleCase(words: string[]): string {
  return words
    .map((w) => (w.length <= 2 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(" ");
}

function matchTrailingState(tokens: string[]): number {
  for (const state of US_STATES) {
    const start = tokens.length - state.length;
    if (start < 0) continue;
    const candidate = tokens.slice(start).join("-");
    if (candidate === state.join("-")) return state.length;
  }
  return 0;
}

/**
 * Ticketmaster event slugs follow "<event>-<city>-<state>-<mm>-<dd>-<yyyy>",
 * e.g. "eras-tour-taylor-swift-los-angeles-california-08-03-2024". This scans
 * the hyphenated slug for a trailing mm-dd-yyyy triplet, then treats the two
 * tokens immediately before it as "city" + "state".
 */
export function parseTicketmasterUrl(rawUrl: string): ScrapedEvent {
  let pathname: string;
  try {
    pathname = new URL(rawUrl).pathname;
  } catch {
    pathname = rawUrl;
  }

  const segments = pathname.split("/").filter(Boolean);
  const slug = segments[0] ?? "";
  const tokens = slug.split("-").filter(Boolean);

  let dateStart = -1;
  for (let i = 0; i + 2 < tokens.length; i++) {
    const [mm, dd, yyyy] = [tokens[i], tokens[i + 1], tokens[i + 2]];
    if (!/^\d{1,2}$/.test(mm) || !/^\d{1,2}$/.test(dd) || !/^\d{4}$/.test(yyyy)) {
      continue;
    }
    const month = Number(mm);
    const day = Number(dd);
    const year = Number(yyyy);
    if (
      month >= 1 &&
      month <= MONTHS &&
      day >= 1 &&
      day <= MAX_DAY &&
      year >= MIN_YEAR &&
      year <= MAX_YEAR
    ) {
      dateStart = i;
      break;
    }
  }

  let eventDate: string | null = null;
  let venue: string | null = null;
  let nameTokens = tokens;

  if (dateStart !== -1) {
    const [mm, dd, yyyy] = tokens.slice(dateStart, dateStart + 3);
    const iso = new Date(Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd)));
    if (!Number.isNaN(iso.getTime())) {
      eventDate = iso.toISOString();
    }

    const beforeDate = tokens.slice(0, dateStart);
    const stateLen = matchTrailingState(beforeDate);

    if (stateLen > 0 && beforeDate.length > stateLen) {
      const stateTokens = beforeDate.slice(beforeDate.length - stateLen);
      const rest = beforeDate.slice(0, beforeDate.length - stateLen);
      // Cities are usually one or two words; leave at least one token for
      // the event name when there's enough slug left to spare it.
      const cityLen = rest.length > 3 ? 2 : Math.min(1, rest.length);
      const cityTokens = cityLen > 0 ? rest.slice(rest.length - cityLen) : [];
      nameTokens = rest.slice(0, rest.length - cityLen);

      venue = cityTokens.length > 0
        ? `${titleCase(cityTokens)}, ${titleCase(stateTokens)}`
        : titleCase(stateTokens);
    } else if (beforeDate.length >= 3) {
      const state = beforeDate[beforeDate.length - 1];
      const city = beforeDate[beforeDate.length - 2];
      venue = `${titleCase([city])}, ${titleCase([state])}`;
      nameTokens = beforeDate.slice(0, -2);
    } else {
      nameTokens = beforeDate;
    }
  } else {
    nameTokens = tokens.filter((t) => t !== "tickets");
  }

  const eventName = nameTokens.length > 0 ? titleCase(nameTokens) : "Untitled Event";

  return { eventName, eventDate, venue };
}
