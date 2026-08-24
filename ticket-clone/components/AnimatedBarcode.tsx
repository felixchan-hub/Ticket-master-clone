"use client";

const BAR_COUNT = 48;

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bar widths are deterministic per `seed` so the same ticket always renders the same barcode. */
function generateBars(seed: string): number[] {
  const rand = mulberry32(hashSeed(seed));
  return Array.from({ length: BAR_COUNT }, () => (rand() < 0.35 ? 3 : 1));
}

export default function AnimatedBarcode({ seed }: { seed: string }) {
  const bars = generateBars(seed);

  return (
    <div className="relative h-16 w-full overflow-hidden rounded-md bg-white">
      <div className="flex h-full w-full items-stretch gap-[2px] px-3 py-2">
        {bars.map((width, i) => (
          <div
            key={i}
            className="h-full bg-black"
            style={{ width: `${width * 2}px` }}
          />
        ))}
      </div>
      <div className="animate-scan pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-transparent via-red-500/40 to-transparent" />
    </div>
  );
}
