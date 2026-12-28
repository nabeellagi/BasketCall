// name, path in each arr

export const SPRITES = {
    placeholder1 : "/placeholder1.png",
    menu_bg_only: "/bg/menu_bg_only.png",
    menu_bg_items: "/bg/menu_bg_items.png",
    menu_bg_morning: "/bg/menu_bg_morning.png",
    menu_bg_afternoon: "/bg/menu_bg_afternoon.png",
    menu_bg_night: "/bg/menu_bg_night.png",
    ui_panel: "/bg/ui_panel.png",
    logo : "/logo/logo.png",
    logo_grayscale : "/logo/logo_grayscale.png"
} as const;

export const SOUNDS = {
    click : "/sfx/click.wav",
    cancel : "/sfx/cancel.wav"
} as const;

export const MUSICS = {

} as const;

export const FONTS = {
    zerocool : '/fonts/ZeroCool.woff2',
    crayonlibre : '/fonts/CrayonLibre-Regular.woff2',
    crayonlibre_italic : '/fonts/CrayonLibre-Italic.woff2'
} as const;

export type AssetName = 
    | keyof typeof SPRITES
    | keyof typeof SOUNDS
    | keyof typeof MUSICS
    | keyof typeof FONTS;

export const getAsset = (name: AssetName): string => {
    return name;
}
