import { setupConfirmation } from './confirmation.js'
import { initIntro } from './intro.js'

initIntro()

// Keep the introduction responsive. Start the lower sections on navigation
// intent, including keyboard use, direct links and scroll restoration.
const initialSection = location.hash && document.getElementById(location.hash.slice(1))
let interacted=false
if(initialSection){
  for(const event of ['pointerdown','keydown','wheel','touchstart']){
    window.addEventListener(event,()=>{interacted=true},{once:true,passive:true})
  }
}
let preparing
let ready=false
const signals=new AbortController()
function prepare(){
  if(!preparing) preparing=import('./sections.js').then(({initSections})=>{
    document.documentElement.classList.add('assembled')
    initSections()
    // The browser can position a deep link before fonts, skill controls
    // and the sticky gallery have taken their final space.
    if(initialSection && performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
      const settle=()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(!interacted && location.hash==='#'+initialSection.id){
          initialSection.scrollIntoView({behavior:'instant'})
        }
      })))
      if(document.readyState==='complete') settle()
      else window.addEventListener('load',settle,{once:true})
    }
    ready=true
    signals.abort()
  })
  return preparing
}
for (const type of ['wheel','touchstart','scroll','pointerdown']) {
  window.addEventListener(type,prepare,{passive:true,signal:signals.signal})
}
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault()
    prepare().then(()=>document.querySelector('.quick').click())
  }else prepare()
},{signal:signals.signal})
document.addEventListener('click',e=>{
  if(ready || e.ctrlKey || e.metaKey || e.shiftKey)return
  const target=e.target.closest('a[href^="#"],.block button,.quick,.chat-launch')
  if(!target)return
  e.preventDefault()
  prepare().then(()=>target.click())
},{capture:true,signal:signals.signal})
if(scrollY || location.hash || matchMedia('(min-width:1024px) and (min-height:690px)').matches)prepare()
try { document.documentElement.classList.toggle('dark',localStorage.getItem('jg-theme')==='dark') } catch {}

const header = document.querySelector('.site-header')
const menu = header.querySelector('.menu')
const links = [...header.querySelectorAll('nav a[href^="#"]')]
const sections = links.map(link => document.querySelector(link.hash))
const contact = document.querySelector('#contact')

function updateHeader() {
  if(!window.scrollY && !header.classList.contains('scrolled')) return
  header.classList.toggle('scrolled', window.scrollY > 64)
  header.classList.toggle('show-search', document.querySelector('#home').getBoundingClientRect().bottom <= header.offsetHeight + 2)
  const distance = document.documentElement.scrollHeight - window.innerHeight
  header.style.setProperty('--read', Math.min(1, Math.max(0, window.scrollY / (distance || 1))))
  const threshold = Math.max(header.offsetHeight + 10, window.innerHeight * 0.3)
  const atEnd = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight
  const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold)
  const inFooter = atEnd || contact.getBoundingClientRect().top <= threshold
  links.forEach((link, index) => {
    if (index === current && !inFooter) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}

function toggleMenu(open) {
  header.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
}

menu.addEventListener('click', () => {
  const open = !header.classList.contains('open')
  toggleMenu(open)
  if (open) links[0].focus({ preventScroll: true })
})
document.addEventListener('click', event => {
  if (header.classList.contains('open') && !menu.contains(event.target)) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false)
    menu.focus({ preventScroll: true })
  }
})
document.addEventListener('focusin', event => {
  if (header.classList.contains('open') && !header.contains(event.target)) toggleMenu(false)
})
matchMedia('(max-width: 820px)').addEventListener('change', () => toggleMenu(false))
window.addEventListener('scroll', updateHeader, { passive: true })
window.addEventListener('resize', updateHeader)
window.addEventListener('pageshow', updateHeader)
// Recalculate progress when filtering projects or expanding a role changes the page height.
new ResizeObserver(updateHeader).observe(document.body)
updateHeader()

const time = document.querySelector('.local-time')
const formatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata'
})
function updateTime() { time.textContent = formatter.format(new Date()) }
updateTime()
setInterval(updateTime, 15000)
document.querySelector('.year').textContent = new Date().getFullYear()

const copy = document.querySelector('.copy-email')
setupConfirmation(copy)
const status = document.querySelector('.copy-status')
const icon = copy.querySelector('use')
const email = document.querySelector('.email')
let reset
copy.addEventListener('click', async () => {
  clearTimeout(reset)
  try {
    await navigator.clipboard.writeText(email.textContent.trim())
    icon.setAttribute('href', '#check')
    status.textContent = 'Email copied'
    copy.dispatchEvent(new Event('copied'))
  } catch {
    const range = document.createRange()
    range.selectNodeContents(email)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    status.textContent = 'Email selected. Copy it to your clipboard.'
  }
  reset = setTimeout(() => {
    icon.setAttribute('href', '#copy')
    status.textContent = ''
  }, 2800)
})
