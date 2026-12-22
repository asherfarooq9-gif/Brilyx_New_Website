import { describe, expect, it } from "vitest"
import { clockAt, skyAt, toneAt } from "./hours"

describe("hours", () => {
  it("loops: the last dawn matches the first", () => {
    skyAt(29.6).top.forEach((channel, i) => expect(channel).toBeCloseTo(skyAt(5.6).top[i], 6))
  })
  it.each([5.6, 6, 12, 18.6, 24, 29.59])("returns finite colours at %s", (hour) => {
    expect(skyAt(hour).top.every(Number.isFinite)).toBe(true)
  })
  it("formats times past midnight", () => {
    expect(clockAt(5 + 40 / 60)).toBe("05:40")
    expect(clockAt(27)).toBe("03:00")
  })
  it("uses dark text by day only", () => {
    expect([toneAt(5.6), toneAt(12), toneAt(23)]).toEqual(["night", "day", "night"])
  })
})
