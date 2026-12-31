// Gentle, original Web Audio API felt-piano ambiance (zero external audio files)
class RomanticPianoEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private timerId: number | null = null
  private isPlaying = false
  private isMuted = false
  private step = 0

  // Tender, nocturnal dark-romance progression in F minor / D-flat major7 / A-flat major / C7sus4
  private readonly chords: number[][] = [
    // DbMaj9
    [138.59, 207.65, 261.63, 311.13, 349.23, 415.3],
    // Fm9
    [174.61, 207.65, 261.63, 311.13, 392.0, 415.3],
    // AbMaj7
    [103.83, 207.65, 261.63, 311.13, 392.0, 466.16],
    // Eb6/9
    [155.56, 233.08, 261.63, 311.13, 349.23, 392.0],
  ]

  public start(): boolean {
    if (this.isPlaying) return true
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return false
      this.ctx = new AudioCtx()
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume()
      }

      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime)
      this.masterGain.connect(this.ctx.destination)

      const targetVol = this.isMuted ? 0.0001 : 0.22
      this.masterGain.gain.exponentialRampToValueAtTime(targetVol, this.ctx.currentTime + 2.4)

      this.isPlaying = true
      this.step = 0
      this.scheduleNext()
      return true
    } catch {
      return false
    }
  }

  private playNote(freq: number, delaySec: number, durationSec: number, velocity: number) {
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime + delaySec

    // Felt-piano tone: soft warm sine + subtle detuned triangle through low-pass filter
    const osc1 = this.ctx.createOscillator()
    const osc2 = this.ctx.createOscillator()
    const filter = this.ctx.createBiquadFilter()
    const env = this.ctx.createGain()

    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(freq, now)

    osc2.type = 'triangle'
    osc2.frequency.setValueAtTime(freq * 1.0018, now)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(920, now)
    filter.frequency.exponentialRampToValueAtTime(320, now + durationSec)

    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(velocity, now + 0.045)
    env.gain.exponentialRampToValueAtTime(velocity * 0.42, now + durationSec * 0.4)
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec)

    const osc2Gain = this.ctx.createGain()
    osc2Gain.gain.setValueAtTime(0.18, now)

    osc1.connect(filter)
    osc2.connect(osc2Gain)
    osc2Gain.connect(filter)
    filter.connect(env)
    env.connect(this.masterGain)

    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + durationSec + 0.1)
    osc2.stop(now + durationSec + 0.1)
  }

  private scheduleNext() {
    if (!this.isPlaying || !this.ctx) return
    const chordIdx = Math.floor(this.step / 6) % this.chords.length
    const chord = this.chords[chordIdx]
    const noteInBar = this.step % 6

    // Play bass root gently on beat 0
    if (noteInBar === 0) {
      this.playNote(chord[0], 0, 5.2, 0.24)
    }

    // Arpeggiated felt-piano notes with tender human timing
    const pattern = [1, 2, 4, 3, 5, 2]
    const freq = chord[pattern[noteInBar]]
    const vel = noteInBar === 2 || noteInBar === 4 ? 0.14 : 0.1
    this.playNote(freq, 0.02, 3.6, vel)

    this.step += 1
    this.timerId = window.setTimeout(() => this.scheduleNext(), 920)
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now)
    this.masterGain.gain.exponentialRampToValueAtTime(muted ? 0.0001 : 0.22, now + 0.6)
  }

  public swellForReveal() {
    if (!this.ctx || !this.masterGain || this.isMuted) return
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now)
    this.masterGain.gain.exponentialRampToValueAtTime(0.28, now + 3.0)
  }

  public stop() {
    this.isPlaying = false
    if (this.timerId !== null) {
      clearTimeout(this.timerId)
      this.timerId = null
    }
    if (this.ctx) {
      void this.ctx.close()
      this.ctx = null
      this.masterGain = null
    }
  }
}

export const romanticPiano = new RomanticPianoEngine()
