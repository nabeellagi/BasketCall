import { k } from ".";
import { FONTS, SOUNDS, SPRITES } from "./assets";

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

const loadFonts = (): void => {
    Object.entries(FONTS).forEach(([name, path]) => {
        k.loadFont(name, path);
    })
}

export function preloadAll() : void{
    loadSprites();
    loadSfx();
    loadFonts();
}