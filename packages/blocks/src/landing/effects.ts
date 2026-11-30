// The canvas effects a landing plan can name for its Stage and Moment slots.
// Core's two are drawn by the kit; the Pro ones live in the app (a Once UI Pro
// member copies them in from once-ui.com/effects) and are drawn through
// `LandingPage`'s `renderEffect`. The kit only knows their names and what
// each one is good for, so a plan can name one and the check can read it.

export type LandingEffectTier = "core" | "pro";

export interface LandingEffectInfo {
  name: string;
  tier: LandingEffectTier;
  /** What it draws, in a few words. */
  draws: string;
  /** It takes `look`: "realistic" or "illustrated". */
  look?: boolean;
  /** It takes `x`/`y` to move its subject off-centre. */
  offset?: boolean;
  /** It has a subject (a hole, a planet, a globe) that reads best off-centre. */
  subject?: boolean;
}

const effect = (
  name: string,
  tier: LandingEffectTier,
  draws: string,
  extra: Partial<LandingEffectInfo> = {},
): LandingEffectInfo => ({ name, tier, draws, ...extra });

/** Every effect a plan may name, by name. */
export const landingEffects: Record<string, LandingEffectInfo> = Object.fromEntries(
  [
    effect("GradientFx", "core", "a drifting field of the brand's colours"),
    effect("ParticleFx", "core", "a field of points that move away from the pointer"),
    effect("BlackHole", "pro", "a lensed black hole with a glowing disk", {
      look: true,
      offset: true,
      subject: true,
    }),
    effect("Nebula", "pro", "a stellar nursery of glowing gas and dust pillars", { look: true }),
    effect("PlanetRise", "pro", "a planet's limb rising over the frame's foot", { subject: true }),
    effect("WarpTunnel", "pro", "stars stretched into a tunnel", { look: true }),
    effect("Silk", "pro", "folds of lit fabric"),
    effect("Aurora", "pro", "curtains of aurora over a night sky", { look: true }),
    effect("Dither", "pro", "a dithered gradient, printed in dots"),
    effect("Topography", "pro", "contour lines drawn like a survey map"),
    effect("InkBloom", "pro", "ink spreading through water"),
    effect("Relief", "pro", "mountain land rising from its contour blueprint"),
    effect("Ocean", "pro", "an open sea under a moving sky"),
    effect("SolarFlare", "pro", "a star's surface with flares lifting off it", { look: true }),
    effect("SignalGlobe", "pro", "a globe of points with arcs between places", { subject: true }),
    effect("Lightning", "pro", "branching lightning in a dark sky"),
    effect("StageLight", "pro", "beams of stage light through haze"),
    effect("LightPass", "pro", "a band of light passing over the frame", { offset: true }),
    effect("Eclipse", "pro", "a total eclipse, the corona flaring round the moon", {
      look: true,
      subject: true,
    }),
    effect("LiquidMetal", "pro", "molten chrome rippling under the pointer"),
  ].map((entry) => [entry.name, entry]),
);

/** The core effects the kit draws itself. */
export const landingCoreEffects = ["GradientFx", "ParticleFx"] as const;
export type LandingCoreEffect = (typeof landingCoreEffects)[number];

export const isCoreEffect = (name: string): name is LandingCoreEffect =>
  (landingCoreEffects as readonly string[]).includes(name);
