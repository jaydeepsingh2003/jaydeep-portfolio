export function initIntro() {
  const stage = document.querySelector('.stage')
  const video = stage.querySelector('#intro')
  const button = stage.querySelector('.play-button')
  const label = button.querySelector('textPath')
  const progress = button.querySelector('.progress circle')
  const captions = stage.querySelector('.captions')
  const fallback = stage.querySelector('.intro-error')
  const track = video.textTracks[0]
  let frame

  function showCaptions() {
    const text = track.activeCues?.[0]?.text ?? ''
    captions.textContent = text
    captions.hidden = !text || video.ended || !fallback.hidden
  }

  function updateProgress() {
    const fraction = video.duration ? video.currentTime / video.duration : 0
    progress.style.strokeDashoffset = 1 - fraction
    if (!video.paused && !video.ended) frame = requestAnimationFrame(updateProgress)
  }

  function syncControls() {
    const playing = !video.paused && !video.ended
    const started = !video.ended && (playing || video.currentTime > 0)
    const action = playing ? 'Pause' : video.ended ? 'Replay' : started ? 'Resume' : 'Play'

    stage.classList.toggle('is-playing', playing)
    stage.classList.toggle('has-started', started)
    button.setAttribute('aria-label', `${action} introduction${playing ? '' : ' with sound'}`)
    label.textContent = `${action.toUpperCase()} INTRO •\u00a0`.repeat(2)
    cancelAnimationFrame(frame)
    updateProgress()
    showCaptions()
  }

  function onError() {
    video.pause()
    fallback.hidden = false
    fallback.setAttribute('aria-label', 'Playback unavailable. Download the introduction video')
    syncControls()
  }

  button.addEventListener('click', async () => {
    if (!video.paused) return video.pause()
    if (video.error) video.load()
    if (video.ended) video.currentTime = 0
    video.muted = false
    try {
      await video.play()
    } catch (error) {
      // A quick second click or scrolling away can interrupt a pending play.
      if (error.name !== 'AbortError') onError()
    }
  })

  track.mode = 'hidden'
  track.addEventListener('cuechange', showCaptions)
  video.addEventListener('playing', () => {
    fallback.hidden = true
    syncControls()
  })
  video.addEventListener('pause', syncControls)
  video.addEventListener('ended', syncControls)
  video.addEventListener('error', onError)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause()
  })
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) video.pause()
  })
  observer.observe(stage)
  syncControls()
}
