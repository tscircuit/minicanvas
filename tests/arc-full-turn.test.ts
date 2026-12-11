import { test, expect } from "bun:test"
import { compareDrawing } from "./helpers/compare"

// arc(x, y, r, 0, 2 * Math.PI, true) is the usual way to cut a hole into a
// filled circle; circuit-to-canvas draws soldermask rings this way.
for (const anticlockwise of [true, false]) {
  test(`full turn arc against the sweep direction (anticlockwise=${anticlockwise})`, () => {
    const end = anticlockwise ? 2 * Math.PI : -2 * Math.PI
    const canvas = compareDrawing(
      (c) => {
        c.fillStyle = "#1864ab"
        c.beginPath()
        c.arc(64, 64, 50, 0, 2 * Math.PI)
        c.arc(64, 64, 25, 0, end, anticlockwise)
        c.fill("evenodd")
      },
      { name: `arc-full-turn-anticlockwise-${anticlockwise}` },
    )
    const c = canvas.getContext("2d")
    // The inner circle is a hole, the ring around it is filled.
    expect(c.getImageData(64, 64, 1, 1).data[3]).toBe(0)
    expect(c.getImageData(64, 24, 1, 1).data[3]).toBe(255)
  })
}
