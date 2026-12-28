import './style.css'
import { k } from "./core/kaplay";
import { SCENES } from "./core/kaplay/scenes";
import { registerMenu } from "./scenes/menu";
import type { SceneRegister } from "./types";
import { titleAnimation } from './lib/titleAnimation';
import { registerBasketCall } from './scenes/game';


// ===== SCENE REGISTERS ====
const ALL_SCENES: readonly SceneRegister[] = [
    registerMenu,
    registerBasketCall
]
ALL_SCENES.forEach((register) => register(k));

// ===== INIT SCENE ====
k.go(SCENES.MENU);

// ========== TITLE ANIMATION =========

const cleanupTitleAnimation = titleAnimation();