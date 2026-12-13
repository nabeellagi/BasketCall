import kaplay from "kaplay";
import { KAPLAY_CONFIG } from "./config";
import { preloadAll } from "./preload";

export const k = kaplay(KAPLAY_CONFIG);

preloadAll();