import type { KAPLAYCtx } from "kaplay";
import { SCENES } from "./core/kaplay/scenes";

export type GameCtx = KAPLAYCtx;

export type SceneName = (typeof SCENES)[keyof typeof SCENES];

export type SceneRegister = (k: GameCtx) => void;