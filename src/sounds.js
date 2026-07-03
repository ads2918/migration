let ctx = null

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  return ctx
}

function osc(freq, type, dur, vol = 0.3) {
  try {
    const c = ac()
    const o = c.createOscillator(), g = c.createGain()
    o.connect(g); g.connect(c.destination)
    o.type = type; o.frequency.value = freq
    g.gain.setValueAtTime(vol, c.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur)
    o.start(c.currentTime); o.stop(c.currentTime + dur)
  } catch {}
}

function noise(dur, vol = 0.15, freqCenter = 500) {
  try {
    const c = ac()
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) * vol
    const src = c.createBufferSource()
    const filt = c.createBiquadFilter()
    filt.type = 'bandpass'; filt.frequency.value = freqCenter; filt.Q.value = 1.5
    src.buffer = buf; src.connect(filt); filt.connect(c.destination)
    src.start()
  } catch {}
}

export function playFlap() {
  noise(0.07, 0.12, 700)
}

export function playCoin() {
  osc(1047, 'sine', 0.12, 0.25)
  setTimeout(() => osc(1319, 'sine', 0.18, 0.2), 70)
  setTimeout(() => osc(1568, 'sine', 0.22, 0.18), 140)
}

export function playHurt() {
  try {
    const c = ac()
    const o = c.createOscillator(), g = c.createGain()
    o.connect(g); g.connect(c.destination)
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(220, c.currentTime)
    o.frequency.exponentialRampToValueAtTime(55, c.currentTime + 0.3)
    g.gain.setValueAtTime(0.35, c.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.3)
    o.start(); o.stop(c.currentTime + 0.3)
  } catch {}
}

export function playWin() {
  const notes = [523, 659, 784, 659, 1047]
  notes.forEach((f, i) => setTimeout(() => osc(f, 'sine', 0.38, 0.28), i * 140))
}

export function playUnlock() {
  const notes = [440, 554, 659, 880, 1109, 1319]
  notes.forEach((f, i) => setTimeout(() => osc(f, 'triangle', 0.22, 0.22), i * 75))
}

export function playSelect() {
  osc(660, 'sine', 0.12, 0.18)
  setTimeout(() => osc(880, 'sine', 0.1, 0.15), 80)
}
