// Small orthographic scenes. Canvas draws the projected geometry without
// requiring a graphics driver or network access in the standalone version.
import rows from '../content/land.json'

const tau = 2 * Math.PI
const deg = Math.PI / 180

function gradient(ctx, x1, y1, x2, y2, colors) {
  const g = ctx.createLinearGradient(x1, y1, x2, y2)
  colors.forEach((color,i) => g.addColorStop(i / (colors.length - 1),color))
  return g
}

function shape(ctx, path, fill, stroke, width = 1) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(path) }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path) }
}

function polygon(points) {
  const p = new Path2D()
  for (const [x,y] of points) p.lineTo(x,y)
  p.closePath()
  return p
}

function circle(x,y,r) {
  const p = new Path2D()
  p.arc(x,y,r,0,tau)
  return p
}

function shadow(ctx, y, w, h, opacity = .24) {
  ctx.save()
  ctx.translate(0,y)
  ctx.scale(w,h)
  const g = ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(36,21,24,' + opacity + ')')
  g.addColorStop(1,'rgba(46,24,25,0)')
  shape(ctx,circle(0,0,1),g)
  ctx.restore()
}

// Each row describes contiguous stretches of land at one latitude.
// Convert to Cartesian positions once. Rotate in 3D and cull the back hemisphere.
function sphere(lat,lon) {
  const r = Math.cos(lat * deg)
  return [r*Math.sin(lon*deg), -Math.sin(lat*deg), r*Math.cos(lon*deg)]
}
const dots = []
for (const [lat,n,...runs] of rows) {
  for (let i=0;i<runs.length;i+=2) {
    for (let j=runs[i];j<runs[i+1];j++) dots.push(sphere(lat,j*360/n-180))
  }
}
const gadag = sphere(15.43,75.63)

function globe(ctx, progress, pointer) {
  const angle = (71+progress*100+pointer*22)*deg
  const c = Math.cos(angle), s = Math.sin(angle)
  const radius = 125
  const tilt = 13*deg
  const t = Math.cos(tilt), u = Math.sin(tilt)
  const project = ([x,y,z]) => {
    const depth = x*s+z*c
    return [radius*(x*c-z*s),radius*(y*t+depth*u),depth*t-y*u]
  }
  shadow(ctx,144,101,17,.23)
  ctx.translate(0,-6)
  ctx.rotate(-.19)
  const surface = ctx.createRadialGradient(-47,-53,12,-31,-36,171)
  for (const [f,color] of [[0,'#fff'],[.48,'#f2f2f0'],[.72,'#dededb'],[.91,'#b9b9b9'],[1,'#fbfafa']]) surface.addColorStop(f,color)
  shape(ctx,circle(0,0,radius),surface,'#34303528',.75)
  // Longitude and latitude lines follow the same projection as the marker.
  const lines = new Path2D()
  for (let i=0;i<17;i++) {
    let start = true
    for(let j=0;j<=90;j++) {
      const p = i<12 ? sphere(-90+2*j,i*30) : sphere(30*(i-14),j*4)
      const [x,y,z]=project(p)
      if(z<0) { start=true; continue }
      if(start) lines.moveTo(x,y)
      else lines.lineTo(x,y)
      start=false
    }
  }
  shape(ctx,lines,null,'#18171f25',.65)
  const points = new Path2D()
  for(const point of dots) {
    const [x,y,z] = project(point)
    if (z<.01) continue
    const size = .65+z*.92
    points.moveTo(x+size,y)
    points.arc(x,y,size,0,tau)
  }
  shape(ctx,points,gradient(ctx,-110,-95,75,112,['#66646b','#303036','#171418']))
  const [x,y,z] = project(gadag)
  if (z>0) {
    shape(ctx,circle(x,y,14),'#e6092233','#db102580',1.2)
    shape(ctx,circle(x,y,7.2),'#db0a1a','white',2.4)
  }
  ctx.rotate(-.16)
  const orbit = new Path2D()
  orbit.ellipse(0,0,167,39,0,-.75,Math.PI+.75)
  shape(ctx,orbit,null,'#ca0d22b5',1.1)
  const phase = 2.65-progress*1.85-pointer*.45
  const ox=167*Math.cos(phase), oy=39*Math.sin(phase)
  shape(ctx,circle(ox,oy,6.3),gradient(ctx,ox-3,oy-5,ox+2,oy+6,['#ff7d76','#ed1927','#920516']))
}

const surfaces = [
  ['#fbfbfc','#cccbd0','#a8a7ac','#dededf','#fafafa','#a19fa5','#d5d4d6'],
  ['#5a5960','#303036','#101014','#43444c','#696973','#15151b','#37373c'],
  ['#ff4748','#d3081e','#8f0219','#ff4257','#ff848b','#b2001a','#e7132a']
]

