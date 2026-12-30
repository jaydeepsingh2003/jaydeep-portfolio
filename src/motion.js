import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText, Flip)
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export { gsap, Flip, ScrollTrigger }

let lenis, navigation
export function go(y, immediate=false) {
  navigation?.kill()
  if (lenis) return lenis.scrollTo(y,{ immediate, duration: .82 })
  const scroll=top=>window.scrollTo({top,behavior:'instant'})
  if(immediate || reduced.matches) return scroll(y)
  // A mobile browser may cancel native smooth scrolling on layout refresh.
  // Own only explicit anchor jumps. Any manual gesture takes over immediately.
  const pos={top:scrollY}
  navigation=gsap.to(pos,{top:y,duration:.76,ease:'power3.inOut',onUpdate:()=>scroll(pos.top)})
}

export function initMotion() {
  const mm = gsap.matchMedia()
  // Preserve anchor semantics, focus, browser history and the Back button.
  const follow = e=>{
    const a=e.target.closest('a[href^="#"]')
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || !a.hash) return
    const target = document.querySelector(a.hash)
    if(!target) return
    e.preventDefault()
    if(location.hash!==a.hash) history.pushState(null,'',a.hash)
    target.tabIndex=-1
    target.focus({preventScroll:true})
    go(target.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))
  }
  document.addEventListener('click',follow)
  for(const type of ['touchstart','pointerdown','wheel','keydown']) {
    window.addEventListener(type,()=>navigation?.kill(),{passive:true})
  }
  mm.add('(prefers-reduced-motion: no-preference) and (pointer:fine)', () => {
    lenis = new Lenis({ lerp:.14, prevent: el=>el.closest?.('dialog, nav') })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = time=>lenis.raf(time*1000)
    gsap.ticker.add(tick)
    const lock = new MutationObserver(()=>{
      if (document.querySelector('dialog[open]')) lenis.stop()
      else lenis.start()
    })
    document.querySelectorAll('dialog').forEach(el=>lock.observe(el,{attributes:true,attributeFilter:['open']}))
    return ()=>{
      lock.disconnect()
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenis=null
    }
  })
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
    const splits=[]
    for(const heading of document.querySelectorAll('.block h2, footer h2')) {
      const split=SplitText.create(heading,{type:'words',tag:'div',ignore:'svg',smartWrap:true})
      splits.push(split)
      gsap.from(split.words,{yPercent:42,rotationX:-66,transformPerspective:620,
        transformOrigin:'left bottom',opacity:.04,duration:.85,stagger:.095,ease:'power4.out',
        scrollTrigger:{trigger:heading,start:'top 96%',toggleActions:'play none none reset'}})
    }
    gsap.fromTo('.roles',{'--line':0},{'--line':1,ease:'none',
      scrollTrigger:{trigger:'.roles',start:'top 78%',end:'bottom 60%',scrub:true}})
    return ()=>splits.forEach(s=>s.revert())
  })
  mm.add('(prefers-reduced-motion: no-preference) and (hover:hover) and (pointer:fine)',()=>{
    const cursor=document.createElement('div')
    cursor.className='view-cursor'
    cursor.textContent='View ↗'
    document.body.append(cursor)
    const x=gsap.quickTo(cursor,'x',{duration:.15,ease:'power3'})
    const y=gsap.quickTo(cursor,'y',{duration:.15,ease:'power3'})
    const hide=()=>cursor.classList.remove('visible')
    function move(e) {
      const card=e.target.closest('.work-grid:not(.as-list) .work')
      if(!card || e.pointerType==='touch' || document.querySelector('dialog[open]')) return hide()
      const r=card.querySelector('.plate').getBoundingClientRect()
      if(e.clientY>r.bottom || e.clientY<r.top) return hide()
      if(!cursor.classList.contains('visible')) gsap.set(cursor,{x:e.clientX,y:e.clientY})
      x(e.clientX)
      y(e.clientY)
      cursor.classList.add('visible')
    }
    const controller=new AbortController()
    const on=(target,type,fn)=>target.addEventListener(type,fn,{signal:controller.signal})
    on(document,'pointermove',move)
    on(document,'pointerleave',hide)
    on(document,'pointerdown',hide)
    on(window,'scroll',hide)
    for(const el of document.querySelectorAll('.external,.copy-email,.toolbox button,.rail-nav button,.skill-row button,.browse-all')) {
      on(el,'pointermove',e=>{
        const r=el.getBoundingClientRect()
        gsap.to(el,{x:(e.clientX-r.left-r.width/2)*.15,y:(e.clientY-r.top-r.height/2)*.22,duration:.3,overwrite:'auto'})
      })
      on(el,'pointerleave',()=>gsap.to(el,{x:0,y:0,ease:'back.out(3)',duration:.5,overwrite:'auto'}))
    }
    return ()=>{controller.abort();cursor.remove()}
  })
  let pending
  new ResizeObserver(()=>{
    clearTimeout(pending)
    pending=setTimeout(()=>ScrollTrigger.refresh(),160)
  }).observe(document.body)
}

// The native sticky wrapper keeps document position and anchors stable.
// Only the featured collection on roomy screens travels sideways.
export function featureRail(section) {
  const stage=section.querySelector('.showcase')
  const grid=section.querySelector('.work-grid')
  const nav=section.querySelector('.rail-nav')
  const [prev,next]=nav.querySelectorAll('button')
  const large=matchMedia('(min-width: 1024px) and (min-height: 690px) and (prefers-reduced-motion:no-preference)')
  let animation
  function refresh(reset=false) {
    const was=section.classList.contains('rail')
    const start=section.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
    const active=large.matches && !grid.classList.contains('as-list') && section.querySelector('[data-filter=Featured]').ariaPressed==='true'
    if(was && reset && scrollY>start+1) go(start,true)
    animation?.scrollTrigger?.kill()
    animation?.kill()
    animation=null
    gsap.set(grid,{clearProps:'transform'})
    section.classList.toggle('rail',active)
    section.style.removeProperty('--travel')
    if(active) {
      const distance=()=>grid.scrollWidth-grid.clientWidth
      const travel=Math.round(innerWidth*.84)
      section.style.setProperty('--travel',travel+'px')
      animation=gsap.to(grid,{x:()=>-distance(),ease:'none',scrollTrigger:{
        trigger:section,start:()=> 'top top+='+parseFloat(getComputedStyle(stage).top), end:'+='+travel,
        scrub:true,invalidateOnRefresh:true,
        onUpdate:({progress})=>nav.style.setProperty('--at',progress)
      }})
    }
    if(active || was) ScrollTrigger.refresh()
  }
  function jump(last,instant=false){
    if(!animation) return
    go(animation.scrollTrigger[last?'end':'start'],instant)
  }
  prev.onclick=()=>jump(false)
  next.onclick=()=>jump(true)
  grid.addEventListener('focusin',e=>{
    if(animation && e.target.matches(':focus-visible')) jump([...grid.children].indexOf(e.target.closest('.work'))>1,true)
  })
  let timer
  window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>refresh(),180)})
  reduced.addEventListener('change',()=>refresh())
  refresh()
  return ()=>refresh(true)
}
