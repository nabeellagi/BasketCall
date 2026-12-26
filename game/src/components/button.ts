import type { Color, GameObj, KAPLAYCtx, Vec2 } from "kaplay";
import { getAsset } from "../core/kaplay/assets";
import { isBlockedByModal } from "./modal";

export type EnterEffect = "fade" | "flip" | "slide";

export interface ButtonOptions {
    text: string | (() => string);   // a function = changeable label
    pos: Vec2;                  // resting position (also the slide target)
    onClick?: () => void;
    parent?: Pick<GameObj, "add">;   // e.g. modal.content

    // Text style
    fontSize?: number;
    textColor?: string;         // hex, e.g. "#ffffff"
    hoverColor?: string;
    strokeColor?: string;
    strokeWidth?: number;       // 0 = no stroke

    // Behaviour
    hoverScale?: number;        // 1 = no grow
    bounce?: boolean;           // squash & bounce on click
    float?: boolean;            // idle floating
    floatAmount?: number;       // pixels up/down
    floatSpeed?: number;        // cycles per second

    // Entrance (effects can be combined)
    enter?: EnterEffect[];
    startPos?: Vec2;            // where "slide" starts from
    enterDuration?: number;     // seconds
    delay?: number;             // seconds before it appears
}

export function createButton(k: KAPLAYCtx, options: ButtonOptions) {
    const {
        text,
        pos,
        onClick,
        parent,
        fontSize = 48,
        textColor = "#ffffff",
        hoverColor = "#ffe066",
        strokeColor = "#1a1a2e",
        strokeWidth = 4,
        hoverScale = 1.15,
        bounce = true,
        float = true,
        floatAmount = 5,
        floatSpeed = 0.7,
        enter = [],
        startPos = pos.add(0, 200),
        enterDuration = 0.6,
        delay = 0,
    } = options;

    const font = getAsset("zerocool");
    const fill: Color = k.rgb(textColor);
    const fillHover: Color = k.rgb(hoverColor);
    const stroke: Color = k.rgb(strokeColor);

    const slides = enter.includes("slide");
    const flips = enter.includes("flip");
    const fades = enter.includes("fade");

    const getText = typeof text === "function" ? text : () => text;
    let label = getText();
    const padding = strokeWidth + 10;

    function hitbox() {
        const size = k.formatText({ text: label, font, size: fontSize });
        return new k.Rect(
            k.vec2(0),
            size.width + padding * 3,
            size.height + padding * 3,
        );
    }

    // Animation state
    let elapsed = 0;
    let ready = false;          // clickable only after the entrance
    let hovering = false;
    let grow = 1;               // hover scale, eased
    let floatTime = 0;
    let bounceTime = -1;        // -1 = not bouncing
    let clickPending = false;

    let scaleX = 1;
    let scaleY = 1;
    let offsetY = 0;
    let alpha = 0;

    const comps = [
        k.pos(slides ? startPos : pos),
        k.anchor("center"),
        k.area({ shape: hitbox() }),
        k.fixed(),
        "button",
    ] as const;
    const button = parent ? parent.add([...comps]) : k.add([...comps]);

    button.onUpdate(() => {
        const dt = k.dt();
        elapsed += dt;

        const nextLabel = getText();
        if (nextLabel !== label) {
            label = nextLabel;
            button.area.shape = hitbox();
        }

        const progress = k.clamp((elapsed - delay) / enterDuration, 0, 1);
        const started = elapsed >= delay;
        ready = enter.length > 0 ? progress >= 1 : started;

        alpha = !started ? 0 : fades ? progress : 1;
        const flip = flips ? k.easings.easeOutBack(progress) : 1;

        if (slides) {
            button.pos = startPos.lerp(pos, k.easings.easeOutBack(progress));
        }

        const isOver = ready && !isBlockedByModal(button) && button.isHovering();
        if (isOver !== hovering) {
            hovering = isOver;
            k.setCursor(isOver ? "pointer" : "default");
        }
        grow = k.lerp(grow, hovering ? hoverScale : 1, Math.min(1, dt * 15));

        if (float && ready && !hovering) floatTime += dt;
        offsetY = Math.sin(floatTime * floatSpeed * Math.PI * 2) * floatAmount;

        let squash = 0;
        if (bounceTime >= 0) {
            bounceTime += dt;
            squash = -0.25 * Math.exp(-8 * bounceTime) * Math.cos(22 * bounceTime);

            if (clickPending && bounceTime >= 0.25) {
                clickPending = false;
                onClick?.();
            }
            if (bounceTime >= 0.6) bounceTime = -1;
        }

        scaleX = grow * flip * (1 - squash * 0.6);
        scaleY = grow * (1 + squash);
    });

    button.onDraw(() => {
        if (alpha <= 0) return;

        k.pushTransform();
        k.pushTranslate(k.vec2(0, offsetY));
        k.pushScale(k.vec2(scaleX, scaleY));

        const base = { text: label, font, size: fontSize, anchor: "center" as const };

        if (strokeWidth > 0) {
            const steps = Math.max(12, Math.ceil(strokeWidth * 4));
            for (let i = 0; i < steps; i++) {
                const angle = (i / steps) * Math.PI * 2;
                k.drawText({
                    ...base,
                    pos: k.vec2(
                        Math.cos(angle) * strokeWidth,
                        Math.sin(angle) * strokeWidth,
                    ),
                    color: stroke,
                    opacity: alpha ** 3,
                });
            }
        }

        k.drawText({
            ...base,
            color: hovering ? fillHover : fill,
            opacity: alpha,
        });

        k.popTransform();
    });

    button.onClick(() => {
        if (!ready || clickPending || isBlockedByModal(button)) return;
        if (!bounce) {
            onClick?.();
            return;
        }
        bounceTime = 0;
        clickPending = true;
    });

    button.onDestroy(() => {
        if (hovering) k.setCursor("default");
    });

    return button;
}