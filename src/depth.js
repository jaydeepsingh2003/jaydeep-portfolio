import { objectRenderer } from './objects.js'

import { reduced } from './motion.js'
const ease = 'cubic-bezier(.19,.83,.23,1)'
const clamp = x => Math.max(0,Math.min(x,1))

// Elements stay visible without JavaScript. Play the entrance on the first
// intersection, and re-arm it when a visitor scrolls back above the section.
function entrances() {
  const selector = '.location, .bio p, .work-controls, .work, .roles details, .skill-row, .honors li, .browse-all, .contact-email, .foot-row'
  const observer = new IntersectionObserver(entries => {
    for (const {target: el,isIntersecting,boundingClientRect} of entries) {
      if (!isIntersecting) {
        if (el.hidden || (boundingClientRect.top >= innerHeight && !el.getAnimations().length)) el.classList.remove('arrived')
        continue
      }
      if (el.classList.contains('arrived')) continue
      el.classList.add('arrived')
      if (reduced.matches || el.matches(':focus-within')) continue
      const item=el.matches('.work')
      const stagger=item && el.previousElementSibling?.offsetTop===el.offsetTop ? 85 : 0
      const transform=item ? 'perspective(1100px) translateY(52px) rotateX(-17deg) scale(.91)'
        : 'perspective(930px) translateY(27px) rotateX(-12deg)'
      el.animate([{transform,opacity:.12},{transform:'none',opacity:1}],
        {duration:item?850:670,delay:stagger,easing:ease,fill:'backwards'})
      el.querySelectorAll('.keycap').forEach((key,i) => {
        key.animate([
          {transform:'perspective(300px) translateZ(-55px) rotateX(85deg)',opacity:0},
          {transform:'perspective(300px) translateZ(9px) rotateX(-9deg)',opacity:1,offset:.78},
          {transform:'none',opacity:1}
        ],{duration:560,delay:45*i,easing:ease,fill:'backwards'})
      })
    }
  },{rootMargin:'0px 0px -2% 0px'})
  document.querySelectorAll(selector).forEach(el=>observer.observe(el))
}

// Scroll-linked objects only draw when their position changes in the viewport.
function sculptures() {
  const scenes = [...document.querySelectorAll('[data-object]')].map(canvas => ({
    canvas, draw:objectRenderer(canvas), aim:0, pan:0, turn:0, active:false
  }))
  let studio
  const preload = new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting)) return
    preload.disconnect()
    if(navigator.connection?.saveData || reduced.matches) return
    import('./studio.js').then(({createStudio})=>{
      studio=createStudio()
      if(studio) schedule()
    }).catch(()=>{ /* The local 2D projection remains available. */ })
  },{rootMargin:'90px'})
  scenes.forEach(scene=>preload.observe(scene.canvas))
  preload.observe(document.querySelector('#projects'))
  const plane = document.querySelector('.send-plane')
  const footer = document.querySelector('#contact')
  let selected=0, frame=0
  function schedule() {
    if (!frame && !document.hidden) frame=requestAnimationFrame(update)
  }
  function update() {
    frame=0
    const still=reduced.matches
    for(const scene of scenes) {
      if (!scene.active) continue
      const {top,height,width}=scene.canvas.getBoundingClientRect()
      // Match the display density without downsampling a large canvas on phones.
      const pixels=Math.min(960,Math.round(width * Math.min(3,devicePixelRatio)))
      if(scene.canvas.width!==pixels) {
        scene.canvas.width=pixels
        scene.canvas.height=Math.round(pixels*.9)
      }
      const progress=still?0:clamp(1-(top+height*.5)/innerHeight)-.5
      scene.pan=still?0:scene.pan+(scene.aim-scene.pan)*.16
      scene.turn=still?0:scene.turn+(progress-scene.turn)*.18
      if (!studio?.draw(scene.canvas,scene.turn,scene.pan,selected)) scene.draw(scene.turn,scene.pan,selected)
      if(!still && (Math.abs(progress-scene.turn)>.001 || Math.abs(scene.pan-scene.aim)>.001)) schedule()
    }
    const rect=footer.getBoundingClientRect()
    if(rect.top<innerHeight){
      const fraction=still?1:clamp((innerHeight-rect.top)/Math.min(innerHeight,rect.height))
      plane.style.setProperty('--flight', 1-fraction)
    }
  }
  const near=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const scene=scenes.find(item=>item.canvas===entry.target)
      scene.active=entry.isIntersecting
      if(scene.active && entry.boundingClientRect.top>innerHeight*.7) scene.turn=-.48
    }
    schedule()
  },{rootMargin:'45px'})
  for(const scene of scenes){
    near.observe(scene.canvas)
    scene.canvas.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||reduced.matches) return
      const r=scene.canvas.getBoundingClientRect()
      scene.aim=(e.clientX-r.left)/r.width*2-1
      schedule()
    })
    scene.canvas.addEventListener('pointerleave',()=>{scene.aim=0;schedule()})
  }
  const stack=scenes.find(item=>item.canvas.dataset.object==='stack')
  document.querySelectorAll('.roles details').forEach((el,index)=>{
    el.addEventListener('toggle',()=>{
      if (el.open) selected=index
      else if(selected===index) selected=[...document.querySelectorAll('.roles details')].findIndex(d=>d.open)
      if (!reduced.matches && stack.active) stack.pan += el.open ? .74 : -.46
      schedule()
    })
  })
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  document.addEventListener('visibilitychange',schedule)
  new ResizeObserver(schedule).observe(document.body)
  reduced.addEventListener('change',schedule)
  schedule()
}

export function initDepth() {
  if (!('IntersectionObserver' in window)) return
  entrances()
  sculptures()
}
