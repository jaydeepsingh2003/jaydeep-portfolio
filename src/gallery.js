import { reduced, gsap, Flip, featureRail } from './motion.js'

export function initGallery() {
  const section = document.querySelector('#projects')
  const grid = section.querySelector('.work-grid')
  const cards = [...grid.querySelectorAll('.work')]
  const more = section.querySelector('.browse-all')
  const filters = [...section.querySelectorAll('[data-filter]')]
  const layouts = [...section.querySelectorAll('[data-layout]')]
  const dialog = document.querySelector('#project-detail')
  const close = dialog.querySelector('.close')
  const refreshRail = featureRail(section)
  let current = 0
  let active
  let source
  let transition
  for (const card of cards) addTilt(card, grid)
  let visible = cards.filter(card => !card.hidden)

  function filter(category) {
    filters.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.filter === category))
    cards.forEach(card => {
      const match = category === 'Featured' ? card.hasAttribute('data-featured') :
        category === 'All' || card.dataset.category === category
      card.hidden = !match
    })
    visible = cards.filter(card => !card.hidden)
    refreshRail()
    more.hidden = category !== 'Featured'
    section.querySelector('#project-count').textContent = `${visible.length} projects shown`
  }

  filters.forEach(btn => btn.addEventListener('click', () => filter(btn.dataset.filter)))
  layouts.forEach(btn => btn.addEventListener('click', () => {
    layouts.forEach(item => item.setAttribute('aria-pressed', item === btn))
    grid.classList.toggle('as-list', btn.dataset.layout === 'list')
    refreshRail()
  }))
  more.addEventListener('click', () => {
    filter('All')
    const firstNew = visible.find(card => !card.hasAttribute('data-featured'))
    firstNew.querySelector('button').focus({ preventScroll: true })
    firstNew.scrollIntoView({ block: 'start' })
  })

  function show(index, collection=visible) {
    if (dialog.classList.contains('closing')) return
    const direction = index > current ? 1 : -1
    active=collection
    current = (index + active.length) % active.length
    const item = active[current]
    const cover = item.querySelector('.cover').cloneNode(true)
    cover.querySelector('.lens')?.remove()
    cover.querySelector('img')?.setAttribute('loading', 'eager')
    dialog.querySelector('.project-art').replaceChildren(cover)
    const title = item.querySelector('h3 button').firstChild.textContent
    dialog.querySelector('h2').textContent = title
    const details = item.querySelector('template').content.cloneNode(true)
    dialog.querySelector('.project-description').replaceChildren(details)
    dialog.querySelector('.position').textContent = `${current + 1} / ${active.length}`
    enhanceCase(dialog)
    if (!dialog.open) {
      source = item
      dialog.showModal()
      if (!reduced.matches) {
        const plate=item.querySelector('.plate')
        const rect=plate.getBoundingClientRect()
        const fromCard = rect.width && rect.top<innerHeight && rect.bottom>0 && rect.right>0 && rect.left<innerWidth
        if(fromCard){
          const fit=Flip.fit(dialog,plate,{getVars:true,scale:true})
          transition=gsap.from(dialog,{x:fit.x,y:fit.y,scaleX:fit.scaleX,scaleY:fit.scaleY,
            transformOrigin:'0 0',duration:.62,ease:'power4.out',clearProps:'transform,transformOrigin'})
        }else{
          source=null
          transition=gsap.from(dialog,{y:48,opacity:0,duration:.46,ease:'power3.out',clearProps:'transform,opacity'})
        }
        gsap.from(dialog.querySelector('.project-content'),{y:32,opacity:0,duration:.46,delay:.1,clearProps:'all'})
      }
    } else {
      close.focus({ preventScroll:true })
      if (!reduced.matches) cover.animate([
        { transform:'perspective(850px) translateX('+direction*22+'%) rotateY('+direction*35+'deg)', opacity:.2 },
        { transform:'none', opacity:1 }
      ],{duration:500,easing:'cubic-bezier(.2,.83,.2,1)'})
    }
    dialog.scrollTop = 0
  }

  function origin() {
    if(!source) return {transform:'translateY(24px)',opacity:0}
    const from = source.querySelector('.plate').getBoundingClientRect()
    const x = from.left + from.width/2 - innerWidth/2
    const y = from.top + from.height/2 - innerHeight/2
    const scale = Math.min(.84, Math.max(.21, from.width / dialog.offsetWidth * .82))
    return {
      transform:'perspective(1200px) translate('+x+'px,'+y+'px) rotateY('+(x<0?24:-24)+'deg) rotateX(-12deg) scale('+scale+')',
      opacity:0
    }
  }

  function dismiss() {
    if (!dialog.open || dialog.classList.contains('closing')) return
    if (reduced.matches) return dialog.close()
    const style = getComputedStyle(dialog)
    const start = { transform:style.transform, opacity:style.opacity }
    transition?.progress(1)
    dialog.classList.add('closing')
    const closing = dialog.animate([start, origin()],{duration:245,easing:'ease-in'})
    closing.onfinish = () => {
      dialog.close()
      dialog.classList.remove('closing')
    }
  }

  cards.forEach(card => card.querySelector('button').addEventListener('click', () => {
    show(visible.indexOf(card))
  }))

  dialog.querySelectorAll('[data-step]').forEach(btn => btn.addEventListener('click', () => {
    show(current + Number(btn.dataset.step),active)
  }))
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(current + 1,active)
    if (event.key === 'ArrowLeft') show(current - 1,active)
  })
  for (const action of ['submit', 'cancel']) {
    dialog.addEventListener(action, event => {
      event.preventDefault()
      dismiss()
    })
  }
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) dismiss()
  })
  dialog.addEventListener('close',()=>dialog.querySelector('iframe')?.remove())
  return id=>show(cards.findIndex(c=>c.dataset.id===id),cards)
}

