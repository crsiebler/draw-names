'use strict'

const byId = id => document.getElementById(id)
function setupAppearance() {
  const button = byId('appearance')
  const key = 'three-favorites-appearance'
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  let choice
  try {
    const saved = localStorage.getItem(key)
    if (saved === 'light' || saved === 'dark') choice = saved
  } catch { /* Local files and private sessions may block storage. */ }

  function render() {
    const dark = choice ? choice === 'dark' : system.matches
    document.documentElement.dataset.appearance = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(document.documentElement).getPropertyValue('--page').trim()
    button.setAttribute('aria-pressed', String(dark))
    button.title = dark ? 'Switch to light appearance' : 'Switch to dark appearance'
  }

  system.addEventListener('change', render)
  button.addEventListener('click', () => {
    choice = document.documentElement.dataset.appearance === 'dark' ? 'light' : 'dark'
    render()
    try {
      localStorage.setItem(key, choice)
    } catch { /* Keep the choice for this page. */ }
  })
  render()
}

setupAppearance()
const fields = byId('households')
const advance = byId('advance')
const storageKey = 'three-favorites-v1'
const examples = ['Alex, Jamie', 'Taylor, Morgan', 'Casey, Riley']
let session = { turns: [], position: 0, furthest: 0 }
// Each turn has four positions: three covered gifts, then one reveal per step.


function rows() {
  return Array.from(fields.querySelectorAll('input'), input => input.value)
}

function save() {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({ ...session, rows: rows() }))
    byId('warning').textContent = ''
  } catch {
    byId('warning').textContent = 'This tab can’t save progress. Keep it open and avoid refreshing.'
  }
}

function updateEntry() {
  const group = readGroup(rows())
  const homes = new Set(group.map(person => person.home)).size
  byId('count').textContent = group.length === 1 ? '1 person' : `${group.length} people`
  byId('homes').textContent = homes === 1 ? '1 household' : `${homes} households`
  byId('error').textContent = ''
  byId('sample').querySelector('span').textContent = group.length ? 'Clear names' : 'Try sample names'
  byId('sample').querySelector('svg').style.display = group.length ? 'none' : ''
  Array.from(fields.children).forEach((row, i) => {
    const input = row.querySelector('input')
    input.placeholder = examples[i] ? 'e.g. ' + examples[i] : 'Enter names'
    input.setAttribute('aria-label', `Household ${i + 1}`)
    const remove = row.querySelector('button')
    remove.setAttribute('aria-label', `Remove household ${i + 1}`)
    remove.hidden = !input.value && fields.childElementCount <= 3
  })
  save()
}

function addRow(value = '') {
  const row = byId('row').content.firstElementChild.cloneNode(true)
  const input = row.querySelector('input')
  input.value = value
  input.addEventListener('input', updateEntry)
  input.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return
    event.preventDefault()
    if (row.nextElementSibling) row.nextElementSibling.querySelector('input').focus()
    else if (input.value.trim()) byId('add').click()
  })
  row.querySelector('button').onclick = () => {
    const next = row.nextElementSibling || row.previousElementSibling
    row.remove()
    if (fields.childElementCount < 3) addRow()
    updateEntry()
    next.querySelector('input').focus()
  }
  fields.append(row)
  return input
}

function loadRows(values) {
  fields.replaceChildren()
  for (const value of values) addRow(value)
  while (fields.childElementCount < 3) addRow()
  updateEntry()
}

byId('add').onclick = () => {
  const input = addRow()
  updateEntry()
  input.focus()
}

byId('sample').onclick = () => {
  if (readGroup(rows()).length) {
    askToEnd(true)
  } else {
    loadRows(examples)
    fields.querySelector('input').focus()
  }
}

byId('entry').onsubmit = event => {
  event.preventDefault()
  try {
    session = { turns: makeDraw(rows()), position: 0, furthest: 0 }
  } catch (error) {
    byId('error').textContent = error.message
    return
  }
  show()
}

const giverButton = byId('by-giver')
const recipientButton = byId('by-recipient')
const matches = byId('matches')
const summary = byId('results').querySelector('tbody')

function addMatch(table, person, names) {
  const row = table.insertRow()
  const name = document.createElement('th')
  name.scope = 'row'
  name.textContent = person
  row.append(name)
  row.insertCell().textContent = names.join(', ') || '—'
  return row
}

function showTally(byRecipient = recipientButton.getAttribute('aria-pressed') === 'true') {
  const { turns, furthest } = session
  const { total, given, received } = tallyResults(turns, furthest)
  const limit = turns.length * 3
  byId('gift-count').textContent = `${total} of ${limit} gifts`
  byId('gift-progress').max = limit
  byId('gift-progress').value = total
  giverButton.setAttribute('aria-pressed', String(!byRecipient))
  recipientButton.setAttribute('aria-pressed', String(byRecipient))
  const labels = matches.tHead.rows[0].cells
  labels[0].textContent = byRecipient ? 'Recipient' : 'Giver'
  labels[1].textContent = byRecipient ? 'Gifts from' : 'Gives to'
  const body = matches.tBodies[0]
  body.replaceChildren()
  const entries = byRecipient ? received : given.reverse().map(turn => [turn.giver, turn.recipients])
  for (const [person, names] of entries) {
    const row = addMatch(body, person, names)
    row.insertCell().textContent = `${names.length}/3`
  }
  matches.hidden = !body.rows.length
  byId('empty-tally').hidden = !matches.hidden
  if (!byRecipient) matches.parentElement.scrollTop = 0
}

