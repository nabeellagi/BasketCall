import { createButton } from "../components/button";
import { createModal } from "../components/modal";
import { addCreditsPages, addGamePages, addGuidePages } from "../components/modalContent";
import { getAsset, SPRITES } from "../core/kaplay/assets";
import { SCENES } from "../core/kaplay/scenes";
import { clicker } from "../lib/clicker";
import { getTime } from "../lib/getTime";
import { playName } from "../lib/playName";
import { type SceneRegister } from "../types";
import {
    type GameObj,
    type SpriteComp
} from "kaplay";

export const registerMenu: SceneRegister = (k) => {
    k.scene(SCENES.MENU, () => {

        clicker();

        // =========== BACKGROUND MENU =============

        const W = k.width();
        const H = k.height();

        k.add([
            k.sprite(getAsset("menu_bg_only"), {
                width   : W,
                height  : H
            }),
            k.pos(k.center()),
            k.anchor("center"),
            k.fixed()
        ]);

        // ============ LEFT AND RIGHT ITEMS + ANIMATION =============

        const duration: number = 1;

        // LEFT SIDE
        const left = k.add([
            k.sprite(getAsset("menu_bg_items"), {
                width   : W/2,
                height  : H, 
                quad: k.quad(0, 0, 0.5, 1)
            }),
            k.pos(-W / 4, H / 2),
            k.anchor("center"),
            k.fixed()
        ]);
        k.tween(
            left.pos,
            k.vec2((W / 4) + 40, H / 2),
            duration,
            (value) => left.pos = value,
            k.easings.easeOutCubic
        );
        // RIGHT SIDE
        const right = k.add([
            k.sprite(getAsset("menu_bg_items"), {
                width: W / 2,
                height: H,
                quad: k.quad(0.5, 0, 0.5, 1)
            }),
            k.pos(W + W / 4, H / 2),
            k.anchor("center"),
            k.fixed()
        ]);
        k.tween(
            right.pos,
            k.vec2((W * 3 / 4) - 40, H / 2),
            duration,
            (value) => right.pos = value,
            k.easings.easeOutCubic
        );

        // ========== TIME ADAPTIVE CHANGES - MENU BG ==========
        const currentTime = getTime();

        // const currentTime = "night"; // To test

        // Decide which sprite to use
        const timeBackground = 
            currentTime === "afternoon"
                ? getAsset("menu_bg_afternoon")
                : currentTime === "night" 
                    ? getAsset("menu_bg_night")
                    : null;
        
        let transitionBg: GameObj<SpriteComp> | null = null;
        const bgTransitionDuration = timeBackground ? 1.2 : 0;

        // ADD BACKGROUND
        if(timeBackground) {
            transitionBg = k.add([
                k.sprite(timeBackground, {
                    width   : 0,
                    height  : H,
                    quad    : k.quad(0, 0, 0, 1)
                }),
                k.pos(0, 0),
                k.anchor("topleft"),
                k.fixed()
            ])
        }
        // ANIMATE TRANSITION
        if(transitionBg) {
            k.wait(duration, () => {
                k.tween(
                    0,
                    1,
                    1.2, 
                    (progress) => {
                        transitionBg!.width = W * progress;
                        transitionBg!.quad.w = progress;
                    },
                     k.easings.easeInOutCubic
                )
            })
        }

        // ================ MENU UI ===============
        // PANEL
        const ui_panel = k.add([
            k.sprite(getAsset("ui_panel")),
            k.pos(W / 2, -H),
            k.anchor("center"),
            k.fixed()
        ]);
        const uiDelay: number = duration + bgTransitionDuration; // Calculate delay for UI panel animation
        k.wait(uiDelay, () => {
            k.tween(
                ui_panel.pos,
                k.vec2(W / 2, H / 2),
                2,
                (value) => ui_panel.pos = value,
                k.easings.easeOutBack
            )
        });

        // LOGO

        // logo anim config
        const LOGO_SCALE: number = 0.25;
        const LOGO_ENTER_DURATION: number = 0.9;
        const LOGO_COLOR_DURATION: number = 0.8;

        const LOGO_DELAY: number = uiDelay + 2

        // Position

        const LOGO_POSITION = {
            start : k.vec2(
                W / 2,
                -H * 0.25
            ),
            target : k.vec2(
                W / 2,
                (H / 2) - 200
            )
        }

        // BnW logo
        const logoMono = k.add([
            k.sprite(getAsset("logo_grayscale")),
            k.scale(LOGO_SCALE),
            k.pos(LOGO_POSITION.start),
            k.anchor("center"),
            k.opacity(1),
            k.fixed()
        ]);
        // Colored Logo
        const logoColor = k.add([
            k.sprite(getAsset("logo")),
            k.scale(LOGO_SCALE),
            k.pos(LOGO_POSITION.start),
            k.anchor("center"),
            k.opacity(0),
            k.fixed()
        ]);

        k.wait(LOGO_DELAY, () => {
            // SLIDE DOWN
            k.tween(
                0,
                1,
                LOGO_ENTER_DURATION,
                (progress) => {
                    const position = k.vec2(
                        LOGO_POSITION.start.x,
                        k.lerp(
                            LOGO_POSITION.start.y,
                            LOGO_POSITION.target.y,
                            progress
                        )
                    );

                    logoMono.pos = position;
                    logoColor.pos = position;
                },
                k.easings.easeOutCubic
            );

            // MONOCHROME --> COLOR TRANSITION
            k.wait(LOGO_ENTER_DURATION - 0.2, () => {
                k.tween(
                    0,
                    1,
                    LOGO_COLOR_DURATION,
                    (progress) => {
                        logoMono.opacity = 1 - progress;
                        logoColor.opacity = progress;
                    },
                    k.easings.easeInOutCubic
                )
            })
        })

        // ========= BUTTONS AND UIs =================
        const BUTTON_DELAY = LOGO_DELAY + LOGO_ENTER_DURATION;

        // ========== GAME PICKER ==========
        const gamesModal = createModal(k, {
            width: 800,
            height: 700,
            strokeColor : "#a04a18",
        });
        addGamePages(k, gamesModal);

        createButton(k, {
            text: "PLAY",
            pos: k.vec2(W / 2, H / 2 + 10),
            fontSize: 64,
            strokeColor: "#ff6f1c",
            strokeWidth: 5,
            enter: ["flip"],
            startPos: k.vec2(W / 2, H + 100),
            delay: BUTTON_DELAY,
            onClick: () => {
                gamesModal.open();
            },
        });

        createButton(k, {
            text: "OPTIONS",
            pos: k.vec2(W / 2, H / 2 + 120),
            fontSize: 64,
            strokeColor: "#ff6f1c",
            strokeWidth: 5,
            enter: ["flip"],
            startPos: k.vec2(W / 2, H + 100),
            delay: BUTTON_DELAY + 0.2,
            onClick: () => {
                k.debug.log("OPTIONS")
            },
        });

        // ========== GUIDE SECTIONS ==========
        const guideModal = createModal(k, {
            width: 800,
            height: 600,
            strokeColor : "#a04a18",
            
        });

        guideModal.add([
            k.text("HOW TO PLAY", { font: getAsset("zerocool"), size: 40 }),
            k.pos(0, -180),
            k.anchor("center"),
            k.color("#ff6f1c"),
        ]);
        addGuidePages(k, guideModal);

        // GUIDE BUTTON
        createButton(k, {
            text: "GUIDE",
            pos: k.vec2(W / 2 - 150, H / 2 + 240),
            fontSize: 60,
            strokeColor: "#ff6f1c",
            strokeWidth: 5,
            enter: ["flip"],
            startPos: k.vec2(W / 2, H + 100),
            delay: BUTTON_DELAY + 0.4,
            onClick: () => {
                guideModal.open()
            },
        });

        // ========= CREDITS SECTIONS ==========
        const creditsModal = createModal(k, {
            width: 800,
            height: 600,
            strokeColor : "#a04a18",
        });

        creditsModal.add([
            k.text("CREDITS", { font: getAsset("zerocool"), size: 40 }),
            k.pos(0, -180),
            k.anchor("center"),
            k.color("#ff6f1c"),
        ]);
        addCreditsPages(k, creditsModal);

        // CREDITS BUTTON
        createButton(k, {
            text: "CREDITS",
            pos: k.vec2(W / 2 + 150, H / 2 + 240),
            fontSize: 60,
            strokeColor: "#ff6f1c",
            strokeWidth: 5,
            enter: ["flip"],
            startPos: k.vec2(W / 2, H + 100),
            delay: BUTTON_DELAY + 0.4,
            onClick: () => {
                creditsModal.open()
            }
        })
    })
}