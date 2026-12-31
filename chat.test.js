import test from 'node:test'
import { statSync } from 'node:fs'
import { captions } from './src/captions.js'
import assert from 'node:assert/strict'
import { answerQuestion } from './src/answers.js'
import { createSpeech } from './src/speech.js'
import { projects } from './content/projects.js'

const data={
  cards:projects,roles:[{title:'Palindrome Labs',text:'I build APIs.'},{title:'Kodnest'},{title:'Infotact'}],
  skills:['Python','Agno'],education:'Computer science',email:'me@example.org',
  achievements:['Algorithms · Infosys Springboard · Certificate','Hack Karnataka · Google · Finalist']
}
test('portfolio questions, speech spellings and follow-ups',()=>{
  const ask=(q,prev)=>answerQuestion(q,data,prev)
  assert.equal(ask('Introduce yourself').clip,'intro')
  assert.match(ask('Where have you worked?').text,/Kodnest/)
  assert.equal(ask('How can I reach you?').action,'email')
  assert.match(ask('What certificates do you have?').text,/Infosys/)
  assert.equal(ask('Tell me about Career Flow').projects[0].id,'careerflow')
  const ai=ask('Show me your A.I. projects')
  assert.ok(ai.projects.length>1 && ai.projects.every(c=>c.category==='AI'))
  assert.match(ask('Explain the second one',ai.projects).text,/NestJS/)
  assert.match(ask('How many Python projects?').text,/3 matching/)
  assert.match(ask('How did you build Kenova?').text,/Django/)
  assert.equal(ask('Can I get your résumé?').action,'resume')
  assert.match(ask('What is the weather today?').text,/couldn’t find/)
})

function setup(){
  const state={questions:[],messages:[]}
  const host={
    isSecureContext:true,
    SpeechRecognition:class {
      start(){state.mic=this;this.onstart()}
      stop(){this.onend()}
      abort(){this.onerror({error:'aborted'});this.onend()}
    },
  }
  state.speech=createSpeech({
    status:text=>state.messages.push(text),
    listening:value=>{state.active=value},transcript:text=>{state.transcript=text},
    submit:q=>state.questions.push(q)
  },host)
  return state
}
const result=(words,isFinal)=>({results:[{0:{transcript:words},isFinal}]})
test('only final speech is submitted, once',()=>{
  const s=setup()
  s.speech.listen()
  s.mic.onresult(result('What',false))
  assert.equal(s.transcript,'What')
  assert.equal(s.questions.length,0)
  s.mic.onresult(result('What are your skills?',true))
  s.mic.onresult(result('duplicate',true))
  assert.deepEqual(s.questions,['What are your skills?'])
  assert.equal(s.active,false)
})
test('cancel and denial leave no pending question',()=>{
  const s=setup()
  s.speech.listen()
  s.speech.listen()
  s.mic.onresult(result('late',true))
  s.speech.listen()
  s.mic.onerror({error:'not-allowed'})
  s.mic.onend()
  assert.match(s.messages.at(-1),/access is off/)
  assert.equal(s.active,false)
  assert.deepEqual(s.questions,[])
  assert.equal(createSpeech({},{}).canListen,false)
})

test('every prepared topic has timed captions and a video',()=>{
  for(const [id,cues] of Object.entries(captions)){
    assert.ok(statSync('public/replies/'+id+'.mp4').size>1000,id)
    assert.equal(cues[0][0],0)
    cues.forEach(([start,line],i)=>{
      assert.ok(line && (!i || start>cues[i-1][0]),id)
    })
  }
})

test('voice replies use the right topic for every project and common question',()=>{
  for(const project of projects){
    assert.equal(answerQuestion('Tell me about '+project.name,data).clip,project.id,project.name)
    assert.ok(Object.hasOwn(captions,project.id))
  }
  for(const [question,id] of Object.entries({
    'Who are you?':'intro','Hi Jaydeep':'intro','What are your skills?':'skills',
    'Where have you worked?':'experience','Show me your AI projects':'ai',
    'How can I reach you?':'contact','What is your CGPA?':'education',
    'Tell me about internships':'experience','What is your current role?':'current',
    'What awards have you won?':'awards','What are your certifications?':'certificates',
    'Tell me about Samsung':'samsung','How about the weather?':'fallback',
    'Show me your projects':'projects','What did you do at Infotact?':'infotact'
  }))assert.equal(answerQuestion(question,data).clip,id,question)
})

test('portrait switches sources, resets playback and ignores stale intro captions',async()=>{
  const {createPortrait}=await import('./src/portrait.js')
  const track={track:{}}
  const intro={poster:'portrait.webp',src:'intro.mp4',querySelector:()=>({cloneNode:()=>track})}
  const video={
    paused:true,currentTime:0,duration:12,
    append(node){assert.equal(node,track)},
    addEventListener(){},
    async play(){this.paused=false},
    pause(){this.paused=true}
  }
  const caption={}
  const stage={
    style:{setProperty(){}},classList:{toggle(){}},
    querySelector(selector){return {video,'.portrait-caption':caption}[selector]||{}}
  }
  const portrait=createPortrait({querySelector:()=>stage},intro,()=>{})
  assert.equal(video.src,intro.src)
  assert.equal(video.poster,intro.poster)
  await portrait.play()
  assert.equal(video.paused,false)
  video.currentTime=1
  track.track.activeCues=[{text:'Hi'}]
  track.track.oncuechange()
  assert.equal(caption.textContent,'Hi')
  video.currentTime=4
  portrait.pause()
  assert.equal(video.currentTime,4)
  portrait.show('skills')
  assert.ok(video.paused)
  assert.equal(video.src,'/replies/skills.mp4')
  assert.equal(track.track.mode,'disabled')
  assert.equal(video.currentTime,0)
  assert.equal(caption.textContent,'')
  video.currentTime=0.3
  track.track.oncuechange()
  assert.match(caption.textContent,/web apps/)
  portrait.show('../../unknown')
  assert.equal(video.src,'/replies/fallback.mp4')
  portrait.show('intro')
  assert.equal(video.src,intro.src)
  assert.equal(track.track.mode,'hidden')
})
