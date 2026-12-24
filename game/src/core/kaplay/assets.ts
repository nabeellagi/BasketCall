// name, path in each arr

export const SPRITES = {
    menu_bg_only: "/bg/menu_bg_only.png",
    menu_bg_items: "/bg/menu_bg_items.png",
    menu_bg_morning: "/bg/menu_bg_morning.png",
    menu_bg_afternoon: "/bg/menu_bg_afternoon.png",
    menu_bg_night: "/bg/menu_bg_night.png",
    ui_panel: "/bg/ui_panel.png",
} as const;

export const SOUNDS = {
    click : "/sfc/click.wav",
} as const;

export const MUSICS = {

} as const;

type AssetName = 
    | keyof typeof SPRITES
    | keyof typeof SOUNDS
    | keyof typeof MUSICS;

export const getAsset = (name: AssetName): string => {
    return name;
}
