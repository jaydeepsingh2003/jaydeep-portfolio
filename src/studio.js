import * as T from 'three'
import rows from '../content/land.json'

const rad = Math.PI/180
const red = 0xe00921
const make = (parent,geometry,color,shine=45) => {
  const material = color.isMaterial ? color : new T.MeshPhongMaterial({color,shininess:shine,specular:0x59535a})
  const object=new T.Mesh(geometry,material)
  parent.add(object)
  return object
}
function extrude(parent,points,depth,color,bevel=.02){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelSegments:4,bevelSize:bevel,bevelThickness:bevel})
  geo.translate(0,0,-depth/2)
  return make(parent,geo,color)
}
function ball(lat,lon,r=1) {
  const a=lon*rad,b=lat*rad
  return new T.Vector3(r*Math.sin(a)*Math.cos(b),r*Math.sin(b),r*Math.cos(a)*Math.cos(b))
}

function globe(root) {
  const earth=new T.Group()
  root.add(earth)
  root.rotation.z=.15
  const sphere=new T.SphereGeometry(1,64,48)
  make(earth,sphere,0xf3f2f1,18)
  const dots=[]
  for(const [lat,n,...runs] of rows){
    for(let i=0;i<runs.length;i+=2)for(let j=runs[i];j<runs[i+1];j++){
      dots.push(ball(lat,j*360/n-180,1.003))
    }
  }
  const points=new T.InstancedMesh(new T.CircleGeometry(.013,8),new T.MeshBasicMaterial({color:0x272832}),dots.length)
  const point=new T.Object3D()
  dots.forEach((v,i)=>{
    point.position.copy(v)
    point.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v.clone().normalize())
    point.updateMatrix()
    points.setMatrixAt(i,point.matrix)
  })
  earth.add(points)
  const grid=new T.LineBasicMaterial({color:0x676573,transparent:true,opacity:.2})
  for(let i=-6;i<=5;i++){
    const coords=Array.from({length:121},(_,j)=>i<0?ball(j*3,i*30,1.001):ball(i*30-60,j*3,1.001))
    earth.add(new T.Line(new T.BufferGeometry().setFromPoints(coords),grid))
  }
  const mark=new T.Group()
  mark.position.copy(ball(15.43,75.63,1.015))
  mark.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),mark.position.clone().normalize())
  earth.add(mark)
  const scarlet=new T.MeshBasicMaterial({color:red})
  make(mark,new T.CircleGeometry(.11,40),0xffffff)
  make(mark,new T.TorusGeometry(.12,.008,8,48),scarlet)
  make(mark,new T.SphereGeometry(.073,24,16),red).position.z=.04
  const orbit=new T.Group()
  orbit.rotation.set(1.29,0,.19,'ZXY')
  root.add(orbit)
  make(orbit,new T.TorusGeometry(1.32,.006,8,150),scarlet)
  const satellite=make(orbit,new T.SphereGeometry(.05,24,12),red)
   make(root,new T.SphereGeometry(1.07,48,32),new T.ShaderMaterial({
    side:T.BackSide,transparent:true,depthWrite:false,
    vertexShader:'varying float edge;void main(){edge=abs((normalMatrix*normal).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float edge;void main(){gl_FragColor=vec4(.86,.27,.32,smoothstep(0.,.37,edge)*.23);}'
  }))
  return (t,x)=>{
    earth.rotation.set(.19,-1.24-t*1.8-x*.56,0,'XYZ')
    const a=3.55+t*3+x*.6
    satellite.position.set(1.32*Math.cos(a),1.32*Math.sin(a),0)
  }
}

