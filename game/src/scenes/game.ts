import { SCENES } from "../core/kaplay/scenes";
import { clicker } from "../lib/clicker";
import type { SceneRegister } from "../types";

export const registerGame: SceneRegister = (k) => {
    k.scene(SCENES.GAME, () => {
        clicker();
    })
}