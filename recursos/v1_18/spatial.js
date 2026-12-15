'use strict'
// Length pc, time yr, speed km/s. Coordinates east, north, away.
const Space=(()=>{
 const K=31557600/3.085677581491367e13,rad=Math.PI/180,asec=206264.806247
 const mul=(x,a)=>x.map(v=>v*a), add=(x,y)=>x.map((v,i)=>v+y[i])
 const dot=(x,y)=>x.reduce((s,v,i)=>s+v*y[i],0)
 const unit=(pa,i=0)=>[Math.sin(rad*pa)*Math.cos(rad*i),Math.cos(rad*pa)*Math.cos(rad*i),Math.sin(rad*i)]
 const polar=(pa,i,theta,phi)=>{
    const n=unit(pa,i),p=unit(pa+90),q=unit(pa,i+90)
    return add(mul(n,Math.cos(theta)),mul(add(mul(p,Math.cos(phi)),mul(q,Math.sin(phi))),Math.sin(theta)))
 }
 const config={v:55,pa:64,inc:20,n:3,d:20000,N:3,gap:5000,off:0,sigma:.65,grad:0,gpa:244,
    kO:2000,dist:3,psf:1.2,jpa:334,ji:25,cone:16,period:300,jet:6000,ambient:10,rate:8,wind:1200}
 function lag(h,tau,samples=0){
    // Age mixture of identical rectangular pulses. Subtract minimum age
    // before exponentiation so shape remains defined in the fading tail.
    const x=h.d/tau,z=-Math.expm1(-x),period=h.d+h.gap
    let mu=x<.002?h.d*(.5-x/12+x**3/720):tau-h.d/Math.expm1(x)
    let variance=x<.002?h.d**2*(1/12-x*x/240):tau**2-h.d**2*Math.exp(-x)/z**2
    const w=Array.from({length:h.N},(_,j)=>Math.exp(-j*period/tau))
    const W=w.reduce((a,b)=>a+b),j0=w.reduce((a,b,j)=>a+b*j,0)/W
    const mean=h.off+mu+period*j0
    variance+=w.reduce((a,b,j)=>a+b*((j-j0)*period)**2,0)/W
    const points=[]
    if(samples)w.forEach((a,j)=>{
        if(a/W<1e-9)return
        const M=Math.max(8,Math.ceil(samples*a/W))
        for(let i=0;i<M;i++){
            const u0=-tau*Math.log1p(-z*i/M),u1=i===M-1?h.d:-tau*Math.log1p(-z*(i+1)/M)
            const delta=u1-u0
            const avg=u0+tau-delta/Math.expm1(delta/tau)
            points.push([h.off+period*j+avg,a/W/M])
        }
    })
    return {tau,mean,variance,points,level:W*z*Math.exp(-h.off/tau)}
 }
 function tracers(h,M=0){
    const speed=mul(unit(h.pa,h.inc),-h.v*K),gradient=mul(unit(h.gpa),h.grad)
    const psf=h.psf*h.dist*1000/asec/2.35482
    const lines=[['H',1/(2.585e-13*31557600),1],['He',1/(1.533e-12*31557600),.55],['O',h.kO,.36]]
    return lines.map(([key,k,f])=>{
       const sigma=h.sigma*f,beam=Math.hypot(sigma,psf)
       const L=lag(h,k/h.n,M)
       const base=mul(gradient,sigma*sigma)
       const center=add(base,mul(speed,L.mean))
       const path=L.points.map(([a,w])=>({xyz:add(base,mul(speed,a)),w}))
       const s=Math.hypot(center[0],center[1])
       return {key,...L,sigma,beam,speed,center,s,arcsec:s*asec/(1000*h.dist),path}
    })
 }
 // Invert two sky components against the same 3 x 2 design (motion and gradient).
 function invert(lines,xy){
    const a=lines.map(l=>-K*l.mean),b=lines.map(l=>l.sigma**2)
    const aa=dot(a,a),bb=dot(b,b),ab=dot(a,b),det=aa*bb-ab*ab
    if(det<1e-10*aa*bb)return null
    const v=[],g=[]
    for(const k of [0,1]){
       const z=xy.map(p=>p[k]),az=dot(a,z),bz=dot(b,z)
       v.push((bb*az-ab*bz)/det);g.push((aa*bz-ab*az)/det)
    }
    const speed=Math.hypot(...v),pa=(Math.atan2(...v)/rad+360)%360
    return {v,g,speed,pa,amplification:Math.sqrt(aa*bb/det)}
 }
 function wilkin(theta){
    return Math.abs(theta)<1e-4?1+theta**2/5:Math.sqrt(3*(1-theta/Math.tan(theta)))/Math.abs(Math.sin(theta))
 }
 function bow(h){
    // Steady isotropic momentum balance, not a time-dependent wind solution.
    if(!h.v)return null
    const R0=Math.sqrt(h.rate*1e-5*1.98847e33/31557600*h.wind*1e5/
          (4*Math.PI*1.4*1.672621924e-24*h.ambient*(1e5*h.v)**2))/3.085677581491367e18
    return {R0,flow:R0/(K*h.v),wind:R0/(K*h.wind)}
 }
 function jet(h,age,side,phase=0){
    // Ballistic, low-speed knots in source frame. No post-launch bending.
    const dir=polar(h.jpa,h.ji,h.cone*rad,2*Math.PI*(phase-age/h.period))
    return mul(dir,side*age*h.jet*K)
 }
 // Conservative normalization: co-located, steady Gaussians must not
 // require more ions at their peaks than available in the local gas.
 function normalization(h,m,lines){
    const nu=[m.QH-.5*m.QHe,.5*m.QHe]
    const caps=lines.slice(0,2).map((l,i)=>{
        const V=(2*Math.PI)**1.5*(l.sigma*3.085677581491367e18)**3
        return V*h.n*h.n/1.2*(i?.1:1)/(l.tau*31557600*nu[i]*h.n)
    })
    const f=Math.min(1,...caps)
    return {capH:caps[0],capHe:caps[1],f,LH:f*nu[0]*lines[0].level*4.777562862669245e-13,
      LHe:f*nu[1]*lines[1].level*9.889106327462492e-13}
 }
 return {K,rad,asec,mul,add,dot,unit,polar,config,lag,tracers,invert,wilkin,bow,jet,normalization}
})()
if(typeof module!=='undefined')module.exports=Space
