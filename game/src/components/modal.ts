import type { CompList, GameObj, KAPLAYCtx, Vec2 } from "kaplay";
import { getAsset } from "../core/kaplay/assets";

const CANCEL_VOLUME = 1.2;

export interface ModalOptions {
    width?: number;
    height?: number;
    radius?: number;
    pos?: Vec2;

    fillColor?: string;
    strokeColor?: string;
    strokeWidth?: number;
    overlayColor?: string;
    overlayOpacity?: number;

    closeButton?: boolean;
    closeOnOutsideClick?: boolean;
    closeOnEscape?: boolean;

    openDuration?: number;
    closeDuration?: number;
    onOpen?: () => void;
    onClose?: () => void;
}

const openModals: GameObj[] = [];

export function isBlockedByModal(obj: GameObj): boolean {
    const top = openModals[openModals.length - 1];
    return top !== undefined && !top.isAncestorOf(obj);
}

function removeFromStack(root: GameObj) {
    const index = openModals.indexOf(root);
    if (index !== -1) openModals.splice(index, 1);
}

export function createModal(k: KAPLAYCtx, options: ModalOptions = {}) {
    const {
        width = 480,
        height = 320,
        radius = 24,
        pos = k.center(),
        fillColor = "#fff3d6",
        strokeColor = "#3b2a4a",
        strokeWidth = 8,
        overlayColor = "#000000",
        overlayOpacity = 0.6,
        closeButton = true,
        closeOnOutsideClick = true,
        closeOnEscape = true,
        openDuration = 0.35,
        closeDuration = 0.2,
        onOpen,
        onClose,
    } = options;

    let state: "closed" | "opening" | "open" | "closing" = "closed";
    let time = 0;           // 0 to 1 progress of the current animation
    let fromScale = 0;
    let fromFade = 0;

    const root = k.add([k.fixed(), k.z(1000), "modal"]);

    const overlay = root.add([
        k.rect(k.width(), k.height()),
        k.pos(0, 0),
        k.color(k.rgb(overlayColor)),
        k.opacity(0),
    ]);

    const panel = root.add([
        k.rect(width, height, { radius }),
        k.pos(pos),
        k.anchor("center"),
        k.scale(0),
        k.color(k.rgb(fillColor)),
        k.outline(strokeWidth, k.rgb(strokeColor)),
        k.area(),
    ]);

    const content = panel.add([k.pos(0, 0)]);

    const isTop = () => openModals[openModals.length - 1] === root;

    function animate(next: "opening" | "closing") {
        state = next;
        time = 0;
        fromScale = panel.scale.x;
        fromFade = overlay.opacity;
        k.setCursor("default");
    }

    function open() {
        if (state === "open" || state === "opening") return;
        root.hidden = false;
        root.paused = false;
        removeFromStack(root);
        openModals.push(root);
        k.readd(root);      // draw above any other modal
        animate("opening");
        onOpen?.();
    }

    function close() {
        if (state === "closed" || state === "closing") return;
        animate("closing");
    }

    // X BTN
    let closeObj: GameObj<any> | null = null;

    if (closeButton) {
        const size = 24;
        const inset = radius * 0.3

        const x = panel.add([
            k.circle(size),
            k.pos(width / 2 - inset, -height / 2 + inset),
            k.anchor("center"),
            k.scale(1),
            k.color(k.rgb(fillColor)),
            k.outline(strokeWidth, k.rgb(strokeColor)),
            k.area({ shape: new k.Rect(k.vec2(0), size * 2, size * 2) }),
        ]);

        for (const angle of [45, -45]) {
            x.add([
                k.rect(size, 6, { radius: 3 }),
                k.anchor("center"),
                k.rotate(angle),
                k.color(k.rgb(strokeColor)),
            ]);
        }

        let hovering = false;
        x.onUpdate(() => {
            const isOver = isTop() && x.isHovering();
            if (isOver !== hovering) {
                hovering = isOver;
                k.setCursor(isOver ? "pointer" : "default");
            }
            const target = k.vec2(hovering ? 1.15 : 1);
            x.scale = x.scale.lerp(target, Math.min(1, k.dt() * 15));
        });

        x.onClick(() => {
            k.play(getAsset("cancel"), {
                volume: CANCEL_VOLUME,
                detune: k.rand(-80, 80)
            });
            if (isTop()) close();
        });

        closeObj = x;
    }

    root.onUpdate(() => {
        if (state === "opening" || state === "closing") {
            const opening = state === "opening";
            const duration = opening ? openDuration : closeDuration;
            time = Math.min(1, time + k.dt() / duration);

            const eased = opening
                ? k.easings.easeOutBack(time)    // overshoot, then settle
                : k.easings.easeInBack(time);    // small swell, then shrink

            panel.scale = k.vec2(k.lerp(fromScale, opening ? 1 : 0, eased));
            overlay.opacity = k.lerp(fromFade, opening ? overlayOpacity : 0, time);

            if (time === 1) {
                if (opening) {
                    state = "open";
                } else {
                    state = "closed";
                    root.hidden = true;
                    root.paused = true;
                    removeFromStack(root);
                    onClose?.();
                }
            }
            return;
        }

        if (state !== "open" || !isTop()) return;

        const outside = !panel.isHovering() && !closeObj?.isHovering();
        if (closeOnOutsideClick && outside && k.isMousePressed("left")) {
            close();
            k.play(getAsset("cancel"), {
                volume: CANCEL_VOLUME,
                detune: k.rand(-80, 80)
            });
        };
        if (closeOnEscape && k.isKeyPressed("escape")) close();
    });

    root.onDestroy(() => removeFromStack(root));

    root.hidden = true;
    root.paused = true;

    return {
        add<T>(comps: CompList<T>): GameObj<T> {
            return content.add<T>(comps);
        },
        open,
        close,
        toggle() {
            if (state === "open" || state === "opening") close();
            else open();
        },
        get isOpen() {
            return state === "open" || state === "opening";
        },
        content,
        destroy: () => root.destroy(),
    };
}