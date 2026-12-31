// Answers use the published portfolio. Match spoken forms such as “node jay ess”
// and “career flow” alongside the spelling used on project cards.
const normalize = value => value.toLowerCase()
  .replace(/résumé/g, 'resume').replace(/\ba[. ]+i\b/g,'ai')
  .replace(/\b(node|next|three|express)[. ]*(js|jay ess)\b/g,'$1js')
  .replace(/[^a-z0-9]+/g,' ').trim()

function contains(text, phrase) {
  return (' '+text+' ').includes(' '+phrase+' ')
}

export function answerQuestion(question, data, previous) {
  const {cards,roles,education,achievements,skills,email}=data
  const q=normalize(question)
  const reply=(clip,text,extra={})=>({clip,text,...extra})
  const intro=()=>reply('intro','Hi, I’m Jaydeep Singh Galhotra, a software engineer passionate about artificial intelligence and full-stack development. Welcome to my portfolio.')
  const project=(card,more=false)=>reply(more?'detail':card.id,
    more ? card.detail+' My stack includes '+card.stack.join(', ')+'.'
      : 'One of my projects is '+card.name+'. '+card.summary+' I used '+card.stack.join(', ')+'.',
    {projects:[card]})
  const group=(matches,clip)=>{
    const top=matches.slice(0,3)
    if(top.length===1)return project(top[0])
    return reply(clip,'Here are a few of my projects. '+top.map(c=>c.name+' — '+c.summary).join(' '),{projects:top})
  }
  if(/^(hi|hello|hey|jaydeep)( jaydeep)?$/.test(q) || /\b(who are you|who is jaydeep|who s jaydeep|about yourself|about you|about jaydeep$|introduction|introduce|your name|what do you do|what does jaydeep do|background)\b/.test(q))return intro()
  const compact=q.replaceAll(' ','')
  const named=cards.find(c=>{
    const name=normalize(c.name.split(' (')[0]).replaceAll(' ','')
    return name && compact.includes(name)
  })
  const alias=cards.find(c=>({
    samsung:/\b(samsung|galaxy s ?25)\b/,restaurant:/\bballe balle\b/,lms:/\blms\b/,
    aims:/\baims\b/,erp:/\berp\b/,hackfinity:/\bhack ?finity\b/,kenova:/\bk net\b/,
    aquarius:/\baquarius\b/,nuage:/\bnu ?age\b/,venues:/\bvenue booking\b/,
    fees:/\bfee management\b/,resumepro:/\bresume pro\b/,invitation:/\bwedding invitation\b/
  })[c.id]?.test(q))
  if(named || alias) return project(named || alias,/\b(how|details|more|challenge|architecture|stack|technical)\b/.test(q))
  if(previous?.length && /\b(it|that one|that project|tell me more$|more details|first|second|third|built with)\b/.test(q)
    && !/\b(education|other|experience|contact)\b/.test(q)){
    const item=previous[/\bsecond\b/.test(q)?1:/\bthird\b/.test(q)?2:0]
    if(item)return project(item,true)
  }
  if(/\b(resume|cv)\b/.test(q))return reply('resume','You can download my résumé here. It covers my work, projects and education.',{action:'resume'})
  if(/\b(github|linked ?in|leet ?code)\b/.test(q)){
    const network=q.includes('github')?'GitHub':q.includes('linked')?'LinkedIn':'LeetCode'
    return reply('social','Here’s my '+network+' profile.',{action:network})
  }
  if(/\b(why hire|why should .* hire|strengths|good fit|stand out)\b/.test(q))
    return reply('hire','I work across the stack. For Kenova, I designed the database and the screens students use to apply for services. At Palindrome Labs, I’ve built a chatbot, a document summarizer and a search agent.',{projects:cards.slice(0,1)})
  if(/\b(email|e mail|contact|reach|hire|hiring|available|availability|connect|touch|recruit|freelance opportunities)\b/.test(q))
    return reply('contact','You can reach me at '+email+' to discuss a role or project.',{action:'email'})
  if(/\b(certificates?|certifications?|credentials?|awards?|recognition|achievements?|hackathons?|nvidia|infosys|coursera|manthan)\b/.test(q)){
    const certs=achievements.filter(a=>a.endsWith(' · Certificate')).map(a=>a.replace(' · Certificate',''))
    const awards=achievements.filter(a=>!a.endsWith(' · Certificate'))
    const onlyAwards=/\b(awards?|hackathons?|manthan)\b/.test(q)
    const both=/\b(achievements?|recognition)\b/.test(q)
    return reply(onlyAwards?'awards':'certificates',[!onlyAwards && 'My certificates include '+certs.join(' and ')+'.',
      (onlyAwards||both) && 'My competition results include '+awards.join(' and ')+'.'].filter(Boolean).join(' '),{action:'recognition'})
  }
  const role=roles.find(r=>contains(q,normalize(r.title).split(' ')[0]))
  if(role)return reply(['current','kodnest','infotact'][roles.indexOf(role)],role.title+' · '+role.role+' ('+role.date+'). '+role.text)
  if(/\b(education|study|studied|university|cgpa|gpa|degree|qualification|graduat\w*|college|school)\b/.test(q))return reply('education',education)
  if(/\b(where .*work|current (job|role|work)|employer|company|working now)\b/.test(q) && !q.includes('worked'))
    return reply('current','I work at '+roles[0].title+' as a freelance software developer. '+roles[0].text)
  if(/\b(worked|experience|interns?|internships?|career|job|companies|employment|work history)\b/.test(q) && !q.includes('projects'))
    return reply('experience','I’m a freelance software developer at '+roles[0].title+'. '+roles[0].text+' Before that, I interned at '+roles.slice(1).map(r=>r.title).join(' and ')+'.')
  if(/\b(where are you|where is jaydeep|location|based|city|country|where do you live|where do you come from)\b/.test(q) && !/projects?|skills?/.test(q))
    return reply('location','I’m based in Gadag, Karnataka, India.')
  if(/\b(what can you do|technologies|skills?|languages?|tech stack|expertise|speciali[sz]\w*)\b/.test(q) && !q.includes('project'))
    return reply('skills','I build web apps with Python, Django, JavaScript, React and MySQL. For AI tools, I use Agno and LangChain to work with language models and search documents.')
  if(q.includes('artificial intelligence') && q.includes('project'))
    return group(cards.filter(c=>c.category==='AI'),'ai')
  const matches=cards.filter(c=>c.stack.some(t=>contains(q,normalize(t)))||
    contains(q,normalize(c.category)))
  if(matches.length && q.includes('how many'))return reply('stack','I found '+matches.length+' matching projects in my portfolio.',{projects:matches.slice(0,3)})
  if(matches.length)return group(matches,contains(q,'ai')?'ai':'stack')
  if(/\b(how many projects|number of projects)\b/.test(q))
    return reply('projects','My portfolio includes '+cards.length+' projects. Here are a few to explore.',{projects:cards.slice(0,3)})
  if(/\b(chatbots?|llms?|agents?|generative ai|artificial intelligence)\b/.test(q))
    return reply('current',roles[0].text,{projects:cards.filter(c=>c.category==='AI').slice(0,2)})
  const specific=skills.filter(s=>s && contains(q,normalize(s)))
  if(specific.length)return reply('skill','I list '+specific.join(' and ')+' among my skills. You can explore related work in the Skills section.',{action:'skills'})
  const keywords=q.split(' ').filter(t=>t.length>=4 && !/^(what|when|your|have|does|that|with|jaydeep|tell|about|which|some|show|project|projects|work|works|built|build|explain|please|give|more|yourself|portfolio|could|would|best|featured|there|hello|make|made|doing|know|introduce|many)$/.test(t))
  const related=cards.filter(c=>keywords.some(t=>contains(normalize(c.summary),t)))
  if(related.length)return group(related,'stack')
  if(/\b(projects?|built|build|portfolio|work|apps?|case studies)\b/.test(q)){
    return group(cards,'projects')
  }
  if(/\b(thank|thanks)\b/.test(q))return reply('thanks','You’re welcome! Feel free to ask about another project.')
  return reply('fallback','I couldn’t find that in my portfolio. Try a project name, ask about my experience, or email me directly.',{action:'email'})
}
