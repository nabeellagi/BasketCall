export type GuideItem = {
    readonly title: string;
    readonly body: string;
}

export const GUIDES = [
    {
        title : "What's the game about?",
        body : "blablablablablablablablabla"
    },
    {
        title : "How do I play?",
        body : "blablablablablablablablabla"
    },
    {
        title : "There are minigames?",
        body : "blablablablablablablablabla"
    }
] as const satisfies readonly GuideItem[];