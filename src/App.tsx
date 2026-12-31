import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import { romanticPiano } from './audio/romanticPiano'
import { AmbientBackground } from './components/AmbientBackground'
import { PortraitRevealStage } from './components/PortraitRevealStage'
import { QuestionsStage } from './components/QuestionsStage'
import { TransitionStage } from './components/TransitionStage'
import { WelcomeStage } from './components/WelcomeStage'

type Stage = 'welcome' | 'questions' | 'transition' | 'reveal'

const PORTRAIT_URL = `${import.meta.env.BASE_URL}portrait.webp`

export function App() {
  const [stage, setStage] = useState<Stage>('welcome')
  const [audioStarted, setAudioStarted] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [runId, setRunId] = useState(0)

  // Silently preload the high-resolution typographic portrait during the questions stage
  useEffect(() => {
    if (stage === 'questions') {
      const preload = new Image()
      preload.decoding = 'async'
      preload.src = PORTRAIT_URL
    }
  }, [stage])

  // Clean up Web Audio on unmount
  useEffect(() => {
    return () => romanticPiano.stop()
  }, [])

  const handleBegin = useCallback(() => {
    if (!audioStarted) {
      const ok = romanticPiano.start()
      if (ok) setAudioStarted(true)
    }
    setStage('questions')
  }, [audioStarted])

  const handleQuestionsDone = useCallback(() => {
    romanticPiano.swellForReveal()
    setStage('transition')
  }, [])

  const handleTransitionDone = useCallback(() => {
    setStage('reveal')
  }, [])

  const handleReplay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setRunId((id) => id + 1)
    setStage('welcome')
  }, [])

  const handleToggleMute = useCallback(() => {
    if (!audioStarted) {
      const ok = romanticPiano.start()
      if (ok) {
        setAudioStarted(true)
        setIsMuted(false)
      }
      return
    }
    setIsMuted((prev) => {
      const next = !prev
      romanticPiano.setMuted(next)
      return next
    })
  }, [audioStarted])

  return (
    <main className="relative min-h-dvh w-full overflow-x-hidden bg-[#0B0508] text-[#FCE7F3]">
      <AmbientBackground dimmed={stage === 'transition' || stage === 'reveal'} />

      {/* Discreet mute/unmute piano toggle */}
      {stage !== 'transition' && (
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isMuted || !audioStarted ? 'Unmute romantic music' : 'Mute romantic music'}
          title={isMuted || !audioStarted ? 'Play soft piano' : 'Mute piano'}
          className="fixed right-4 top-4 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-rose-300/20 bg-[#160810]/70 text-rose-200/75 backdrop-blur-md transition hover:border-rose-300/40 hover:text-rose-50"
        >
          {isMuted || !audioStarted ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </button>
      )}

      <AnimatePresence mode="wait">
        {stage === 'welcome' && (
          <WelcomeStage key={`welcome-${runId}`} onBegin={handleBegin} />
        )}

        {stage === 'questions' && (
          <QuestionsStage
            key={`questions-${runId}`}
            onComplete={handleQuestionsDone}
            onSkip={handleQuestionsDone}
          />
        )}

        {stage === 'transition' && (
          <TransitionStage
            key={`transition-${runId}`}
            onComplete={handleTransitionDone}
          />
        )}

        {stage === 'reveal' && (
          <PortraitRevealStage
            key={`reveal-${runId}`}
            portraitSrc={PORTRAIT_URL}
            onReplay={handleReplay}
          />
        )}
      </AnimatePresence>
    </main>
  )
}

export default App
