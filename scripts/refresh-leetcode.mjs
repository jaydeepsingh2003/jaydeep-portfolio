// Run with Node 22+ or pass --file path/to/saved-profile.html for an offline refresh.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'

const username = 'jaydeepsg'
const profile = `https://leetcode.com/u/${username}/`
const output = new URL('../content/leetcode.json', import.meta.url)
const localBadge = 'https://assets.leetcode.com/static_assets/others/50_1080_1080.png'

async function loadProfile() {
  const { values: { file } } = parseArgs({ options: { file: { type: 'string' } } })
  if (file !== undefined) return readFile(file, 'utf8')
  const response = await fetch(profile, { signal: AbortSignal.timeout(20_000) })
  assert(response.ok && response.url === profile, `Unexpected LeetCode response (${response.status})`)
  return response.text()
}

function count(value) {
  assert(Number.isSafeInteger(value) && value >= 0, 'Invalid LeetCode count')
  return value
}

function utcDay(ms) {
  return new Date(ms).toISOString().slice(0, 10)
}

function parseBadge({ displayName: name, creationDate: date, icon }) {
  assert(typeof name === 'string' && name.trim() && !/[<>\x00-\x1f]/.test(name), 'Invalid badge name')
  assert(/^\d{4}-\d{2}-\d{2}$/.test(date) && utcDay(date) === date, 'Invalid badge date')
  assert(typeof icon === 'string' && /^https:\/\/assets\.leetcode\.com\/[\w./-]+\.(png|webp|gif|jpe?g|svg|avif)$/i.test(icon),
    'Unexpected badge image URL')
  return { name, date, icon: icon === localBadge ? '/badges/50-days-2026.webp' : icon }
}

function parseProfile(html) {
  const script = html.match(/<script\b[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i)
  assert(script, 'Public profile data missing. Check for a login prompt or a changed page format.')
  const queries = JSON.parse(script[1]).props.pageProps.dehydratedState.queries
  function query(key) {
    const q = queries.find(({ queryKey: [name, args] }) =>
      name === key && (args?.username ?? args?.userSlug) === username)
    assert(q?.state.status === 'success', `Missing profile query: ${key}`)
    return q
  }

  const user = query('userPublicProfile')
  assert.equal(user.state.data.matchedUser.username, username)
  const asOf = utcDay(count(user.dehydratedAt))
  const progress = 'userProfileUserQuestionProgressV2'
  const scores = query(progress).state.data[progress].numAcceptedQuestions
  const solved = level => count(scores.find(row => row.difficulty === level)?.count)
  const { totalActiveDays, allTimeMaxStreak, submissionCalendar } =
    query('userProfileCalendar').state.data.matchedUser.userCalendar
  const submissions = JSON.parse(submissionCalendar)
  assert(submissions && typeof submissions === 'object' && !Array.isArray(submissions), 'Invalid calendar')

  const calendar = {}
  for (const [seconds, value] of Object.entries(submissions)) {
    assert(/^\d{10}$/.test(seconds) && seconds % 86400 === 0, 'Expected a UTC midnight timestamp')
    const day = utcDay(Number(seconds) * 1000)
    assert(day <= asOf && count(value) > 0, 'Invalid submission day or count')
    calendar[day] = value
  }
  assert.equal(Object.keys(calendar).length, totalActiveDays, 'Incomplete activity calendar')
  const badges = query('userBadges').state.data.matchedUser.badges.map(parseBadge)
  return {
    asOf,
    easy: solved('EASY'),
    medium: solved('MEDIUM'),
    hard: solved('HARD'),
    activeDays: count(totalActiveDays),
    streak: count(allTimeMaxStreak),
    calendar,
    badges,
  }
}

// Finish validation before touching the last known good snapshot.
const data = parseProfile(await loadProfile())
await writeFile(output, JSON.stringify(data, null, 2) + '\n')
console.log(`Updated LeetCode stats for ${username} as of ${data.asOf}.`)
