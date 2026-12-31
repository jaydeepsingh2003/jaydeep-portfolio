// Load only the requested audio. Late events from a previous reply are ignored.
export function createReplyAudio(status, offline, makeAudio=src=>new Audio(src)){
  let current
  function stop(){
    if(!current)return
    const {audio,button}=current
    current=null
    audio.pause()
    button.textContent='Listen'
    button.ariaPressed='false'
  }
  async function toggle(id,button){
    const same=current?.button===button
    stop()
    if(same)return
    const src=offline?.querySelector('[data-clip="'+id+'"]')?.src || '/replies/'+id+'.m4a'
    const audio=makeAudio(src)
    current={audio,button}
    button.textContent='Stop'
    button.ariaPressed='true'
    audio.onended=()=>{if(current?.audio===audio)stop()}
    try {
      await audio.play()
    } catch(error){
      if(current?.audio!==audio)return
      stop()
      status(error.name==='NotAllowedError'?'Tap Listen to hear the reply.':'Audio unavailable. You can read the reply above.')
    }
  }
  return {stop,toggle}
}
