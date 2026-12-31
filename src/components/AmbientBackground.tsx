import React, { useMemo } from 'react'

interface AmbientBackgroundProps {
  dimmed?: boolean
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({ dimmed = false }) => {
  const particles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 19) % 88)}%`,
        size: i % 3 === 0 ? 13 : 9,
        duration: `${16 + (i % 7) * 3}s`,
        delay: `-${(i * 2.3).toFixed(1)}s`,
        drift: `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 6)}px`,
        opacity: 0.14 + (i % 4) * 0.05,
        isHeart: i % 2 === 0,
      })),
    []
  )

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-1000 ${
        dimmed ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle dark-romance crimson & rose-wine radial glows */}
      <div
        className="absolute -top-32 left-1/2 h-[540px] w-[720px] -translate-x-1/2 rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(190, 18, 60, 0.22) 0%, rgba(136, 19, 55, 0.09) 48%, rgba(11, 5, 8, 0) 75%)',
        }}
      />
      <div
        className="absolute -bottom-40 right-[-10%] h-[420px] w-[420px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(159, 18, 57, 0.18) 0%, rgba(11, 5, 8, 0) 72%)',
        }}
      />

      {/* Minimal, tasteful floating hearts & rose-gold embers */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="animate-float-slow absolute -bottom-10 select-none text-rose-400/70"
          style={
            {
              left: p.left,
              fontSize: `${p.size}px`,
              '--p-duration': p.duration,
              '--p-delay': p.delay,
              '--p-drift': p.drift,
              '--p-opacity': p.opacity,
            } as React.CSSProperties
          }
        >
          {p.isHeart ? '♡' : '·'}
        </span>
      ))}
    </div>
  )
}
