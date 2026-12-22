export type Rgb = readonly [r: number, g: number, b: number]
export type SkyState = {
  top: Rgb
  mid: Rgb
  horizon: Rgb
  water: Rgb
  sun: Rgb
  /** Sun (or moon) height, -1 to 1, and how far right of centre it sits. */
  sunHeight: number
  sunSide: number
  stars: number
  /** 0 at night, 1 in full daylight. */
  day: number
}

const rgb = (hex: string): Rgb => {
  const value = Number.parseInt(hex, 16)
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

type Key = SkyState & { hour: number }
const key = (hour: number, top: string, mid: string, horizon: string, water: string, sun: string, sunHeight: number, sunSide: number, stars: number, day = 0): Key => ({
  hour, top: rgb(top), mid: rgb(mid), horizon: rgb(horizon), water: rgb(water), sun: rgb(sun), sunHeight, sunSide, stars, day,
})

/** One day of light. Dawn appears at both ends so the page can loop round to the next morning. */
const KEYS: readonly Key[] = [
  key(5.6, "0f1a50", "4a459e", "ff946f", "141c54", "ffb27a", 0.02, 0.27, 0.55),
  key(6.9, "5a83d8", "b9aee6", "ffd0ae", "3f61a8", "ffd9a0", 0.1, 0.2, 0, 0.7),
  key(8, "6ea4ec", "b2d2f8", "ffe6cf", "4f83c8", "fff0cf", 0.2, 0.32, 0, 1),
  // Around midday the sun is above the frame, so it never sits behind text.
  key(10.2, "63a5f0", "add4fa", "ebeffa", "458cd0", "fff8e6", 1.35, 0.35, 0, 1),
  key(12, "5da6f3", "aad5fb", "e2f3ff", "3f8fd6", "ffffff", 1.7, 0.35, 0, 1),
  key(15.2, "68a4ea", "bcd3ee", "f3e2cc", "4d8acb", "fff0cc", 1.35, 0.35, 0, 1),
  key(16.4, "7ba9e2", "e2cfcb", "ffc07f", "5d80b4", "ffd48a", 0.13, 0.34, 0, 0.85),
  key(17.4, "7a88ce", "dc9ca0", "ff9a56", "565a9a", "ffa85c", 0.07, 0.3, 0, 0.4),
  key(18.6, "231a57", "7a3c86", "ff7d4a", "2c1c58", "ff9350", 0.015, 0.27, 0.15),
  key(20.4, "10143f", "3b2a75", "b45a8c", "191748", "ff9d8a", -0.12, 0.1, 0.6),
  key(23, "060a22", "111c4c", "31437f", "080d2b", "dfe8ff", 0.07, -0.3, 1),
  key(27, "050819", "0d1740", "27386f", "070b25", "d5e1ff", 0.05, 0.1, 1),
  key(29.6, "0f1a50", "4a459e", "ff946f", "141c54", "ffb27a", 0.02, 0.27, 0.55),
]

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]

/** Hours run 5.6 (dawn) to 29.6 (next dawn). */
export function skyAt(hour: number): SkyState {
  const wrapped = hour < 5.6 ? hour + 24 : hour > 29.6 ? hour - 24 : hour
  const index = Math.max(1, KEYS.findIndex((item) => item.hour >= wrapped))
  const from = KEYS[index - 1]
  const to = KEYS[index]
  const t = (wrapped - from.hour) / (to.hour - from.hour)
  return {
    top: mixRgb(from.top, to.top, t),
    mid: mixRgb(from.mid, to.mid, t),
    horizon: mixRgb(from.horizon, to.horizon, t),
    water: mixRgb(from.water, to.water, t),
    sun: mixRgb(from.sun, to.sun, t),
    sunHeight: mix(from.sunHeight, to.sunHeight, t),
    sunSide: mix(from.sunSide, to.sunSide, t),
    stars: mix(from.stars, to.stars, t),
    day: mix(from.day, to.day, t),
  }
}

/** Whether text over this sky should be dark (day) or light (night). */
export const toneAt = (hour: number): "day" | "night" => (hour > 6.6 && hour < 17.7 ? "day" : "night")

export function clockAt(hour: number): string {
  const minutes = Math.round((hour % 24) * 60)
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`
}
