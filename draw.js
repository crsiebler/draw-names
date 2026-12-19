// Classic script so the page can also be opened from the filesystem.
function readGroup(rows) {
  return rows.flatMap((row, home) => row.split(',')
    .map(name => name.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .map(name => ({ name, home })))
}

function shuffled(values, random) {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function validateGroup(group) {
  const names = new Set()
  const counts = new Map()
  for (const { name, home } of group) {
    const key = name.normalize().toLowerCase()
    if (names.has(key)) {
      throw new Error(`“${name}” appears more than once. Add a last initial to tell people apart.`)
    }
    names.add(key)
    counts.set(home, (counts.get(home) || 0) + 1)
  }
  if (group.length < 4) {
    throw new Error('Add at least 4 people so everyone can draw 3 different names.')
  }
  for (const [home, count] of counts) {
    if (group.length - count < 3) {
      throw new Error(`Household ${home + 1} needs at least 3 people outside it. Add more players or check the rows.`)
    }
    if (count * 2 > group.length) {
      throw new Error(`Household ${home + 1} has more than half the group. Add at least ${count * 2 - group.length} more outside this household to balance the gifts.`)
    }
  }
}

// Find one more giver -> recipient edge. If a recipient is full, queue
// their current givers to look for a replacement. Only change the matching
// once the entire path to a free slot has been found.
function assignOne(start, group, random) {
  const queue = [start]
  const previous = new Map([[start, null]])
  const visited = new Set()
  for (const giver of queue) {
    for (const target of shuffled(group, random)) {
      if (giver.home === target.home || giver.gives.has(target) || visited.has(target)) continue
      visited.add(target)
      if (target.receives.size < 3) {
        let from = giver
        let to = target
        while (from) {
          from.gives.add(to)
          to.receives.add(from)
          const step = previous.get(from)
          if (!step) return
          to = step.target
          from.gives.delete(to)
          to.receives.delete(from)
          from = step.giver
        }
      }
      for (const other of target.receives) {
        if (!previous.has(other)) {
          previous.set(other, { giver, target })
          queue.push(other)
        }
      }
    }
  }
  if (group.length === 5 && new Set(group.map(person => person.home)).size === 3) {
    throw new Error('With two pairs and a solo player, all four people in pairs must draw the solo player. Add one more person to balance the gifts.')
  }
  throw new Error('No complete draw is possible. Check the households or add more players.')
}

function makeDraw(rows, random = Math.random) {
  const group = readGroup(rows)
  validateGroup(group)
  const players = group.map(person => ({ ...person, gives: new Set(), receives: new Set() }))
  for (const giver of shuffled(players, random)) {
    for (let i = 0; i < 3; i++) assignOne(giver, players, random)
  }
  return shuffled(players, random).map(player => ({
    giver: player.name,
    recipients: shuffled(player.gives, random).map(person => person.name)
  }))
}

function tallyResults(turns, furthest) {
  // Reviewing a previous person must never undo or recount a reveal.
  const names = turns.map(turn => turn.giver).sort((a, b) => a.localeCompare(b))
  const received = new Map(names.map(name => [name, []]))
  const given = []
  let total = 0
  for (let i = 0; i < turns.length && 4 * i < furthest; i++) {
    const { giver, recipients } = turns[i]
    const shown = recipients.slice(0, furthest - 4 * i)
    given.push({ giver, recipients: shown })
    for (const name of shown) received.get(name).push(giver)
    total += shown.length
  }
  return { total, given, received }
}

function advanceDraw(position, furthest, turnCount) {
  // A review returns to the last visible step. Only a new recipient can trigger effects.
  const next = position < furthest ? Math.min(position + 4, furthest) : position + 1
  const opening = next > furthest && next % 4 !== 0
  return {
    position: next,
    furthest: Math.max(next, furthest),
    opening,
    finalGift: opening && next === turnCount * 4 - 1
  }
}

// Verify the persisted graph without drawing again or trusting derived counts.
function restoreDraw(saved) {
  const invalid = () => { throw new Error('Invalid saved draw') }
  if (!saved || typeof saved !== 'object') invalid()
  const { rows, turns, position, furthest } = saved
  if (!Array.isArray(rows) || !rows.every(value => typeof value === 'string' && !/[\r\n]/.test(value))) invalid()
  if (!Array.isArray(turns) || !Number.isSafeInteger(position) || !Number.isSafeInteger(furthest) ||
      position < 0 || position > furthest || furthest > turns.length * 4 ||
      (position < furthest && position % 4 !== 3)) invalid()

  if (turns.length) {
    const group = readGroup(rows)
    validateGroup(group)
    if (group.length !== turns.length) invalid()
    const homes = new Map(group.map(({ name, home }) => [name, home]))
    const givers = new Set()
    const received = new Map()
    for (const turn of turns) {
      if (!turn || !homes.has(turn.giver) || givers.has(turn.giver)) invalid()
      givers.add(turn.giver)
      if (!Array.isArray(turn.recipients) || turn.recipients.length !== 3 ||
          new Set(turn.recipients).size !== 3) invalid()
      for (const name of turn.recipients) {
        if (!homes.has(name) || homes.get(name) === homes.get(turn.giver)) invalid()
        received.set(name, (received.get(name) || 0) + 1)
      }
    }
    if (group.some(({ name }) => received.get(name) !== 3)) invalid()
  }
  return { rows, turns, position, furthest }
}

if (typeof module !== 'undefined') module.exports = { restoreDraw, readGroup, makeDraw, tallyResults, advanceDraw }
