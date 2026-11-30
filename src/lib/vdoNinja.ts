export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "guest";
}

export interface VdoNinjaRoomConfig {
  room: string;
  episode: string;
}

export function buildHostLink(config: VdoNinjaRoomConfig): string {
  const room = encodeURIComponent(config.room);
  const episode = encodeURIComponent(slugify(config.episode));
  return `https://vdo.ninja/v24/?room=${room}&p=${episode}&broadcast&wc&as`;
}

export function buildGuestLink(config: VdoNinjaRoomConfig, guestName: string, uniqueSuffix: string): string {
  const room = encodeURIComponent(config.room);
  const guestSlug = `${slugify(guestName)}-${uniqueSuffix}`;
  return `https://vdo.ninja/v24/?room=${room}&push=${encodeURIComponent(guestSlug)}&webcam`;
}

export function buildDirectorLink(config: VdoNinjaRoomConfig): string {
  const room = encodeURIComponent(config.room);
  return `https://vdo.ninja/v24/?director=${room}`;
}

export interface GuestInvite {
  id: string;
  name: string;
  link: string;
}