function stack(root) {
  const shape=new T.Shape()
  shape.moveTo(-.64,-.83)
  for(let i=0;i<4;i++){
    const a=(i-1)*Math.PI/2
    shape.absarc([.64,.64,-.64,-.64][i],[-.64,.64,.64,-.64][i],.19,a,a+Math.PI/2)
  }
  shape.closePath()
  const body=new T.ExtrudeGeometry(shape,{depth:.092,bevelThickness:.044,bevelSize:.044,bevelSegments:6})
  body.translate(0,0,-.046)
  const layers=[red,0x252531,0xbcbec9].map((c,i)=>{
    const layer=make(root,body,c,65)
    const sides=make(layer,new T.BoxGeometry(.75,.032,.022),0xf8f7f6)
    sides.position.set(0,-.88,0)
    if(i===0){
      const shape=[[-.13,.29],[-.03,.29],[.21,0],[-.03,-.29],[-.13,-.29],[.11,0]]
      for(const side of [-1,1]){
        const bracket=extrude(layer,shape,.012,0xffffff,.008)
        bracket.rotation.z=side>0?0:Math.PI
        bracket.position.set(.39*side,0,.105)
      }
      const slash=make(layer,new T.BoxGeometry(.072,.73,.018),0xffffff)
      slash.rotation.z=-.32
      slash.position.z=.105
    }
    return layer
  })
  return (t,x,selected)=>{
    root.rotation.set(-.99+t*.55,0,-.68+x*.4+t*.67)
    layers.forEach((layer,i)=>{
      layer.position.z=(1-i)*(.49+t*.25)
      layer.position.x=selected===i ? .11 : 0
      layer.rotation.z=(1-i)*(.08+x*.18+t*.56)
    })
  }
}
function medal(root) {
  for(const s of [-1,1]){
    const tail=extrude(root,[[-.29,.4],[.29,.4],[.29,-.55],[0,-.33],[-.29,-.55]],.032,red)
    tail.position.set(s*.41,-.64,-.16)
    tail.rotation.z=s*.33
  }
  const disk=make(root,new T.CylinderGeometry(.93,.93,.15,96),0xb1b2bb)
  disk.rotation.x=Math.PI/2
  disk.position.y=.22
  for (const [radius,width,c] of [[.915,.043,0xdadbe0],[.75,.022,0xffffff],[.695,.022,0x858596]]){
    make(root,new T.TorusGeometry(radius,width,12,96),c).position.set(0,.22,.074)
  }
  const face=make(root,new T.CylinderGeometry(.69,.69,.04,80),0xf9f8f2)
  face.position.set(0,.22,.08)
  face.rotation.x=Math.PI/2
  const edges=new T.InstancedMesh(new T.BoxGeometry(.023,.09,.036),new T.MeshPhongMaterial({color:0xe1e1e8}),84)
  const tick=new T.Object3D()
  for(let i=0;i<84;i++){
    const a=i*Math.PI/42
    tick.position.set(-.838*Math.sin(a),.22+.838*Math.cos(a),.08)
    tick.rotation.z=a
    tick.updateMatrix()
    edges.setMatrixAt(i,tick.matrix)
  }
  root.add(edges)
  const star=extrude(root,Array.from({length:10},(_,i)=>{
    const a=i*Math.PI/5,r=i%2 ? .29 : .53
    return [r*Math.sin(a),r*Math.cos(a)]
  }),.075,red,.033)
  star.position.set(0,.22,.16)
  return (t,x)=>root.rotation.set(-.13+t*.44,-.29+t*2.1+x*.8,-.11+t*.24)
}

