import type { GameObj, KAPLAYCtx, PosComp } from "kaplay";
import { CREDITS } from "../core/data/credits";
import { GUIDES } from "../core/data/guides";
import { getAsset } from "../core/kaplay/assets";
import { createButton } from "./button";
import { isBlockedByModal } from "./modal";
import { createPager, type Modal } from "./pager";
import { GAME_LIST } from "../core/data/gameList";

const HEADING_COLOR = "#ff6f1c";
const BODY_COLOR = "#5a2a0e";
const TEXT_WIDTH = 540;
const LINE_SPACING = 6;
const FRAME_COLOR = "#a04a18";
const PREVIEW_Y = -95;

interface TextBlock {
    y: number;
    font: string;
    color: string;
    height: number;
    maxSize: number;
    minSize: number;
}

function addFittedText(
    k: KAPLAYCtx,
    page: GameObj<PosComp>,
    text: string,
    { y, font, color, height, maxSize, minSize }: TextBlock,
) {
    const layout = { text, font, width: TEXT_WIDTH, lineSpacing: LINE_SPACING };

    let size = maxSize;
    while (size > minSize && k.formatText({ ...layout, size }).height > height) {
        size -= 2;
    }

    return page.add([
        k.text(text, { ...layout, size, align: "center" }),
        k.pos(0, y),
        k.anchor("center"),
        k.color(k.rgb(color)),
    ]);
}

async function copyText(k: KAPLAYCtx, text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const field = document.createElement("textarea");
        field.value = text;
        document.body.appendChild(field);
        field.select();
        const ok = document.execCommand("copy");
        field.remove();
        k.canvas.focus();
        return ok;
    }
}

function addCopyButton(k: KAPLAYCtx, page: GameObj<PosComp>, value: string, y: number) {
    let result = "COPIED!";
    let showResultUntil = 0;

    function copy() {
        copyText(k, value).then((ok) => {
            if (!ok && k.time() < showResultUntil) return;
            result = ok ? "COPIED!" : "FAILED";
            showResultUntil = k.time() + 1.5;
        });
    }

    const button = createButton(k, {
        text: () => (k.time() < showResultUntil ? result : "COPY"),
        onClick: copy,
        pos: k.vec2(0, y),
        parent: page,
        fontSize: 48,
        strokeColor: HEADING_COLOR,
        strokeWidth: 5,
        float: false,
    });

    const onTap = (event: PointerEvent) => {
        if (event.button !== 0) return;
        if (button.isHovering() && !isBlockedByModal(button)) copy();
    };
    k.canvas.addEventListener("pointerup", onTap);
    button.onDestroy(() => k.canvas.removeEventListener("pointerup", onTap));
}

export function addGuidePages(k: KAPLAYCtx, modal: Modal) {
    createPager(k, modal, GUIDES.length, (page, index) => {
        const { title, body } = GUIDES[index];

        addFittedText(k, page, title, {
            y: -95,
            font: getAsset("zerocool"),
            color: HEADING_COLOR,
            height: 80,
            maxSize: 36,
            minSize: 24,
        });
        addFittedText(k, page, body, {
            y: 60,
            font: getAsset("crayonlibre"),
            color: BODY_COLOR,
            height: 220,
            maxSize: 40,
            minSize: 18,
        });
    });
}

export function addCreditsPages(k: KAPLAYCtx, modal: Modal) {
    createPager(k, modal, CREDITS.length, (page, index) => {
        const { assets, link } = CREDITS[index];

        addFittedText(k, page, assets, {
            y: -80,
            font: getAsset("zerocool"),
            color: HEADING_COLOR,
            height: 80,
            maxSize: 40,
            minSize: 24,
        });
        addFittedText(k, page, link, {
            y: 20,
            font: getAsset("crayonlibre"),
            color: BODY_COLOR,
            height: 90,
            maxSize: 32,
            minSize: 16,
        });
        addCopyButton(k, page, link, 130);
    });
}

export function addGamePages(k: KAPLAYCtx, modal: Modal) {
    createPager(k, modal, GAME_LIST.length, (page, index) => {
        const { title, preview, desc, scene } = GAME_LIST[index];

        // Title
        addFittedText(k, page, title, {
            y: -285,
            font: getAsset("zerocool"),
            color: HEADING_COLOR,
            height: 60,
            maxSize: 52,
            minSize: 28
        });

        // Preview
        page.add([
            k.sprite(preview, { width: 400, height: 300 }),
            k.pos(0, PREVIEW_Y),
            k.anchor("center")
        ]);
        page.add([
            k.rect(400, 300, { fill: false }),
            k.pos(0, PREVIEW_Y),
            k.anchor("center"),
            k.outline(4, k.rgb(FRAME_COLOR))
        ]);

        // Description
        addFittedText(k, page, desc, {
            y: 125,
            font: getAsset("crayonlibre"),
            color: BODY_COLOR,
            height: 100,
            maxSize: 32,
            minSize: 18
        });

        // Play Button
        createButton(k, {
            text: "PLAY!",
            pos: k.vec2(0, 235),
            parent: page,
            fontSize: 48,
            strokeColor: HEADING_COLOR,
            strokeWidth: 5,
            onClick: () => k.go(scene)
        });
    }, { arrowY: PREVIEW_Y, counterY: 315 })
}