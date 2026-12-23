'use strict'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let confettiFrame

function stopConfetti() {
  cancelAnimationFrame(confettiFrame)
  byId('confetti')?.remove()
}

function launchConfetti() {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  canvas.id = 'confetti'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.append(canvas)
  const width = innerWidth
  const height = innerHeight
  const scale = Math.min(devicePixelRatio, 2)
  canvas.width = width * scale
  canvas.height = height * scale
  ctx.scale(scale, scale)

  const colors = ['#ff4354', '#ffd04b', '#56e7b5', '#fff6cc', '#ed6599', '#68ceff']
  const pieces = Array.from({ length: Math.min(220, Math.round(width / 5)) }, (_, i) => ({
    side: i % 2 ? 1 : -1,
    delay: 0.3 + Math.random() * 0.65,
    reach: 0.08 + Math.random() * 0.9,
    rise: 0.58 + Math.random() * 0.55,
    speed: 0.78 + Math.random() * 0.55,
    spin: 4 + Math.random() * 7,
    size: 4 + Math.random() * 5,
    color: colors[i % colors.length],
    round: i % 5 === 0
  }))
  const start = performance.now()
  function paint(now) {
    const elapsed = (now - start) / 1000
    if (elapsed >= 4.5) return stopConfetti()
    ctx.clearRect(0, 0, width, height)
    for (const piece of pieces) {
      const t = (elapsed - piece.delay) * piece.speed
      if (t <= 0) continue
      // The initial burst loses horizontal speed while paper tumbles down.
      const travel = piece.reach * (1 - Math.exp(-1.7 * t))
      const phase = t * piece.spin
      const x = width * (piece.side === 1 ? travel : 1 - travel) + 15 * Math.sin(phase)
      const y = height * (0.84 - piece.rise * t * (2 - t)) + 8 * Math.cos(phase)
      if (y > height + 20 || y < -20) continue
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(phase * piece.side)
      ctx.scale(piece.size, piece.size * Math.cos(phase * 1.4))
      ctx.globalAlpha = Math.min(1, (4.5 - elapsed) * 2)
      ctx.fillStyle = piece.color
      if (piece.round) {
        ctx.beginPath()
        ctx.arc(0, 0, 0.8, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillRect(-0.55, -1.2, 1.1, 2.4)
      }
      ctx.restore()
    }
    confettiFrame = requestAnimationFrame(paint)
  }
  confettiFrame = requestAnimationFrame(paint)
}

function celebrateGift(card, finalGift) {
  if (byId('winter').hidden || reducedMotion.matches) return false
  const burst = document.createElement('span')
  burst.className = 'burst'
  burst.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < 12; i++) {
    const star = document.createElement('i')
    star.style.setProperty('--angle', i * 30 + 'deg')
    burst.append(star)
  }
  card.append(burst)
  card.classList.add('opening')
  card.onanimationend = event => {
    if (event.animationName !== 'gift-glow') return
    card.classList.remove('opening')
    burst.remove()
    card.onanimationend = null
  }
  if (finalGift) launchConfetti()
  return true
}