giverButton.onclick = () => showTally(false)
recipientButton.onclick = () => showTally(true)

let revealTimer
let pendingReveal

function finishReveal() {
  clearTimeout(revealTimer)
  const announce = pendingReveal
  pendingReveal = undefined
  announce?.()
}

function showTurn(step) {
  const { turns, position } = session
  const index = Math.floor(position / 4)
  const revealed = position % 4
  const { giver, recipients } = turns[index]
  byId('progress').textContent = `Turn ${index + 1} of ${turns.length}`
  byId('turn').textContent = `${giver}’s turn`
  const cards = byId('cards')
  cards.replaceChildren()
  recipients.forEach((name, i) => {
    const card = document.createElement('div')
    card.className = 'gift'
    if (i < revealed) {
      card.classList.add('open')
      const recipient = document.createElement('strong')
      recipient.textContent = name
      card.append(recipient)
    } else {
      const present = document.createElement('img')
      present.src = 'assets/gift.svg'
      present.alt = 'Unrevealed gift'
      card.append(present)
    }
    cards.append(card)
  })
  const last = index === turns.length - 1
  advance.querySelector('span').textContent = revealed < 3
    ? ['Draw first name', 'Draw second name', 'Draw third name'][revealed]
    : last ? 'See all results' : 'Next person'
  byId('back').disabled = index === 0
  function announce() {
    byId('announcement').textContent = revealed
      ? `${giver} gives to ${recipients.slice(0, revealed).join(', ')}`
      : `${byId('progress').textContent}. ${giver}’s turn.`
    showTally()
  }
  // Keep the tally and the screen reader announcement in sync with the lid lifting.
  if (step?.opening && celebrateGift(cards.children[revealed - 1], step.finalGift)) {
    pendingReveal = announce
    revealTimer = setTimeout(finishReveal, 360)
  } else {
    announce()
  }
  advance.focus({ preventScroll: true })
}

function showResults() {
  summary.replaceChildren()
  for (const { giver, recipients } of session.turns) addMatch(summary, giver, recipients)
  byId('complete').focus({ preventScroll: true })
}

function show(step) {
  clearTimeout(revealTimer)
  pendingReveal = undefined
  if (byId('confetti')) stopConfetti()
  const { turns, position } = session
  const setup = !turns.length
  const complete = !setup && position === turns.length * 4
  byId('setup').hidden = !setup
  byId('live').hidden = setup || complete
  byId('results').hidden = !complete
  byId('announcement').textContent = ''
  if (complete) showResults()
  else if (!setup) showTurn(step)
  save()
  window.scrollTo(0, 0)
  if (!setup && !complete) {
    const bounds = advance.getBoundingClientRect()
    if (bounds.top < 8 || bounds.bottom > innerHeight - 8) {
      advance.scrollIntoView({ block: 'center', behavior: 'instant' })
    }
  }
}

advance.onclick = () => {
  const { position, furthest, turns } = session
  if (position >= turns.length * 4) return
  const step = advanceDraw(position, furthest, turns.length)
  session.position = step.position
  session.furthest = step.furthest
  show(step)
}
byId('back').onclick = () => {
  session.position = Math.floor(session.position / 4) * 4 - 1
  show()
}
byId('review').onclick = () => {
  session.position--
  show()
}

const confirmation = byId('confirm')
function askToEnd(clear) {
  finishReveal()
  byId('question').textContent = clear ? 'Clear all names?' : 'End this draw?'
  confirmation.querySelector('p').textContent = clear
    ? 'All household entries will be cleared.'
    : 'You’ll keep the names and households. The current matches will be lost.'
  byId('end').textContent = clear ? 'Clear names' : 'End draw'
  byId('end').onclick = () => {
    confirmation.close()
    session = { turns: [], position: 0, furthest: 0 }
    if (clear) loadRows([])
    byId('cards').replaceChildren()
    summary.replaceChildren()
    showTally(false)
    show()
    fields.querySelector('input').focus()
  }
  confirmation.showModal()
}

byId('stop').onclick = byId('restart').onclick = () => askToEnd(false)
byId('rules').onclick = () => byId('instructions').showModal()
document.querySelectorAll('.dismiss').forEach(button => {
  button.onclick = () => button.closest('dialog').close()
})

const fullscreen = byId('fullscreen')
fullscreen.hidden = !document.fullscreenEnabled
fullscreen.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    byId('warning').textContent = 'Use the full screen option in your browser’s View menu.'
  }
}
document.addEventListener('fullscreenchange', () => {
  const full = !!document.fullscreenElement
  fullscreen.title = full ? 'Exit full screen' : 'Enter full screen'
  fullscreen.setAttribute('aria-label', fullscreen.title)
  fullscreen.querySelector('use').setAttribute('href', full ? '#shrink' : '#expand')
})

function initialize() {
  let saved
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (raw !== null) saved = restoreDraw(JSON.parse(raw))
  } catch {
    loadRows([])
    byId('warning').textContent ||= 'Saved progress could not be restored. Check the households before drawing again.'
    return
  }
  if (saved) {
    const { turns, position, furthest } = saved
    session = { turns, position, furthest }
    loadRows(saved.rows)
    show()
  } else loadRows([])
}
document.addEventListener('DOMContentLoaded', initialize, { once: true })
