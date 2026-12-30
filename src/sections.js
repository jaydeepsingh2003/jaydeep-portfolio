import { initMotion } from './motion.js'
import { initDepth } from './depth.js'
import { initGallery } from './gallery.js'
import { initTools } from './tools.js'
import { initCalendar } from './calendar.js'

export function initSections(){
  initMotion()
  initTools(initGallery())
  initCalendar()
  initDepth()
}
