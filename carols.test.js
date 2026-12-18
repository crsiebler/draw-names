const test = require('node:test')
const assert = require('node:assert/strict')
const { carols, renderCarol, sampleRate } = require('./carols.js')

test('each selectable carol renders audible, bounded audio with quiet endpoints', () => {
  assert.ok(carols.length >= 3)
  assert.equal(new Set(carols.map(song => song.title)).size, carols.length)
  for (const song of carols) {
    const samples = renderCarol(song)
    assert.ok(samples.length > 25 * sampleRate, song.title)
    let power = 0
    for (const sample of samples) {
      power += sample * sample
      if (Math.abs(sample) >= 1) assert.fail('Clipping in ' + song.title)
    }
    assert.ok(Math.sqrt(power / samples.length) > 0.04, song.title)
    assert.ok(Math.abs(samples[0]) < 0.001)
    assert.ok(Math.abs(samples.at(-1)) < 0.001)
  }
})

test('the renderer follows the written timing and pitches', () => {
  const samples = renderCarol({ bpm: 60, score: 'A4:2 C5:1' })
  assert.equal(samples.length, 3 * sampleRate + 2 * sampleRate)
  let cycles = 0
  for (let i = 1; i < sampleRate; i++) {
    if (samples[i - 1] <= 0 && samples[i] > 0) cycles++
  }
  assert.ok(Math.abs(cycles - 440) < 3)
})
