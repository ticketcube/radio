export interface DeskDefinition {
  id: string;
  label: string;
  displayTimezone: string;
  featuresStartLA: string;
  playlistStartLA: string;
  liveStartLA: string;
  liveHostName: string;
}

export const DESK_SHAPE = {
  featuresHours: 2,
  playlistHours: 3,
  liveHours: 3
};

export const DESKS: DeskDefinition[] = [
  {
    id: "emea",
    label: "Europe & Africa Desk",
    displayTimezone: "Europe/London",
    featuresStartLA: "05:00",
    playlistStartLA: "07:00",
    liveStartLA: "10:00",
    liveHostName: "Host roster pending — see otw-live-dj-schedule.md"
  },
  {
    id: "americas",
    label: "Americas Desk",
    displayTimezone: "America/New_York",
    featuresStartLA: "13:00",
    playlistStartLA: "15:00",
    liveStartLA: "18:00",
    liveHostName: "Host roster pending — see otw-live-dj-schedule.md"
  },
  {
    id: "apac",
    label: "Asia-Pacific Desk",
    displayTimezone: "Australia/Sydney",
    featuresStartLA: "21:00",
    playlistStartLA: "23:00",
    liveStartLA: "02:00",
    liveHostName: "Host roster pending — see otw-live-dj-schedule.md"
  }
];

export const REFERENCE_CITIES: { label: string; timezone: string }[] = [
  { label: "London", timezone: "Europe/London" },
  { label: "New York", timezone: "America/New_York" },
  { label: "Los Angeles (home)", timezone: "America/Los_Angeles" }
];

function laLocalToUTC(hhmm: string, dayOffsetFromToday = 0): Date {
  const [hh, mm] = hhmm.split(":").map(Number);
  const now = new Date();

  const laDateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  })
    .formatToParts(now)
    .reduce((acc, p) => ({ ...acc, [p.type]: p.value }), {} as Record<string, string>);

  const baseGuess = new Date(
    Date.UTC(
      Number(laDateParts.year),
      Number(laDateParts.month) - 1,
      Number(laDateParts.day) + dayOffsetFromToday,
      hh,
      mm,
      0
    )
  );

  const tzDate = new Date(baseGuess.toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
  const utcDate = new Date(baseGuess.toLocaleString("en-US", { timeZone: "UTC" }));
  const offset = utcDate.getTime() - tzDate.getTime();

  return new Date(baseGuess.getTime() + offset);
}

export function formatLATimeInZone(hhmm: string, timezone: string): string {
  const date = laLocalToUTC(hhmm, 0);
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: hhmm.endsWith(":00") ? undefined : "2-digit",
    hour12: true,
    timeZone: timezone
  })
    .format(date)
    .toLowerCase()
    .replace(" ", "");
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
    featuresTime: DESKS.map((d) => formatLATimeInZone(d.featuresStartLA, city.timezone)).join(" / "),
    playlistTime: DESKS.map((d) => formatLATimeInZone(d.playlistStartLA, city.timezone)).join(" / "),
    liveTime: DESKS.map((d) => formatLATimeInZone(d.liveStartLA, city.timezone)).join(" / ")
  }));
}

export function isDeskLiveNow(desk: DeskDefinition): boolean {
  const now = Date.now();
  for (const dayOffset of [-1, 0]) {
    const liveStart = laLocalToUTC(desk.liveStartLA, dayOffset).getTime();
    const liveEnd = liveStart + DESK_SHAPE.liveHours * 60 * 60 * 1000;
    if (now >= liveStart && now < liveEnd) {
      return true;
    }
  }
  return false;
}