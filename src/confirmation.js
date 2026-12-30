// A single white pen stroke, drawn in the copy button when the clipboard succeeds.
const still = k=>({a:0,k})
const zero=[[0,0],[0,0],[0,0]]
const check={
  v:'5.12.0',fr:60,ip:0,op:38,w:32,h:32,assets:[],
  layers:[{
    ty:4,ind:1,ip:0,op:38,st:0,sr:1,
    ks:{o:still(100),r:still(0),p:still([0,0,0]),a:still([0,0,0]),s:still([100,100,100])},
    shapes:[
      {ty:'sh',ks:still({i:zero,o:zero,v:[[5,16],[13,24],[28,8]],c:false})},
      {ty:'st',c:still([1,1,1,1]),o:still(100),w:still(3.4),lc:2,lj:2},
      {ty:'tm',s:still(0),e:{a:1,k:[
        {t:0,s:[0],i:{x:[.24],y:[1]},o:{x:[.3],y:[0]}},{t:30,s:[100]}
      ]},o:still(0),m:1}
    ]
  }]
}
export function setupConfirmation(button){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  if(reduced.matches || navigator.connection?.saveData)return
  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting)) return
    observer.disconnect()
    import('lottie-web/build/player/lottie_light.js').then(({default:lottie})=>{
      const holder=document.createElement('span')
      holder.setAttribute('aria-hidden','true')
      button.append(holder)
      const animation=lottie.loadAnimation({container:holder,renderer:'svg',loop:false,autoplay:false,animationData:check})
      animation.addEventListener('complete',()=>button.classList.remove('drawing'))
      button.addEventListener('copied',()=>{
        if(reduced.matches || !animation.isLoaded)return
        button.classList.add('drawing')
        animation.goToAndPlay(0,true)
      })
    }).catch(()=>{}) // Native SVG and status text already confirm the action.
  },{rootMargin:'260px'})
  observer.observe(button)
}
