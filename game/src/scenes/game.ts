import { SCENES } from "../core/kaplay/scenes";
import { clicker } from "../lib/clicker";
import type { SceneRegister } from "../types";

export const registerBasketCall: SceneRegister = (k) => {
    k.scene(SCENES.BASKETCALL, () => {
        clicker();
    })
}