// One shared GPU context. Each visible canvas keeps its last frame between inputs.
export function createStudio() {
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!context) return
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const camera=new T.OrthographicCamera(-1.48,1.48,1.332,-1.332,.1,30)
  camera.position.z=6
  const scene=new T.Scene()
  scene.add(new T.HemisphereLight(0xfffaff,0xe8e4ed,1.46))
  for(const [x,y,z,c,w] of [[-3,6,4,0xfffaf2,2.23],[3,-2,2,0xe4e8ff,.57],[1,4,-2,0xffeded,2.5]]){
    const light=new T.DirectionalLight(c,w)
    light.position.set(x,y,z)
    scene.add(light)
  }
  const models={}
  const low=navigator.hardwareConcurrency<=4 || (navigator.deviceMemory||8)<=4
  if(!low) enableLens(renderer)
  return {
    draw(target,t,x,selected) {
      if(context.isContextLost())return false
      const kind=target.dataset.object
      if(!models[kind]){
        const group=new T.Group()
        models[kind]={group,update:({globe,medal,stack})[kind](group)}
      }
      const {group,update}=models[kind]
      const width=Math.min(low?420:800,target.width)
      if(canvas.width!==width || canvas.height!==Math.round(width*.9)) renderer.setSize(width,Math.round(width*.9),false)
      scene.add(group)
      update(t,x,selected)
      renderer.render(scene,camera)
      scene.remove(group)
      const dest=target.getContext('2d')
      dest.resetTransform()
      dest.clearRect(0,0,target.width,target.height)
      dest.drawImage(canvas,0,0,target.width,target.height)
      target.dataset.render='webgl'
      return true
    }
  }
}

// Refract only the photo layer, leaving type legible and hit targets stationary.
// A single reusable lens follows the active photograph on pointer devices.
function enableLens(renderer){
  const quad = new T.Scene()
  const camera = new T.OrthographicCamera(-1,1,1,-1,0,2)
  const uniforms={
    photo:{value:null},cursor:{value:new T.Vector2()},crop:{value:new T.Vector2()},aspect:{value:1}
  }
  const shader=new T.ShaderMaterial({
    uniforms,transparent:true,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D photo;
      uniform vec2 cursor;
      uniform vec2 crop;
      uniform float aspect;
      void main(){
        vec2 d=v-cursor;
        float r=length(d*vec2(aspect,1.));
        float falloff=1.-smoothstep(0.,.47,r);
        vec2 uv=(v-.5-d*falloff*.29)*crop+.5;
        vec3 color=texture2D(photo,uv).rgb;
        color.r=texture2D(photo,uv-d*.018*falloff).r;
        color.b=texture2D(photo,uv+d*.018*falloff).b;
        gl_FragColor=vec4(color,falloff*.85);
      }`
  })
  quad.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
  const lens=document.createElement('canvas')
  lens.className='lens'
  const ctx=lens.getContext('2d')
  let active,frame
  const fine=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
  for(const image of document.querySelectorAll('.plate img')){
    const card=image.closest('.work')
    card.addEventListener('pointermove',e=>{
      if(!fine.matches || !image.naturalWidth || !card.classList.contains('tracking') || image.closest('.fees'))return
      const cover=image.parentElement
      const r=cover.getBoundingClientRect()
      if(!r.width||!r.height)return
      uniforms.cursor.value.set((e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height)
      if(active!==image){
        active=image
        uniforms.photo.value?.dispose()
        uniforms.photo.value=new T.Texture(image)
        uniforms.photo.value.needsUpdate=true
        const aspect=uniforms.aspect.value=cover.clientWidth/cover.clientHeight
        const ratio=aspect/(image.naturalWidth/image.naturalHeight)
        uniforms.crop.value.set(Math.min(1,ratio)*.85,Math.min(1,1/ratio)*.85)
        lens.width=Math.min(768,cover.clientWidth)
        lens.height=Math.round(lens.width/aspect)
        cover.append(lens)
      }
      if(!frame)frame=requestAnimationFrame(()=>{
        frame=null
        if(!fine.matches||renderer.getContext().isContextLost())return
        if(renderer.domElement.width!==lens.width || renderer.domElement.height!==lens.height)
          renderer.setSize(lens.width,lens.height,false)
        renderer.render(quad,camera)
        ctx.clearRect(0,0,lens.width,lens.height)
        ctx.drawImage(renderer.domElement,0,0)
      })
    })
  }
}
