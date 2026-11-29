import { expect, test } from "bun:test"
import { MiniCanvas } from "../src"

test("setTransform accepts DOMMatrix2DInit objects and ignores non-finite CanvasTransform arguments", () => {
  const canvas = new MiniCanvas(100, 100)
  const ctx = canvas.getContext("2d")

  ctx.translate(30, 20)
  ctx.rotate(0.4)
  const saved = ctx.getTransform()
  ctx.resetTransform()
  ctx.setTransform(saved)

  ctx.translate(NaN, 50)
  ctx.scale(Infinity, 1)
  ctx.rotate(NaN)
  ctx.transform(NaN, 0, 0, 1, 0, 0)
  ctx.setTransform({ a: NaN })

  expect(ctx.getTransform()).toEqual(saved)

  ctx.fillStyle = "#00ff00"
  ctx.fillRect(0, 0, 40, 30)

  const pixels = ctx.getImageData(0, 0, 100, 100).data
  let nonTransparentPixels = 0
  for (let i = 3; i < pixels.length; i += 4) {
    if ((pixels[i] ?? 0) > 0) nonTransparentPixels++
  }
  expect(nonTransparentPixels).toBeGreaterThan(800)

  ctx.setTransform()
  expect(ctx.getTransform()).toEqual({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 })
})
