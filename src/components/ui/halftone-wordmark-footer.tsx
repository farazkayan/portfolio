"use client"

// Halftone Wordmark Footer — a site footer whose wordmark is set enormous and
// cropped by the bottom edge, printed as a field of halftone dots. Each dot is
// sized by how much of the letter covers its cell, so the type keeps its edges
// at any scale. Move across it and the dots part around the pointer on springs,
// warming in colour as they are pushed off their place; click and a shock ring
// runs through the word. Above it sit the studio line, tracked link columns and
// a back-to-top, separated by a hairline, all over a fine print grain.

import * as React from "react"

export interface HalftonePalette {
  /** The footer background. */
  background: string
  /** The dots at rest, and the text. */
  ink: string
  /** The colour a dot warms toward as it is pushed off its place. */
  warm: string
}

export type HalftonePreset = "night" | "paper" | "ember" | "cobalt"

export interface FooterLink {
  label: string
  href?: string
}

export interface FooterColumn {
  title: string
  links: FooterLink[]
}

export interface HalftoneWordmarkFooterProps {
  /** The giant word printed in dots. Lowercase reads best. */
  wordmark?: string
  /** Top-left studio line. */
  label?: string
  /** The muted line under it. */
  meta?: string
  /** Link columns along the top. */
  columns?: FooterColumn[]
  /** Show the back-to-top link. It scrolls the window to 0. Defaults to true. */
  backToTop?: boolean
  /** Starting colours. Defaults to "night". */
  preset?: HalftonePreset
  /** Colour overrides, merged over the preset. */
  palette?: { background?: string; ink?: string; warm?: string }
  /** Distance between dot centres, in CSS px. Defaults to 6. */
  dotGap?: number
  /** How far the pointer pushes, in CSS px. Defaults to 80. */
  radius?: number
  /** How much of the word's cap height hangs below the bottom edge, 0–0.6. Defaults to 0.2. */
  crop?: number
  /** Print grain over everything, 0–1. Defaults to 0.5. */
  grain?: number
  /** Pointer and click response. Defaults to true. */
  interactive?: boolean
  /** Face for the wordmark. Heavy grotesks print best. */
  fontFamily?: string
  /** Weight of the wordmark. Defaults to 800. */
  fontWeight?: number
  /** Face for the small type. */
  monoFamily?: string
  /** Root height. A definite length, never a percentage. */
  height?: string
  /** Optional quiet handwritten note rendered inside the top rule strip. */
  note?: string
  /** Extra root class names. */
  className?: string
}

const PRESETS: { [K in HalftonePreset]: HalftonePalette } = {
  night: { background: "#09090b", ink: "#e4e4e7", warm: "#c084fc" },
  paper: { background: "#efebe3", ink: "#17150f", warm: "#c2361c" },
  ember: { background: "#160a06", ink: "#f2c48c", warm: "#ff5a1f" },
  cobalt: { background: "#0d1b4d", ink: "#dfe7ff", warm: "#ffcd3c" },
}

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    title: "Work",
    links: [
      { label: "SoundMesh", href: "https://getsoundmesh.pages.dev" },
      { label: "Avero", href: "https://withavero.pages.dev/" },
      { label: "Nexus", href: "https://github.com/farazkayan/nexus-workflow-manager" },
      { label: "Archive", href: "#projects" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "About", href: "#about" },
      { label: "Education", href: "#education" },
      { label: "Ventures", href: "#ventures" },
      { label: "Skills", href: "#skills" },
      { label: "Hobbies", href: "#hobbies" },
    ],
  },
  {
    title: "Connect",
    links: [
      { label: "GitHub", href: "https://github.com/farazkayan" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/faraz-kayan-haque-6b70253aa/" },
      { label: "Instagram", href: "https://www.instagram.com/faraz_kayan_haque/" },
      { label: "Email", href: "mailto:contact@farazkh.dev" },
    ],
  },
]

const SANS_STACK = '"Space Grotesk", "Plus Jakarta Sans", "Inter Tight", "Inter", "Helvetica Neue", Arial, sans-serif'
const MONO_STACK = '"JetBrains Mono", "SF Mono", ui-monospace, Menlo, Consolas, monospace'

// #region halftone
// Pure helpers, lifted out and executed by tests/halftone-wordmark-footer.test.mjs.

/** Hex → [r, g, b] in 0–255, or null for anything that isn't #rgb / #rrggbb. */
export function hwfHex(hex: string) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || "").trim())
  if (!m) return null
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1]
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

/** Dot radius for a cell coverage in [0, 1]: area-true, so tone stays even. */
export function hwfRadius(coverage: number, gap: number) {
  const c = coverage < 0 ? 0 : coverage > 1 ? 1 : coverage
  return Math.sqrt(c) * gap * 0.56
}

