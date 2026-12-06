export interface WeeklyFeature {
  day: string;
  slug: string;
  title: string;
  description: string;
  proposed?: boolean;
}

export const WEEKLY_FEATURES: WeeklyFeature[] = [
  {
    day: "Monday",
    slug: "weekly-recap",
    title: "OTW Weekly Recap",
    description: "The week in OTW: news, releases and clips."
  },
  {
    day: "Tuesday",
    slug: "chefs-choice",
    title: "Chef's Choice",
    description: "Curator picks. Format to confirm."
  },
  {
    day: "Wednesday",
    slug: "touring-artists",
    title: "OTW Touring Artists",
    description: "Artists on the road this week, with their tour dates."
  },
  {
    day: "Thursday",
    slug: "gwlmmwlg",
    title: "GWLMMWLG",
    description: "Format to confirm."
  },
  {
    day: "Friday",
    slug: "artist-interview",
    title: "Artist Interview",
    description: "One long-form artist interview."
  },
  {
    day: "Saturday",
    slug: "live-from-the-rooftop",
    title: "Live From the Rooftop",
    description: "Session performances from the OTW series.",
    proposed: true
  },
  {
    day: "Sunday",
    slug: "best-of-the-week",
    title: "Best of the Week",
    description: "Repeats of the weekday features.",
    proposed: true
  }
];

export function getTodayFeature(): WeeklyFeature | undefined {
  const dayName = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "America/Los_Angeles"
  }).format(new Date());
  return WEEKLY_FEATURES.find((f) => f.day === dayName);
}