import { describe, expect, test } from "bun:test"
import { parseColor } from "../src/color"
import { createCanvas } from "../src"
import { encodePng } from "../src/png"

describe("parseColor", () => {
  test("rejects Object.prototype property names and malformed rgb/rgba syntax", () => {
    expect(() => parseColor("constructor")).toThrow("Unsupported CSS color")
    expect(() => parseColor("toString")).toThrow("Unsupported CSS color")
    expect(() => parseColor("rgb(255px, 0, 0)")).toThrow("Invalid color")
    expect(() => parseColor("rgb(50foo%, 0, 0)")).toThrow("Invalid color")
    expect(() => parseColor("rgb(255, , 0, 0)")).toThrow("Invalid color")
    expect(() => parseColor("rgb(255, 0, 0,)")).toThrow("Invalid color")
    expect(() => parseColor("rgb(255, 0, 0 / 0.5)")).toThrow("Invalid color")
    expect(() => parseColor("rgb(255 / 0 / 0)")).toThrow("Invalid color")
  })

  test("parses valid comma and modern space/slash rgb/rgba forms", () => {
    expect(parseColor("rgb(255, 0, 127.5)")).toEqual([1, 0, 0.5, 1])
    expect(parseColor("rgb(100% 50% 0% / 50%)")).toEqual([1, 0.5, 0, 0.5])
    expect(parseColor("rgba(0, 255, 0, 0.25)")).toEqual([0, 1, 0, 0.25])
  })
})

describe("MiniCanvasPattern.setTransform", () => {
  test("supports DOMMatrix2DInit m11..m42 fields and ignores non-finite matrices", () => {
    const src = createCanvas({ width: 4, height: 4, antialias: 1 })
    const sctx = src.getContext("2d")
    sctx.fillStyle = "blue"
    sctx.fillRect(0, 0, 4, 4)

    const dst = createCanvas({ width: 16, height: 16, antialias: 1 })
    const ctx = dst.getContext("2d")
    const pattern = ctx.createPattern(src, "no-repeat")

    pattern.setTransform({ m11: 1, m12: 0, m21: 0, m22: 1, m41: 6, m42: 8 })
    expect(pattern.matrix).toEqual([1, 0, 0, 1, 6, 8])

    // Non-finite values must be ignored, preserving the previous valid matrix.
    pattern.setTransform({ a: Number.NaN, e: Number.POSITIVE_INFINITY })
    expect(pattern.matrix).toEqual([1, 0, 0, 1, 6, 8])

    ctx.fillStyle = pattern
    ctx.fillRect(0, 0, 16, 16)
    expect([...ctx.getImageData(7, 9, 1, 1).data]).toEqual([0, 0, 255, 255])
    expect(ctx.getImageData(1, 1, 1, 1).data[3]).toBe(0)
  })
})

describe("encodePng and toDataURL", () => {
  test("validates PNG dimensions and RGBA buffer length", () => {
    expect(() =>
      encodePng({ width: 0, height: 1, data: new Uint8ClampedArray(0) }),
    ).toThrow(RangeError)
    expect(() =>
      encodePng({ width: 2, height: 2, data: new Uint8ClampedArray(4) }),
    ).toThrow(RangeError)
  })

  test("toDataURL matches image/png MIME type case-insensitively", () => {
    const canvas = createCanvas({ width: 2, height: 2, antialias: 1 })
    expect(canvas.toDataURL("IMAGE/PNG")).toBe(canvas.toDataURL("image/png"))
  })
})
