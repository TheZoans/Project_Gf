import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Maximize2, Minus, Plus, RotateCcw, Sparkles } from 'lucide-react'
import { LOVE_LETTER_PARAGRAPHS } from '../data/content'

interface PortraitRevealStageProps {
  portraitSrc: string
  onReplay: () => void
}

const MIN_ZOOM = 1
const MAX_ZOOM = 6.5
const REVEAL_DURATION_MS = 9500

interface Tile {
  col: number
  row: number
  start: number
  duration: number
}

export const PortraitRevealStage: React.FC<PortraitRevealStageProps> = ({
  portraitSrc,
  onReplay,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [revealDone, setRevealDone] = useState(false)

  // Interactive zoom & pan state (Stage 5)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  const imgRef = useRef<HTMLImageElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)

  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null)
  const lastTapRef = useRef(0)

  // Precompute feature-first organic tile reveal schedule (24 x 60 = 1,440 phrase tiles)
  const COLS = 24
  const ROWS = 60
  const tiles = useMemo<Tile[]>(() => {
    const list: Tile[] = []
    // Eyes & face center in normalized portrait coords
    const eyeCx = 0.54
    const eyeCy = 0.31
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const nx = (c + 0.5) / COLS
        const ny = (r + 0.5) / ROWS
        const dist = Math.hypot((nx - eyeCx) * 1.15, (ny - eyeCy) * 0.95)
        // Deterministic pseudo-random organic stagger
        const hash = Math.sin(r * 127.1 + c * 311.7) * 43758.5453
        const rand = hash - Math.floor(hash)
        const baseStart = Math.min(0.68, dist * 0.72) + rand * 0.2
        const start = Math.max(0.02, Math.min(0.82, baseStart))
        list.push({
          col: c,
          row: r,
          start,
          duration: 0.16 + rand * 0.08,
        })
      }
    }
    return list
  }, [])

  // Load portrait image for canvas reveal
  useEffect(() => {
    const img = new Image()
    img.decoding = 'async'
    img.src = portraitSrc
    img.onload = () => {
      imgRef.current = img
      setImageLoaded(true)
    }
  }, [portraitSrc])

  // Stage 4: 9.5-second cinematic Canvas reveal animation
  useEffect(() => {
    if (!imageLoaded || !imgRef.current || !canvasRef.current || revealDone) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const img = imgRef.current
    if (!ctx) return

    // Render reveal canvas at crisp 1200x1500 logical resolution (hands off to full 3200x4000 <img> at end)
    const cw = 1200
    const ch = 1500
    canvas.width = cw
    canvas.height = ch

    const srcTileW = img.naturalWidth / COLS
    const srcTileH = img.naturalHeight / ROWS
    const dstTileW = cw / COLS
    const dstTileH = ch / ROWS

    // Shimmering intro whisper coordinates
    const whispers = Array.from({ length: 26 }, (_, i) => ({
      x: cw * (0.2 + ((i * 37) % 60) / 100),
      y: ch * (0.14 + ((i * 29) % 66) / 100),
      appearAt: (i / 26) * 0.35,
      size: 15 + (i % 4) * 3,
    }))

    let rafId = 0
    const startTime = performance.now()

    const renderFrame = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / REVEAL_DURATION_MS)

      // Pure dark-romance velvet base
      ctx.fillStyle = '#0B0508'
      ctx.fillRect(0, 0, cw, ch)

      // Draw revealed phrase tiles smoothly
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i]
        const local = (progress - t.start) / t.duration
        if (local <= 0) continue
        const alpha = local >= 1 ? 1 : local * local * (3 - 2 * local)
        ctx.globalAlpha = alpha
        ctx.drawImage(
          img,
          t.col * srcTileW,
          t.row * srcTileH,
          srcTileW + 1,
          srcTileH + 1,
          t.col * dstTileW,
          t.row * dstTileH,
          dstTileW + 0.6,
          dstTileH + 0.6
        )
      }

      // Early delicate glowing "Momina I love you" whispers that dissolve into her face
      if (progress < 0.55) {
        ctx.font = '500 18px "Plus Jakarta Sans", sans-serif'
        ctx.textAlign = 'center'
        for (const w of whispers) {
          const wp = (progress - w.appearAt) / 0.25
          if (wp <= 0 || wp >= 1) continue
          const bell = Math.sin(wp * Math.PI)
          ctx.globalAlpha = bell * 0.38
          ctx.fillStyle = '#FBCFE8'
          ctx.fillText('Momina I love you', w.x, w.y - wp * 14)
        }
      }

      ctx.globalAlpha = 1

      if (progress < 1) {
        rafId = requestAnimationFrame(renderFrame)
      } else {
        setRevealDone(true)
      }
    }

    rafId = requestAnimationFrame(renderFrame)
    return () => cancelAnimationFrame(rafId)
  }, [imageLoaded, revealDone, tiles])

  // Clamp pan within portrait bounds for any given zoom level
  const clampPan = useCallback((nextX: number, nextY: number, z: number) => {
    const vp = viewportRef.current
    if (!vp || z <= 1) return { x: 0, y: 0 }
    const rect = vp.getBoundingClientRect()
    const maxX = ((z - 1) * rect.width) / 2
    const maxY = ((z - 1) * rect.height) / 2
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    }
  }, [])

  const applyZoom = useCallback(
    (nextZoom: number, focusX?: number, focusY?: number) => {
      const clampedZ = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom))
      if (clampedZ <= 1.01) {
        setZoom(1)
        setPan({ x: 0, y: 0 })
        return
      }
      setZoom((prevZ) => {
        setPan((prevPan) => {
          const vp = viewportRef.current
          if (vp && focusX !== undefined && focusY !== undefined) {
            const rect = vp.getBoundingClientRect()
            const ox = focusX - (rect.left + rect.width / 2)
            const oy = focusY - (rect.top + rect.height / 2)
            const ratio = clampedZ / prevZ
            const nx = ox - (ox - prevPan.x) * ratio
            const ny = oy - (oy - prevPan.y) * ratio
            return clampPan(nx, ny, clampedZ)
          }
          return clampPan(prevPan.x * (clampedZ / prevZ), prevPan.y * (clampedZ / prevZ), clampedZ)
        })
        return clampedZ
      })
    },
    [clampPan]
  )

  const handleResetZoom = useCallback(() => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }, [])

  const handleReadCloser = useCallback(() => {
    if (zoom > 2.2) {
      handleResetZoom()
    } else {
      // Smoothly zoom straight into her eyes/face area at 3.2x so "Momina I love you" is huge and crystal clear!
      const vp = viewportRef.current
      const rect = vp?.getBoundingClientRect()
      const targetZ = 3.2
      const targetPanY = rect ? rect.height * 0.36 : 160
      setZoom(targetZ)
      setPan(clampPan(0, targetPanY, targetZ))
    }
  }, [clampPan, handleResetZoom, zoom])

  // Mouse-wheel zoom on desktop
  useEffect(() => {
    const vp = viewportRef.current
    if (!vp || !revealDone) return

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = -e.deltaY * 0.0022
      applyZoom(zoom * (1 + delta), e.clientX, e.clientY)
    }

    vp.addEventListener('wheel', onWheel, { passive: false })
    return () => vp.removeEventListener('wheel', onWheel)
  }, [applyZoom, revealDone, zoom])

  // Mouse drag pan
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!revealDone || zoom <= 1) return
    e.preventDefault()
    setIsDragging(true)
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return
    const dx = e.clientX - dragStartRef.current.x
    const dy = e.clientY - dragStartRef.current.y
    setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoom))
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    dragStartRef.current = null
  }

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!revealDone) return
    if (zoom > 1.3) {
      handleResetZoom()
    } else {
      applyZoom(3.2, e.clientX, e.clientY)
    }
  }

  // Mobile touch pinch-to-zoom + drag pan
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!revealDone) return
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      pinchStartRef.current = { dist, zoom }
      dragStartRef.current = null
    } else if (e.touches.length === 1) {
      const now = Date.now()
      if (now - lastTapRef.current < 300) {
        if (zoom > 1.3) {
          handleResetZoom()
        } else {
          applyZoom(3.2, e.touches[0].clientX, e.touches[0].clientY)
        }
        lastTapRef.current = 0
        return
      }
      lastTapRef.current = now
      if (zoom > 1) {
        dragStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          panX: pan.x,
          panY: pan.y,
        }
      }
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!revealDone) return
    if (e.touches.length === 2 && pinchStartRef.current) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2
      const nextZoom = pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist)
      applyZoom(nextZoom, midX, midY)
    } else if (e.touches.length === 1 && dragStartRef.current && zoom > 1) {
      const dx = e.touches[0].clientX - dragStartRef.current.x
      const dy = e.touches[0].clientY - dragStartRef.current.y
      setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoom))
    }
  }

  const handleTouchEnd = () => {
    pinchStartRef.current = null
    dragStartRef.current = null
  }

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9 }}
      className="relative z-10 flex min-h-dvh w-full flex-col items-center bg-[#0B0508] px-3 pb-20 pt-6 sm:px-6 sm:pt-8"
    >
      {/* Portrait showcase container (4:5 aspect ratio, occupies most of viewport) */}
      <div className="relative flex w-full max-w-[660px] flex-col items-center">
        <div
          ref={viewportRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onDoubleClick={handleDoubleClick}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ touchAction: zoom > 1 ? 'none' : 'pan-y' }}
          className={`relative aspect-[4/5] w-[min(100%,calc(78dvh*0.8))] overflow-hidden rounded-2xl border border-rose-500/15 bg-[#0B0508] shadow-[0_0_90px_-20px_rgba(225,29,72,0.28)] select-none ${
            revealDone ? (zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in') : ''
          }`}
        >
          {/* Stage 4: Animated reveal canvas */}
          {!revealDone && (
            <canvas
              ref={canvasRef}
              className="h-full w-full object-contain"
            />
          )}

          {/* Stage 5: Ultra-crisp 3200x4000 interactive zoomable portrait */}
          {revealDone && (
            <img
              src={portraitSrc}
              alt="Typographic portrait of Momina made from the words Momina I love you"
              draggable={false}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transition: isDragging ? 'none' : 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="h-full w-full object-contain will-change-transform"
            />
          )}

          {/* Subtle zoom hint badge before she zooms */}
          {revealDone && zoom <= 1.05 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.7 }}
              className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-rose-300/20 bg-[#0B0508]/80 px-4 py-1.5 text-[11px] tracking-wide text-rose-200/85 backdrop-blur-md"
            >
              Pinch, scroll, or tap &ldquo;Look closer&rdquo; to read the words
            </motion.div>
          )}
        </div>

        {/* Stage 5 caption & sleek zoom toolbar (appears once reveal finishes) */}
        {revealDone && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 flex w-full flex-col items-center gap-4 text-center"
          >
            <p className="font-serif-romantic text-2xl italic tracking-wide text-rose-100/95 sm:text-3xl">
              &ldquo;If you ever wonder how much I love you, look closer.&rdquo;
            </p>

            {/* Minimal dark-romance zoom controls */}
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-full border border-rose-400/20 bg-[#160810]/85 px-3 py-1.5 backdrop-blur-md">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => applyZoom(zoom / 1.35)}
                disabled={zoom <= MIN_ZOOM}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-rose-200/80 transition hover:bg-rose-500/15 hover:text-rose-50 disabled:opacity-30"
              >
                <Minus className="h-4 w-4" />
              </button>

              <span className="min-w-[52px] text-center text-xs font-medium tabular-nums text-rose-200/80">
                {Math.round(zoom * 100)}%
              </span>

              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => applyZoom(zoom * 1.35)}
                disabled={zoom >= MAX_ZOOM}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-rose-200/80 transition hover:bg-rose-500/15 hover:text-rose-50 disabled:opacity-30"
              >
                <Plus className="h-4 w-4" />
              </button>

              <div className="mx-1 h-4 w-px bg-rose-300/15" />

              <button
                type="button"
                onClick={handleReadCloser}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-rose-500/15 px-3.5 py-1.5 text-xs font-medium text-rose-200 transition hover:bg-rose-500/25 hover:text-rose-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{zoom > 2.2 ? 'Full portrait' : 'Look closer'}</span>
              </button>

              {zoom > 1.05 && (
                <button
                  type="button"
                  aria-label="Reset zoom"
                  onClick={handleResetZoom}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-rose-300/75 transition hover:bg-rose-500/10 hover:text-rose-100"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* Stage 6: Final Love Letter + Replay button */}
      {revealDone && (
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="velvet-card mt-14 w-full max-w-xl rounded-3xl px-7 py-10 sm:px-12 sm:py-14"
        >
          <div className="space-y-5 text-left">
            {LOVE_LETTER_PARAGRAPHS.map((paragraph, idx) => (
              <motion.p
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.75,
                  delay: Math.min(idx * 0.14, 0.9),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={
                  idx === 0
                    ? 'font-serif-romantic text-3xl font-medium text-rose-100 sm:text-4xl'
                    : idx === LOVE_LETTER_PARAGRAPHS.length - 1
                    ? 'font-serif-romantic pt-2 text-2xl italic text-rose-200 sm:text-3xl'
                    : 'text-[15px] leading-relaxed font-light text-rose-100/80 sm:text-base'
                }
              >
                {paragraph}
              </motion.p>
            ))}

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, delay: 0.4 }}
              className="pt-4"
            >
              <p className="text-sm font-light tracking-wide text-rose-300/75">Forever yours,</p>
              <p className="font-serif-romantic mt-1 text-3xl font-medium text-rose-100">
                Zohaib ❤️
              </p>
            </motion.div>
          </div>

          <div className="mt-10 flex justify-center border-t border-rose-400/15 pt-8">
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-rose-300/25 bg-rose-500/10 px-6 py-3 text-sm font-medium tracking-wide text-rose-200 transition-all duration-300 hover:border-rose-300/45 hover:bg-rose-500/20 hover:text-rose-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Relive the surprise ♡</span>
            </button>
          </div>
        </motion.article>
      )}
    </motion.section>
  )
}
