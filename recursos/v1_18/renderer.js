'use strict'
const View=(()=>{
 const S=Space,canvas=document.getElementById('scene'),g=canvas.getContext('2d')
 let W,H,scale,ex,ey,sw,sh
 const rgb=[[198,74,221],[41,225,215],[250,141,46]]
 const ink=['#ef9ff2','#d3b8ff','#ffc076']
 const bmp=document.createElement('canvas'),ctx=bmp.getContext('2d')
 const xy=a=>[W/2+S.dot(ex,a)*scale,H/2+S.dot(ey,a)*scale]
 function segment(points,color,width=1,dash=[]){
   g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash);g.beginPath()
   points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p))
   g.stroke();g.setLineDash([])
 }
 function terrain(h,tracers){
    // Separable Gaussian kernel along the projected path, cross-track
    // factor evaluated per pixel. PSF is folded into each beam.
    const buf=ctx.createImageData(sw,sh),step=W/sw
    for(const [i,l] of tracers.entries()){
       if(l.level<1e-12)continue
       const f=l.beam*scale,ax=S.dot(l.speed,ex),ay=S.dot(l.speed,ey),m=Math.hypot(ax,ay)
       const ux=m?ax/m:1,uy=m?ay/m:0
       const [xc,yc]=xy(l.center)
       const radius=Math.hypot(W,H),N=sw*3,delta=radius*2/N
       const lut=new Float32Array(N+1)
       let peak=1e-20
       for(const q of l.path){
          const p=xy(q.xyz),t=ux*(p[0]-xc)+uy*(p[1]-yc)
          const low=Math.max(0,Math.floor((t+radius-4*f)/delta))
          const high=Math.min(N,Math.ceil((t+radius+4*f)/delta))
          for(let j=low;j<=high;j++)lut[j]+=q.w*Math.exp(-.5*((j*delta-radius-t)/f)**2)
       }
       for(const a of lut)peak=Math.max(peak,a)
       const gain=Math.pow(l.level,.32)
       for(let j=0;j<sh;j++)for(let k=0;k<sw;k++){
          const x=k*step-xc,y=j*H/sh-yc,t=(-x*uy+y*ux)/f
          if(Math.abs(t)>4)continue
          const idx=(j*sw+k)*4,u=(x*ux+y*uy+radius)/delta,b=Math.floor(u)
          if(b<0||b>=N)continue
          const val=(lut[b]+(u-b)*(lut[b+1]-lut[b]))/peak*Math.exp(-.5*t*t)
          const level=Math.asinh(val*5)*.235*gain
          for(let z=0;z<3;z++)buf.data[idx+z]+=rgb[i][z]*level
          buf.data[idx+3]=255
       }
    }
    ctx.putImageData(buf,0,0)
    g.save();g.globalCompositeOperation='lighter';g.drawImage(bmp,0,0,W,H);g.restore()
 }
 function shock(h,b){
    if(!b)return
    const pos=(j,k)=>xy(S.mul(S.polar(h.pa,h.inc,j*S.rad,k*S.rad),b.R0*S.wilkin(j*S.rad)))
    for(let a=0;a<360;a+=6)segment(Array.from({length:61},(_,i)=>pos(i*2,a)),'#ff994538',1)
    for(let j=3;j<=120;j+=3)segment(Array.from({length:121},(_,i)=>pos(j,i*3)),'#ffc57444',1)
    segment([xy([0,0,0]),pos(0,0)],'#ffe3b0',1.5,[3,4])
 }
 function jets(h,phase){
    for(const sign of [-1,1]){
       const pts=Array.from({length:451},(_,i)=>xy(S.jet(h,h.period*2.5*i/450,sign,phase)))
       const color=sign===1?'#d3b8ff':'#e8a3ff'
       g.save();g.shadowBlur=15;g.shadowColor=color
       segment(pts,color,1.7)
       for(let j=0;j<20;j++){
          const t=(j+phase*8)%20/8,hole=xy(S.jet(h,t*h.period,sign,phase))
          g.fillStyle=color;g.beginPath();g.arc(...hole,2.6,0,2*Math.PI);g.fill()
       }
       g.restore()
    }
 }
 function draw(h,lines,mode,yaw,pitch,phase){
    W=canvas.clientWidth;H=canvas.clientHeight
    if(!W||!H)return
    const dpi=Math.min(2,devicePixelRatio||1)
    if(canvas.width!==Math.round(W*dpi)||canvas.height!==Math.round(H*dpi)){
       canvas.width=Math.round(W*dpi);canvas.height=Math.round(H*dpi)
    }
    g.setTransform(dpi,0,0,dpi,0,0)
    sw=Math.min(640,Math.round(W));sh=Math.round(sw*H/W)
    if(bmp.width!==sw||bmp.height!==sh){bmp.width=sw;bmp.height=sh}
    ex=[-Math.cos(yaw),0,Math.sin(yaw)]
    ey=[Math.sin(pitch)*Math.sin(yaw),-Math.cos(pitch),Math.sin(pitch)*Math.cos(yaw)]
    const b=S.bow(h)
    let extent=Math.max(...lines.map(l=>Math.hypot(...l.center)+2.5*Math.hypot(l.beam,h.v*S.K*Math.sqrt(l.variance))))
    if(mode==='bow'&&b)extent=2.65*b.R0
    if(mode==='jet')extent=2.6*h.jet*S.K*h.period
    scale=.435*Math.min(W,H)/extent
    g.fillStyle='#050c18';g.fillRect(0,0,W,H)
    for(let i=0;i<320;i++){
       const f=v=>v-Math.floor(v)
       g.fillStyle='rgba(195,219,255,'+(.13+.5*f(i*8.3656))+')'
       g.fillRect(W*f(Math.sin(i*21)*4718),H*f(Math.sin(i*791)*6371),1+i%7*.09,1+i%7*.09)
    }
    for(let i=1;i<=3;i++){
       g.strokeStyle='#4a5a793d';g.beginPath();g.arc(W/2,H/2,extent*scale*i/3,0,2*Math.PI);g.stroke()
    }
    const c=xy([0,0,0]),v=S.unit(h.pa,h.inc)
    if(mode==='gas')terrain(h,lines)
    if(mode==='bow')shock(h,b)
    if(mode==='jet')jets(h,phase)
    if(mode!=='jet'&&h.v){
       const pt=t=>xy(S.mul(v,-S.K*t*h.v))
       segment([c,pt(h.off+h.N*h.d+(h.N-1)*h.gap)],'#c3d6ff88',1.2,[3,5])
       for(let j=0;j<h.N;j++){
          const t=h.off+j*(h.d+h.gap)
          segment([pt(t),pt(t+h.d)],'#c3dcffce',1.6)
       }
       const head=xy(S.mul(v,.54*extent))
       if(Math.hypot(head[0]-c[0],head[1]-c[1])>7){
           const a=Math.atan2(head[1]-c[1],head[0]-c[0])
           segment([c,head],'#f4f8ff',1.4)
           for(const s of [-.5,.5])segment([head,[head[0]-9*Math.cos(a+s),head[1]-9*Math.sin(a+s)]],'#fff',1.5)
       }
    }
    if(mode==='gas')lines.forEach((l,i)=>{
       if(l.level<1e-12)return
       const [x,y]=xy(l.center)
       g.beginPath();g.arc(x,y,5+i,0,2*Math.PI);g.strokeStyle='#090d18';g.lineWidth=3;g.stroke()
       g.strokeStyle=ink[i];g.lineWidth=1.6;g.stroke()
    })
    g.save();g.shadowBlur=10;g.shadowColor='white';g.fillStyle='white';g.beginPath();g.arc(...c,3.6,0,2*Math.PI);g.fill();g.restore()
    const u=10**Math.floor(Math.log10(W*.21/scale))
    const size=[5,2,1].find(x=>x*u*scale<=W*.21)*u
    segment([[16,H-24],[16,H-19],[16+scale*size,H-19],[16+scale*size,H-24]],'#c6deed',1.2)
    g.font='12px system-ui';g.fillStyle='#bdd0e5';g.fillText(Number(size.toPrecision(4))+' pc',16,H-30)
    for(const [i,k] of ['E','N','Z'].entries()){
       const pt=[W-50+ex[i]*28,H-44+ey[i]*28]
       segment([[W-50,H-44],pt],ink[i],1.5)
       g.fillStyle=ink[i];g.fillText(k,pt[0]-4,pt[1]-4)
    }
 }
 return {draw}
})()
