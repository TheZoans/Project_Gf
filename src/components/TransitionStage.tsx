import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { TRANSITION_LINES } from '../data/content'

interface TransitionStageProps {
  onComplete: () => void
}

export const TransitionStage: React.FC<TransitionStageProps> = ({ onComplete }) => {
  const [lineIndex, setLineIndex] = useState(0)

  useEffect(() => {
    if (lineIndex >= TRANSITION_LINES.length) {
      const doneTimer = window.setTimeout(onComplete, 750)
      return () => clearTimeout(doneTimer)
    }

    const timer = window.setTimeout(() => {
      setLineIndex((prev) => prev + 1)
    }, TRANSITION_LINES[lineIndex].durationMs)

    return () => clearTimeout(timer)
  }, [lineIndex, onComplete])

  const activeLine = lineIndex < TRANSITION_LINES.length ? TRANSITION_LINES[lineIndex] : null

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.1 }}
      className="fixed inset-0 z-20 flex items-center justify-center bg-[#0B0508] px-7 text-center"
    >
      <AnimatePresence mode="wait">
        {activeLine && (
          <motion.p
            key={lineIndex}
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif-romantic max-w-xl text-3xl leading-relaxed font-normal tracking-wide text-rose-50/95 sm:text-5xl sm:leading-snug"
          >
            {activeLine.text}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
