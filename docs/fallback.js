const paper=document.querySelector('dialog'), canvas=document.querySelector('canvas'), screenCtx=canvas.getContext('2d')
document.querySelector('#read').onclick=()=>paper.showModal()
paper.onclick=e=>{if(e.target.closest('button')||e.target===paper && !paper.matches(':hover'))paper.close()}
let seed=219
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const tau=2*Math.PI
function surface(w,h){
 const c=document.createElement('canvas');c.width=w*3;c.height=h*3
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.scale(3,3);return ctx
}
function gradient(c,x,y,u,v,...colors){
 const g=c.createLinearGradient(x,y,u,v)
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function fill(c,d,color){c.fillStyle=color;c.fill(new Path2D(d))}
function line(c,d,color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))}
// Convert each painted layer to a transparent grid of monochrome characters, then tint it.
function type(c,w,h,step){
 const a=surface(w,h),pixels=c.getImageData(0,0,w*3,h*3).data
 a.textAlign='center';a.textBaseline='middle';a.font='bold '+step*1.52+'px monospace'
 for(let y=step/2;y<h;y+=step*1.17)for(let x=step/2;x<w;x+=step){
  const k=4*(Math.floor(y*3)*w*3+Math.floor(x*3))
  if(pixels[k+3]<80)continue
  const chars=pixels[k]+pixels[k+1]>330?'@M8&%#W':'+{x$=a/<*3s7#?}'
  a.fillText(chars[Math.floor(rand()*chars.length)],x,y)
 }
 a.globalCompositeOperation='source-in';a.drawImage(c.canvas,0,0,w,h)
 a.globalCompositeOperation='destination-over';a.globalAlpha=.42;a.drawImage(c.canvas,0,0,w,h)
 return a.canvas
}
function rose(light){
 const c=surface(140,140);c.translate(70,70)
 const colors=light?['#fffbef','#ffbfcf','#f15b87','#9b123e','#520826']:['#ffe2e6','#ff769d','#ed164f','#a00037','#40041f']
 let angle=rand()*tau
 for(const [r,n] of [[60,6],[48,5],[36,4],[25,4],[16,3],[9,3],[4,2]]){
  angle+=2.4
  for(let i=0;i<n;i++){
   c.save();c.rotate(angle+tau*i/n+rand()*.16);c.scale(r/60*(n<5?1.13:1),r/60*(.91+.18*rand()))
   const d='M-53 -9 Q-57 -36 -34 -49 C-16 -57 -13 -68 12 -60 Q47 -56 52 -21 Q53 9 10 21 Q-34 25 -53 -9'
   fill(c,d,gradient(c,0,-62,0,-4,...colors))
   fill(c,'M-49 -30 Q-43 -45 -30 -51 C-15 -57 -9 -69 12 -60 Q39 -56 46 -37 C26 -54 8 -40 -8 -47 Q-26 -53 -49 -30',gradient(c,-42,-37,32,-62,colors[2],colors[0],colors[1]))
   line(c,'M-46 -34 Q-40 -46 -27 -52 C-16 -58 -9 -68 12 -60 Q38 -56 46 -37',colors[0],1.7)
   c.restore()
  }
 }
 return type(c,140,140,4.05)
}
function greenery(){
 const c=surface(400,500)
 for(let i=0;i<38;i++){
  const a=(i/37-.5)*3.95,l=146+rand()*47
  c.save();c.translate(200,204);c.rotate(a);c.scale(.65+rand()*.63,l/190)
  line(c,'M0 0 Q12 -100 0 -190','#7b9567',2)
  fill(c,'M0 -190 Q-46 -143 0 -102 Q28 -123 0 -190',gradient(c,-24,-120,16,-170,'#082527','#226656','#92c499'))
  fill(c,'M0 -190 Q10 -144 0 -102 Q28 -123 0 -190','#123c36')
  line(c,'M0 -190 Q8 -133 0 -102','#c0d99c',1)
  c.restore()
 }
 for(let i=0;i<22;i++){
  c.save();c.translate(200,201);c.rotate((rand()-.5)*4.6)
  const l=140+rand()*50
  line(c,'M0 0 L0 -'+l,'#a4a977',1)
  for(let j=0;j<9;j++){
   const x=rand()*33-16,y=-l+rand()*31
   line(c,'M0 '+(y+19)+' L'+x+' '+y,'#9b926d',.9)
   c.beginPath();c.arc(x,y,1.5+rand()*2.5,0,tau);c.fillStyle='#ffefd7';c.fill()
  }
  c.restore()
 }
 return type(c,400,500,2.45)
}
function wrapping(front){
 const c=surface(400,500)
 for(const side of [1,-1]){
  c.save();c.translate(200,0);c.scale(side,1)
  if(!front){
   fill(c,'M-14 394 L-167 229 L-105 169 L-8 234 L47 457 L9 468Z',gradient(c,-142,310,25,244,'#ffc1c8','#a34262','#ed8ea0','#7e2449','#340c29'))
  }else{
   fill(c,'M-25 375 Q-58 336 -77 281 Q-9 329 50 276 L15 385 L40 465 L-37 451Z',gradient(c,-64,310,29,348,'#ffbcb9','#b25270','#722041','#e7869c','#ffcad2'))
   fill(c,'M-158 253 Q-98 297 21 326 L12 390 L-21 383Z',gradient(c,-126,323,1,279,'#ffdbcb','#f7a7b2','#ad4362','#631339'))
   line(c,'M-158 253 Q-98 297 21 326','#ffe2ce',2)
  }
  c.restore()
 }
 if(front)for(const side of [1,-1]){
  c.save();c.translate(200,382);c.scale(side,1);if(side<0)c.rotate(.18)
  const silk=gradient(c,0,0,96,0,'#a10430','#ff4473','#ffadb3','#ce0d45','#6f0026')
  fill(c,'M0 0 C45 8 20 85 91 81 L71 94 L76 108 C21 95 33 31 0 10',silk)
  fill(c,'M0 0 C67 -59 95 -42 85 -7 Q75 28 0 6',silk)
  fill(c,'M3 3 Q86 -23 81 -5 Q73 16 3 3','#710328')
  fill(c,'M-10 -10 Q6 -13 12 -7 L10 12 L-10 10Z',gradient(c,-10,0,10,0,'#97062d','#ff8b99','#c00336'))
  c.restore()
 }
 return type(c,400,500,3.7)
}
function wing(){
 const c=surface(50,65)
 fill(c,'M1 34 Q14 6 46 2 Q49 30 28 34 Q45 49 23 58 Q6 60 1 34',gradient(c,2,34,41,20,'#183095','#8cfaff','#18c2ff','#1156cb','#0d1948'))
 for(let i=0;i<5;i++)line(c,'M1 34 L'+(39-i*2)+' '+(9+i*10),'#17337388',.7)
 for(let i=0;i<4;i++)fill(c,'M'+(41-i*2)+' '+(7+i*6)+'h2v2h-2Z','white')
 return type(c,50,65,1.94)
}
const back=wrapping(false), leaves=greenery(), bow=wrapping(true), blue=wing()
const flowers=[[198,77,117,1],[118,108,124,0],[278,107,121,0],[71,180,119,1],[329,181,119,1],[200,161,146,1],[126,224,135,0],[274,224,135,0],[201,251,118,1]].map(([x,y,d,l])=>({x,y,d,img:rose(l)}))
const stars=Array.from({length:72},()=>[rand()*400,rand()*492,rand()*2.2+.65,rand()*tau])
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let start=performance.now(),flight=-10
canvas.onclick=()=>{flight=(performance.now()-start)/1000}
function frame(now){
 const t=reduced?10:(now-start)/1000,c=screenCtx
 c.setTransform(3,0,0,3,0,0);c.clearRect(0,0,400,500)
 const ease=x=>1-Math.pow(1-Math.max(0,Math.min(x,1)),3)
 c.save();c.translate(200,380);c.rotate(.013*Math.sin(t*1.1));c.translate(-200,-380)
 c.globalAlpha=ease(t*1.6);c.drawImage(back,0,0,400,500);c.drawImage(leaves,0,0,400,500)
 flowers.forEach(({x,y,d,img},i)=>{
  const p=ease((t-i*.115)/1.28)
  c.save();c.translate(x,y);c.rotate((1-p)*.67+(x-200)*.003)
  const size=d*p*(1+.012*Math.sin(1.7*t+i))
  c.drawImage(img,-size/2,-size*.46,size,size*.92);c.restore()
 })
 c.drawImage(bow,0,0,400,500);c.restore()
 for(const [x,y,s,a] of stars){
  c.globalAlpha=Math.max(0,Math.sin(t*1.8+a))*.85
  c.save();c.translate(x,y);c.scale(s,s)
  fill(c,'M0 -2 Q.1 0 1.4 0 Q0 .1 0 2 Q-.1 0 -1.4 0 Q0 -.1 0 -2','#ffe8d6');c.restore()
 }
 const f=reduced?0:Math.min(1,(t-flight)/3), enter=ease((t-1.05)/1.8)
 c.globalAlpha=enter;c.save();c.translate(99+203*(1-enter)+200*Math.sin(f*Math.PI)**2+5*Math.sin(t*1.6),65-106*(1-enter)+6*Math.cos(t*2.1)-12*Math.sin(f*tau))
 c.rotate(-.53+.15*Math.sin(t*2))
 for(const side of [1,-1]){
  c.save();c.scale(side*(.81+.24*Math.cos(t*8)),.88);c.drawImage(blue,0,-34,50,65);c.restore()
 }
 line(c,'M-7 -26 Q0 -22 0 -9 Q0 -22 7 -26','#ccd7f5',1)
 line(c,'M0 -13 L0 15','#102451',4);c.restore()
 const puff=(t-flight)/2.3
 if(puff<1){
  c.textAlign="center";c.fillStyle="#ffb5ce";c.font="15px monospace"
  for(let i=0;i<32;i++){
   const a=i*2.4,r=(80+i%7*17)*ease(puff)
   c.globalAlpha=1-puff;c.fillText("♡*+♡"[i%4],200+Math.cos(a)*r,215+Math.sin(a)*r-puff*70)
  }
 }
 if(!reduced)requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
