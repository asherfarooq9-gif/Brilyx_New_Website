import { describe, expect, it } from "vitest"
import { redact } from "./redact"

const kinds = (text: string) => redact(text).filter((part) => part.kind).map((part) => part.kind)

describe("redact", () => {
  it.each([
    ["mail me at sana@example.com please", "Email"],
    ["call 0300 1234567 now", "Phone"],
    ["call +92 300 1234567 now", "Phone"],
    ["my id is 12345-1234567-1", "ID number"],
    ["card 4242 4242 4242 4242", "Card"],
  ])("finds the identifier in %s", (text, kind) => {
    expect(kinds(text)).toEqual([kind])
  })

  it("leaves order numbers and prices alone", () => {
    expect(kinds("Order 4471 cost Rs 6,400")).toEqual([])
  })

  it("keeps every character in order", () => {
    const text = "a@b.co and 03001234567, ok"
    expect(redact(text).map((part) => part.text).join("")).toBe(text)
  })
})
