// One active input or playback at a time. Ignore callbacks after cancellation.
export function createSpeech({intro, status, listening, transcript, submit}, host=window) {
  const Recognition=host.SpeechRecognition || host.webkitSpeechRecognition
  const synth=host.speechSynthesis
  const canSpeak=Boolean(synth && host.SpeechSynthesisUtterance)
  const canListen=Boolean(Recognition && host.isSecureContext)
  let recognition, playback, timer

  function endInput(){
    clearTimeout(timer)
    const active=recognition
    recognition=null
    listening(false)
    return active
  }
  function stop(){
    if(recognition){
      const input=endInput()
      try { input.abort() } catch { /* Input has already ended. */ }
    }
    if(playback){
      const active=playback
      playback=null
      clearTimeout(active.timeout)
      active.cancel()
      active.button.textContent=active.label
      active.button.ariaPressed="false"
    }
    status('')
  }
  function listen(){
    if(recognition)return stop()
    stop()
    if(!canListen)return
    try {
      const mic=new Recognition()
      recognition=mic
      mic.lang='en-IN'
      mic.continuous=false
      mic.interimResults=true
      listening(true)
      status('Starting microphone…')
      mic.onstart=()=>{if(recognition===mic)status('Listening… Tap the mic to cancel.')}
      mic.onresult=event=>{
        if(recognition!==mic)return
        const results=Array.from(event.results)
        const words=results.map(r=>r[0].transcript.trim()).join(' ').trim().slice(0,280)
        if(!words)return
        transcript(words)
        if(!results.every(r=>r.isFinal))return
        const input=endInput()
        try { input.stop() } catch { /* Some browsers have already ended input. */ }
        submit(words)
      }
      mic.onerror=event=>{
        if(recognition!==mic)return
        endInput()
        const messages={
          'not-allowed':'Microphone access is off. Allow it in site settings or type below.',
          'service-not-allowed':'Voice input is blocked in this browser. Please type below.',
          'no-speech':'No speech detected. Tap the mic to retry or type below.',
          'audio-capture':'Microphone unavailable. Check the device or type below.',
          network:'Voice input needs a connection. You can still type below.'
        }
        status(messages[event.error]||'Voice input unavailable. Please type below.')
      }
      mic.onend=()=>{
        if(recognition!==mic)return
        endInput()
        status('I didn’t catch that. Try again or type below.')
      }
      timer=setTimeout(()=>{
        if(recognition!==mic)return
        stop()
        status('Microphone timed out. Tap to try again.')
      },30000)
      mic.start()
    } catch {
      endInput()
      status('Couldn’t start the microphone. You can type instead.')
    }
  }

  function play(answer,button){
    const same=playback?.button===button
    stop()
    if(same)return
    const active={button,label:button.textContent,cancel:()=>{}}
    playback=active
    button.textContent='Stop'
    button.ariaPressed='true'
    const finish=(message='')=>{
      if(playback!==active)return
      clearTimeout(active.timeout)
      playback=null
      button.textContent=active.label
      button.ariaPressed='false'
      status(message)
    }
    const failed=()=>finish('Audio unavailable. Try the play button or read the reply above.')
    function watchStart(){
      active.timeout=setTimeout(()=>{
        if(playback!==active)return
        failed()
        active.cancel()
      },10000)
    }
    try {
      if(answer.recording){
        const clip=new host.Audio(intro.src)
        active.cancel=()=>clip.pause()
        clip.onended=()=>finish()
        clip.onerror=failed
        watchStart()
        clip.play().then(()=>clearTimeout(active.timeout),failed)
      }else if(canSpeak){
        const voices=synth.getVoices()
        const voice=voices.find(v=>v.lang==='en-IN')||voices.find(v=>v.lang.startsWith('en'))
        const sentences=answer.text.split(/(?<=[.!?])\s+/)
        active.cancel=()=>synth.cancel()
        function next(){
          if(playback!==active)return
          clearTimeout(active.timeout)
          if(!sentences.length)return finish()
          const line=new host.SpeechSynthesisUtterance(sentences.shift())
          if(voice)line.voice=voice
          line.lang=voice?.lang||'en-IN'
          line.onstart=()=>clearTimeout(active.timeout)
          line.onend=next
          line.onerror=failed
          watchStart()
          try { synth.speak(line) } catch { failed() }
        }
        next()
      }else failed()
    }catch{failed()}
  }
  return {listen,play,stop,canListen,canSpeak}
}
