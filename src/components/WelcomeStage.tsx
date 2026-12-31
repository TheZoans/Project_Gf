import React from 'react'
import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { WELCOME_PARAGRAPHS } from '../data/content'

interface WelcomeStageProps {
  onBegin: () => void
}

export const WelcomeStage: React.FC<WelcomeStageProps> = ({ onBegin }) => {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex min-h-dvh w-full items-center justify-center px-5 py-12"
    >
      <div className="velvet-card relative w-full max-w-lg rounded-3xl px-7 py-11 text-center sm:px-11 sm:py-14">
        {/* Subtle rose-gold top emblem */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="mx-auto mb-7 flex h-12 w-12 items-center justify-center rounded-full border border-rose-400/25 bg-rose-500/10 text-rose-400 shadow-[0_0_30px_rgba(225,29,72,0.35)]"
        >
          <Heart className="h-5 w-5 fill-rose-500/80 text-rose-400" />
        </motion.div>

        <div className="space-y-5">
          {WELCOME_PARAGRAPHS.map((line, idx) => (
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.85,
                delay: 0.35 + idx * 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={
                idx === 0
                  ? 'font-serif-romantic text-4xl font-medium tracking-wide text-rose-50 sm:text-5xl'
                  : idx === WELCOME_PARAGRAPHS.length - 1
                  ? 'font-serif-romantic pt-1 text-xl italic text-rose-300/95 sm:text-2xl'
                  : 'text-[15px] leading-relaxed font-light text-rose-100/80 sm:text-base'
              }
            >
              {line}
            </motion.p>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 2.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10"
        >
          <button
            type="button"
            onClick={onBegin}
            className="crimson-glow-btn group relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-9 py-4 text-base font-medium tracking-wide text-rose-50 transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
          >
            <span>Let&apos;s begin ❤️</span>
          </button>
        </motion.div>
      </div>
    </motion.section>
  )
}
