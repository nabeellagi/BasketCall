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
        const logo = k.add([
            k.sprite(getAsset("logo")),
            k.scale(25/100),
            k.pos(W / 2, (H / 2) - 10),
            k.anchor("center")
        ])
    })
}