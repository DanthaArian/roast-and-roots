// Lightweight Web Audio API Synthesizer for Roast & Roots
// Zero external mp3 files required.

class SoundEngine {
  private ctx: AudioContext | null = null
  private rainNode: AudioNode | null = null
  private rainGain: GainNode | null = null
  private muted = false

  private ensureContext(): AudioContext | null {
    if (this.muted) return null
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  public setMuted(muted: boolean) {
    this.muted = muted
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setTargetAtTime(muted ? 0 : 0.035, this.ctx.currentTime, 0.15)
    }
  }

  public isMuted() {
    return this.muted
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  public playClick() {
    this.playTone(520, 420, 0.07, 'triangle', 0.05)
  }

  public playPlant() {
    this.playTone(260, 180, 0.1, 'triangle', 0.09)
    this.playTone(340, 260, 0.09, 'sine', 0.05, 0.04)
  }

  public playWater() {
    this.playTone(420, 620, 0.12, 'sine', 0.06)
    this.playTone(520, 740, 0.12, 'sine', 0.05, 0.06)
  }

  public playHarvest() {
    this.playTone(523, 659, 0.11, 'sine', 0.08)
    this.playTone(659, 784, 0.14, 'sine', 0.07, 0.07)
  }

  public playSell() {
    this.playTone(660, 880, 0.1, 'triangle', 0.08)
    this.playTone(880, 1046, 0.16, 'sine', 0.07, 0.08)
  }

  public playRoastSuccess() {
    this.playTone(440, 554, 0.12, 'sine', 0.08)
    this.playTone(554, 659, 0.12, 'sine', 0.07, 0.08)
    this.playTone(659, 880, 0.18, 'sine', 0.07, 0.16)
  }

  public playRoastFail() {
    this.playTone(240, 150, 0.22, 'sawtooth', 0.05)
  }

  public playMeow() {
    this.playTone(680, 920, 0.12, 'sine', 0.06)
    this.playTone(920, 620, 0.18, 'sine', 0.05, 0.1)
  }

  public playSip() {
    this.playTone(360, 520, 0.14, 'sine', 0.07)
    this.playTone(520, 680, 0.16, 'triangle', 0.06, 0.09)
  }

  public playUpgrade() {
    this.playTone(440, 660, 0.1, 'triangle', 0.08)
    this.playTone(660, 880, 0.12, 'sine', 0.07, 0.08)
    this.playTone(880, 1174, 0.18, 'sine', 0.07, 0.16)
  }

  public setRainAmbience(active: boolean) {
    if (!active || this.muted) {
      if (this.rainGain && this.ctx) {
        this.rainGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2)
      }
      return
    }
    const ctx = this.ensureContext()
    if (!ctx) return

    if (!this.rainNode) {
      const bufferSize = ctx.sampleRate * 2
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1
      }
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 650

      const gain = ctx.createGain()
      gain.gain.value = 0

      source.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)
      source.start()

      this.rainNode = source
      this.rainGain = gain
    }

    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(0.035, ctx.currentTime, 0.35)
    }
  }
}

export const sound = new SoundEngine()
