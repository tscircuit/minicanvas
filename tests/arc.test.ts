import { test, expect } from "bun:test"
import { createCanvas } from "../src"

// Regression: https://github.com/tscircuit/minicanvas/issues/5
// A full-turn arc drawn against the current sweep direction should still
// produce a circle (used to cut holes via evenodd fill).
test("full-circle arc with opposite sweep direction is not collapsed", () => {
  const canvas = createCanvas({ width: 128, height: 128 })
  const c = canvas.getContext("2d")

  c.fillStyle = "#1864ab"
  c.beginPath()
  c.arc(64, 64, 50, 0, 2 * Math.PI)
  c.arc(64, 64, 25, 0, 2 * Math.PI, true) // counterclockwise hole
  c.fill("evenodd")

  // Center of hole should be transparent.
  expect(c.getImageData(64, 64, 1, 1).data[3]).toBe(0)
  // Ring should remain filled.
  expect(c.getImageData(64, 20, 1, 1).data[3]).toBe(255)
})

test("negative full-circle arc in clockwise direction is not collapsed", () => {
  const canvas = createCanvas({ width: 128, height: 128 })
  const c = canvas.getContext("2d")

  c.fillStyle = "#1864ab"
  c.beginPath()
  c.arc(64, 64, 50, 0, 2 * Math.PI)
  c.arc(64, 64, 25, 0, -2 * Math.PI) // clockwise negative full turn
  c.fill("evenodd")

  expect(c.getImageData(64, 64, 1, 1).data[3]).toBe(0)
  expect(c.getImageData(64, 20, 1, 1).data[3]).toBe(255)
})
