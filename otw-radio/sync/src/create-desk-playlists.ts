import { azuracast, type PlaylistInput, type ScheduleItem } from "./azuracast.js";

interface FeatureSpec {
  name: string;
  mainDays: number[];
  apacDays: number[];
}

const FEATURES: FeatureSpec[] = [
  { name: "Feature: Weekly Recap", mainDays: [1], apacDays: [7] },
  { name: "Feature: Chef's Choice", mainDays: [2], apacDays: [1] },
  { name: "Feature: Touring Artists", mainDays: [3], apacDays: [2] },
  { name: "Feature: Groover50", mainDays: [4], apacDays: [3] },
  { name: "Feature: Artist Interview", mainDays: [5], apacDays: [4] },
  { name: "Feature: Live From the Rooftop", mainDays: [6], apacDays: [5] },
  { name: "Feature: Best of the Week", mainDays: [7], apacDays: [6] },
];

function featurePlaylist(spec: FeatureSpec): PlaylistInput {
  const schedule_items: ScheduleItem[] = [
    { start_time: 500, end_time: 700, days: spec.mainDays },
    { start_time: 1300, end_time: 1500, days: spec.mainDays },
    { start_time: 2100, end_time: 2300, days: spec.apacDays },
  ];
  return {
    name: spec.name,
    type: "default",
    order: "sequential",
    is_enabled: true,
    backend_options: ["interrupt"],
    schedule_items,
  };
}

const REGIONAL_PLAYLISTS: PlaylistInput[] = [
  {
    name: "OTW Playlist: Europe and Africa",
    type: "default",
    order: "shuffle",
    is_enabled: true,
    schedule_items: [{ start_time: 700, end_time: 1000, days: [] }],
  },
  {
    name: "OTW Playlist: Americas",
    type: "default",
    order: "shuffle",
    is_enabled: true,
    schedule_items: [{ start_time: 1500, end_time: 1800, days: [] }],
  },
  {
    name: "OTW Playlist: Asia-Pacific",
    type: "default",
    order: "shuffle",
    is_enabled: true,
    schedule_items: [
      { start_time: 2300, end_time: 2400, days: [] },
      { start_time: 0, end_time: 200, days: [] },
    ],
  },
];

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const playlists = [...FEATURES.map(featurePlaylist), ...REGIONAL_PLAYLISTS];

  console.log(`Creating/updating ${playlists.length} playlists${dryRun ? " (dry run)" : ""}...`);

  for (const playlist of playlists) {
    if (dryRun) {
      console.log(`[dry-run] "${playlist.name}" ->`, JSON.stringify(playlist.schedule_items ?? []));
      continue;
    }
    const result = await azuracast.upsertPlaylist(playlist);
    console.log(`Upserted "${playlist.name}" (id ${result.id})`);
  }

  console.log(
    dryRun
      ? "Dry run complete. Re-run without --dry-run to apply to AzuraCast."
      : "Done. The existing general 'OTW Playlist' fallback was left untouched (no schedule, type: default).",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});