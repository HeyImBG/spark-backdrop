import type { Register } from 'claude-code'

// A starburst of tapered, rounded rays with uneven lengths, drawn in braille dots.
const RAYS = [1.0, 0.82, 0.95, 0.78, 1.0, 0.86, 0.97, 0.8, 0.93, 0.84, 1.0, 0.79]
const TWIST = 0.12

// Distance from point p to segment a-b, and how far along (0..1).
function seg(px: number, py: number, bx: number, by: number) {
  const len2 = bx * bx + by * by
  let t = (px * bx + py * by) / len2
  t = t < 0 ? 0 : t > 1 ? 1 : t
  const dx = px - bx * t
  const dy = py - by * t
  return { d: Math.sqrt(dx * dx + dy * dy), t }
}

function inSpark(x: number, y: number): boolean {
  // x, y in [-1, 1]
  if (x * x + y * y < 0.03) return true
  for (let i = 0; i < RAYS.length; i++) {
    const a = (i / RAYS.length) * Math.PI * 2 + TWIST
    const L = RAYS[i] ?? 1
    const { d, t } = seg(x, y, Math.cos(a) * L, Math.sin(a) * L)
    const w = 0.1 * (1 - t * 0.45) // taper toward the tip
    if (d < w) return true
  }
  return false
}

const DOTS = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
]

let cacheKey = ''
let cacheLines: string[] = []

function build(cols: number, rows: number): string[] {
  const key = `${cols}x${rows}`
  if (key === cacheKey) return cacheLines
  // Logo box: about 55% of the height; a cell is about twice as tall as wide.
  const hCells = Math.max(6, Math.round(rows * 0.55))
  const wCells = Math.min(cols - 2, hCells * 2)
  const subW = wCells * 2
  const subH = hCells * 4
  const lines: string[] = []
  for (let cy = 0; cy < hCells; cy++) {
    let line = ''
    for (let cx = 0; cx < wCells; cx++) {
      let bits = 0
      for (let sy = 0; sy < 4; sy++) {
        for (let sx = 0; sx < 2; sx++) {
          // Sparse grid like Codex: skip every other dot for a dotted texture.
          if ((sx + sy) % 2 === 1) continue
          const px = ((cx * 2 + sx + 0.5) / subW) * 2 - 1
          const py = ((cy * 4 + sy + 0.5) / subH) * 2 - 1
          if (inSpark(px, py)) bits |= DOTS[sy]?.[sx] ?? 0
        }
      }
      line += bits ? String.fromCharCode(0x2800 + bits) : ' '
    }
    lines.push(line.replace(/\s+$/, ''))
  }
  cacheKey = key
  cacheLines = lines
  return lines
}

export const register: Register = on => {
  on('ui.render', { component: 'Underlay' }, ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const { columns, rows, isWorking } = e.props
    if (columns < 30 || rows < 12) return <Box />
    const lines = build(columns, rows)
    const width = lines.reduce((m, l) => Math.max(m, l.length), 0)
    const left = Math.max(0, Math.floor((columns - width) / 2))
    const top = Math.max(0, Math.floor((rows - lines.length) / 2))
    const color = isWorking ? '#5a3a2e' : '#3d2a24'
    return (
      <Box>
        <Box position="absolute" top={top} left={left} flexDirection="column">
          {lines.map(l => (
            <Text color={color}>{l}</Text>
          ))}
        </Box>
      </Box>
    )
  })
}
