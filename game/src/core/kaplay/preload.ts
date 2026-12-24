import { k } from ".";
import { SOUNDS, SPRITES } from "./assets";

const loadSprites = (): void => {
    Object.entries(SPRITES).forEach(([name, path]) => {
        k.loadSprite(name, path);
    })
}

const loadSfx = (): void => {
    Object.entries(SOUNDS).forEach(([name, path]) => {
        k.loadSound(name, path);
    })
}

export function preloadAll() : void{
    loadSprites();
    loadSfx();
}