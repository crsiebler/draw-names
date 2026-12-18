const test = require('node:test')
const assert = require('node:assert/strict')
const { readGroup, makeDraw, tallyResults, advanceDraw } = require('./draw.js')

const exchange = [
  { giver: 'Jo', recipients: ['Dee', 'Kim', 'Bo'] },
  { giver: 'Bo', recipients: ['Kim', 'Jo', 'Dee'] },
  { giver: 'Kim', recipients: ['Jo', 'Bo', 'Dee'] },
  { giver: 'Dee', recipients: ['Bo', 'Kim', 'Jo'] }
]

test('each fresh reveal opens a gift, with one celebration on the very last name', () => {
  for (const count of [4, 6, 12]) {
    const openings = []
    const finales = []
    for (let step = 0; step < count * 4; step++) {
      const result = advanceDraw(step, step, count)
      assert.equal(result.position, step + 1)
      assert.equal(result.furthest, result.position)
      if (result.opening) openings.push(result.position)
      if (result.finalGift) finales.push(result.position)
    }
    assert.deepEqual(openings, Array.from({ length: count }, (_, i) =>
      [4 * i + 1, 4 * i + 2, 4 * i + 3]).flat())
    assert.deepEqual(finales, [4 * count - 1])
  }
})

test('review and resume skip old animations, then celebrate the next new reveal', () => {
  for (const [from, furthest, to] of [[3, 14, 7], [11, 14, 14], [11, 15, 15], [15, 16, 16]]) {
    assert.deepEqual(advanceDraw(from, furthest, 4),
      { position: to, furthest, opening: false, finalGift: false })
  }
  assert.deepEqual(advanceDraw(14, 14, 4),
    { position: 15, furthest: 15, opening: true, finalGift: true })
})

test('the tally starts empty and covers all players without giving away the turn order', () => {
  const { total, given, received } = tallyResults(exchange, 0)
  assert.equal(total, 0)
  assert.deepEqual(given, [])
  assert.deepEqual([...received], [['Bo', []], ['Dee', []], ['Jo', []], ['Kim', []]])
})

test('only revealed names count, including a partial turn and repeated recipients', () => {
  const { total, given, received } = tallyResults(exchange, 5)
  assert.equal(total, 4)
  assert.deepEqual(given, [exchange[0], { giver: 'Bo', recipients: ['Kim'] }])
  assert.deepEqual(received.get('Kim'), ['Jo', 'Bo'])
  assert.deepEqual(received.get('Jo'), [])
  assert.deepEqual(tallyResults(exchange, 3), tallyResults(exchange, 4))
})

test('the last reveal and the summary both count exactly three gifts per person', () => {
  for (const step of [15, 16]) {
    const { total, given, received } = tallyResults(exchange, step)
    assert.equal(total, 12)
    assert.deepEqual(given, exchange)
    for (const names of received.values()) assert.equal(names.length, 3)
  }
})

function verify(rows, turns) {
  const group = rows.flatMap((row, home) =>
    row.split(',').map(name => ({ name: name.trim(), home }))
  )
  assert.equal(turns.length, group.length)
  const homes = new Map(group.map(person => [person.name, person.home]))
  const received = new Map(group.map(person => [person.name, 0]))
  assert.deepEqual(new Set(turns.map(turn => turn.giver)), new Set(homes.keys()))
  for (const { giver, recipients } of turns) {
    assert.equal(recipients.length, 3)
    assert.equal(new Set(recipients).size, 3)
    for (const name of recipients) {
      assert.ok(homes.has(name))
      assert.notEqual(homes.get(name), homes.get(giver))
      received.set(name, received.get(name) + 1)
    }
  }
  for (const count of received.values()) assert.equal(count, 3)
}

test('trim names and ignore unused slots while preserving households', () => {
  assert.deepEqual(readGroup(['  Jo , Lee ,', '', '  Pat ']), [
    { name: 'Jo', home: 0 }, { name: 'Lee', home: 0 }, { name: 'Pat', home: 2 }
  ])
})

test('ambiguous names require initials or other disambiguation', () => {
  for (const rows of [['A, a ', 'B', 'C', 'D'], ['A', 'B', 'C', 'D', ' a ']]) {
    assert.throws(() => makeDraw(rows), /more than once/i)
  }
})

test('small groups and too few outside recipients are rejected', () => {
  assert.throws(() => makeDraw([]), /at least 4/i)
  assert.throws(() => makeDraw(['A','B','C']), /at least 4/i)
  assert.throws(() => makeDraw(['A, B', 'C', 'D']), /outside/i)
})

test('four people cannot send twelve gifts to three outsiders with only nine slots', () => {
  assert.throws(() => makeDraw(['A,B,C,D', 'E', 'F', 'G']), /half/i)
})

test('two pairs would both have to give every member’s third gift to the same solo player', () => {
  assert.throws(() => makeDraw(['A,B', 'C,D', 'E']), /add one more person/i)
  const rows = ['A,B', 'C,D', 'E', 'F']
  verify(rows, makeDraw(rows))
})

test('minimum, tight and mixed groups give and receive exactly three', () => {
  for (const rows of [
    ['A','B','C','D'],
    ['A,B,C','D,E,F'],
    ['A,B,C','D,E','F'],
    ['A,B,C,D','E,F','G,H'],
    ['A,B,C','D,E,F','G,H','I','J','K']
  ]) {
    for (const random of [() => 0, () => 0.9999, Math.random]) {
      verify(rows, makeDraw(rows, random))
    }
  }
})

test('random inputs change both giving order and pairings', () => {
  const rows = ['A,B','C,D','E,F','G,H']
  const first = makeDraw(rows, () => 0)
  const second = makeDraw(rows, () => 0.9999)
  const matches = turns => Object.fromEntries(
    turns.map(({giver, recipients}) => [giver, [...recipients].sort()])
  )
  assert.notDeepEqual(first.map(t => t.giver), second.map(t => t.giver))
  assert.notDeepEqual(matches(first), matches(second))
})
