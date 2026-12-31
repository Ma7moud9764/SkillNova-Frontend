import { TRACKS } from "../config/app";

export const trackName = (id) => TRACKS.find((t) => t.id === id)?.name ?? null;
