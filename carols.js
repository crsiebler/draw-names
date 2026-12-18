'use strict'

// Instrumental adaptations of historical public-domain scores. See README for editions.
// A suffix is a duration in beats (default 1). Brackets mark an accompanying triad.
const sampleRate = 24000
const carols = [
  {
    title: 'Silent Night',
    bpm: 71,
    score: `
      [C] G4:1.5 A4:0.5 G4 E4:3  [C] G4:1.5 A4:0.5 G4 E4:3
      [G] D5:2 D5 B4:3  [C] C5:2 C5 G4:3
      [F] A4:2 A4 C5:1.5 B4:0.5 A4  [C] G4:1.5 A4:0.5 G4 E4:3
      [F] A4:2 A4 C5:1.5 B4:0.5 A4  [C] G4:1.5 A4:0.5 G4 E4:3
      [G] D5:2 D5 F5:1.5 D5:0.5 B4  [C] C5:3 E5:3
      [C] C5 G4 E4 G4:1.5 [G] F4:0.5 D4 [C] C4:6`
  },
  {
    title: 'Joy to the World',
    bpm: 94,
    score: `
      [C] C5:2 B4:1.5 A4:0.5 G4:3 [F] F4 [C] E4:2 [G] D4:2 [C] C4:3
      G4 [F] A4:1.5 A4:0.5 [G] B4:1.5 B4:0.5 [C] C5:3 C5
      [C] C5 B4 A4 G4 G4:1.5 [F] F4:0.5 [C] E4 C5
      [C] C5 B4 A4 G4 G4:1.5 [F] F4:0.5 [C] E4 E4
      [C] E4 E4 E4:0.5 F4:0.5 G4:3 F4:0.5 E4:0.5
      [G] D4 D4 D4:0.5 E4:0.5 F4:3 E4:0.5 D4:0.5
      [C] C4 C5:2 A4:0.5 G4:0.5 [F] F4 [C] E4 [G] D4:2 [C] C4:4`
  },
  {
    title: 'O Come, All Ye Faithful',
    bpm: 88,
    score: `
      G3 [C] C4:2 G3 C4 [F] D4:2 [G] G3:2 [Am] E4 D4 E4 F4 [C] E4:2 [G] D4
      G3 [C] C4:2 B3 [Am] A3 [G] B3 C4 D4 E4 [G] B3:1.5 A3:0.5 G3:3
      [C] G4:2 [G] F4 [C] E4 F4 E4 D4 C4 [G] B3:2 [Am] A3 B3 [G] C4 D4 E4 F4 [C] E4:2 [G] D4
      G3 [C] C4:2 C4 B3 C4:2 [G] D4
      B3 [C] E4:2 D4 E4 [F] F4:2 [C] E4
      D4 [C] E4 F4 E4 D4 C4:2 [G] B3
      [C] C4 [F] F4:2 [C] E4:1.5 [G] D4:0.5 [C] C4:4`
  }
]

const triads = {
  C: ['C3', 'G3', 'E4'],
  F: ['F3', 'A3', 'C4'],
  G: ['G2', 'D3', 'B3'],
  Am: ['A2', 'E3', 'C4']
}

// Reuse the same soft bell for every strike of a pitch across all three carols.
const bells = new Map()
function bell(pitch) {
  if (bells.has(pitch)) return bells.get(pitch)
  const semitone = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[pitch[0]]
  const hz = 440 * 2 ** ((semitone - 9) / 12 + Number(pitch[1]) - 4)
  const step = 2 * Math.PI * hz / sampleRate
  const tone = new Float32Array(4 * sampleRate)
  for (let i = 0; i < tone.length; i++) {
    const t = i / sampleRate
    const phase = step * i
    const envelope = Math.min(1, t * 90, (tone.length - i) / 900) * Math.exp(-t * 1.15)
    const overtone = 0.23 * Math.sin(2.005 * phase) + 0.09 * Math.sin(4.012 * phase)
    tone[i] = envelope * (Math.sin(phase) + overtone * Math.exp(-2 * t))
  }
  bells.set(pitch, tone)
  return tone
}

function strike(samples, pitch, start, seconds, level) {
  const tone = bell(pitch)
  const offset = Math.round(start * sampleRate)
  const hold = Math.round(seconds * sampleRate)
  const length = Math.min(tone.length, samples.length - offset, hold + sampleRate)
  const decay = Math.exp(-5 / sampleRate)
  for (let i = 0; i < length; i++) {
    if (i > hold) level *= decay
    samples[offset + i] += level * tone[i]
  }
}

function renderCarol({ bpm, score }) {
  const beat = 60 / bpm
  const notes = []
  let time = 0
  for (const token of score.trim().split(/\s+/)) {
    if (token.startsWith('[')) {
      triads[token.slice(1, -1)].forEach((pitch, i) => {
        notes.push([pitch, time + i * 0.08, 2 * beat, 0.105])
      })
    } else {
      const [pitch, beats = 1] = token.split(':')
      notes.push([pitch, time, beats * beat, 0.4])
      time += beats * beat
    }
  }
  const samples = new Float32Array(Math.round((time + 2) * sampleRate))
  for (const note of notes) strike(samples, ...note)
  // A quiet, diffuse echo softens the space between phrases.
  for (let i = 4987; i < samples.length; i++) {
    samples[i] += 0.12 * samples[i - 2963] + 0.09 * samples[i - 4987]
  }
  let peak = 0
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample))
  for (let i = 0; i < samples.length; i++) samples[i] *= 0.84 / peak
  return samples
}

if (typeof module !== 'undefined') module.exports = { carols, renderCarol, sampleRate }