/**
 * One step of a dot's spring back to home, plus the push from a pointer at
 * (px, py) within radius r. Returns [x, y, vx, vy]. Away from the pointer a
 * displaced dot always heads home and comes to rest.
 */
export function hwfStep(
  x: number, y: number, vx: number, vy: number,
  hx: number, hy: number, px: number, py: number, r: number,
) {
  const dx = x - px
  const dy = y - py
  const d2 = dx * dx + dy * dy
  if (r > 0 && d2 < r * r) {
    const d = Math.sqrt(d2) + 0.001
    const f = (1 - d / r) * 2.6
    vx += (dx / d) * f
    vy += (dy / d) * f
  }
  vx = (vx + (hx - x) * 0.05) * 0.84
  vy = (vy + (hy - y) * 0.05) * 0.84
  return [x + vx, y + vy, vx, vy]
}

/** How warm a dot is drawn: 0 at home, 1 once it is `span` px or more away. */
export function hwfWarmth(x: number, y: number, hx: number, hy: number, span: number) {
  const d = Math.hypot(x - hx, y - hy)
  return span > 0 ? Math.min(1, d / span) : 0
}

/** Font size that sets `measured` (width at 100px) to fill `width` exactly. */
export function hwfFitSize(measured: number, width: number) {
  return measured > 0 ? (width / measured) * 100 : 0
}
// #endregion

