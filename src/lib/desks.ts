export interface DeskDefinition {
  id: string;
  label: string;
  displayTimezone: string;
  featuresStartUTC: string;
  playlistStartUTC: string;
  liveStartUTC: string;
  liveHostName: string;
}

export const DESK_SHAPE = {
  featuresHours: 2,
  playlistHours: 2,
  liveHours: 3
};

export const DESKS: DeskDefinition[] = [
  {
    id: "emea",
    label: "Europe & Africa Desk",
    displayTimezone: "Europe/London",
    featuresStartUTC: "13:00",
    playlistStartUTC: "15:00",
    liveStartUTC: "18:00",
    liveHostName: "DJ Nova (placeholder — confirm roster)"
  },
  {
    id: "americas",
    label: "Americas Desk",
    displayTimezone: "America/New_York",
    featuresStartUTC: "21:00",
    playlistStartUTC: "23:00",
    liveStartUTC: "02:00",
    liveHostName: "DJ Calloway (placeholder — confirm roster)"
  },
  {
    id: "apac",
    label: "Asia-Pacific Desk",
    displayTimezone: "Asia/Singapore",
    featuresStartUTC: "05:00",
    playlistStartUTC: "07:00",
    liveStartUTC: "10:00",
    liveHostName: "DJ Yuki (placeholder — confirm roster)"
  }
];

export const REFERENCE_CITIES: { label: string; timezone: string }[] = [
  { label: "London/UTC", timezone: "Europe/London" },
  { label: "New York", timezone: "America/New_York" },
  { label: "Los Angeles", timezone: "America/Los_Angeles" }
];

function utcHHMMToDateToday(hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  const now = new Date();
  const utcMidnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), h, m, 0);
  return new Date(utcMidnight);
}

export function formatUTCTimeInZone(hhmm: string, timezone: string): string {
  const date = utcHHMMToDateToday(hhmm);
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: hhmm.endsWith(":00") ? undefined : "2-digit",
    hour12: true,
    timeZone: timezone
  }).format(date).toLowerCase().replace(" ", "");
}

export interface DeskRowDisplay {
  label: string;
  featuresTime: string;
  playlistTime: string;
  liveTime: string;
}

export function getReferenceCityRows(): DeskRowDisplay[] {
  return REFERENCE_CITIES.map((city) => ({
    label: city.label,
    featuresTime: DESKS.map((d) => formatUTCTimeInZone(d.featuresStartUTC, city.timezone)).join(" / "),
    playlistTime: DESKS.map((d) => formatUTCTimeInZone(d.playlistStartUTC, city.timezone)).join(" / "),
    liveTime: DESKS.map((d) => formatUTCTimeInZone(d.liveStartUTC, city.timezone)).join(" / ")
  }));
}

export function isDeskLiveNow(desk: DeskDefinition): boolean {
  const liveStart = utcHHMMToDateToday(desk.liveStartUTC).getTime();
  const liveEnd = liveStart + DESK_SHAPE.liveHours * 60 * 60 * 1000;
  const now = Date.now();
  if (liveEnd > liveStart) {
    return now >= liveStart && now < liveEnd;
  }
  return now >= liveStart || now < liveEnd;
}