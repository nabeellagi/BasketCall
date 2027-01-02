import './style.css'
import { k } from "./core/kaplay";
import { SCENES } from "./core/kaplay/scenes";
import { registerMenu } from "./scenes/menu";
import type { SceneRegister } from "./types";
import { titleAnimation } from './lib/titleAnimation';
import { registerBasketCall } from './scenes/game';
import { registerCatCatcher } from './scenes/minigames/catcatcher';


// ===== SCENE REGISTERS ====
const ALL_SCENES: readonly SceneRegister[] = [
    registerMenu,
    registerBasketCall,
    registerCatCatcher
]
ALL_SCENES.forEach((register) => register(k));

// ===== INIT SCENE ====
k.go(SCENES.MENU);
// k.go(SCENES.CATCATCHER)

// ========== TITLE ANIMATION =========

const cleanupTitleAnimation = titleAnimation();