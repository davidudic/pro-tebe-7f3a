import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const canvas=document.querySelector('canvas')
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
if(!gl){
 canvas.style.cssText='height:96%;width:auto;max-width:98%;object-fit:contain'
 const script=document.createElement('script')
 script.src='fallback.js'
 document.body.append(script)
}else run()
function run(){
 const dialog=document.querySelector('dialog')
 document.querySelector('#read').onclick=()=>dialog.showModal()
 dialog.onclick=e=>{if(e.target.closest('button')||e.target===dialog&&!dialog.matches(':hover'))dialog.close()}
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.1,80)
 const {sin,cos,PI,sqrt}=Math,tau=PI*2
 const clamp=t=>Math.max(0,Math.min(1,t))
 const smooth=t=>clamp(t)**2*(3-2*clamp(t))
 const group=(parent=scene)=>{const g=new T.Group();parent.add(g);return g}
 const root=group(),bunch=group(root)
 const key=new T.DirectionalLight(0xfff1ee,3.2)
 key.position.set(-4,7,5)
 const rim=new T.DirectionalLight(0xffbbdc,3.8)
 rim.position.set(3,3,-4)
 scene.add(key,rim,new T.HemisphereLight(0xfffaff,0xffbbdd,1.85))
 const atlas=document.createElement('canvas');atlas.width=atlas.height=512
 const ctx=atlas.getContext('2d')
 ctx.fillStyle='#999';ctx.fillRect(0,0,512,512)
 ctx.font='bold 22px monospace';ctx.fillStyle='white'
 for(let i=0;i<32;i++)for(let j=0;j<24;j++)ctx.fillText('01*+/#<3{}@x'[Math.floor(Math.random()*12)],16*i,21.333*j+18)
 const texture=new T.CanvasTexture(atlas)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 const material=new T.MeshStandardMaterial({map:texture,vertexColors:true,side:T.DoubleSide,roughness:.65})
 const col=s=>new T.Color(s)
 const mix=(a,b,t)=>col(a).lerp(col(b),clamp(t))
 function patch(nx,ny,fn,us=1,vs=1){
  const pos=[],rgb=[],uv=[],idx=[]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=i/nx,v=j/ny,[x,y,z,c]=fn(u,v)
   pos.push(x,y,z);rgb.push(c.r,c.g,c.b);uv.push(u*us,v*vs)
   const k=i+j*(nx+1)
   if(i*j)idx.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
  }
  const g=new T.BufferGeometry()
  for(const [name,data,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setIndex(idx);g.computeVertexNormals();return g
 }
 function mesh(parent,g,m=material){
  const obj=new T.Mesh(Array.isArray(g)?mergeGeometries(g):g,m)
  parent.add(obj);return obj
 }
 function flower(pale){
  const parts=[]
  for(let i=0;i<26;i++){
   const t=i/25,theta=i*2.39996,spread=2.3-1.42*t
   parts.push(patch(18,10,(u,v)=>{
    const s=2*u-1,a=theta+s*spread*(.54+.46*v)+.45*(1-v)
    const curl=v**5,edge=s*s
    const radius=(.065+.73*t)*(.32+.68*sin(v*1.63))*(1-.37*edge+.16*s)+curl*(.06+.21*t)*(1-.55*edge)
    const y=-.52+v*(1.12-.32*t-.26*edge+.043*sin(5*a+i))-.15*curl*t+.013*sin(a*7)*curl
    const c=mix('#49001d',pale?'#ff386c':'#ef002f',v**2*.96+t*.22)
    c.lerp(col(pale?'#fff3eb':'#ff679b'),v**10*(.69+.28*t))
    return [radius*sin(a),y,radius*cos(a),c]
   },.38+.58*t,.58))
  }
  return mergeGeometries(parts)
 }
 const models=[flower(false),flower(true)],buds=[],stems=[],greens=[]
 for(const [count,radius,height,tilt,size] of [[1,0,2.39,.12,.88],[6,1.06,2,.77,.81],[10,1.87,1.2,1.18,.78]]){
  for(let j=0;j<count;j++){
   const a=tau*j/count+.27*radius,x=radius*sin(a),z=radius*cos(a),y=height+.075*cos(7*a)
   const pivot=group(bunch);pivot.position.set(x,y,z);pivot.rotation.y=a
   const head=group(pivot);head.rotation.x=tilt
   const bloom=mesh(head,models[(j+count)%3===1?1:0]);bloom.rotation.y=a*3
   buds.push({pivot,head,bloom,x,y,z,size,tilt,delay:.65+radius*.59+j*.076})
   stems.push(patch(8,10,(u,v)=>{
    const r=(v-.22)/.78
    return [x*r+.042*sin(tau*u),-2.69+(y+2.69)*v,z*r+.042*cos(tau*u),col('#538650')]
   }))
   if(count===10)for(let k=0;k<2;k++){
    const angle=a+.3+k*.11
    greens.push(patch(10,16,(u,v)=>{
     const w=(2*u-1)*.34*sin(PI*v),r=1.28+v*(1.23-k*.25)
     return [r*sin(angle)+w*cos(angle),.19+v*(.87+.65*k)+.21*sin(v*PI)-Math.abs(w)*.55,r*cos(angle)-w*sin(angle),mix('#083526','#79b477',v*.68+(u===.5?.38:0))]
    },.45,.9))
   }
  }
 }
 const stalk=mesh(bunch,stems),foliage=mesh(bunch,greens)
 const wrap=group(root);wrap.position.y=-1.85
 const sheets=[]
 for(let i=0;i<9;i++){
  const g=patch(36,36,(u,v)=>{
   const s=2*u-1,a=(i+.64*s)*tau/9+.39*(1-v)
   const fold=.065*sin(5*PI*u+i)+.029*cos(12*PI*u)
   const r=.26+1.93*v+fold*(.4+v)+.15*s*v
   const h=v*(2.83-.36*Math.abs(s)+.095*sin(4*PI*u+i))
   const c=mix('#a53255','#ff96af',.22+.56*v+fold*2)
   return [sin(a)*r,h,cos(a)*r,c.lerp(col('#ffede0'),smooth((v-.97)*33))]
  },1.1,1.38)
  sheets.push(mesh(wrap,g))
 }
 const tail=mesh(wrap,patch(140,12,(u,v)=>{
  const a=u*tau,r=.26+v*(.41+.082*cos(a*14))
  return [r*sin(a),-v*(.91+.095*cos(9*a)),r*cos(a),mix('#a52d58','#ffafc5',v)]
 },2,.7))
 const ribbon=group(wrap)
 mesh(ribbon,new T.TorusGeometry(.31,.098,12,60),new T.MeshStandardMaterial({color:0xffc7ba,metalness:.25})).rotation.x=PI/2
 for(const sign of [-1,1]){
  mesh(ribbon,patch(40,8,(u,v)=>{
   const a=tau*u,w=v-.5
   return [sign*(.49-(.49+.18*w)*cos(a)),.29*sin(a)+.11*(1-cos(a))+w*.19*sin(a),.6+.16*cos(a)+w*.11,mix('#eb1244','#ffe5dd',v)]
  },1,.15))
  mesh(ribbon,patch(9,28,(u,v)=>[sign*(.58*v+.13*sin(v*7)+.26*(u-.5)),-v*(.88+.12*u),.72+.08*sin(9*v)+v*.26,mix('#cd144a','#ffb4c0',u)],.15,.66))
 }
 const knot=mesh(ribbon,new T.SphereGeometry(.158,16,12),new T.MeshStandardMaterial({color:0xff9cae}))
 knot.position.set(0,0,.73)
 const spray=[]
 for(let j=0;j<10;j++){
  const a=tau*(j+.5)/10+.27*1.87
  for(let i=0;i<7;i++){
   const r=2.24+.19*sin(i*8+j),b=a+.076*cos(i*7+j),y=1.09+.22*sin(i*3+j)
   spray.push(patch(7,5,(u,v)=>{
    const d=.044*sin(v*PI)
    return [r*sin(b)+d*sin(u*tau),y+.043*cos(v*PI),r*cos(b)+d*cos(u*tau),col('#fff6de')]
   },.04,.04))
   spray.push(patch(4,2,(u,v)=>[(r-.19+.19*v)*sin(b)+.009*sin(tau*u),.47+v*(y-.47),(r-.19+.19*v)*cos(b)+.009*cos(tau*u),col('#97a657')]))
  }
 }
 mesh(foliage,spray)
 const butterfly=group(scene),wings=[]
 const body=mesh(butterfly,new T.SphereGeometry(.038),new T.MeshStandardMaterial({color:0x20243c}))
 body.scale.y=5
 for(const sign of [-1,1]){
  const wing=group(butterfly);wings.push({wing,sign})
  for(const k of [1,-1])mesh(wing,patch(30,12,(u,v)=>{
   const a=u*PI/2,r=v*(.25+.46*sin(PI*u)**.52)*(k>0?1:.72)
   const c=mix('#9fffff','#0084ff',v)
   c.lerp(col('#071a58'),smooth((v-.78)*6))
   if(v>.89&&sin(40*u)>.55)c.set('#e5faff')
   return [sign*r*cos(a),k*r*sin(a),.045*sin(u*PI),c]
  },.3,.32))
 }
 const points=new T.BufferGeometry(),dots=[]
 for(let i=0;i<130;i++)dots.push(Math.random()*10-5,Math.random()*9-4.5,Math.random()*6-4)
 points.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 const stars=new T.Points(points,new T.PointsMaterial({color:0xffdcbe,size:.021,transparent:true,opacity:.76}))
 scene.add(stars)
 let distance
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
  distance=Math.max(13.45,11.1/camera.aspect)
 }
 new ResizeObserver(resize).observe(canvas);resize()
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 let yaw=0,target=0,drag=null,flight=-20,time=0
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,target]}
 canvas.onpointermove=e=>{if(drag)target=drag[1]+(e.clientX-drag[0])*.014}
 canvas.onpointerup=e=>{if(drag&&Math.abs(e.clientX-drag[0])<6)flight=time;drag=null}
 canvas.onpointercancel=()=>drag=null
 renderer.compile(scene,camera)
 const start=performance.now()
 function animate(now){
  const t=time=quiet?8:(now-start)/1000
  yaw+=(target-yaw)*.12
  const p=smooth(t/1.7)
  root.rotation.y=yaw+.55*sin(t*.58)-1.9*(1-smooth(t/5))
  root.rotation.z=.048*sin(.83*t)
  root.position.y=-.85*(1-p)+.058*sin(t*1.42)
  stalk.scale.setScalar(Math.max(.001,p))
  foliage.scale.setScalar(Math.max(.001,smooth((t-1.1)/1.8)))
  for(const b of buds){
   const f=smooth((t-b.delay)/1.75)
   b.pivot.position.set(b.x*p,b.y-.71*(1-f),b.z*p)
   b.head.rotation.x=b.tilt+.045*sin(t*1.61+b.delay*7)
   b.bloom.scale.setScalar(Math.max(.001,b.size*f))
  }
  sheets.forEach((s,i)=>{
   const k=smooth((t-2.6-i*.22)/2.4)
   s.visible=k>0;s.scale.set(.16+.84*k,Math.max(k,.001),.16+.84*k);s.rotation.y=(1-k)*1.48
  })
  tail.scale.setScalar(Math.max(.001,smooth((t-2.5)/1.7)))
  ribbon.scale.setScalar(Math.max(.001,smooth((t-5.3)/1.28)))
  const fly=smooth((t-4)/3.2)-1+smooth((t-flight)/3.6)
  butterfly.position.set(-1.3+.11*sin(t*1.2)+2.7*sin(PI*fly)**2,2.57+.12*sin(2*t)+.43*sin(fly*PI)**2,1.4+1.2*sin(fly*tau))
  butterfly.scale.setScalar(Math.max(.001,smooth((t-4)/1.5)))
  butterfly.rotation.set(-.45+.12*cos(t),.27,-.55+.24*cos(1.7*t))
  wings.forEach(({wing,sign})=>wing.rotation.y=sign*(.56+.59*sin(10*t)))
  stars.rotation.y=t*.045
  const angle=.36+.126*sin(.58*t)+.23*(1-smooth(t/6))
  const d=distance*(.84+.16*smooth(t/6))
  camera.position.set(0,d*sin(angle),d*cos(angle));camera.lookAt(0,.15,0)
  renderer.render(scene,camera)
  requestAnimationFrame(animate)
 }
 requestAnimationFrame(animate)
}
