import test from 'node:test'
import { readFileSync, readdirSync } from 'node:fs'
import { createReplyAudio } from './src/reply-audio.js'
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

const clips=readdirSync('public/replies')
test('the assistant is audio-only and the homepage keeps its intro',()=>{
  const html=readFileSync('index.html','utf8')
  const chat=html.split('<dialog id="chat"')[1].split('</dialog>')[0]
  assert.doesNotMatch(chat,/<video|chat-portrait|Watch AI reply/)
  assert.match(html,/<video[^>]*id="intro"/)
  assert.ok(clips.includes('intro.m4a'))
  for(const file of clips){
    assert.match(file,/\.m4a$/)
    const media=readFileSync('public/replies/'+file)
    assert.ok(media.includes('soun') && !media.includes('vide'),file)
  }
})

test('voice replies use the right topic for every project and common question',()=>{
  for(const project of projects){
    assert.equal(answerQuestion('Tell me about '+project.name,data).clip,project.id,project.name)
    assert.ok(clips.includes(project.id+'.m4a'))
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

test('audio replies stop on a second tap or a new answer',async()=>{
  const tracks=[]
  const player=createReplyAudio(assert.fail,null,src=>{
    const audio={src,play(){this.playing=true},pause(){this.playing=false}}
    tracks.push(audio)
    return audio
  })
  const a={},b={}
  await player.toggle('skills',a)
  assert.equal(tracks[0].src,'/replies/skills.m4a')
  assert.equal(a.textContent,'Stop')
  await player.toggle('intro',b)
  assert.equal(tracks[0].playing,false)
  tracks[0].onended()
  assert.equal(tracks[1].playing,true)
  await player.toggle('intro',b)
  assert.equal(tracks[1].playing,false)
  assert.equal(b.textContent,'Listen')
})
