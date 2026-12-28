export type CreditItem = {
    readonly assets: string;
    readonly link: `https://${string}`;
};

export const CREDITS = [
    {
        assets  : "UI SFX",
        link    : "https://caseportman.itch.io/cute-cozy-ui-sfx-free-sample-pack"
    },
    {
        assets  : "Crayon Libre Font",
        link    : "https://ggbot.itch.io/crayon-libre-font"
    },
    {
        assets  : "Zero Cool Font",
        link    : "https://ggbot.itch.io/zero-cool-font"
    }
] as const satisfies readonly CreditItem[];