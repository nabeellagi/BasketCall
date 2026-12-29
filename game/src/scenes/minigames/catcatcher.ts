import type { Anchor, GameObj, PosComp } from "kaplay";
import { createButton } from "../../components/button";
import {
    ALL_RULES,
    CATS,
    EASY_RULES,
    FUR_COLORS,
    type Cat,
    type Rule
} from '../../core/data/catRules';
import { getAsset } from '../../core/kaplay/assets';
import { SCENES } from "../../core/kaplay/scenes";
import { clicker } from "../../lib/clicker";
import type { SceneRegister } from "../../types";


// =============== CONFIG ==================

const MAX_HEARTS = 3;
const MODE_TIMES = [30, 45, 60];
const MIN_CATCHES = 10;
const MAX_CATCHES = 30;
const LOSE_HEART_ON_MISS = false;

const BASKET_WIDTH = 150;
const BASKET_HEIGHT = 50;
const BASKET_SPEED = 750;

const CAT_SIZE = 64;
const SPAWN_EVERY = 0.9
const WANTED_CHANCE = 0.55;
const START_FALL_SPEED = 260;
const MAX_FALL_SPEED = 500;
const SPEEDUP_PER_CATCH = 3;

const PAUSE_TIME = 2.5;
const HUD_HEIGHT = 130;

type Mode = "keys" | "mouse";

const MODE_HELP: Record<Mode, string> = {
    keys: "KEYS: A / D or ARROWS (left and right!)",
    mouse: "MOUSE: move left and right"
};

type FallingCat = GameObj<PosComp & { fur: Cat }>;

export const registerCatCatcher: SceneRegister = (k) => {
    k.scene(SCENES.CATCATCHER, () => {
        clicker();

        const W = k.width();
        const H = k.height();
        const RIM_Y = H - 90;
        const font = getAsset("zerocool");

        // ================ GAME STATE ================
        let hearts = MAX_HEARTS;
        let score = 0;
        let mode: Mode = "keys";
        let timeLeft = k.choose(MODE_TIMES);
        let rule: Rule = k.choose([...EASY_RULES]);
        let needed = k.randi(MIN_CATCHES, MAX_CATCHES + 1); // max is excluded
        let caught = 0;
        let pause = 0;
        let spawnIn = 0;
        let over = false;

        // ============== WORLD ============
        k.add([k.rect(W, H), k.color(k.rgb("#6f93b0"))]);

        const basket = k.add([
            k.rect(BASKET_WIDTH, BASKET_HEIGHT, { radius: 8 }),
            k.pos(W / 2, RIM_Y),
            k.anchor("top"),
            k.color(k.rgb("#8b5a2b")),
            k.outline(4, k.rgb("#4a2e14")),
            k.z(1),
        ]);

        // ============== HUD =================
        k.add([k.rect(W, HUD_HEIGHT), k.color(k.rgb("#2e2233")), k.z(10)]);
    })
}
