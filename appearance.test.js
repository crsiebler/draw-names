const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const css = readFileSync(require.resolve('./style.css'), 'utf8')

function colors(selector) {
  const block = css.split(selector + ' {')[1].split('}')[0]
  return Object.fromEntries(Array.from(block.matchAll(/--([a-z-]+): (#[0-9a-f]{6});/g), m => [m[1], m[2]]))
}

function luminance(hex) {
  return hex.slice(1).match(/../g).reduce((sum, byte, i) => {
    const c = parseInt(byte, 16) / 255
    return sum + [0.2126, 0.7152, 0.0722][i] * (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
  }, 0)
}

for (const mode of ['dark', 'light']) {
  test(mode + ' appearance preserves label, control and focus contrast', () => {
    const palette = colors(':root')
    if (mode === 'light') Object.assign(palette, colors('html[data-appearance=light]'))
    function check(a, b, required = 4.5) {
      const [low, high] = [palette[a], palette[b]].map(luminance).sort((x, y) => x - y)
      assert.ok((high + .05) / (low + .05) >= required, a + ' against ' + b)
    }
    const reserved = [palette.action, palette['action-hover'], palette['action-pressed']]
    for (const role of ['page-ink', 'accent', 'red', 'ink', 'green', 'field-border']) {
      assert.ok(!reserved.includes(palette[role]), role + ' must be independent of primary actions')
    }
    check('page-ink', 'page')
    check('action-ink', 'action-pressed')
    check('ink', 'neutral-hover')
    check('red', 'neutral-hover')
    check('red', 'red-ink')
    check('accent', 'page')
    check('action-ink', 'action')
    check('action-ink', 'action-hover')
    check('ink', 'cream')
    check('red', 'cream')
    check('green', 'cream')
    check('field-border', 'cream', 3)
    check('edge', 'cream', 3)
  })
}

test('switching themes changes button text and fill together', () => {
  const rule = css.match(/^button \{([^}]+)\}/m)[1]
  assert.match(rule, /transition: box-shadow [^,;]+;/)
  assert.doesNotMatch(rule, /transition[^;]*\b(background|color|all)\b/)
})

test('only start and advance receive the primary treatment', () => {
  const html = readFileSync(require.resolve('./index.html'), 'utf8')
  const actions = [...html.matchAll(/<button\b[^>]*class="[^"]*\bprimary\b[^"]*"[^>]*>/g)]
  assert.equal(actions.length, 2)
  assert.match(actions[0][0], /type="submit"/)
  assert.match(actions[1][0], /id="advance"/)
  for (const [, selector] of css.matchAll(/([^{}]+)\{[^{}]*var\(--action(?:-[a-z]+)?\)/g)) {
    assert.match(selector.trim(), /^\.primary(?:$|:)/)
  }
})
