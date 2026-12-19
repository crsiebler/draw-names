// Evaluate in a fresh browser context after loading the local index.html.
async function checkDraw() {
  const element = id => document.getElementById(id)
  const click = id => element(id).click()
  const assert = (ok, message) => { if (!ok) throw Error(message) }
  const key = 'three-favorites-v1'
  const read = () => JSON.parse(sessionStorage.getItem(key))
  click('sample')
  const input = document.querySelector('#households input')
  input.focus()
  input.parentElement.style.boxShadow = 'none'
  assert(getComputedStyle(input.parentElement).outlineStyle !== 'none', 'focus without shadow')
  input.parentElement.style.boxShadow = ''
  input.value = 'LongParticipantName'.repeat(6) + ', Jamie'
  input.dispatchEvent(new Event('input', { bubbles: true }))
  element('entry').requestSubmit()
  const initial = read()
  assert(initial.turns.length === 6, 'sample')
  const next = () => {
    const button = element('advance')
    const bounds = button.getBoundingClientRect()
    assert(document.activeElement === button && bounds.top >= 0 && bounds.bottom <= innerHeight, 'advance obscured')
    click('advance')
  }
  for (let i = 0; i < 5; i++) next()
  click('back')
  const previous = element('announcement').textContent
  await new Promise(resolve => setTimeout(resolve, 410))
  assert(previous && previous === element('announcement').textContent, 'stale announcement')
  assert(element('gift-progress').value === 4, 'tally after back')
  click('advance')
  assert(!document.querySelector('.opening'), 'review repeated animation')
  click('advance')
  if (!element('winter').hidden) click('motion')
  assert(element('gift-progress').value === 5 && !document.querySelector('.opening'), 'motion cancellation')
  for (let i = 0; i < 18; i++) next()
  assert(!element('results').hidden && document.querySelectorAll('#results tbody tr').length === 6, 'results')
  assert(document.documentElement.scrollWidth <= innerWidth, 'long-name overflow')
  assert(JSON.stringify(read().turns) === JSON.stringify(initial.turns), 'draw changed')
  click('restart')
  assert(element('confirm').open, 'confirmation')
  element('confirm').querySelector('.dismiss').click()
  assert(!element('results').hidden && !element('confirm').open, 'cancel')
  return JSON.stringify(initial.turns)
}
