import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { QUESTIONS } from '../data/content'

interface QuestionsStageProps {
  onComplete: () => void
  onSkip: () => void
}

interface FloatingHeart {
  id: number
  x: number
  y: number
}

export const QuestionsStage: React.FC<QuestionsStageProps> = ({ onComplete, onSkip }) => {
  const [qIndex, setQIndex] = useState(0)
  const [noAttempts, setNoAttempts] = useState(0)
  const [excuse, setExcuse] = useState<string | null>(null)
  const [yesMessage, setYesMessage] = useState<string | null>(null)
  const [noOffset, setNoOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [hearts, setHearts] = useState<FloatingHeart[]>([])

  const arenaRef = useRef<HTMLDivElement | null>(null)
  const noBtnRef = useRef<HTMLButtonElement | null>(null)
  const yesBtnRef = useRef<HTMLButtonElement | null>(null)
  const lastDodgeTime = useRef(0)
  const heartIdRef = useRef(0)
  const advanceTimerRef = useRef<number | null>(null)

  const currentQ = QUESTIONS[qIndex]

  // Clean up advance timer on unmount
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) clearTimeout(advanceTimerRef.current)
    }
  }, [])

  // Reset button state cleanly on each new question
  useEffect(() => {
    setNoAttempts(0)
    setExcuse(null)
    setNoOffset({ x: 0, y: 0 })
    setYesMessage(null)
  }, [qIndex])

  const spawnHearts = useCallback((originX: number, originY: number, count = 5) => {
    const created: FloatingHeart[] = Array.from({ length: count }, (_, i) => ({
      id: ++heartIdRef.current,
      x: originX + (Math.random() - 0.5) * 70 + (i - count / 2) * 8,
      y: originY + (Math.random() - 0.5) * 24,
    }))
    setHearts((prev) => [...prev.slice(-14), ...created])
    window.setTimeout(() => {
      const ids = new Set(created.map((h) => h.id))
      setHearts((prev) => prev.filter((h) => !ids.has(h.id)))
    }, 1100)
  }, [])

  const dodgeNoButton = useCallback(
    (pointerX?: number, pointerY?: number) => {
      if (yesMessage) return
      const now = Date.now()
      if (now - lastDodgeTime.current < 240) return
      lastDodgeTime.current = now

      const arena = arenaRef.current
      const noBtn = noBtnRef.current
      if (!arena || !noBtn) return

      const arenaRect = arena.getBoundingClientRect()
      const btnRect = noBtn.getBoundingClientRect()

      // Compute safe translation bounds strictly inside the arena container
      const baseLeft = btnRect.left - noOffset.x
      const baseTop = btnRect.top - noOffset.y
      const pad = 10

      const minX = arenaRect.left + pad - baseLeft
      const maxX = arenaRect.right - pad - btnRect.width - baseLeft
      const minY = arenaRect.top + arenaRect.height * 0.48 - baseTop
      const maxY = arenaRect.bottom - pad - btnRect.height - baseTop

      // Pick a candidate position far from pointer and from current offset, and away from Yes button
      const yesRect = yesBtnRef.current?.getBoundingClientRect()
      let bestX = noOffset.x
      let bestY = noOffset.y
      let bestScore = -1

      for (let i = 0; i < 16; i++) {
        const cx = minX + Math.random() * Math.max(0, maxX - minX)
        const cy = minY + Math.random() * Math.max(0, maxY - minY)

        const candCenterX = baseLeft + cx + btnRect.width / 2
        const candCenterY = baseTop + cy + btnRect.height / 2

        const distFromCurrent = Math.hypot(cx - noOffset.x, cy - noOffset.y)
        const distFromPointer =
          pointerX !== undefined && pointerY !== undefined
            ? Math.hypot(candCenterX - pointerX, candCenterY - pointerY)
            : 160

        let overlapPenalty = 0
        if (yesRect) {
          const yesCenterX = yesRect.left + yesRect.width / 2
          const yesCenterY = yesRect.top + yesRect.height / 2
          const distYes = Math.hypot(candCenterX - yesCenterX, candCenterY - yesCenterY)
          if (distYes < 95) overlapPenalty = 300
        }

        const score = distFromPointer * 1.3 + distFromCurrent * 0.9 - overlapPenalty
        if (score > bestScore) {
          bestScore = score
          bestX = cx
          bestY = cy
        }
      }

      setNoOffset({ x: bestX, y: bestY })
      setNoAttempts((prev) => {
        const next = prev + 1
        const msg = currentQ.noResponses[(next - 1) % currentQ.noResponses.length]
        setExcuse(msg)
        return next
      })

      if (pointerX !== undefined && pointerY !== undefined) {
        spawnHearts(pointerX - arenaRect.left, pointerY - arenaRect.top, 3)
      }
    },
    [currentQ.noResponses, noOffset.x, noOffset.y, spawnHearts, yesMessage]
  )

  // Desktop cursor-proximity detection inside the arena
  const handleArenaPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse' || yesMessage) return
      const noBtn = noBtnRef.current
      if (!noBtn) return
      const rect = noBtn.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy)
      if (dist < 78) {
        dodgeNoButton(e.clientX, e.clientY)
      }
    },
    [dodgeNoButton, yesMessage]
  )

  const handleYesClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (yesMessage) return
      const arenaRect = arenaRef.current?.getBoundingClientRect()
      if (arenaRect) {
        spawnHearts(e.clientX - arenaRect.left, e.clientY - arenaRect.top, 7)
      }
      setExcuse(null)
      setYesMessage(currentQ.yesResponse)

      const delay = qIndex === QUESTIONS.length - 1 ? 1850 : 1450
      advanceTimerRef.current = window.setTimeout(() => {
        if (qIndex < QUESTIONS.length - 1) {
          setQIndex((prev) => prev + 1)
        } else {
          onComplete()
        }
      }, delay)
    },
    [currentQ.yesResponse, onComplete, qIndex, spawnHearts, yesMessage]
  )

  const noScale = Math.max(0.74, 1 - noAttempts * 0.05)
  const yesScale = Math.min(1.2, 1 + noAttempts * 0.045)

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
      className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center px-4 py-10"
    >
      {/* Minimal glowing progress indicator */}
      <div className="mb-7 flex items-center gap-2">
        {QUESTIONS.map((q, idx) => (
          <span
            key={q.id}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              idx === qIndex
                ? 'w-7 bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.8)]'
                : idx < qIndex
                ? 'w-2 bg-rose-400/60'
                : 'w-1.5 bg-rose-200/15'
            }`}
          />
        ))}
      </div>

      {/* Main velvet question card */}
      <div
        ref={arenaRef}
        onPointerMove={handleArenaPointerMove}
        className="velvet-card relative flex min-h-[390px] w-full max-w-lg flex-col items-center justify-between overflow-hidden rounded-3xl px-6 py-9 text-center sm:min-h-[410px] sm:px-10 sm:py-11"
      >
        {/* Subtle floating mini-hearts on interaction */}
        <AnimatePresence>
          {hearts.map((h) => (
            <motion.span
              key={h.id}
              initial={{ opacity: 0.9, y: h.y, x: h.x, scale: 0.7 }}
              animate={{ opacity: 0, y: h.y - 72, scale: 1.25 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.95, ease: 'easeOut' }}
              className="pointer-events-none absolute left-0 top-0 select-none text-sm text-rose-400"
            >
              ♥
            </motion.span>
          ))}
        </AnimatePresence>

        {/* Question number & prompt */}
        <div className="w-full">
          <p className="mb-3 text-[11px] font-medium tracking-[0.26em] text-rose-300/60 uppercase">
            Question {qIndex + 1} of {QUESTIONS.length}
          </p>

          <AnimatePresence mode="wait">
            <motion.h2
              key={currentQ.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif-romantic mx-auto max-w-md text-3xl leading-snug font-medium text-rose-50 sm:text-4xl"
            >
              {currentQ.question}
            </motion.h2>
          </AnimatePresence>
        </div>

        {/* Excuse or Yes-response feedback slot (fixed min-height to prevent layout shift) */}
        <div className="my-5 flex min-h-[54px] w-full items-center justify-center px-2">
          <AnimatePresence mode="wait">
            {yesMessage ? (
              <motion.p
                key="yes-msg"
                initial={{ opacity: 0, scale: 0.92, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35 }}
                className="font-serif-romantic text-xl italic text-rose-200 sm:text-2xl"
              >
                {yesMessage}
              </motion.p>
            ) : excuse ? (
              <motion.div
                key={excuse}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="rounded-full border border-rose-400/25 bg-rose-950/50 px-5 py-2 text-xs font-normal tracking-wide text-rose-200/95 shadow-[0_0_24px_rgba(225,29,72,0.2)] sm:text-sm"
              >
                {excuse}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {/* Interactive Yes / playful No buttons */}
        <div className="relative flex min-h-[84px] w-full items-center justify-center gap-5">
          <motion.button
            ref={yesBtnRef}
            type="button"
            disabled={Boolean(yesMessage)}
            onClick={handleYesClick}
            animate={{ scale: yesScale }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            className="crimson-glow-btn z-20 cursor-pointer rounded-full px-8 py-3.5 text-base font-medium tracking-wide text-rose-50 transition-opacity disabled:opacity-75"
          >
            Yes ❤️
          </motion.button>

          <motion.button
            ref={noBtnRef}
            type="button"
            disabled={Boolean(yesMessage)}
            animate={{ x: noOffset.x, y: noOffset.y, scale: noScale }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            onMouseEnter={(e) => dodgeNoButton(e.clientX, e.clientY)}
            onTouchStart={(e) => {
              const t = e.touches[0]
              dodgeNoButton(t?.clientX, t?.clientY)
            }}
            onClick={(e) => {
              e.preventDefault()
              dodgeNoButton(e.clientX, e.clientY)
            }}
            className="z-10 cursor-pointer rounded-full border border-rose-300/25 bg-white/[0.04] px-7 py-3.5 text-base font-normal text-rose-200/80 transition-colors hover:border-rose-300/40 hover:text-rose-100 disabled:opacity-30"
          >
            No
          </motion.button>
        </div>
      </div>

      {/* Discreet voluntary skip link */}
      <button
        type="button"
        onClick={onSkip}
        className="mt-7 cursor-pointer text-xs tracking-widest text-rose-300/35 uppercase transition-colors hover:text-rose-300/70"
      >
        Skip to surprise
      </button>
    </motion.section>
  )
}