export default function HalftoneWordmarkFooter({
  wordmark = "faraz",
  label = "",
  meta = "",
  columns = DEFAULT_COLUMNS,
  backToTop = true,
  preset = "night",
  palette,
  dotGap = 6,
  radius = 80,
  crop = 0.2,
  grain = 0.5,
  interactive = true,
  fontFamily = SANS_STACK,
  fontWeight = 800,
  monoFamily = MONO_STACK,
  height = "520px",
  note,
  className = "",
}: HalftoneWordmarkFooterProps) {
  const colors = { ...(PRESETS[preset] || PRESETS.night), ...(palette || {}) }
  const rootRef = React.useRef<HTMLElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const opts = React.useRef({ colors, dotGap, radius, crop, grain, interactive, fontFamily, fontWeight, wordmark })
  opts.current = { colors, dotGap, radius, crop, grain, interactive, fontFamily, fontWeight, wordmark }
  const key = [wordmark, dotGap, crop, grain, fontFamily, fontWeight, colors.background, colors.ink, colors.warm].join("|")

  React.useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    const ctx = canvas.getContext("2d", { alpha: false })
    if (!ctx) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let w = 0
    let h = 0
    let dpr = 1
    let px = -1e5
    let py = -1e5
    let raf = 0
    let resizeRaf = 0
    let visible = false
    let needsLayout = true
    let awake = false
    let ring = { x: 0, y: 0, t: -1 }
    let cachedCanvasRect: DOMRect | null = null
    // Flat arrays: x, y, vx, vy, hx, hy, r per dot.
    let dots = new Float32Array(0)
    let count = 0
    let grainPattern: CanvasPattern | null = null
    const ink = hwfHex(opts.current.colors.ink) || [228, 228, 231]
    const warm = hwfHex(opts.current.colors.warm) || [192, 132, 252]

    const ensureGrainPattern = () => {
      if (grainPattern || opts.current.grain <= 0) return
      const tile = document.createElement("canvas")
      tile.width = 256
      tile.height = 256
      const g = tile.getContext("2d")
      if (g) {
        const id = g.createImageData(256, 256)
        for (let i = 0; i < id.data.length; i += 4) {
          const v = Math.random() * 255
          id.data[i] = id.data[i + 1] = id.data[i + 2] = v
          id.data[i + 3] = Math.random() < 0.5 ? 0 : 255
        }
        g.putImageData(id, 0, 0)
        grainPattern = ctx.createPattern(tile, "repeat")
      }
    }

    const layout = () => {
      needsLayout = false
      cachedCanvasRect = null
      const o = opts.current
      const rect = canvas.getBoundingClientRect()
      w = Math.max(1, Math.round(rect.width))
      h = Math.max(1, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)

      const isMobile = w < 720
      const gap = isMobile ? Math.max(3.5, Math.round(o.dotGap * 0.75 * 10) / 10) : Math.max(3, o.dotGap)

      const mask = document.createElement("canvas")
      mask.width = w
      mask.height = h
      const m = mask.getContext("2d", { willReadFrequently: true })
      if (!m) return
      const face = o.fontWeight + " 100px " + o.fontFamily
      m.font = face
      const word = o.wordmark || " "
      const fitMultiplier = isMobile ? 1.05 : 1.02
      const fit = hwfFitSize(m.measureText(word).width, w * fitMultiplier)
      m.font = o.fontWeight + " " + fit + "px " + o.fontFamily
      const box = m.measureText(word)
      const cap = box.actualBoundingBoxAscent || fit * 0.72
      const c = Math.max(0, Math.min(0.6, o.crop))
      m.fillStyle = "#000"
      m.textBaseline = "alphabetic"
      m.fillText(word, (w - box.width) / 2, h + cap * c)
      const img = m.getImageData(0, 0, w, h).data

      const cols = Math.ceil(w / gap)
      const rows = Math.ceil(h / gap)
      const tmp: number[] = []
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          let sum = 0
          for (let sy = 0; sy < 3; sy++) {
            for (let sx = 0; sx < 3; sx++) {
              const x = Math.min(w - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3))
              const y = Math.min(h - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3))
              sum += img[(y * w + x) * 4 + 3]
            }
          }
          const cov = sum / (9 * 255)
          if (cov < 0.06) continue
          const hx = gx * gap + gap / 2
          const hy = gy * gap + gap / 2
          tmp.push(hx, hy, 0, 0, hx, hy, hwfRadius(cov, gap))
        }
      }
      dots = new Float32Array(tmp)
      count = tmp.length / 7
      ensureGrainPattern()
      awake = true
    }

    const draw = (now: number) => {
      if (needsLayout) {
        layout()
      }
      const o = opts.current
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = o.colors.background
      ctx.fillRect(0, 0, w, h)

      const isMobile = w < 720
      const effectiveRadius = isMobile ? Math.round(o.radius * 0.65) : Math.max(0, o.radius)
      const r = o.interactive && !reduced ? effectiveRadius : 0
      const ringAge = ring.t < 0 ? 1e9 : now - ring.t
      const ringR = ringAge * 0.9
      const warmthSpan = isMobile ? 20 : 28
      let moving = false

      // Batch all resting dots into a single Path2D fill for 10x faster drawing
      const restingPath = new Path2D()
      const warmDots: number[] = []

      for (let i = 0; i < count; i++) {
        const j = i * 7
        let x = dots[j]
        let y = dots[j + 1]
        let vx = dots[j + 2]
        let vy = dots[j + 3]
        const hx = dots[j + 4]
        const hy = dots[j + 5]
        const dotR = dots[j + 6]

        if (!reduced) {
          if (ringAge < 900) {
            const dx = hx - ring.x
            const dy = hy - ring.y
            const d = Math.sqrt(dx * dx + dy * dy) + 0.001
            const band = 1 - Math.min(1, Math.abs(d - ringR) / 26)
            if (band > 0) {
              const f = band * 3.2 * (1 - ringAge / 900)
              vx += (dx / d) * f
              vy += (dy / d) * f
            }
          }
          const s = hwfStep(x, y, vx, vy, hx, hy, px, py, r)
          x = s[0]
          y = s[1]
          vx = s[2]
          vy = s[3]
          if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05) {
            moving = true
          } else {
            x = hx
            y = hy
            vx = 0
            vy = 0
          }
          dots[j] = x
          dots[j + 1] = y
          dots[j + 2] = vx
          dots[j + 3] = vy
        }

        const k = hwfWarmth(x, y, hx, hy, warmthSpan)
        if (k > 0.02) {
          warmDots.push(x, y, dotR, k)
        } else {
          restingPath.moveTo(x + dotR, y)
          restingPath.arc(x, y, dotR, 0, 6.2832)
        }
      }

      ctx.fillStyle = o.colors.ink
      ctx.fill(restingPath)

      for (let i = 0; i < warmDots.length; i += 4) {
        const wx = warmDots[i]
        const wy = warmDots[i + 1]
        const wr = warmDots[i + 2]
        const wk = warmDots[i + 3]
        ctx.fillStyle =
          "rgb(" +
          Math.round(ink[0] + (warm[0] - ink[0]) * wk) + "," +
          Math.round(ink[1] + (warm[1] - ink[1]) * wk) + "," +
          Math.round(ink[2] + (warm[2] - ink[2]) * wk) + ")"
        ctx.beginPath()
        ctx.arc(wx, wy, wr, 0, 6.2832)
        ctx.fill()
      }

      if (grainPattern && o.grain > 0) {
        ctx.globalAlpha = Math.min(1, o.grain) * 0.09
        ctx.globalCompositeOperation = "overlay"
        ctx.fillStyle = grainPattern
        ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = "source-over"
      }
      // Sleep once everything is home and nothing is pushing.
      awake = moving || ringAge < 900 || px > -1e4
    }

    const loop = (now: number) => {
      raf = 0
      if (!visible) return
      draw(now)
      if (awake) raf = requestAnimationFrame(loop)
    }
    const wake = () => {
      awake = true
      if (!raf && visible) raf = requestAnimationFrame(loop)
    }

    const toLocal = (e: PointerEvent) => {
      if (!cachedCanvasRect) {
        cachedCanvasRect = canvas.getBoundingClientRect()
      }
      return [e.clientX - cachedCanvasRect.left, e.clientY - cachedCanvasRect.top]
    }
    const invalidateRect = () => {
      cachedCanvasRect = null
    }
    const onEnter = () => {
      cachedCanvasRect = canvas.getBoundingClientRect()
    }
    const onMove = (e: PointerEvent) => {
      if (!opts.current.interactive || !visible) return
      const p = toLocal(e)
      px = p[0]
      py = p[1]
      wake()
    }
    const onLeave = () => {
      px = -1e5
      py = -1e5
      wake()
    }
    const onDown = (e: PointerEvent) => {
      if (!opts.current.interactive || reduced || !visible) return
      if ((e.target as HTMLElement).closest("a,button")) return
      cachedCanvasRect = canvas.getBoundingClientRect()
      const p = toLocal(e)
      ring = { x: p[0], y: p[1], t: performance.now() }
      wake()
    }

    root.addEventListener("pointerenter", onEnter)
    root.addEventListener("pointermove", onMove, { passive: true })
    root.addEventListener("pointerleave", onLeave)
    root.addEventListener("pointerup", onLeave)
    root.addEventListener("pointercancel", onLeave)
    root.addEventListener("pointerdown", onDown)
    window.addEventListener("scroll", invalidateRect, { passive: true })

    const ro = new ResizeObserver(() => {
      needsLayout = true
      cachedCanvasRect = null
      if (!visible) return
      if (!resizeRaf) {
        resizeRaf = requestAnimationFrame(() => {
          resizeRaf = 0
          if (visible) wake()
        })
      }
    })
    ro.observe(root)

    // Defer expensive canvas layout, halftone sampling, and font-ready checks until footer approaches viewport
    let alive = true
    let fontHookAttached = false
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0] ? entries[0].isIntersecting : false
        if (visible) {
          wake()
          if (!fontHookAttached && document.fonts && document.fonts.status !== "loaded") {
            fontHookAttached = true
            document.fonts.ready.then(() => {
              if (!alive) return
              needsLayout = true
              if (visible) wake()
            })
          }
        } else if (raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { rootMargin: "300px 0px" }
    )
    io.observe(root)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      cancelAnimationFrame(resizeRaf)
      ro.disconnect()
      io.disconnect()
      root.removeEventListener("pointerenter", onEnter)
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onLeave)
      root.removeEventListener("pointerup", onLeave)
      root.removeEventListener("pointercancel", onLeave)
      root.removeEventListener("pointerdown", onDown)
      window.removeEventListener("scroll", invalidateRect)
    }
  }, [key])

  const toTop = () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" })
  }

  return (
    <footer
      ref={rootRef}
      className={"hwf-root " + className}
      style={
        {
          "--hwf-height": height,
          "--hwf-bg": colors.background,
          "--hwf-ink": colors.ink,
          "--hwf-mono": monoFamily,
        } as React.CSSProperties
      }
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <span className="hwf-sr">{wordmark}</span>
      <div className={`hwf-top ${!(label || meta) ? "hwf-top--nobrand" : ""}`}>
        {label || meta ? (
          <div className="hwf-brand">
            {label ? <strong>{label}</strong> : null}
            {meta ? <span>{meta}</span> : null}
          </div>
        ) : null}
        {columns.map((col) => (
          <nav className="hwf-col" key={col.title} aria-label={col.title}>
            <h3>{col.title}</h3>
            <ul>
              {col.links.map((l) => {
                const isExternal = l.href?.startsWith("http")
                return (
                  <li key={l.label}>
                    <a
                      href={l.href || "#"}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                    >
                      {l.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
        ))}
      </div>
      <div className="hwf-rule">
        {note ? (
          <>
            <span className="hwf-note">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 2.5C12.7 7.6 13.4 10.3 21.2 12C13.6 13.2 12.8 16.4 12 21.5C11.2 16.4 10.4 13.4 2.8 12C10.4 10.5 11.3 7.6 12 2.5Z"
                  stroke="#E8684A"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{note}</span>
            </span>
            {backToTop ? <span className="hwf-sep" aria-hidden="true">·</span> : null}
          </>
        ) : null}
        {backToTop ? (
          <button type="button" className="hwf-up" onClick={toTop}>
            Back to top ↑
          </button>
        ) : null}
      </div>
    </footer>
  )
}

export { HalftoneWordmarkFooter }
