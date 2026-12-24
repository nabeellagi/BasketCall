import { 
    Animalese,
    type SpeakOptions,
    type SpeechHandle
} from "animalese-web";

import animaleseWavUrl from "animalese-web/assets/animalese.wav?url";

export interface PlayNameConfig {
    basePitch?: number;
    pitchRange?: number;
    letterDuration?: number;
    volume?: number;
    shortenWords?: boolean;
    interrupt?: boolean;
    onLetter?: SpeakOptions["onLetter"];
    onComplete?: SpeakOptions["onComplete"];
}

let ctx: AudioContext | null = null;
let animalese: Animalese | null = null;
let loadPromise: Promise<void> | null = null;
let currentHandle: SpeechHandle | null = null;

export function initNameVoice(wavSource: string = animaleseWavUrl): Promise<void> {
    if(loadPromise) return loadPromise;

    ctx = new AudioContext();
    animalese = new Animalese(ctx, {
        basePitch: 1.35,
        pitchRange: 0.25,
        letterDuration: 0.075,
        shortenWords: false
    })

    loadPromise = animalese.load(wavSource);
    return loadPromise;
}

export async function playName(
    name: string,
    config: PlayNameConfig = {}
) : Promise<SpeechHandle | null> {
    
    const cleanName = name.trim();
    if(!cleanName) return null;

    await initNameVoice();
    if(!ctx || !animalese || !animalese.isLoaded) return null;

    if(ctx.state === "suspended"){
        await ctx.resume();
    }

    const {
        basePitch = 1.35,
        pitchRange = 0.25,
        letterDuration = 0.075,
        volume = 1.0,
        shortenWords = false,
        interrupt = true,
        onLetter,
        onComplete
    } = config;

    if(interrupt){
        currentHandle?.stop();
    }

    currentHandle = animalese.speak(cleanName, {
        basePitch,
        pitchRange,
        letterDuration,
        volume,
        shortenWords,
        onLetter,
        onComplete() {
            currentHandle = null;
            onComplete?.();
        }
    });

    return currentHandle;
}
