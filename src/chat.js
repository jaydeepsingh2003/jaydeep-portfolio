import { createPortrait } from './portrait.js'
import { answerQuestion } from './answers.js'
import { createSpeech } from './speech.js'

function element(tag, text, className){
  const node=document.createElement(tag)
  node.textContent=text
  if(className) node.className=className
  return node
}

export function initChat(data){
  const dialog=document.querySelector('#chat')
  const find=selector=>dialog.querySelector(selector)
  const intro=document.querySelector('#intro')
  const field=find('input')
  const mic=find('.chat-mic')
  const send=find('.chat-send')
  const clear=find('.chat-clear')
  const status=find('.chat-status')
  const feed=find('.chat-scroll')
  const log=find('[role=log]')
  const welcome=find('.chat-welcome')
  const tip=find('.chat-tip')
  let previous
  // Retain the optional on-device summary without downloading a model.
  let canSummarize=false
  if(window.LanguageModel?.availability){
    window.LanguageModel.availability().then(state=>{canSummarize=state==='available'}).catch(()=>{})
  }
  async function summarize(button,answer){
    let session
    button.disabled=true
    button.textContent='Summarizing…'
    try{
      session=await window.LanguageModel.create()
      const text=await session.prompt('Summarize these portfolio facts in one short sentence. Use only the supplied facts. '+answer.text)
      if(button.isConnected)button.replaceWith(element('p','On-device summary · '+text))
    }catch{
      button.remove()
    }finally{session?.destroy()}
  }
  const portrait=createPortrait(dialog,intro,message=>{status.textContent=message})
  const speech=createSpeech({
    listening(active){
      if(active)portrait.stop()
      dialog.classList.toggle('hearing',active)
      mic.ariaPressed=String(active)
      mic.ariaLabel=mic.title=active?'Cancel voice input':'Ask by voice'
      if(!active)field.placeholder='Ask a question…'
    },
    status(message){status.textContent=message},
    transcript(words){field.placeholder=words},
    submit(text){if(dialog.open && !document.hidden)submit(text,true)}
  })
  portrait.toggle.onclick=()=>{
    speech.stop()
    if(portrait.paused())portrait.play()
    else portrait.pause()
  }
  if(!speech.canListen){
    mic.hidden=true
    find('.chat-hint').textContent='Tap a question for a video reply. Type for text.'
    tip.textContent='AI replies use Jaydeep’s cloned voice. Mic input is unavailable in this browser.'
  }
  function addLinks(row,answer){
    for(const card of answer.projects||[]){
      const button=element('button',card.name+' ↗')
      button.onclick=()=>{dialog.close(); card.open()}
      row.append(button)
    }
    const {action}=answer
    if(!action)return
    const targets={resume:'.resume',email:'.email',GitHub:'.foot-links a[href*="github.com"]',
      LinkedIn:'.foot-links a[href*="linkedin.com"]',LeetCode:'.foot-links a[href*="leetcode.com"]'}
    const link=targets[action]?document.querySelector(targets[action]).cloneNode(false):element('a','')
    const labels={email:'Email Jaydeep',resume:'Download résumé',recognition:'See recognition',skills:'Explore skills'}
    link.className=''
    link.removeAttribute('aria-label')
    link.textContent=(labels[action]||action)+' ↗'
    if(!targets[action]){
      link.href='#'+action
      link.onclick=()=>dialog.close()
    }
    row.append(link)
  }
  function submit(text,spoken=false){
    if(!text.trim())return
    speech.stop()
    const answer=answerQuestion(text,data,previous)
    previous=answer.projects
    portrait.show(answer.clip)
    const pair=element('div','','chat-turn')
    const question=element('p',text,'chat-question')
    const reply=element('div','','chat-reply')
    if(answer.clip!=='intro'){
      const author=element('div','','chat-author')
      author.append(find('.chat-head img').cloneNode(),element('span','Jaydeep'))
      reply.append(author)
    }
    reply.append(element('p',answer.text))
    const actions=element('div','','chat-links')
    addLinks(actions,answer)
    if(canSummarize && answer.text.length>220){
      const button=element('button','Summarize on device')
      button.onclick=()=>summarize(button,answer)
      actions.append(button)
    }
    const watch=element('button',answer.clip==='intro'?'Watch introduction':'Watch AI reply','chat-play')
    watch.onclick=()=>{
      speech.stop()
      portrait.show(answer.clip)
      portrait.play()
    }
    actions.prepend(watch)
    reply.append(actions)
    pair.append(question,reply)
    welcome.hidden=true
    clear.hidden=false
    log.append(pair)
    if(log.childElementCount>30)log.firstChild.remove()
    if(!spoken){
      field.value=''
      send.disabled=true
    }
    feed.scrollTop=feed.scrollHeight
    if(pair.offsetHeight>feed.clientHeight)feed.scrollTop=pair.offsetTop
    if(spoken)portrait.play()
  }

  find('form').onsubmit=e=>{
    e.preventDefault()
    submit(field.value.trim())
    field.focus({preventScroll:true})
  }
  field.oninput=()=>{
    send.disabled=!field.value.trim()
    if(mic.ariaPressed==='true')speech.stop()
    status.textContent=''
  }
  mic.onclick=()=>{field.blur();speech.listen()}
  for(const b of find('.chat-prompts').children)b.onclick=()=>{
    submit(b.textContent,true)
  }
  clear.onclick=()=>{
    speech.stop()
    portrait.show('intro')
    previous=undefined
    log.replaceChildren()
    welcome.hidden=false
    clear.hidden=true
    field.value=''
    send.disabled=true
    field.focus()
  }
  find('.close').onclick=()=>dialog.close()
  function stopAll(){
    speech.stop()
    portrait.stop()
  }
  dialog.onclose=stopAll
  dialog.onclick=e=>{
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll()})
  window.addEventListener('pagehide',stopAll)
  return {open(){
    intro.pause()
    dialog.showModal()
    if(matchMedia('(pointer:fine)').matches)field.focus({preventScroll:true})
  }}
}
