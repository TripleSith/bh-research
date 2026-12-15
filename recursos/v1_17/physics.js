'use strict'
// CGS, except times in public functions (Julian yr), radii (pc), speeds (km/s).
const Physics=(()=>{
 const yr=31557600,pc=3.085677581491367e18,c=2.99792458e10,mp=1.672621924e-24,Ms=1.98847e33
 const width=R=>2*R*pc/c/yr
 const span=h=>h.N*h.d+(h.N-1)*h.gap
 const one=x=>-Math.expm1(-x)
 // Integral of 1-exp(-s/tau), from 0 to length. Guard short exposures.
 function riseArea(length,tau){
    const x=length/tau
    return x<1e-3?length*x*(.5+x*(-1/6+x*(1/24-x/120))):length-tau*one(x)
 }
 // t relative to pulse onset. Exact average of a rectangular pulse passed
 // through a normalized exponential and then a uniform delay in [0,W].
 function pulse(t,d,tau,W){
    if(t<=0)return 0
    if(!W)return tau?one(Math.min(t,d)/tau)*Math.exp(-Math.max(0,t-d)/tau):Number(t<d)
    const a=Math.max(0,t-W), b=Math.min(t,d),len=Math.max(0,b-a)
    if(!tau)return len/W
    let area=one(a/tau)*len+Math.exp(-a/tau)*riseArea(len,tau)
    if(t>d){
       const u=Math.max(0,t-d-W),v=Math.min(t-d,W)
       area+=one(d/tau)*Math.exp(-u/tau)*tau*one(v/tau)
    }
    return area/W
 }
 // Ages are measured since the final shutdown, with negative ages allowed.
 function history(h,age,tau,W){
    let r=0
    for(let j=0;j<h.N;j++)r+=pulse(h.d+age+j*(h.d+h.gap),h.d,tau,W)
    return Math.min(1,r)
 }
 function capacity(m,h,age,gas){
    const A=gas.atom,W=width(gas.R)
    const th=1/(gas.ne*A.H.alpha*yr),the=1/(gas.ne*A.He.alpha*yr)
    const rh=history(h,age,th,W),re=history(h,age,the,W)
    return {th,the,rh,re,H:rh*A.H.epsilon*m.QH/1e36,He:re*A.He.epsilon*m.QHe/1e36,q:m.QHe/m.QH}
 }
 function requirements(a,b){
    const h=a.H?a.H/b.H:0,e=a.type==='det'?a.He/b.He:0
    return {h,e,min:Math.max(h+b.q*e,e),limit:a.type!=='det'?a.He/b.He:null}
 }
 function signal(m,h,age,gas,part){
    const {cover,y,dust,albedo,Rd}=part
    if([cover,y,dust,albedo].some(x=>x<0||x>1)||cover+dust>1+1e-12)throw RangeError('intercepción')
    const b=capacity(m,h,age,gas),echo=history(h,age,0,width(Rd))
    return {...b,HeLine:b.He*cover*y,HLine:b.H*cover*(1-b.q*y),
        IR:dust*(1-albedo)*m.L*echo,opt:dust*albedo*m.opt*echo,echo,
        direct:history(h,age,0,0)*m.L}
 }
 // Necessary upper age for a single line given a fixed history and full uptake.
 // After W the geometrically averaged response is a pure exponential.
 function latestHe(m,h,gas,target){
    const W=width(gas.R)
    const b=capacity(m,h,W,gas)
    if(b.He>=target)return W+b.the*Math.log(b.He/target)
    if(!W)return null
    // After final shutdown and before W there may be a delayed maximum.
    // If instantaneous response at shutdown fails, all earlier maxima of
    // identical pulses fail too. Otherwise use exact piecewise extrema.
    const p=history(h,0,b.the,0)
    if(p*m.QHe*gas.atom.He.epsilon/1e36<target)return null
    const edges=[0,W]
    for(let j=0;j<h.N;j++){
        const off=W-j*(h.d+h.gap),on=off-h.d
        if(off>0&&off<W)edges.push(off)
        if(on>0)edges.push(on)
    }
    edges.sort((a,b)=>a-b)
    let right=W
    const line=t=>capacity(m,h,t,gas).He
    const grad=t=>p*Math.exp(-t/b.the)-history(h,t-W,b.the,0)
    for(let i=edges.length-2;i>=0;i--){
        let left=edges[i]
        if(grad(left)>0&&grad(right)<0){
            let a=left,bx=right
            for(let k=0;k<50;k++){const u=(a+bx)/2;if(grad(u)>0)a=u;else bx=u}
            left=(a+bx)/2
        }
        if(line(left)>=target){
            for(let k=0;k<50;k++){const u=(left+right)/2;if(line(u)>=target)left=u;else right=u}
            return left
        }
        right=edges[i]
    }
    return null
 }
 // Thin radiative shell with adiabatic interior. State [R,v,Ehot,Erad].
 const beta=(125/(154*Math.PI))**.2
 function inverseShell(R,v,n,mu=1.4){
    const t=.6*R*pc/(v*1e5)
    return {yr:t/yr,P:n*mu*mp*(R*pc/beta)**5/t**3}
 }
 function shell(h,age,P,n,mu=1.4,step=.04){
    const rho=mu*mp*n,k=4*Math.PI*rho/3,t=(span(h)+age)*yr
    if(t<=0)return {R:0,v:0,E:0,loss:0,Ek:0,mass:0,input:0}
    let time=Math.min(h.d*yr,t)
    const R=beta*(P/rho)**.2*time**.6
    let s=[R,.6*R/time,5/11*P*time,27/77*P*time],input=P*time
    function deriv([r,v,e],power){
        return [v,2*e/(k*r**4)-3*v*v/r,power-2*e*v/r,1.5*k*r*r*v**3]
    }
    const add=(x,d,f)=>x.map((a,i)=>a+d[i]*f)
    function evolve(end,power){
        end=Math.min(t,end)
        if(end<=time)return
        input+=power*(end-time)
        while(time<end){
            const [r,v,e]=s
            const scale=Math.min(r/v,Math.sqrt(k*r**5/(2*e)),power?(k*r**5/power)**(1/3):Infinity)
            const dt=Math.min(end-time,step*scale)
            if(!(time+dt>time))throw Error('paso insuficiente')
            const a=deriv(s,power),b=deriv(add(s,a,dt/2),power)
            const c1=deriv(add(s,b,dt/2),power),d=deriv(add(s,c1,dt),power)
            s=s.map((x,i)=>x+dt/6*(a[i]+2*b[i]+2*c1[i]+d[i]))
            time+=dt
        }
    }
    for(let j=1;j<h.N&&time<t;j++){
        evolve(j*(h.d+h.gap)*yr,0)
        evolve((j*(h.d+h.gap)+h.d)*yr,P)
    }
    evolve(t,0)
    const [r,v,e,loss]=s,mass=k*r**3
    return {R:r/pc,v:v/1e5,E:e,loss,Ek:.5*mass*v*v,mass:mass/Ms,input}
 }
 return {yr,pc,c,Ms,beta,width,span,pulse,history,capacity,requirements,signal,latestHe,inverseShell,shell}
})()
if(typeof module!=='undefined')module.exports=Physics
