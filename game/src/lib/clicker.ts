import { k } from "../core/kaplay";
import { getAsset } from "../core/kaplay/assets";
import type {
    GameObj,
    PosComp,
    ScaleComp,
    OpacityComp,
    ColorComp
} from "kaplay";

const CLICK_SOUND: string = getAsset("click");
const CLICK_VOLUME: number = 1.2;

const PARTICLE_COUNT: number = 18;
const PARTICLES_PER_CLICK: number = 3;

const PARTICLE_DURATION: number = 0.32;
const PARTICLE_RADIUS: number = 3;

type ClickParticle = {
    obj : GameObj<
        PosComp &
        ScaleComp &
        OpacityComp &
        ColorComp
    >;
    age : number;
    delay : number;
    maxScale : number;
    active : boolean;
}

export const clicker = (): void => {
    const particles: ClickParticle[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const obj = k.add([
            k.circle(PARTICLE_RADIUS),
            k.pos(0, 0),
            k.anchor("center"),
            k.scale(0),
            k.opacity(0),
            k.color(255, 255, 255),
            k.fixed(),
            k.z(9999)
        ]);

        particles.push({
            obj,
            age: 0,
            delay: 0,
            maxScale: 1,
            active: false
        });
    }

    let particleIndex = 0;
    
    k.onMousePress("left", () => {
        k.play(CLICK_SOUND, {
            volume: CLICK_VOLUME,
            detune: k.rand(-80, 80)
        });

        const clickPosition = k.mousePos();

        for (let i = 0; i < PARTICLES_PER_CLICK; i++) {
            const particle = particles[particleIndex];

            particleIndex =
                (particleIndex + 1) % PARTICLE_COUNT;
            
            particle.obj.pos = clickPosition;
            particle.obj.scale = k.vec2(0.2);
            particle.obj.opacity = 0;

            particle.age = 0;
            particle.delay = i * 0.045;
            particle.maxScale = 2.8 + i * 0.7;
            particle.active = true;
        }
    });

    k.onUpdate(() => {
        const dt = k.dt();
        for (const particle of particles) {
            if (!particle.active) continue;

            particle.age += dt;

            // Wait for the particle's stagger delay.
            if (particle.age < particle.delay) continue;

            const elapsed = particle.age - particle.delay;
            const progress = Math.min(
                elapsed / PARTICLE_DURATION,
                1
            );

            if (progress >= 1) {
                particle.obj.opacity = 0;
                particle.active = false;
                continue;
            }

            // Ease-out cubic interpolation.
            const eased = 1 - Math.pow(1 - progress, 3);

            const currentScale =
                0.2 + (particle.maxScale - 0.2) * eased;

            particle.obj.scale = k.vec2(currentScale);
            particle.obj.opacity = 0.75 * (1 - progress);
        }
    });
};
