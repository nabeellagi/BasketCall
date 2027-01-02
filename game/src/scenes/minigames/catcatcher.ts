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
        const addLabel = (x: number, y: number, size: number, anchor: Anchor, z = 11) =>
            k.add([
                k.text("", { font, size, align: "center" }),
                k.pos(x, y),
                k.anchor(anchor),
                k.z(z),
            ]);
        
        const ruleText = addLabel(W / 2, 20, 52, "top");
        const progressText = addLabel(W / 2, 85, 30, "top");
        const scoreText = addLabel(24, 80, 28, "topleft");
        const timeText = addLabel(W - 24, 20, 48, "topright");
        const modeText = addLabel(W - 24, 85, 24, "topright");
        const banner = addLabel(W / 2, H / 2 - 80, 56, "center", 20);

        const heartIcons = Array.from({ length: MAX_HEARTS }, (_, i) =>
            k.add([
                k.rect(36, 36, { radius: 6 }),
                k.pos(24 + i * 48, 24),
                k.color(k.rgb("#ff4d6d")),
                k.outline(3, k.rgb("#ffffff")),
                k.z(11),
            ]),
        );

        function refreshHud() {
            ruleText.text = `CATCH: ${rule.label}`;
            progressText.text = `${caught} / ${needed}`;
            scoreText.text = `SCORE ${score}`;
            timeText.text = `${Math.ceil(timeLeft)}s`;
            modeText.text = MODE_HELP[mode];
            heartIcons.forEach((icon, i) => {
                icon.color = k.rgb(i < hearts ? "#ff4d6d" : "#55485c");
            });
        }

        function announce(messagge: string) {
            k.destroyAll("cat");
            banner.text = messagge;
            pause = PAUSE_TIME;
            spawnIn = 0;
        }

        // ============== CATS ============
        function spawnCat() {
            const wanted = k.chance(WANTED_CHANCE);
            const fur = k.choose(CATS.filter((cat) => rule.matches(cat) === wanted));

            const cat = k.add([
                k.pos(k.rand(CAT_SIZE, W - CAT_SIZE), HUD_HEIGHT - CAT_SIZE),
                k.z(2),
                "cat",
                { fur },
            ]);

            cat.onDraw(() => {
                const stripe = CAT_SIZE / fur.length;

                fur.forEach((color, i) => {
                    k.drawRect({
                        pos: k.vec2(-CAT_SIZE / 2 + i * stripe, 0),
                        width: stripe,
                        height: CAT_SIZE,
                        color: k.rgb(FUR_COLORS[color]),
                    });
                });
                k.drawRect({
                    pos: k.vec2(-CAT_SIZE / 2, 0),
                    width: CAT_SIZE,
                    height: CAT_SIZE,
                    fill: false,
                    outline: { width: 4, color: k.rgb("#4a2e14") },
                });
            })
        }

        function loseHeart() {
            hearts--;
            k.shake(10);
            k.play(getAsset("cancel"));
            refreshHud();
            if (hearts <= 0) endGame();
        }

        function nextRule() {
            const others = ALL_RULES.filter((r) => r.label !== rule.label);
            rule = k.choose(others);
            needed = k.randi(MIN_CATCHES, MAX_CATCHES + 1);
            caught = 0;
            refreshHud();
            announce(`NEW RULE!\n${rule.label}`);
        }

        function switchMode() {
            mode = mode === "keys" ? "mouse" : "keys";
            timeLeft = k.choose(MODE_TIMES);
            k.setCursor(mode === "mouse" ? "none" : "default");
            refreshHud();
            announce(`SWITCH!\n${MODE_HELP[mode]}`);
        }

        function handleCatch(fur: Cat) {
            if (!rule.matches(fur)) {
                loseHeart();
                return;
            }
            score++;
            caught++;
            k.play(getAsset("click"), { detune: 500 });
            if (caught >= needed) nextRule();
            refreshHud();
        }

        function endGame() {
            over = true;
            k.destroyAll("cat");
            k.setCursor("default");
            banner.text = `GAME OVER\nSCORE ${score}`;

            const buttons = [
                { text: "RETRY", y: H / 2 + 50, scene: SCENES.CATCATCHER },
                { text: "MENU", y: H / 2 + 150, scene: SCENES.MENU },
            ];
            buttons.forEach(({ text, y, scene }) => {
                createButton(k, {
                    text,
                    pos: k.vec2(W / 2, y),
                    strokeColor: "#ff6f1c",
                    strokeWidth: 5,
                    onClick: () => k.go(scene),
                });
            });
        }

        // GAME LOOP
        function moveBasket(dt: number) {
            if (mode === "mouse") {
                basket.pos.x = k.mousePos().x;
            } else {
                const right = Number(k.isKeyDown(["d", "right"]));
                const left = Number(k.isKeyDown(["a", "left"]));
                basket.pos.x += (right - left) * BASKET_SPEED * dt;
            }
            basket.pos.x = k.clamp(basket.pos.x, BASKET_WIDTH / 2, W - BASKET_WIDTH / 2);
        }

        function moveCats(dt: number) {
            const speed = Math.min(MAX_FALL_SPEED, START_FALL_SPEED + score * SPEEDUP_PER_CATCH);

            for (const cat of k.get("cat") as FallingCat[]) {
                const oldBottom = cat.pos.y + CAT_SIZE;
                cat.pos.y += speed * dt;
                const newBottom = oldBottom + speed * dt;

                const crossedRim = oldBottom <= RIM_Y && newBottom >= RIM_Y;
                const overBasket =
                    Math.abs(cat.pos.x - basket.pos.x) < (BASKET_WIDTH + CAT_SIZE) / 2 - 16;

                if (crossedRim && overBasket) {
                    cat.destroy();
                    handleCatch(cat.fur);
                } else if (cat.pos.y > H) {
                    cat.destroy();
                    if (LOSE_HEART_ON_MISS && rule.matches(cat.fur)) loseHeart();
                }

                if (over || pause > 0) return;
            }
        }

        k.onUpdate(() => {
            if (k.isKeyPressed("escape")) k.go(SCENES.MENU);
            if (over) return;

            const dt = k.dt();
            moveBasket(dt);

            if (pause > 0) {
                pause -= dt;
                if (pause <= 0) banner.text = "";
                return;
            }

            timeLeft -= dt;
            if (timeLeft <= 0) {
                switchMode();
                return;
            }
            timeText.text = `${Math.ceil(timeLeft)}s`;

            spawnIn -= dt;
            if (spawnIn <= 0) {
                spawnCat();
                spawnIn = SPAWN_EVERY;
            }

            moveCats(dt);
        });

        k.onSceneLeave(() => k.setCursor("default"));
        refreshHud();
        announce(`CATCH: ${rule.label}\n${MODE_HELP[mode]}`);
        
    })
}