function decorate() {
  const winter = byId('winter')
  const motion = byId('motion')
  const random = (min, max) => min + Math.random() * (max - min)

  // Bulb centers in the 1586 × 992 illustration, including the mobile crop.
  const bulbs = [
    [44, 31], [117, 57], [200, 75], [293, 77], [394, 62], [474, 32],
    [587, 37], [668, 65], [762, 79], [867, 73], [959, 52], [1033, 25],
    [1137, 40], [1227, 70], [1322, 82], [1416, 75], [1498, 53], [1555, 30]
  ]
  for (const [x, y] of bulbs) {
    const light = document.createElement('i')
    light.style.left = x / 1586 * 100 + '%'
    light.style.top = y / 992 * 100 + '%'
    // Delay the same color cycle progressively across the strand.
    light.style.animationDelay = (x / 1586 - 1) * 12 + 's'
    light.style.setProperty('--sparkle', -random(0, 5) + 's')
    byId('twinkles').append(light)
  }

  for (let i = 0; i < 72; i++) {
    const flake = document.createElement('i')
    const detailed = i % 5 === 0
    if (detailed) flake.append(motion.querySelector('svg').cloneNode(true))
    const seconds = random(11, 26)
    flake.style.left = random(0, 100) + '%'
    flake.style.opacity = random(0.35, 0.85)
    flake.style.fontSize = (detailed ? random(10, 18) : random(2, 5)) + 'px'
    flake.style.animationDuration = seconds + 's'
    flake.style.animationDelay = -random(0, seconds) + 's'
    flake.style.setProperty('--drift', random(-55, 55) + 'px')
    byId('snow').append(flake)
  }

  function setMotion(enabled) {
    winter.hidden = !enabled
    motion.setAttribute('aria-pressed', String(enabled))
    motion.title = enabled ? 'Turn off festive animations' : 'Turn on festive animations'
    if (!enabled) {
      finishReveal()
      stopConfetti()
      document.querySelector('.opening')?.classList.remove('opening')
      document.querySelector('.burst')?.remove()
    }
  }
  motion.onclick = () => setMotion(winter.hidden)
  reducedMotion.addEventListener('change', () => setMotion(!reducedMotion.matches))
  setMotion(!reducedMotion.matches)
}

function setupPlayer() {
  const music = byId('music')
  const playlist = byId('playlist')
  const volume = byId('volume')
  const status = byId('music-status')
  let context
  let gain
  let source
  let selected = -1
  const buffers = new Map()

  music.onclick = () => byId('player').showModal()

  function updatePlayer() {
    const playing = source && context.state === 'running'
    music.classList.toggle('playing', !!playing)
    const title = selected >= 0 ? carols[selected].title : ''
    music.title = playing ? 'Now playing · ' + title : 'Christmas music'
    music.setAttribute('aria-label', playing ? 'Christmas music, playing ' + title : 'Christmas music')
    status.textContent = title ? (playing ? 'Playing · ' : 'Paused · ') + title : ''
    carols.forEach((carol, index) => {
      const button = playlist.children[index]
      const active = index === selected
      const pause = active && playing
      button.classList.toggle('selected', active)
      button.setAttribute('aria-label', (pause ? 'Pause ' : active ? 'Resume ' : 'Play ') + carol.title)
      button.querySelector('use').setAttribute('href', pause ? '#pause' : '#play')
    })
  }

  function playTrack(index) {
    if (!buffers.has(index)) {
      const samples = renderCarol(carols[index])
      const buffer = context.createBuffer(1, samples.length, sampleRate)
      buffer.copyToChannel(samples, 0)
      buffers.set(index, buffer)
    }
    if (source) {
      source.onended = null
      source.stop()
      source.disconnect()
    }
    selected = index
    source = context.createBufferSource()
    source.buffer = buffers.get(index)
    source.connect(gain)
    source.onended = () => {
      const next = byId('repeat').checked ? index : (index + 1) % carols.length
      playTrack(next)
    }
    source.start()
    updatePlayer()
  }

  async function toggle(index) {
    try {
      if (!context) {
        context = new AudioContext()
        gain = context.createGain()
        gain.gain.value = volume.valueAsNumber / 100
        gain.connect(context.destination)
        context.onstatechange = updatePlayer
      }
      if (selected === index && context.state === 'running') {
        await context.suspend()
      } else {
        const ready = context.resume()
        if (selected !== index) playTrack(index)
        await ready
      }
      updatePlayer()
    } catch {
      status.textContent = 'Playback unavailable. Check that your browser allows audio.'
    }
  }

  carols.forEach((carol, index) => {
    const button = document.createElement('button')
    const icon = music.querySelector('svg').cloneNode(true)
    button.append(icon, carol.title)
    button.onclick = () => toggle(index)
    playlist.append(button)
  })
  volume.oninput = () => {
    if (gain) gain.gain.setTargetAtTime(volume.valueAsNumber / 100, context.currentTime, 0.015)
  }
  updatePlayer()
}

decorate()
setupPlayer()
