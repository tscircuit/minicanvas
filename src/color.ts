export type Color = [number, number, number, number]
const named: Record<string, string> = {
  transparent: "#00000000",
  black: "#000000",
  white: "#ffffff",
  red: "#ff0000",
  green: "#008000",
  blue: "#0000ff",
  yellow: "#ffff00",
  orange: "#ffa500",
  purple: "#800080",
  gray: "#808080",
  grey: "#808080",
  silver: "#c0c0c0",
  cyan: "#00ffff",
  magenta: "#ff00ff",
  lime: "#00ff00",
  navy: "#000080",
  teal: "#008080",
  maroon: "#800000",
  olive: "#808000",
  pink: "#ffc0cb",
  brown: "#a52a2a",
  gold: "#ffd700",
}
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const NUMBER_OR_PERCENT = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?%?$/i

function parseRgbChannel(
  token: string,
  index: number,
  originalInput: string,
): number {
  if (!NUMBER_OR_PERCENT.test(token))
    throw new Error(`Invalid color: ${originalInput}`)
  const isPercent = token.endsWith("%")
  const numeric = Number(isPercent ? token.slice(0, -1) : token)
  if (!Number.isFinite(numeric))
    throw new Error(`Invalid color: ${originalInput}`)
  return clamp(numeric / (isPercent ? 100 : index < 3 ? 255 : 1))
}

export function parseColor(input: string): Color {
  let value = input.trim().toLowerCase()
  if (Object.hasOwn(named, value)) value = named[value]
  if (/^#[a-f\d]{3,4}$/.test(value))
    value = "#" + [...value.slice(1)].map((c) => c + c).join("")
  if (/^#[a-f\d]{6}([a-f\d]{2})?$/.test(value))
    return [
      parseInt(value.slice(1, 3), 16) / 255,
      parseInt(value.slice(3, 5), 16) / 255,
      parseInt(value.slice(5, 7), 16) / 255,
      value.length === 9 ? parseInt(value.slice(7, 9), 16) / 255 : 1,
    ]
  const rgb = value.match(/^rgba?\(([^)]+)\)$/)
  if (rgb) {
    const body = rgb[1].trim()
    let parts: string[]
    if (body.includes(",")) {
      if (body.includes("/")) throw new Error(`Invalid color: ${input}`)
      parts = body.split(",").map((part) => part.trim())
      if (parts.some((part) => part.length === 0))
        throw new Error(`Invalid color: ${input}`)
    } else {
      const slashParts = body.split("/")
      if (slashParts.length > 2) throw new Error(`Invalid color: ${input}`)
      const colorParts = slashParts[0].trim().split(/\s+/).filter(Boolean)
      if (colorParts.length !== 3) throw new Error(`Invalid color: ${input}`)
      if (slashParts.length === 2) {
        const alphaPart = slashParts[1].trim()
        if (!alphaPart || /\s/.test(alphaPart))
          throw new Error(`Invalid color: ${input}`)
        parts = [...colorParts, alphaPart]
      } else {
        parts = colorParts
      }
    }
    if (parts.length < 3 || parts.length > 4)
      throw new Error(`Invalid color: ${input}`)
    const channels = parts.map((v, i) => parseRgbChannel(v, i, input))
    return [channels[0], channels[1], channels[2], channels[3] ?? 1]
  }
  throw new Error(
    `Unsupported CSS color: ${input}. Use hex, rgb(), rgba(), or a basic named color.`,
  )
}