// The link stays still. The projection, reflection and wordmark move separately.
function addTilt(card, grid) {
  const plate = card.querySelector('.plate')
  card.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType === 'touch' || grid.classList.contains('as-list')) return
    const rect = card.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = Math.min(1,(event.clientY - rect.top) / plate.offsetHeight)
    card.style.setProperty('--rx', (0.5-y)*11+'deg')
    card.style.setProperty('--ry', (x-0.5)*12+'deg')
    card.style.setProperty('--dx', (x-0.5)*23+'px')
    card.style.setProperty('--dy', (y-0.5)*18+'px')
    card.style.setProperty('--lx', x*100+'%')
    card.style.setProperty('--ly', y*100+'%')
    card.classList.add('tracking')
  })
  card.addEventListener('pointerleave', () => {
    card.classList.remove('tracking')
    for (const prop of ['rx','ry','dx','dy','lx','ly']) card.style.removeProperty('--'+prop)
  })
}

// No third-party requests until someone explicitly asks for a live view.
function enhanceCase(dialog) {
  const preview=dialog.querySelector('.preview-toggle')
  const repo=dialog.querySelector('.repo-data')
  if (preview) preview.onclick=()=>{
    if (dialog.querySelector('iframe')) {
      dialog.querySelector('.embed').remove()
      preview.textContent='Preview live site'
      preview.ariaExpanded='false'
      return
    }
    const wrap=document.createElement('div')
    wrap.className='embed'
    const frame=document.createElement('iframe')
    frame.title=dialog.querySelector('h2').textContent+' live preview'
    frame.referrerPolicy='no-referrer'
    frame.sandbox='allow-scripts allow-same-origin'
    frame.src=dialog.querySelector('.project-links a:last-child').href
    wrap.append('If the preview is blocked, choose Visit site above.',frame)
    preview.ariaExpanded='true'
    preview.textContent='Hide preview'
    dialog.querySelector('.project-description').append(wrap)
    wrap.scrollIntoView({block:'nearest'})
  }
  if(repo) repo.onclick=async()=>{
    repo.disabled=true
    repo.textContent='Checking GitHub…'
    try {
      const path=new URL(dialog.querySelector('.project-links a').href).pathname
      const res=await fetch('https://api.github.com/repos'+path,{signal:AbortSignal.timeout(7500),referrerPolicy:'no-referrer'})
      if(!res.ok) throw Error()
      const info=await res.json()
      repo.textContent='★ '+info.stargazers_count+'  ·  '+info.forks_count+' forks  ·  Last push '+new Date(info.pushed_at).toLocaleDateString('en-GB',{dateStyle:'medium'})
    }catch{
      repo.textContent='GitHub unavailable · Retry'
      repo.disabled=false
    }
  }
}
