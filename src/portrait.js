import { captions } from './captions.js'

// One player serves the original introduction and the prepared, captioned replies.
// Only trusted topic IDs can select a video. Visitor text never becomes a media URL.
export function createPortrait(dialog, intro, status) {
  const stage=dialog.querySelector('.chat-portrait')
  const video=stage.querySelector('video')
  const toggle=stage.querySelector('button')
  const caption=stage.querySelector('.portrait-caption')
  const badge=stage.querySelector('.portrait-badge')
  const offline=dialog.ownerDocument?.querySelector('#offline-clips')?.content
  const track=intro.querySelector('track').cloneNode()
  video.poster=intro.poster
  video.append(track)
  let revision=0, clip

  function sync(){
    const playing=!video.paused && !video.ended
    const topic=clip==='intro'?'introduction':'AI reply'
    toggle.ariaLabel=(playing?'Pause ':video.ended?'Replay ':'Play ')+topic
    stage.classList.toggle('speaking',playing)
    stage.style.setProperty('--played',String(video.currentTime/video.duration || 0))
    if(!video.currentTime || video.ended)caption.textContent=''
    else if(clip==='intro')caption.textContent=track.track.activeCues?.[0]?.text || ''
    else caption.textContent=captions[clip].findLast(([time])=>time<=video.currentTime)?.[1] || ''
  }
  track.track.oncuechange=sync
  for(const event of ['playing','pause','timeupdate','ended'])video.addEventListener(event,sync)
  function stop(){
    revision++
    video.pause()
    if(video.currentTime)video.currentTime=0
    sync()
  }
  async function play(){
    const current=++revision
    status('')
    try {
      await video.play()
    } catch (error) {
      if(revision===current)status(error.name==='NotAllowedError'
        ? 'Tap play to hear the reply.'
        : 'Video unavailable. Read the answer below or tap play to retry.')
    }
  }
  function show(id){
    stop()
    if(id===clip)return
    clip=id==='intro' || Object.hasOwn(captions,id)?id:'fallback'
    const original=clip==='intro'
    badge.textContent=original?'Recorded intro':'AI avatar'
    video.ariaLabel=original?'Jaydeep’s recorded introduction':'AI video summary using Jaydeep’s cloned voice'
    video.src=original?intro.src:(offline?.querySelector('[data-clip="'+clip+'"]')?.src || '/replies/'+clip+'.mp4')
    track.track.mode=original?'hidden':'disabled'
    sync()
  }
  show('intro')
  return {play,stop,show,toggle,paused:()=>video.paused,pause:()=>video.pause()}
}
