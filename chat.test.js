import test from 'node:test'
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
  assert.ok(ask('Introduce yourself').recording)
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
    SpeechSynthesisUtterance:class {constructor(text){this.text=text}},
    speechSynthesis:{
      getVoices:()=>[],speak(line){state.line=line},cancel(){state.line.onerror()}
    },
    Audio:class {
      constructor(src){this.src=src}
      play(){state.clip=this;return Promise.resolve()}
      pause(){state.paused=true}
    }
  }
  state.speech=createSpeech({
    intro:{src:'intro.mp4'},status:text=>state.messages.push(text),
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
test('starting the mic stops playback, and intro uses the existing recording',()=>{
  const s=setup()
  const btn={textContent:'Listen'}
  s.speech.play({text:'My skills'},btn)
  assert.equal(s.line.text,'My skills')
  assert.equal(btn.textContent,'Stop')
  s.speech.listen()
  assert.equal(btn.textContent,'Listen')
  s.speech.play({recording:true},btn)
  assert.equal(s.active,false)
  assert.equal(s.clip.src,'intro.mp4')
  s.speech.stop()
  assert.ok(s.paused)
  assert.equal(btn.textContent,'Listen')
})

test('long replies advance one sentence at a time and stop on cancellation',()=>{
  const s=setup()
  const btn={textContent:'Listen'}
  s.speech.play({text:'First sentence. Second sentence. Third sentence.'},btn)
  assert.equal(s.line.text,'First sentence.')
  s.line.onstart()
  s.line.onend()
  assert.equal(s.line.text,'Second sentence.')
  s.speech.play({},btn)
  s.line.onend()
  assert.equal(s.line.text,'Second sentence.')
  assert.equal(btn.textContent,'Listen')
})
