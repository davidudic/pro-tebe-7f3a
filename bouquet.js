import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// Keep the surprise out of static link previews.
document.body.insertAdjacentHTML('afterbegin', `<main>
<header><small>Všechno nejlepší k svátku</small><h1>Natálko</h1></header>
<section><canvas width="1200" height="1500" role="img" aria-label="Kytice rudých růží s motýlem, tažením ji můžeš otáčet všemi směry"></canvas></section>
<footer><button id="read"><svg viewBox="0 0 24 24"><rect x="1" y="4" width="22" height="16" rx="3"/><path d="m2 6 10 8 10-8"/></svg>Otevřít dopis</button></footer>
</main>
<dialog aria-labelledby="salutation">
<button aria-label="Zavřít dopis"><svg viewBox="0 0 24 24"><path d="M5 5L19 19M5 19L19 5"/></svg></button>
<h2 id="salutation">Milá Natálko,</h2>
<p>všechno nejlepší k svátku!</p>
<p>Když Ti teď nemůžu dát kytku osobně, posílám Ti ji aspoň takhle. Snad Ti tyhle růže udělají radost a vykouzlí Ti úsměv na tváři.</p>
<p>Už se těším, až se uvidíme :)</p>
<b>♡</b>
</dialog>
`)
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
 const turntable=group(),root=group(turntable),bunch=group(root)
 const key=new T.DirectionalLight(0xffe6d7,2.7)
 key.position.set(-4,7,5)
 const rim=new T.DirectionalLight(0xff9183,4)
 rim.position.set(3,3,-4)
 scene.add(key,rim,new T.HemisphereLight(0xffeffa,0xffbbcd,1.1))
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.52})
 // Simulate velvet on the curved rims, with dark occlusion at the base.
 const velvet=new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,
  vertexShader:`
   varying vec3 N,P,C;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    P=p.xyz; N=normalMatrix*normal; C=color;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 N,P,C;
   void main(){
    vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
    vec3 eye=normalize(-P);
    vec3 light=normalize(vec3(-.6,.8,.55));
    float diffuse=max(0.,dot(n,light));
    float rim=max(0.,dot(n,normalize(vec3(.8,.52,-.5))));
    float fuzz=pow(1.-clamp(dot(n,eye),0.,1.),3.);
    vec3 rgb=C*(.52+.87*diffuse+.64*rim);
    rgb+=vec3(.55,.085,.081)*sqrt(C.r)*fuzz*(.32+diffuse+rim);
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
   }`
 })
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
  for(let i=0;i<23;i++){
   const t=i/22,theta=i*2.39996,spread=2.08-1.11*sqrt(t)
   parts.push(patch(30,16,(u,v)=>{
    const s=2*u-1,edge=s*s
    // Each petal occupies a separate radial layer at every shared height.
    const rank=(i+1+.29*s-.43*edge)/23
    const top=.54-.15*t-.36*t*t-.32*edge+.031*sin(4*s+i)+.013*sin(9*s+2*i)
    const y=-.52+v*(top+.52)
    const a=theta+s*spread+.58*(.52-y)
    const cup=smooth((y+.53)/(.87-.46*rank))
    const fold=smooth((y-.37+.53*rank)/.21)
    const radius=(.014+.91*rank)*(.19+.76*cup)+(.025+.14*rank)*fold
    const c=mix('#19000b',pale?'#dd0b3f':'#b20022',v**3*(.55+.35*t)*(1-.66*edge))
    c.lerp(col(pale?'#ff6484':'#ff2745'),v**16*(.21+.32*t)*(1-.58*edge))
    return [radius*sin(a),y,radius*cos(a),c]
   }))
  }
  return mergeGeometries(parts)
 }
 const models=[flower(false),flower(true)],buds=[],stems=[],greens=[]
 for(const [count,radius,height,tilt,size] of [[1,0,2.39,.12,.88],[6,1.06,2,.74,.85],[10,1.87,1.2,1.10,.84],[10,2.01,.845,1.42,.51]]){
  for(let j=0;j<count;j++){
   const a=tau*j/count+(size<.6?.27*1.87+PI/10:.27*radius),x=radius*sin(a),z=radius*cos(a),y=height+(size<.6 ? .02 : .075)*cos(7*a)
   const pivot=group(bunch);pivot.position.set(x,y,z);pivot.rotation.y=a
   const head=group(pivot);head.rotation.x=tilt
   const base=mesh(head,new T.SphereGeometry(.15,12,8),new T.MeshStandardMaterial({color:0x381122}))
   base.position.y=-.48; base.scale.y=.8
   const bloom=mesh(head,models[(j+count)%3===1?1:0],velvet);bloom.rotation.y=a*3
   buds.push({pivot,head,base,bloom,x,y,z,size,tilt,delay:.14+radius*.24+.09*cos(a*2)+(size<.6?.12:0)})
   stems.push(patch(8,10,(u,v)=>{
    const r=(v-.22)/.78
    const neck=.52*smooth((v-.68)/.32)
    return [x*r-neck*sin(a)*sin(tilt)+.03*sin(tau*u),-2.69+(y+2.69)*v-neck*cos(tilt),z*r-neck*cos(a)*sin(tilt)+.03*cos(tau*u),col('#264332')]
   }))
   if(count===10&&size>.6)for(let k=0;k<2;k++){
    const angle=a+(k-.5)*.23
    greens.push(patch(10,16,(u,v)=>{
     const w=(2*u-1)*.107*sin(PI*v),r=1.48+v*(1.09-k*.054)
     return [r*sin(angle)+w*cos(angle),.21+v*(.16+.08*k)+.08*sin(v*PI)-Math.abs(w)*.55,r*cos(angle)-w*sin(angle),mix('#083526','#48805e',v*.68+(u===.5?.38:0))]
    },.45,.9))
   }
  }
 }
 // Ease the outer petals into the available space between adjacent heads.
 // Half-spaces are convex, so the separation holds throughout opening too.
 for(const b of buds){
  const inv=b.pivot.quaternion.clone().multiply(b.head.quaternion).multiply(b.bloom.quaternion).invert()
  const planes=buds.filter(n=>n!==b).map(n=>{
   const offset=n.pivot.position.clone().sub(b.pivot.position)
   return offset.applyQuaternion(inv).multiplyScalar((b.size+n.size)/offset.lengthSq())
  }).filter(n=>n.length()>.78)
  const g=b.bloom.geometry=b.bloom.geometry.clone(),pos=g.attributes.position
  const point=new T.Vector3()
  for(let i=0;i<pos.count;i++){
   point.fromBufferAttribute(pos,i)
   let limit=0
   for(const normal of planes)limit=Math.max(limit,point.dot(normal))
   if(limit>.82){
    point.multiplyScalar((.82+.17*Math.tanh((limit-.82)/.17))/limit)
    pos.setXYZ(i,point.x,point.y,point.z)
   }
  }
  g.computeVertexNormals()
 }
 const stalk=mesh(bunch,stems),foliage=mesh(bunch,greens)
 const wrap=group(root);wrap.position.y=-1.85
 const sheets=[]
 for(let i=0;i<9;i++){
  const g=patch(40,74,(u,v)=>{
   const s=2*u-1,a=(i+.64*s)*tau/9+.39*(1-v)
   const fold=.065*sin(5*PI*u+i)+.029*cos(12*PI*u)
   const r=.26+2.34*v+.20*sin(PI*v)+fold*(.4+.34*v)+.075*s*v
   const h=v*(2.64-.095*Math.abs(s)+.048*sin(4*PI*u+i))
   const c=mix('#090710','#472134',.12+.36*v+fold*2)
   return [sin(a)*r,h,cos(a)*r,c.lerp(col('#ffcb84'),smooth((v-.98)*50))]
  },1.1,1.38)
  sheets.push(mesh(wrap,g))
 }
 const tail=mesh(wrap,patch(140,12,(u,v)=>{
  const a=u*tau,r=.26+v*(.41+.082*cos(a*14))
  return [r*sin(a),-v*(.91+.095*cos(9*a)),r*cos(a),mix('#0c0710','#3d1a2b',v)]
 },2,.7))
 const ribbon=group(wrap)
 mesh(ribbon,new T.TorusGeometry(.31,.098,12,60),new T.MeshStandardMaterial({color:0xcb883c,metalness:.25})).rotation.x=PI/2
 for(const sign of [-1,1]){
  mesh(ribbon,patch(40,8,(u,v)=>{
   const a=tau*u,w=v-.5
   return [sign*(.49-(.49+.18*w)*cos(a)),.29*sin(a)+.11*(1-cos(a))+w*.19*sin(a),.6+.16*cos(a)+w*.11,mix('#700017','#fb2149',sin(PI*v))]
  },1,.15))
  mesh(ribbon,patch(9,28,(u,v)=>[sign*(.58*v+.13*sin(v*7)+.26*(u-.5)),-v*(.88+.12*u),.72+.08*sin(9*v)+v*.26,mix('#650011','#d80b2d',sin(PI*u))],.15,.66))
 }
 const knot=mesh(ribbon,new T.SphereGeometry(.158,16,12),new T.MeshStandardMaterial({color:0xf3b568}))
 knot.position.set(0,0,.73)
 const spray=[]
 for(let j=0;j<10;j++){
  const a=tau*(j+.5)/10+.27*1.87
  for(let i=0;i<7;i++){
   const r=2.44+.04*sin(i*8+j),b=a+.196+.022*cos(i*7+j),y=.50+.062*sin(i*3+j)
   spray.push(patch(7,5,(u,v)=>{
    const d=.044*sin(v*PI)
    return [r*sin(b)+d*sin(u*tau),y+.043*cos(v*PI),r*cos(b)+d*cos(u*tau),col('#ffd48a')]
   },.04,.04))
   spray.push(patch(4,2,(u,v)=>[(r-.56+.56*v)*sin(b)+.009*sin(tau*u),.24+v*(y-.24),(r-.56+.56*v)*cos(b)+.009*cos(tau*u),col('#5b3325')]))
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
   const c=mix('#ffd79a','#bd0537',v)
   c.lerp(col('#170e1b'),smooth((v-.78)*6))
   if(v>.89&&sin(40*u)>.55)c.set('#ffdc99')
   return [sign*r*cos(a),k*r*sin(a),.045*sin(u*PI),c]
  },.3,.32))
 }
 const points=new T.BufferGeometry(),dots=[]
 for(let i=0;i<130;i++)dots.push(Math.random()*10-5,Math.random()*9-4.5,Math.random()*6-4)
 points.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 const stars=new T.Points(points,new T.PointsMaterial({color:0xffdcbe,size:.028,transparent:true,opacity:.76}))
 scene.add(stars)
 let distance
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
  distance=Math.max(14.1,11.65/camera.aspect)
 }
 new ResizeObserver(resize).observe(canvas);resize()
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 const target=new T.Quaternion(),delta=new T.Quaternion(),axis=new T.Vector3()
 let sway=1,drag=null,flight=-20,time=0,manual=false
 canvas.onpointerdown=e=>{
  if(drag)return
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,length:0}
 }
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y,len=Math.hypot(dx,dy)
  if(!len)return
  drag.length+=len
  drag.x=e.clientX;drag.y=e.clientY
  // Rotate about the screen axis perpendicular to the swipe, even after a flip.
  axis.set(dy,dx,0).normalize().applyQuaternion(camera.quaternion)
  delta.setFromAxisAngle(axis,len*4.8/Math.min(canvas.clientWidth,canvas.clientHeight))
  target.premultiply(delta).normalize()
  manual=true
 }
 canvas.onpointerup=e=>{
  if(e.pointerId!==drag?.id)return
  if(drag.length<6)flight=time
  drag=null
 }
 canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=null
 renderer.compile(scene,camera)
 const start=performance.now()
 function animate(now){
  const t=time=quiet?8:(now-start)/1000
  turntable.quaternion.slerp(target,drag ? .58 : .22)
  const rise=smooth(t/2.5)
  sway+=((manual ? .14 : 1)-sway)*.045
  root.rotation.y=.34*sway*sin(t*.58)-.68*(1-smooth(t/4.5))
  root.rotation.z=.034*sin(.83*t)
  root.position.y=-.32*(1-rise)+.05*sin(t*1.42)
  root.scale.setScalar(.8+.2*rise)
  // Grow as a single arrangement from the tie. Each bloom opens on its stem.
  const grow=smooth((t-.18)/2.38)
  bunch.position.y=-1.85*(1-grow)
  bunch.scale.setScalar(Math.max(.001,grow))
  foliage.scale.setScalar(.67+.07*smooth((t-1.3)/1.35))
  for(const b of buds){
   const f=.72+.28*smooth((t-b.delay)/1.8)
   b.bloom.scale.setScalar(b.size*f)
   b.bloom.position.y=-.52*b.size*(1-f)
  }
  sheets.forEach((s,i)=>{
   const k=smooth((t-.12*(1+cos(tau*i/9)))/2.18)
   s.visible=k>0
   s.scale.set(k,k,k)
   s.rotation.y=(1-k)*.41
  })
  tail.scale.setScalar(Math.max(.001,smooth(t/1.88)))
  ribbon.scale.setScalar(Math.max(.001,smooth((t-1.85)/1.35)))
  stars.rotation.y=t*.045
  const angle=.42+.10*sway*sin(.58*t)+.26*(1-smooth(t/4))
  const d=distance*(1.05-.05*smooth(t/4)+.14*(1-sway))
  camera.position.set(0,d*sin(angle),d*cos(angle));camera.lookAt(0,.15,0)
  // Fly in front of the bouquet, alternating between long arcs and short hovers.
  const age=t-2.55,phase=age*.74-.36
  const side=-cos(phase+.19*sin(phase*2))
  const flutter=sin(age*14+.72*sin(3*age))
  const lift=sin(phase)**2
  const hop=sin(PI*clamp((t-flight)/1.45))
  const z=3.45+.23*sin(phase*2)
  const scale=(d-z)/d
  const x=1.98*side+.12*sin(2.6*age)
  const y=1.57+1.04*lift+.23*sin(2.9*age)+.17*sin(phase*3)+.33*hop
  butterfly.position.set(x*scale,y*scale,z-d).applyQuaternion(camera.quaternion).add(camera.position)
  butterfly.scale.setScalar(Math.max(.001,scale*.91*smooth(age/.92)))
  butterfly.quaternion.copy(camera.quaternion)
  butterfly.rotateZ(-.91*sin(phase)+.17*sin(3*age))
  butterfly.rotateX(-.39+.22*sin(age*2.7))
  butterfly.rotateY(.32*cos(phase))
  wings.forEach(({wing,sign})=>wing.rotation.y=sign*(.57+.59*flutter))
  renderer.render(scene,camera)
  requestAnimationFrame(animate)
 }
 requestAnimationFrame(animate)
}
