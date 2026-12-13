import './style.css'
import { k } from "./core/kaplay";
import { SCENES } from "./core/kaplay/scenes";
import { registerMenu } from "./scenes/menu";
import type { SceneRegister } from "./types";


// ===== SCENE REGISTERS ====
const ALL_SCENES: readonly SceneRegister[] = [
    registerMenu,
]
ALL_SCENES.forEach((register) => register(k));

// ===== INIT SCENE ====
k.go(SCENES.MENU);