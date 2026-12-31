import { initChat } from './chat.js'
import { reduced, gsap } from './motion.js'

const $=selector=>document.querySelector(selector)
const all=selector=>[...document.querySelectorAll(selector)]
function el(tag,text,cls){
  const node=document.createElement(tag)
  if(text) node.textContent=text
  if(cls) node.className=cls
  return node
}
function button(label,click,sub=''){
  const b=el('button',label,'choice')
  if(sub)b.append(el('small',sub))
  b.onclick=click
  return b
}

export function initTools(openProject) {
  const dialog=$('#utility')
  const body=$('#utility-body')
  const theme=$('[data-action="theme"]')
  const root=document.documentElement
  function setTheme(dark){
    theme.ariaPressed=String(dark)
    root.classList.toggle('dark',dark)
    try { localStorage.setItem('jg-theme',dark?'dark':'light') } catch {}
  }
  try { setTheme(localStorage.getItem('jg-theme')==='dark') } catch {}
  function changeTheme(){
    const toggle=()=>setTheme(!root.classList.contains('dark'))
    if(reduced.matches || !document.startViewTransition) toggle()
    else document.startViewTransition(toggle)
    dialog.close()
  }
  function display(title,...nodes) {
    $('#utility-title').textContent=title
    body.replaceChildren(...nodes)
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
    const input=body.querySelector('input')
    ;(input||dialog.querySelector('.close')).focus({preventScroll:true})
    if(!reduced.matches)gsap.from(body,{y:14,opacity:0,duration:.32,overwrite:true,clearProps:'all'})
  }
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  })
  const resume=()=>{
    const a=$('.resume').cloneNode(true)
    a.className='external'
    return a
  }
  const roles=all('.roles details').map(d=>({
    title:d.querySelector('.company').textContent,
    role:d.querySelector('.role').textContent,
    date:d.querySelector('.period').textContent,
    text:d.querySelector('p').textContent
  }))
  const cards=all('.work').map(card=>{
    const info=card.querySelector('template').content
    const name=card.querySelector('button').firstChild.textContent
    const stack=[...info.querySelectorAll('.tools li')].map(li=>li.textContent)
    const summary=info.querySelector('p').textContent
    const open=()=>{dialog.close();openProject(card.dataset.id)}
    return {id:card.dataset.id,name,summary,stack,open,detail:info.querySelector('p:last-of-type').textContent,category:card.dataset.category,
      text:[...info.querySelectorAll('p')].map(p=>p.textContent).join(' ')}
  })
  function recruiter(){
    const info=el('div','','digest')
    info.append(el('h3','Jaydeep Singh Galhotra'),el('p','Software Engineer · Gadag, India'))
    const email=$('.email').cloneNode(true)
    email.className='text-link'
    info.append(email,el('h4','Experience'))
    for(const r of roles)info.append(el('strong',r.title),el('p',r.role+' · '+r.date))
    info.append(el('h4','Core skills'),el('p','Python, Django, FastAPI, JavaScript, React, MySQL, LangChain and Agno'),
      el('h4','Education'),el('p','Computer Science and Engineering · Tontadarya College of Engineering · 8.9/10 CGPA'),
      el('h4','Selected work'))
    cards.slice(0,4).forEach(c=>info.append(button(c.name,c.open,c.category)))
    info.prepend(resume())
    display('Recruiter view',info)
  }

  const skills=all('[data-skill]')
  const rows=all('.skill-row')
  const tabs=$('.skill-tabs')
  const names=rows.map(row=>row.querySelector('h3').textContent)
  ;['All',...names].forEach((name,index)=>{
    const b=el('button',name)
    b.ariaPressed=String(!index)
    b.onclick=()=>{
      for(const other of tabs.children)other.ariaPressed=String(other===b)
      rows.forEach((row,i)=>{
        row.hidden=!!index && index!==i+1
        if(!row.hidden && !reduced.matches)gsap.fromTo(row,{opacity:.35,y:10},{opacity:1,y:0,duration:.35,clearProps:'opacity,transform',overwrite:true})
      })
    }
    tabs.append(b)
  })
  const contextual={sql:['MySQL','SQLite'],schema:['Prisma','MySQL'],ssr:['Next.js'],mvc:['Django'],
    llms:['Gemini','Genkit'],genai:['Gemini','Genkit'],github:[],git:[],vercel:[]}
  skills.forEach(b=>{
    b.onclick=()=>{
      const label=b.textContent
      const group=b.closest('.skill-row').querySelector('h3').textContent
      const key=b.dataset.skill
      const projects=cards.filter((card,i)=>{
        if(key==='github'||key==='git')return all('.work')[i].querySelector('a[href*="github.com"]')
        if(key==='vercel')return all('.work')[i].querySelector('a[href*="vercel.app"]')
        return card.stack.some(s=>s===label || contextual[key]?.includes(s))
      })
      const intro=el('div','','skill-intro')
      intro.append(b.querySelector('.keycap').cloneNode(true),el('p',group))
      const results=projects.map(c=>button(c.name,c.open,c.category))
      if(results.length)results.unshift(el('h4','Related projects'))
      else {
        const related=roles.filter(r=>r.text.toLowerCase().includes(label.toLowerCase()))
        for(const r of related) results.push(el('h4',r.title),el('p',r.text))
        results.push(el('h4','More in '+group),...skills.filter(k=>k!==b && k.closest('.skill-row')===b.closest('.skill-row'))
          .map(k=>button(k.textContent,()=>k.click())))
      }
      display(label,intro,...results)
    }
  })
  const achievements=all('.honors li').map(item=>{
    const title=item.querySelector('div').firstChild.textContent
    const issuer=item.querySelector('small').textContent
    const action=item.querySelector('span')
    const status=action.textContent
    const logo=action.querySelector('.issuer-logo')
    const open=()=>{
      const card=el('div','','award-card')
      if(logo){
        card.classList.add('credential-detail')
        card.append(logo.cloneNode(true),el('h3',title),el('p',issuer),
          el('strong','Jaydeep Singh Galhotra'))
      }else{
        const art=el('canvas')
        const medal=$('[data-object=medal]')
        art.width=medal.width
        art.height=medal.height
        art.getContext('2d').drawImage(medal,0,0)
        card.append(art,el('h3',title),el('p',issuer))
      }
      display(status,card,resume())
      if(!logo && !reduced.matches)gsap.from(card,{rotationY:-48,transformPerspective:900,duration:.65,ease:'power3.out'})
    }
    const b=el('button',status+' ↗')
    b.ariaLabel=status+' details · '+title+' · '+issuer
    b.setAttribute('aria-haspopup','dialog')
    if(logo)b.prepend(logo)
    b.onclick=open
    action.replaceChildren(b)
    return title+' · '+issuer+' · '+status
  })

  const chat=initChat({cards,roles,achievements,skills:skills.map(b=>b.textContent.trim()),
    education:$('.bio p:last-of-type').textContent,email:$('.email').textContent.trim()})
  function ask(){
    dialog.close()
    chat.open()
  }

  function search(){
    const input=el('input')
    input.type='search'
    input.placeholder='Find a section, skill or project'
    input.ariaLabel='Search portfolio'
    const list=el('div')
    const options=[
      ['Recruiter view',recruiter,'Overview'],['Ask about my work',ask,'Q&A'],['Switch theme',changeTheme,'Appearance'],
      ...['Home','About','Projects','Experience','Skills','Recognition','Contact'].map(name=>[name,()=>{
        dialog.close()
        const a=el('a')
        a.href='#'+name.toLowerCase()
        document.body.append(a)
        requestAnimationFrame(()=>{a.click();a.remove()})
      },'Section']),
      ['Download résumé',()=>{dialog.close();$('.resume').click()},'PDF'],
      ...cards.map(c=>[c.name,c.open,'Project',c.stack.join(' ')]),
      ...skills.map(b=>[b.textContent,()=>b.click(),'Skill'])
    ]
    function filter(){
      const value=input.value.toLowerCase().trim()
      const results=options.filter(([title,,,tags=''])=>(title+' '+tags).toLowerCase().includes(value))
        .sort(([a],[b])=>Number(b.toLowerCase()===value)-Number(a.toLowerCase()===value))
      list.replaceChildren(...results.map(([label,fn,type])=>button(label,fn,type)))
      if(!results.length)list.append(el('p','No matches. Try another name.'))
    }
    input.oninput=filter
    input.onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();list.querySelector('button')?.click()}
      if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('button')?.focus()}
    }
    list.onkeydown=e=>{
      if(e.key==='ArrowDown'){e.preventDefault();e.target.nextElementSibling?.focus()}
      if(e.key==='ArrowUp'){e.preventDefault();(e.target.previousElementSibling||input).focus()}
    }
    filter()
    display('Quick search',input,list)
  }
  for(const b of all('[data-action]'))b.onclick=({search,ask,recruiter,theme:changeTheme})[b.dataset.action]
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('#project-detail').open&&!$('#chat').open){
      e.preventDefault()
      search()
    }
  })
}
