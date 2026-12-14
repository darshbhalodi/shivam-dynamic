'use client'

import { useSyncExternalStore } from 'react'

/*
 * Tiny sound effects, synthesised with the Web Audio API (no audio files).
 * Off by default; the toggle in the corner turns them on for this visit.
 */

let enabled = false
const listeners = new Set<() => void>()

export const soundStore = {
  get: () => enabled,
  set(value: boolean) {
    enabled = value
    listeners.forEach(listener => listener())
    if (value) play('tick')
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }
}

export const useSoundEnabled = () => useSyncExternalStore(soundStore.subscribe, soundStore.get, () => false)

let ctx: AudioContext | null = null

const audio = () => {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

const noise = (c: AudioContext, seconds: number) => {
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * seconds), c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const source = c.createBufferSource()
  source.buffer = buffer
  return source
}

export type SoundName = 'scratch' | 'thunk' | 'tick' | 'whoosh'

export function play(name: SoundName) {
  if (!enabled || typeof window === 'undefined') return
  const c = audio()
  const now = c.currentTime
  const out = c.createGain()
  out.connect(c.destination)

  if (name === 'thunk') {
    // A rubber stamp hitting paper: a low knock plus a short papery slap
    const osc = c.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(150, now)
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.22)
    const body = c.createGain()
    body.gain.setValueAtTime(0.7, now)
    body.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
    osc.connect(body).connect(out)
    osc.start(now)
    osc.stop(now + 0.32)

    const slap = noise(c, 0.08)
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 900
    const sg = c.createGain()
    sg.gain.setValueAtTime(0.35, now)
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
    slap.connect(lp).connect(sg).connect(out)
    slap.start(now)
    return
  }

  if (name === 'scratch') {
    // Pencil on paper: band-passed noise with a wobbling level
    const src = noise(c, 0.42)
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 3200
    bp.Q.value = 0.7
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, now)
    for (let k = 0; k < 6; k++) g.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.06, now + 0.03 + k * 0.065)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42)
    src.connect(bp).connect(g).connect(out)
    src.start(now)
    return
  }

  if (name === 'tick') {
    const src = noise(c, 0.025)
    const hp = c.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 2400
    const g = c.createGain()
    g.gain.setValueAtTime(0.07, now)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.025)
    src.connect(hp).connect(g).connect(out)
    src.start(now)
    return
  }

  // whoosh: a paper plane leaving
  const src = noise(c, 0.7)
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.Q.value = 1.2
  bp.frequency.setValueAtTime(350, now)
  bp.frequency.exponentialRampToValueAtTime(2600, now + 0.6)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, now)
  g.gain.exponentialRampToValueAtTime(0.18, now + 0.25)
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7)
  src.connect(bp).connect(g).connect(out)
  src.start(now)
}
