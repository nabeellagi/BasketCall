import type { SceneName } from "../../types";
import { getAsset } from "../kaplay/assets";
import { SCENES } from "../kaplay/scenes";

export type GameItem = {
    readonly title: string;
    readonly preview: ReturnType<typeof getAsset>;
    readonly desc: string;
    readonly scene: SceneName;
}

export const GAME_LIST: readonly GameItem[] = [
    {
        title: "BasketCall!",
        preview: getAsset("placeholder1"),
        desc: "The main game (and probably the reason why you're here!). Type the cat's name to put them on baskets.",
        scene: SCENES.BASKETCALL
    },
    {
        title: "Catcatcher",
        preview: getAsset("placeholder1"),
        desc: "Cats are falling from the sky! Catch them with your basket!",
        scene: SCENES.CATCATCHER
    },
    {
        title: "Floatybasket",
        preview: getAsset("placeholder1"),
        desc: "Like flappy bird but with cats and baskets, and jumpscares.",
        scene: SCENES.CATCATCHER
    }
]