type GameConfig = {
    global : boolean;
    root : HTMLDivElement | null;
    debug : boolean;
    crisp : boolean;
    pixelDensity : number;
    touchToMouse : boolean;
    maxFPS : number;
    width : number;
    height : number;
}

const GAME_WIDTH: number = 1366;
const GAME_HEIGHT: number = 768;

const FPS: number = 60;

const IS_DEBUG: boolean = import.meta.env.DEV;

const PIXEL_DENSITY: number = 1.2;

const CONTAINER: HTMLDivElement | null = document.getElementById("app") as HTMLDivElement | null;
if(!CONTAINER){
    throw new Error("Missing container for Kaplay canvas");
}

export const KAPLAY_CONFIG = {
    global : false,
    root : CONTAINER,
    debug : IS_DEBUG,
    crisp : true,
    pixelDensity : PIXEL_DENSITY,
    touchToMouse : true,
    maxFPS : FPS,
    width : GAME_WIDTH,
    height : GAME_HEIGHT
} as const satisfies GameConfig;