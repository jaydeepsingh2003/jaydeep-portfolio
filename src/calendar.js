const monthText = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short' })
const dayText = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })

// Month blocks wrap on phones so that the full calendar is visible without horizontal scrolling.
export function initCalendar() {
  const year = document.querySelector('.year-grid')
  if (!year) return
  const calendar = JSON.parse(year.dataset.calendar)
  const end = new Date(year.dataset.end)
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 11, 1))
  const date = new Date(start)
  let month
  let selected
  const days = []
  const tooltip = document.createElement('span')
  tooltip.className = 'day-tip'
  tooltip.hidden = true
  year.append(tooltip)

  while (date <= end) {
    if (date.getUTCDate() === 1) {
      month = document.createElement('div')
      month.className = 'month'
      month.dataset.month = monthText.format(date)
      year.append(month)
    }
    const day = document.createElement('i')
    const key = date.toISOString().slice(0, 10)
    const count = calendar[key] || 0
    day.dataset.level = count >= 7 ? 4 : count >= 4 ? 3 : count >= 2 ? 2 : count
    day.dataset.label = `${dayText.format(date)} · ${count} submission${count === 1 ? '' : 's'}`
    day.dataset.index = days.length
    if (date.getUTCDate() === 1) day.style.gridRowStart = date.getUTCDay() + 1
    month.append(day)
    days.push(day)
    date.setUTCDate(date.getUTCDate() + 1)
  }

  function select(day) {
    selected?.classList.remove('active-day')
    selected = day
    day.classList.add('active-day')
    year.setAttribute('aria-valuenow', day.dataset.index)
    year.setAttribute('aria-valuetext', day.dataset.label)
    tooltip.textContent = day.dataset.label
    tooltip.hidden = false
    const left = day.offsetLeft + (day.offsetWidth - tooltip.offsetWidth) / 2
    tooltip.style.left = Math.max(0, Math.min(left, year.clientWidth - tooltip.offsetWidth)) + 'px'
    tooltip.style.top = day.offsetTop - 9 + 'px'
  }
  function hide() {
    tooltip.hidden = true
    selected?.classList.remove('active-day')
  }

  year.tabIndex = 0
  year.setAttribute('role', 'slider')
  year.setAttribute('aria-valuemin', 0)
  year.setAttribute('aria-valuemax', days.length - 1)
  year.setAttribute('aria-valuenow', days.length - 1)
  year.setAttribute('aria-valuetext', days.at(-1).dataset.label)
  year.addEventListener('pointerover', event => {
    if (event.target.dataset.index) select(event.target)
  })
  year.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') hide()
  })
  year.addEventListener('click', event => {
    if (event.target.dataset.index) select(event.target)
  })
  year.addEventListener('focus', () => select(selected || days.at(-1)))
  year.addEventListener('blur', hide)
  year.addEventListener('keydown', event => {
    if (event.key === 'Escape') return hide()
    const offset = Number(year.getAttribute('aria-valuenow'))
    const targets = { ArrowRight: offset + 1, ArrowLeft: offset - 1, ArrowUp: offset + 7,
      ArrowDown: offset - 7, Home: 0, End: days.length - 1 }
    if (!Object.hasOwn(targets, event.key)) return
    event.preventDefault()
    select(days[Math.max(0, Math.min(days.length - 1, targets[event.key]))])
  })
  window.addEventListener('resize', hide)
}
