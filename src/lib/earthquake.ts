export type Hypocenter = {
  name: string;
  latitude: number;
  longitude: number;
  depth: number;
  magnitude: number;
};

export type ObservationPoint = {
  addr: string;
  pref: string;
  scale: number;
  isArea: boolean;
};

export type EarthquakeEvent = {
  id: string;
  occurredAt: string;
  hypocenter: Hypocenter;
  maxScale: number;
  domesticTsunami: string;
  okinawaPoints: ObservationPoint[];
  okinawaMaxScale: number;
  isOkinawaRelated: boolean;
};

type P2PRawEvent = {
  id: string;
  code: number;
  issue?: { type?: string };
  earthquake?: {
    time?: string;
    domesticTsunami?: string;
    maxScale?: number;
    hypocenter?: {
      name?: string;
      latitude?: number;
      longitude?: number;
      depth?: number;
      magnitude?: number;
    };
  };
  points?: ObservationPoint[];
};

const OKINAWA_HYPOCENTER_KEYWORDS = [
  "沖縄",
  "南西諸島",
  "宮古島",
  "石垣島",
  "西表島",
  "与那国島",
  "大東島",
  "尖閣諸島",
  "先島諸島",
  "八重山",
  "台湾付近",
];

export function isOkinawaEvent(raw: P2PRawEvent): boolean {
  const name = raw.earthquake?.hypocenter?.name ?? "";
  if (OKINAWA_HYPOCENTER_KEYWORDS.some((kw) => name.includes(kw))) return true;
  return (raw.points ?? []).some((p) => p.pref === "沖縄県");
}

function pickLatest(events: P2PRawEvent[]): Map<string, P2PRawEvent> {
  const byKey = new Map<string, P2PRawEvent>();
  const order = ["DetailScale", "ScalePrompt", "Destination", "Foreign"];
  for (const ev of events) {
    const key = `${ev.earthquake?.time ?? ""}_${ev.earthquake?.hypocenter?.name ?? ""}`;
    const prev = byKey.get(key);
    if (!prev) {
      byKey.set(key, ev);
      continue;
    }
    const rankNew = order.indexOf(ev.issue?.type ?? "");
    const rankPrev = order.indexOf(prev.issue?.type ?? "");
    if (rankNew >= 0 && (rankPrev < 0 || rankNew < rankPrev)) {
      byKey.set(key, ev);
    }
  }
  return byKey;
}

export function normalizeEvent(raw: P2PRawEvent): EarthquakeEvent | null {
  const eq = raw.earthquake;
  const hypo = eq?.hypocenter;
  if (!eq?.time || !hypo?.name) return null;
  const okinawaPoints = (raw.points ?? []).filter((p) => p.pref === "沖縄県");
  const okinawaMaxScale = okinawaPoints.reduce(
    (max, p) => (p.scale > max ? p.scale : max),
    -1,
  );
  return {
    id: raw.id,
    occurredAt: eq.time,
    hypocenter: {
      name: hypo.name,
      latitude: hypo.latitude ?? 0,
      longitude: hypo.longitude ?? 0,
      depth: hypo.depth ?? 0,
      magnitude: hypo.magnitude ?? 0,
    },
    maxScale: eq.maxScale ?? -1,
    domesticTsunami: eq.domesticTsunami ?? "Unknown",
    okinawaPoints,
    okinawaMaxScale,
    isOkinawaRelated: isOkinawaEvent(raw),
  };
}

export type FetchOptions = {
  limit?: number;
  signal?: AbortSignal;
};

const API_BASE = "https://api.p2pquake.net/v2/history";

// The P2P /v2/history endpoint caps `limit` at 100.
const MAX_LIMIT = 100;

export async function fetchOkinawaEarthquakes(
  options: FetchOptions = {},
): Promise<EarthquakeEvent[]> {
  const limit = Math.min(options.limit ?? MAX_LIMIT, MAX_LIMIT);
  const url = `${API_BASE}?codes=551&limit=${limit}`;
  const res = await fetch(url, {
    signal: options.signal,
    next: { revalidate: 300 },
  });
  if (!res.ok) {
    throw new Error(`P2P API responded with ${res.status}`);
  }
  const data = (await res.json()) as P2PRawEvent[];
  const dedup = pickLatest(data);
  const events: EarthquakeEvent[] = [];
  for (const raw of dedup.values()) {
    if (!isOkinawaEvent(raw)) continue;
    const ev = normalizeEvent(raw);
    if (ev) events.push(ev);
  }
  events.sort((a, b) => (a.occurredAt < b.occurredAt ? 1 : -1));
  return events;
}

export function scaleLabel(scale: number): string {
  switch (scale) {
    case 10:
      return "1";
    case 20:
      return "2";
    case 30:
      return "3";
    case 40:
      return "4";
    case 45:
      return "5弱";
    case 50:
      return "5強";
    case 55:
      return "6弱";
    case 60:
      return "6強";
    case 70:
      return "7";
    case -1:
    default:
      return "不明";
  }
}

export function tsunamiLabel(value: string): string {
  switch (value) {
    case "None":
      return "なし";
    case "Unknown":
      return "不明";
    case "Checking":
      return "調査中";
    case "NonEffective":
      return "若干の海面変動";
    case "Watch":
      return "津波注意報";
    case "Warning":
      return "津波警報・大津波警報";
    default:
      return value;
  }
}

export function formatOccurredAt(value: string): string {
  // value example: "2026/05/20 11:46:00"
  const m = value.match(
    /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})$/,
  );
  if (!m) return value;
  const [, y, mo, d, h, mi] = m;
  return `${y}年${mo}月${d}日 ${h}:${mi}`;
}

export type EarthquakeSummary = {
  total: number;
  last7Days: number;
  last30Days: number;
  maxMagnitude: number;
  highestScale: number;
  latest?: EarthquakeEvent;
};

export function summarize(events: EarthquakeEvent[]): EarthquakeSummary {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  let last7Days = 0;
  let last30Days = 0;
  let maxMagnitude = 0;
  let highestScale = -1;
  for (const ev of events) {
    const ts = parseOccurredAt(ev.occurredAt);
    if (ts !== null) {
      const diff = now - ts;
      if (diff <= 7 * day) last7Days += 1;
      if (diff <= 30 * day) last30Days += 1;
    }
    if (ev.hypocenter.magnitude > maxMagnitude) {
      maxMagnitude = ev.hypocenter.magnitude;
    }
    const scale = Math.max(ev.maxScale, ev.okinawaMaxScale);
    if (scale > highestScale) highestScale = scale;
  }
  return {
    total: events.length,
    last7Days,
    last30Days,
    maxMagnitude,
    highestScale,
    latest: events[0],
  };
}

export function parseOccurredAt(value: string): number | null {
  const m = value.match(
    /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})$/,
  );
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m;
  return Date.UTC(
    Number(y),
    Number(mo) - 1,
    Number(d),
    Number(h) - 9, // JST → UTC
    Number(mi),
    Number(s),
  );
}
