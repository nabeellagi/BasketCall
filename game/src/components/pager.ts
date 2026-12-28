import type { GameObj, KAPLAYCtx, PosComp, TweenController } from "kaplay";
import { getAsset } from "../core/kaplay/assets";
import { createButton } from "./button";
import { createModal, isBlockedByModal } from "./modal";

export type Modal = ReturnType<typeof createModal>;

export function createPager(
    k: KAPLAYCtx,
    modal: Modal,
    total: number,
    drawPage: (page: GameObj<PosComp>, index: number) => void,
    { arrowX = 340, arrowY = 0, counterY = 230 } = {},
) {
    if (total === 0) return;

    let index = 0;
    let slide: TweenController | null = null;

    const page = modal.add([k.pos(0, 0)]);

    const counter = modal.add([
        k.text("", { font: getAsset("crayonlibre"), size: 28 }),
        k.pos(0, counterY),
        k.anchor("center"),
        k.color(k.rgb("#a04a18")),
    ]);

    function show(target: number, direction = 0) {
        index = (target + total) % total;
        page.removeAll();
        drawPage(page, index);
        counter.text = `${index + 1} / ${total}`;

        slide?.cancel();
        page.pos = k.vec2(direction * 60, 0);
        if (direction !== 0) {
            slide = k.tween(
                page.pos,
                k.vec2(0),
                0.25,
                (value) => (page.pos = value),
                k.easings.easeOutCubic,
            );
        }
    }

    const prev = () => show(index - 1, -1);
    const next = () => show(index + 1, 1);

    if (total > 1) {
        const arrows = [
            { text: "<", x: -arrowX, onClick: prev },
            { text: ">", x: arrowX, onClick: next },
        ];

        for (const { text, x, onClick } of arrows) {
            createButton(k, {
                text,
                onClick,
                pos: k.vec2(x, arrowY),
                parent: modal.content,
                fontSize: 72,
                strokeColor: "#ff6f1c",
                strokeWidth: 5,
                float: false,
                bounce: false, 
            });
        }

        page.onUpdate(() => {
            if (!modal.isOpen || isBlockedByModal(page)) return;
            if (k.isKeyPressed("left")) prev();
            if (k.isKeyPressed("right")) next();
        });
    }

    show(0);
    return { show, prev, next };
}