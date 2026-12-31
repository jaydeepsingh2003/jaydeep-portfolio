// Ignore callbacks after cancellation, even if the browser delivers late results.
export function createSpeech({status, listening, transcript, submit}, host=window) {
  const Recognition=host.SpeechRecognition || host.webkitSpeechRecognition
  const canListen=Boolean(Recognition && host.isSecureContext)
  let recognition, timer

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

  return {listen,stop,canListen}
}