// Draw the bevels and faces of three separated rounded plates in depth order.
function stack(ctx, progress, pointer, selected) {
  const azimuth = .70 + progress*.83 + pointer*.25
  const pitch = .54 + progress*.13
  const separation = 53 + Math.min(0,progress+.18)*48 + progress*6
  shadow(ctx,142,143,22,.28)
  const tray = new Path2D()
  tray.roundRect(-97,-97,194,194,22)
  for (let i=0;i<3;i++){
    const y = (1-i)*separation - (selected===2-i ? 7 : 0)
    const a = azimuth + (i-1)*progress*.24
    const cos = Math.cos(a), sin = Math.sin(a)
    const colors = surfaces[i]
    const edge = gradient(ctx,-133,0,133,0,colors.slice(2))
    const top = gradient(ctx,-60,y-78,32,y+57,colors.slice(0,2))
    const shine = gradient(ctx,-125,0,125,0,['#ffffff32','#ffffffc9','#ffffff19','#fffffff0','#fff3'])
    const face=new Path2D()
    face.addPath(tray,new DOMMatrix([cos, sin*pitch, -sin, cos*pitch, 0, y-7]))
    ctx.save()
    ctx.translate(0,14)
    ctx.shadowColor = '#27182742'
    ctx.shadowBlur = 11
    ctx.shadowOffsetY = 10
    shape(ctx,face,colors[2])
    ctx.shadowColor='transparent'
    for (let n=0;n<14;n++){
      shape(ctx,face,edge)
      ctx.translate(0,-1)
    }
    ctx.restore()
    shape(ctx,face,top,shine,1.6)
    ctx.save()
    ctx.clip(face)
    if (i<2) shadow(ctx,y-27,146,97,.67)
    else {
      ctx.transform(cos,sin*pitch,-sin,cos*pitch,0,y-7)
      const rim=new Path2D()
      rim.roundRect(-90,-90,180,180,18)
      shape(ctx,rim,null,'#ffffff42',1)
      ctx.lineCap='round'
      ctx.lineJoin='round'
      const code = new Path2D('M-31 -27 -56 0 -31 27 M31 -27 56 0 31 27 M11 -38 -11 38')
      ctx.translate(0,3)
      shape(ctx,code,null,'#92041c',12)
      ctx.translate(0,-4)
      shape(ctx,code,null,'#fff9f6',12)
    }
    ctx.restore()
  }
}

// A milled silver edge, enamel insert and ten separately lit star facets.
function medal(ctx, progress, pointer) {
  const a=progress*1.54+pointer*.49-.12
  const shear=Math.sin(a)
  const width=Math.cos(a)
  shadow(ctx,147,88,13,.2)
  ctx.translate(0,-32)
  ctx.rotate(.14+progress*.25)
  for (const side of [-1,1]){
    ctx.save()
    ctx.scale(side,1)
    const ribbon=polygon([[4,56],[73,41],[108,161],[60,141],[36,178]])
    shape(ctx,ribbon,gradient(ctx,51,75,29,163,['#660215','#e4071d','#ff4050','#c30a1c']))
    shape(ctx,polygon([[32,70],[45,70],[78,148],[72,146]]),'#ffb0a080')
    ctx.restore()
  }
  const edge=gradient(ctx,0,-109,0,109,['#9d9994','#f9faf8','#66656a','#dcdadc','#636267','#fdfbf6','#787779'])
  const coin=circle(0,0,109)
  ctx.save()
  ctx.scale(width,1)
  const shift=20*shear/width
  for (let j=0;j<=20;j++){
    ctx.save()
    ctx.translate(shift*(j/20-.5),0)
    shape(ctx,coin,edge)
    ctx.restore()
  }
  ctx.translate(shift/2,0)
  const silver=gradient(ctx,-75,-80,90,95,['#8c8d91','#fff','#a7a8ae','#ffffff','#73747b','#ededee','#aaa9a6'])
  shape(ctx,coin,silver,'#85858c')
  shape(ctx,circle(0,0,103),null,'#ffffffcc',1.3)
  shape(ctx,circle(0,0,90),edge,'#87848a',1.1)
  shape(ctx,circle(0,0,86),gradient(ctx,-80+shear*80,-60,30,78,['#faf9f6','#dedde0','#fdfaf6','#b4b3b8']),'#fffffee6',1.5)
  for(let j=0;j<84;j++){
    ctx.rotate(tau/84)
    ctx.fillStyle='#34343b70'
    ctx.fillRect(-.7,94,1.4,6)
    ctx.fillStyle='#ffffffc9'
    ctx.fillRect(.7,94,1.1,6)
  }
  const points=Array.from({length:10},(_,j)=>{
    const r = j%2 ? 34:70
    return [r*Math.sin(tau*j/10),-r*Math.cos(tau*j/10)]
  })
  ctx.save()
  ctx.shadowColor='#45171f55'
  ctx.shadowBlur=7
  ctx.shadowOffsetY=7
  shape(ctx,polygon(points),'#800117','#90031a',5)
  ctx.restore()
  const tip=[shear*23,-3]
  for(let i=0;i<10;i++){
    const intensity = Math.cos(i*.628+shear+1.25)*11
    const brightness= (i%2 ? 54:39)+intensity
    shape(ctx,polygon([points[i],points[(i+1)%10],tip]),'hsl(354 91% '+brightness+'%)','#d8091d',.5)
  }
  ctx.restore()
}

const scenes = {globe,stack,medal}
export function objectRenderer(canvas) {
  const ctx=canvas.getContext('2d')
  const draw=scenes[canvas.dataset.object]
  return (progress, pointer, selected) => {
    const scale=canvas.width/360
    ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2)
    ctx.clearRect(-180,-162,360,324)
    draw(ctx, progress, pointer, selected)
  }
}
