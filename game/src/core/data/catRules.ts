export type Fur = "white" | "orange" | "black";

export type Cat = readonly Fur[];

export type Rule = {
    readonly label: string;
    readonly matches: (cat: Cat) => boolean;
};

export const FUR_COLORS: Record<Fur, string> = {
    white: "#f5f5f5",
    orange: "#ff8c28",
    black: "#262626",
};

export const CATS: readonly Cat[] = [
    ["white"],
    ["orange"],
    ["black"],
    ["white", "orange"],
    ["white", "black"],
    ["orange", "black"],
];

const FURS: readonly Fur[] = ["white", "orange", "black"];
const name = (fur: Fur) => fur.toUpperCase();

export const EASY_RULES: readonly Rule[] = FURS.map((a) => ({
    label: name(a),
    matches: (cat) => cat.includes(a),
}));

const TRICKY_RULES: Rule[] = [];

FURS.forEach((a, i) => {
    TRICKY_RULES.push({
        label: `NOT ${name(a)}`,
        matches: (cat) => !cat.includes(a),
    });

    FURS.forEach((b, j) => {
        if (a === b) return;

        TRICKY_RULES.push({
            label: `${name(a)} AND NOT ${name(b)}`,
            matches: (cat) => cat.includes(a) && !cat.includes(b),
        });

        if (i > j) return;

        TRICKY_RULES.push(
            {
                label: `${name(a)} OR ${name(b)}`,
                matches: (cat) => cat.includes(a) || cat.includes(b),
            },
            {
                label: `${name(a)} AND ${name(b)}`,
                matches: (cat) => cat.includes(a) && cat.includes(b),
            },
        );
    });
});

export const ALL_RULES: readonly Rule[] = [...EASY_RULES, ...TRICKY_RULES];