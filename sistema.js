const FILTERS={"weights":[[760.0,0.0,7.1393785334317485e-06,0.0,0.0],[761.0,0.0,0.0007932481503477876,0.0,0.0],[762.0,0.0,0.025422945678389163,0.0,0.0010149703303770992],[763.0,0.0,0.063953125935351,0.0,0.00046233441845834036],[764.0,0.0,0.06996008335091868,0.0,0.001277892245815391],[765.0,0.0,0.0704138539220571,0.0,0.0005875437396896397],[766.0,0.0,0.070791136314518,0.0,0.0009134306197752604],[767.0,0.0,0.07157671050013847,0.0,0.0020165133661882557],[768.0,0.0,0.07169550283766517,0.0,0.0011701848262297427],[769.0,0.0,0.07071393793306768,0.0,0.011107262611748308],[770.0,0.0,0.06841499286920268,0.0,0.002448916351118624],[771.0,0.0,0.07040170767438308,0.0,0.034243259631625465],[772.0,0.0,0.07003536638747829,0.0,0.003129058141987197],[773.0,0.0,0.07112066381959506,0.0,0.07586370511053625],[774.0,0.0,0.07003539096242963,0.0,0.002462440455929425],[775.0,0.0,0.0692511894462281,0.0,0.1254679566801831],[776.0,4.626982672447244e-06,0.05633066207647741,0.0,0.0],[777.0,9.067794622822948e-05,0.00899601899422224,0.0,0.1517656513762507],[778.0,0.00922511430097423,8.542775581971982e-05,0.0,0.007604511452284559],[779.0,0.05174627510925942,8.96013177064739e-07,0.004408921389820661,0.18915999314864604],[780.0,0.060044551733341195,0.0,0.0010286646619036156,0.04413374229061888],[781.0,0.060492615615376374,0.0,0.012937668879827202,0.13744755375892606],[782.0,0.06072919370754023,0.0,0.009052766678208602,0.09617502551871697],[783.0,0.06072973561157166,0.0,0.015842528216289207,0.029284407050980354],[784.0,0.06061891261574662,0.0,0.041243423995210186,0.07623715103818232],[785.0,0.061253477829472464,0.0,0.0,0.0],[786.0,0.06091298721212547,0.0,0.0870252842047233,0.0052550675399431965],[787.0,0.06167899384203867,0.0,0.012775053065315114,0.0007714282957888416],[788.0,0.0617312032235485,0.0,0.05415558014563064,0.0],[789.0,0.061812448292064684,0.0,0.09386437999446977,0.0],[790.0,0.0612956354572364,0.0,0.0,0.0],[791.0,0.06096343833610522,0.0,0.14378749186007664,0.0],[792.0,0.06265615255227387,0.0,0.04872408117134928,0.0],[793.0,0.061378055181086195,0.0,0.0010992348702945798,0.0],[794.0,0.0580399638199139,0.0,0.22368455034142906,0.0],[795.0,0.022832738414709647,0.0,0.0,0.0],[796.0,0.0007582190916075647,0.0,0.030015609631281876,0.0],[797.0,0.00015648095866745447,0.0,0.19800028522889768,0.0],[798.0,0.00015268252535287092,0.0,0.0,0.0],[799.0,0.00017057986523434676,0.0,0.002455965816760732,0.0],[800.0,0.000200656724695786,0.0,0.01989850984851187,0.0],[801.0,0.00023371892704233575,0.0,0.0,0.0],[802.0,9.086412411416266e-05,0.0,0.0,0.0]],"zp":[3631,3631,4323.9083402529,3617.5031467419],"normJet":940128863644560.2,"normCorona":2.1216980106990802e+18,"stars":[{"n":1,"xi":3.141592653589794,"k":0.13069096604860997,"affine":1.3069096604860997,"h2":1.5198177546345668,"f2":1.5303276580388183},{"n":1.5,"xi":3.6537537362191244,"k":0.10229994728733213,"affine":0.8951245387641561,"h2":1.2865575411969603,"f2":2.2343259662630612},{"n":2,"xi":4.352874595946119,"k":0.07742459166528658,"affine":0.5806844374896494,"h2":1.147876783853275,"f2":3.4442114699098507}]};
// Weak, damped, periodic tides of a nonrotating polytrope. See FISICA.md.
const Tides=(()=>{
 const {PI,cos,sin,sqrt,abs,min,max,hypot,exp,atan2}=Math,twopi=2*PI;
 function kepler(phase,e,w){
   const mean=twopi*phase;
   let E=mean;
   for(let j=0;j<10;j++){
     const d=(E-e*sin(E)-mean)/(1-e*cos(E));E-=d;
     if(abs(d)<1e-14)break;
   }
   const rho=1-e*cos(E),f=atan2(sqrt(1-e*e)*sin(E),cos(E)-e);
   return {rho,theta:f+w,c:cos(f+w),s:sin(f+w)};
 }
 function fft(x,y,inv){
   const n=x.length;
   for(let i=1,j=0;i<n;i++){
     let b=n>>1;
     while(j&b){j^=b;b>>=1}
     j^=b;
     if(i<j){let t=x[i];x[i]=x[j];x[j]=t;t=y[i];y[i]=y[j];y[j]=t}
   }
   for(let h=1;h<n;h*=2){
     const u=cos(PI/h),v=(inv?1:-1)*sin(PI/h);
     for(let k=0;k<n;k+=2*h){
       let c=1,s=0;
       for(let j=k;j<k+h;j++){
         const a=x[j+h]*c-y[j+h]*s,b=x[j+h]*s+y[j+h]*c;
         x[j+h]=x[j]-a;y[j+h]=y[j]-b;x[j]+=a;y[j]+=b;
         const cc=c*u-s*v;s=s*u+c*v;c=cc;
       }
     }
   }
   if(inv)for(let i=0;i<n;i++){x[i]/=n;y[i]/=n}
 }
 function solve(force,w2,ratio,zeta,law){
   const n=force.length,x=force.slice(),y=new Float64Array(n);
   const vx=new Float64Array(n),vy=vx.slice();
   if(law<2){
     for(let j=0;j<n;j++)x[j]=law?x[j]/w2:0;
     return {x,v:vx,dd:vy};
   }
   fft(x,y,false);
   for(let i=0;i<n;i++){
     const w=(i<n/2?i:i-n)*ratio;
     const a=w2-w*w,b=2*zeta*sqrt(w2)*w,den=a*a+b*b;
     const xr=(x[i]*a+y[i]*b)/den,yi=(y[i]*a-x[i]*b)/den;
     x[i]=i===n/2?0:xr;y[i]=i===n/2?0:yi;
     vx[i]=-w*y[i];vy[i]=w*x[i];
   }
   fft(x,y,true);fft(vx,vy,true);
   for(let j=0;j<n;j++)y[j]=force[j]-w2*x[j]-2*zeta*sqrt(w2)*vx[j];
   return {x,v:vx,dd:y};
 }
 function cubic(x,t){
   const n=x.length,j=Math.floor(t),f=t-j;
   const a=x[(j-1+n)%n],b=x[j%n],c=x[(j+1)%n],d=x[(j+2)%n];
   return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
 }
 function create(p,a,dyn,N=512){
   const structure=FILTERS.stars.find(st=>st.n===p.poly);
   const w=p.peri*PI/180,e=p.ecc,zeta=10**p.damp,ratio=twopi*dyn/(86400*p.period);
   const eps0=p.M/p.m*(p.R/a)**3;
   const wf=structure.f2,wr=(3/p.poly-1)/((5-p.poly)*structure.k);
   const scale=p.law===3?structure.h2/structure.affine:1;
   const force=Array.from({length:3},()=>new Float64Array(N));
   // S = [[u+v,z,0],[z,u-v,0],[0,0,-2u]]. Tr(S²) = 6u²+2v²+2z².
   for(let j=0;j<N;j++){
     const o=kepler(j/N,e,w),eps=eps0/o.rho**3;
     force[0][j]=eps/2;force[1][j]=1.5*eps*cos(2*o.theta);force[2][j]=1.5*eps*sin(2*o.theta);
   }
   const S=force.map(f=>solve(f,wf,ratio,zeta,p.law));
   const f0=new Float64Array(N);
   let maxStrain=0,work=0,loss=0;
   for(let j=0;j<N;j++){
     for(let i=0;i<3;i++){
       const r=S[i].x[j],vel=S[i].v[j],acc=S[i].dd[j],g=i===0?6:2;
       f0[j]+=g*(wf*r*r/2+2*force[i][j]*r-vel*vel-2*r*acc)/3;
       work+=g*force[i][j]*vel/N;loss+=g*vel*vel*2*zeta*sqrt(wf)/N;
     }
     const u=abs(S[0].x[j]),v=hypot(S[1].x[j],S[2].x[j]);
     maxStrain=max(maxStrain,scale*max(2*u,u+v));
   }
   const B=solve(f0,wr,ratio,zeta,p.law);
   const minB=Math.min(...B.x),maxB=Math.max(...B.x);
   const ci=cos(p.inc*PI/180),si=sin(p.inc*PI/180);
   function at(phase){
     const k=N*phase,o=kepler(phase,e,w);
     const u=scale*cubic(S[0].x,k),v=scale*cubic(S[1].x,k),z=scale*cubic(S[2].x,k);
     const b=cubic(B.x,k),l=hypot(v,z),arg=.5*atan2(z,v),co=cos(arg),sn=sin(arg);
     // Shape matrix C = exp(2b+2S) in units of R0².
     const A=exp(b+u+l),D=exp(b+u-l),F=exp(b-2*u);
     const ax=A*A,ay=D*D,az=F*F;
     const xx=ax*co*co+ay*sn*sn,yy=ax*sn*sn+ay*co*co,xy=(ax-ay)*sn*co;
     const XX=yy,YY=xx*ci*ci+az*si*si,XY=xy*ci;
     const d=hypot(XX-YY,2*XY),angle=.5*atan2(2*XY,XX-YY);
     const major=sqrt((XX+YY+d)/2),minor=sqrt((XX+YY-d)/2);
     const dx=o.s,dy=o.c*ci,gap=hypot(dx,dy);
     const along=sqrt(XX*dx*dx+2*XY*dx*dy+YY*dy*dy)/gap;
     const c1=cos(o.theta-arg),s1=sin(o.theta-arg);
     const toBH=hypot(c1/A,s1/D),toObs=hypot(si*co/A,si*sn/D,ci/F);
     const faceCos=si*(co*c1/ax-sn*s1/ay)/(toBH*toObs);
     const sunAngle=atan2((dx*sin(angle)-dy*cos(angle))/minor,(-dx*cos(angle)-dy*sin(angle))/major);
     const area=exp(2*b)*(1+4/15*(6*u*u+2*l*l));
     return {distance:a*o.rho,theta:o.theta,eps:eps0/o.rho**3,
       radius:p.R*exp(b),radial:100*Math.expm1(b),area,projected:major*minor,
       interceptArea:A*D*F*toBH,lit:min(1,max(0,(1+faceCos)/2)),
       ra:p.R*A,rb:p.R*D,rz:p.R*F,stretch:100*(A-1),compression:100*(D-1),
       depth:p.R/toBH,offset:.5*atan2(sin(2*(arg-o.theta)),cos(2*(arg-o.theta)))*180/PI,
       major,minor,angle,sunAngle,along,dx,dy,relGap:gap};
   }
   return {at,S,B,force,f0,ratio,wf,wr,loss,work,minB,maxB,maxStrain,
     info:{periastron:a*(1-e),dynMin:dyn/60,modeMin:twopi*dyn/sqrt(wf)/60,radialMin:twopi*dyn/sqrt(wr)/60,
       radialPP:100*exp(minB)*Math.expm1(maxB-minB),epsMax:eps0/(1-e)**3,
       response:structure.affine*scale,radau:structure.h2,structureK:structure.k}};
 }
 return {create,kepler,solve};
})();

// Rest-mass flow in SI. Axisymmetric donor wind or circular, synchronous atmospheric L1.
const Flow=(()=>{
 const {PI:pi,sqrt,hypot,log10,log,exp,expm1,min,max,abs}=Math;
 const G=6.67430e-11,MS=1.98847e30,RS=6.957e8,D=86400,Y=365.25*D,sigma=5.670374419e-8;
 function roche(q){const u=Math.cbrt(q);return .49*u*u/(.6*u*u+Math.log1p(u))}
 function pressure(p){
   const cs2=1.380649e-23*p.T/(p.mu*1.67262192369e-27);
   return {cs2,H:cs2*(p.R*RS)**2/(G*MS*p.m)};
 }
 function parameters(input){
   const p={...input};
   if(p.path===1){
     if(p.target){
       const a0=Math.cbrt(G*MS*(p.m+p.M)*(p.period*D/(2*pi))**2);
       const rl=a0*roche(p.m/p.M)/RS;
       const coef=p.gap*pressure({...p,R:1}).H/RS;
       p.R=2*rl/(1+sqrt(1+4*coef*rl));
     }
     const a=(p.R*RS+p.gap*pressure(p).H)/roche(p.m/p.M);
     p.period=2*pi*sqrt(a**3/(G*MS*(p.m+p.M)))/D;
     const q=p.m/p.M;
     let l=0,r=1;
     for(let j=0;j<56;j++){
       const x=.5*(l+r);
       if(-1/x**2+q/(1-x)**2+(1+q)*x-q<0)l=x;else r=x;
     }
     p.circular=(1+q)*l**4*a/RS;
     p.outer=(p.circular*RS+.9*roche(1/q)*a)*.5/(G*MS*p.M/299792458**2);
     p.ecc=0;p.peri=0;p.law=0;
   }
   return p;
 }
 function ritter(p){
   const {cs2,H}=pressure(p),Q=p.M/p.m;
   const l=log10(min(20,max(.04,Q))),F=1.23+.5*log10(max(.5,min(10,Q)));
   const gamma=.954+(l<=0?.025*l-.038*l*l:.039*l+.114*l*l);
   const RL=p.R*RS+p.gap*H;
   const norm=2*pi/Math.sqrt(Math.E)*F*RL**3/(G*MS*p.m)*cs2**1.5*10**p.rho;
   return {H,gamma,RL,norm,rate:norm*exp(-p.gap*gamma),edge:Q<.5||Q>10};
 }
 function wind(p,a,phase){
   const o=Tides.kepler(phase,p.ecc,0),r=a*o.rho;
   const v0=sqrt(G*MS*(p.M+p.m)/(a*(1-p.ecc**2)));
   const radial=v0*p.ecc*o.s,tang=v0*(1+p.ecc*o.c);
   const ve=sqrt(2*G*MS*p.m/(p.R*RS)),terminal=p.vinf*ve;
   const speed=terminal*(1-p.R*RS/r)**p.beta;
   const power=4*pi*(p.R*RS)**2*sigma*p.T**4*10**p.wind;
   const loss=power/(.5*(ve**2+terminal**2));
   const rel=hypot(speed-radial,tang),cs=sqrt(pressure(p).cs2);
   const v=hypot(rel,cs),capture=2*G*MS*p.M/(v*v);
   const fraction=.25*(capture/r)**2*v/speed;
   return {rate:loss*fraction,loss,fraction,mach:rel/cs,ratio:capture/r,speed,terminal};
 }
 // Exact one-zone propagator for a piecewise-linear supply (no subtraction of nearly equal fluxes).
 function advance(q,u,v,x){
   const h=-expm1(-x);
   const b=x<1e-4?x*(.5-x*(1/6-x/24)):1-h/x;
   return q*exp(-x)+(h-b)*u+b*v;
 }
 function create(p,a,N=512){
   const gm=G*MS*p.M,outer=p.outer*gm/299792458**2;
   const tau=sqrt(outer**3/gm)/(p.alpha*p.aspect**2),period=p.period*D;
   const dt=period/N,h=dt/tau;
   if(p.path===1&&(p.circular*RS>outer||p.outer<100||p.period<.05||p.period>100))
     return {invalid:'La circularización o el período quedan fuera del dominio de la binaria de contacto (0,05 a 100 días).'};
   const transfer=ritter(p),supply=new Float64Array(N+1);
   let loss=0,fracMax=0,maxRatio=0,mach=Infinity,terminal=0;
   if(p.path===1){
     if(transfer.H/(p.R*RS)>.01)return {invalid:'La atmósfera excede el límite de escala delgada H/R ≤ 0,01.'};
     loss=transfer.rate;supply.fill(loss);fracMax=1;
   }else if(p.path===2){
     for(let j=0;j<N;j++){
       const f=wind(p,a*RS,j/N+p.phase/360);
       loss=f.loss;terminal=f.terminal;supply[j]=f.rate;
       fracMax=max(fracMax,f.fraction);maxRatio=max(maxRatio,f.ratio);mach=min(mach,f.mach);
     }
     if(maxRatio>.2||mach<3||fracMax>.1)
       return {invalid:'La captura local de viento deja de ser fiable. Aumentá la velocidad terminal o el período, o reducí la excentricidad.'};
   }
   supply[N]=supply[0];
   const acc=new Float64Array(N+1),cum=new Float64Array(N+1);
   for(let j=0;j<N;j++){
     cum[j+1]=cum[j]+.5*(supply[j]+supply[j+1])*dt;
     acc[j+1]=advance(acc[j],supply[j],supply[j+1],h);
   }
   const cold=acc.slice();
   acc[0]=p.path===1?loss:acc[N]/(-expm1(-period/tau));
   for(let j=0;j<N;j++)acc[j+1]=advance(acc[j],supply[j],supply[j+1],h);
   const initial=p.stage===1?0:acc[0]*tau;
   if(max(loss*p.duration*D,Math.max(...acc)*tau)>.001*p.m*MS)
     return {invalid:'El gas transferido o almacenado supera el 0,1 % de la masa donante. La aproximación de órbita fija no es aplicable.'};
   function at(day){
     const t=day*D,orbits=Math.floor(t/period),x=max(0,min(N,(t-orbits*period)/dt)),j=min(N-1,Math.floor(x)),z=x-j;
     let feed=supply[j]*(1-z)+supply[j+1]*z;
     let supplied=orbits*cum[N]+cum[j]+dt*z*.5*(supply[j]+feed);
     let inflow=advance(acc[j],supply[j],feed,h*z);
     if(p.path===1){supplied=t*loss;inflow=loss}
     if(p.stage===1){
       const start=acc[0]*(-expm1(-orbits*period/tau));
       inflow=p.path===1?loss*(-expm1(-t/tau)):advance(cold[j]+start*exp(-j*h),supply[j],feed,h*z);
     }else if(p.stage===2){feed=0;supplied=0;inflow=acc[0]*exp(-t/tau)}
     const disk=tau*inflow,lost=p.stage===2?0:loss;
     const mass=p.stage===2?initial*(-expm1(-t/tau)):p.path===1&&p.stage===0?supplied:max(0,supplied+initial-disk);
     return {feed,supplied,inflow,disk,mass,lost,escaped:max(0,lost*t-supplied),donated:lost*t};
   }
   const mean=cum[N]/period;
   return {at,transfer,info:{tau:tau/D,loss,mean,initial,terminal,maxRatio,fracMax,
     efficiency:loss?mean/loss:0,clock:loss?p.m*MS/loss/Y:null,Hp:transfer.H/1000,edge:transfer.edge}};
 }
 // Intersect all inequalities on every segment. Preserves partial, disjoint and censored windows.
 function visible(rows,p,excess=true){
   const windows=[];
   for(let j=1;j<rows.length;j++){
     const x=rows[j-1],y=rows[j];
     let l=0,r=1;
     function clip(a,b){
       if(a<0&&b<0){r=-1;return}
       if(a<0)l=max(l,-a/(b-a));
       if(b<0)r=min(r,a/(a-b));
     }
     clip(p.limit-x.g,p.limit-y.g);
     if(excess)clip(x.delta-p.contrast,y.delta-p.contrast);
     if(r<=l)continue;
     const a=x.t+(y.t-x.t)*l,b=x.t+(y.t-x.t)*r;
     if(windows.length&&a-windows.at(-1)[1]<1e-10)windows.at(-1)[1]=b;
     else windows.push([a,b]);
   }
   return {windows,total:windows.reduce((n,[a,b])=>n+b-a,0),longest:windows.reduce((n,[a,b])=>max(n,b-a),0)};
 }
 // Local conservative, circular contact clock. No secular binary integrator is implied.
 function clock(p,flow,md0,margin,gw=false){
   if(p.path===0)return {reason:'off'};
   if(p.path===2)return {reason:'wind'};
   const {H,gamma,rate}=flow.transfer,q=p.m/p.M;
   const h=1e-5,der=log(roche(q*exp(h))/roche(q*exp(-h)))/(2*h);
   const zL=2*(q-1)+(1+q)*der;
   const coeff=(p.zeta-zL)*gamma*p.R*RS/H;
   const kh=G*(MS*p.m)**2/(4*pi*(p.R*RS)**3*sigma*p.T**4)/Y;
   const out={zL,kh};
   if(p.stage===2)return {...out,reason:'drain'};
   if(coeff<=0)return {...out,reason:'unstable'};
   const C=coeff*rate*Y/(p.m*MS),sep=flow.transfer.RL/roche(q);
   const gwRate=gw?64/5*(G*MS)**3*p.M*p.m*(p.M+p.m)*Y/(299792458**5*sep**4):0;
   const B=gamma*p.R*RS/H*gwRate;
   out.C=C;out.B=B;
   if(rate>md0||max(B,C)*100*flow.info.tau/365.25>1)return {...out,reason:'regime'};
   // y(t)=ln(S0/S). Domain ends at 0.1% donated, 10 pressure heights, 0.1 t_KH or 0.1% GW shrinkage.
   const y=t=>Math.log1p(B?(C-B)*(-expm1(-B*t))/B:C*t);
   const fraction=t=>(B*t+y(t))/coeff;
   const root=(fn,b)=>{let a=0;for(let j=0;j<65;j++){const t=.5*(a+b);if(fn(t))b=t;else a=t}return b};
   if(B>=C)return {...out,reason:'driven'};
   const horizon=min(.1*kh,.001/gwRate);
   const bound=root(t=>fraction(t)>=.001||y(t)>=(10-p.gap)*gamma,horizon);
   out.bound=bound;
   out.half=y(bound)>=Math.LN2?root(t=>y(t)>=Math.LN2,bound):null;
   if(margin(rate)<0)return {...out,reason:'faint',years:0};
   if(margin(rate*exp(-y(bound)))>=0)return {...out,reason:'censored',years:bound};
   let a=0,b=bound;
   for(let j=0;j<45;j++){
     const x=.5*(a+b);
     if(margin(rate*exp(-y(x)))>=0)a=x;else b=x;
   }
   return {...out,reason:'crossing',years:a,fraction:fraction(a),endRate:rate*exp(-y(a))};
 }
 return {create,parameters,visible,clock,roche,wind,ritter,advance,MS,Y,D};
})();

// Local atmosphere at L1. Constant reference pressure, isothermal column, negligible emitting area.
// Time in days. State = thermal excess, normalized inner flow, delayed screen proxy, processed mass.
const Feedback=(()=>{
 const {exp,pow,sqrt,min,max,abs,ceil,floor}=Math;
 const luminosity=x=>x<.01?100*x*x:x<=1?x:1+Math.log(x);
 function run(p,f,md0,forcing,resolution=1){
   const {tau,loss}=f.info,t0=p.thermal,screen=p.response===2;
   const a0=loss/md0,start=p.stage===1?0:a0;
   const gap=f.transfer.gamma*p.gap;
   const N=ceil(32*p.duration*resolution/min(tau,t0,screen?p.delay:Infinity));
   if(N>120000)return {invalid:'Las escalas de respuesta requieren más de 120 000 pasos. Acortá la ventana o aumentá el tiempo mínimo de respuesta.'};
   const h=p.duration/N;
   const trans=z=>screen?1/(1+pow(z*100/p.knee,p.steep)):1;
   const supply=x=>{const u=pow(1+x,.25);return a0*sqrt(u)*exp(gap*(1-1/u))};
   const deriv=([x,a,z])=>[(forcing*luminosity(a)*trans(z)-x)/t0,(supply(x)-a)/tau,screen?(a-z)/p.delay:0,a];
   const step=(y,k,d)=>y.map((v,j)=>v+d*k[j]);
   function rk(y,d){
     const k1=deriv(y),k2=deriv(step(y,k1,d/2)),k3=deriv(step(y,k2,d/2)),k4=deriv(step(y,k3,d));
     return y.map((v,j)=>v+d/6*(k1[j]+2*k2[j]+2*k3[j]+k4[j]));
   }
   const history=[[0,start,start,0]];
   let peak=start,thick=1;
   for(let i=1;i<=N;i++){
     const y=rk(history[i-1],h);
     if(!y.every(v=>Number.isFinite(v)&&v>=0))return {invalid:'Respuesta numérica no admisible. Revisá la configuración.'};
     history.push(y);peak=max(peak,y[1]);thick=max(thick,(1+y[0])**.25);
   }
   const last=history[N],scale=md0*Flow.D;
   if(thick*f.transfer.H/(p.R*6.957e8)>.01)return {invalid:'La atmósfera caliente supera H/R = 0,01. Reducí la irradiación sobre L1.'};
   const donated=(last[3]+tau*(last[1]-start))*scale;
   if(max(donated,peak*tau*scale)>.001*p.m*Flow.MS)
     return {invalid:'La pérdida o el disco superan el 0,1 % de la masa donante. Se requiere evolución orbital.'};
   function at(day){
     const i=min(N,max(0,floor(day/h))),dt=max(0,min(h,day-i*h));
     const [x,a,z,mass]=dt===0||i===N?history[i]:rk(history[i],dt);
     const theta=(1+x)**.25,feed=supply(x)*md0,supplied=(mass+tau*(a-start))*scale;
     return {lost:feed,feed,inflow:a*md0,disk:tau*scale*a,mass:mass*scale,supplied,escaped:0,donated:supplied,
       nozzle:p.T*theta,scaleKm:theta*f.info.Hp,expansion:(theta-1)*f.info.Hp,
       heights:p.gap/theta,transmission:trans(z),screenRate:z,boost:feed/loss};
   }
   return {at,info:{h,N,forcing,peak,mean:donated/(p.duration*Flow.D)}};
 }
 // Diagnostic on the second half of the time interval. Peaks in mass rate, not projected light.
 function analyse(rows,duration){
   const data=rows.filter(v=>v.t>=duration/2);
   const peaks=[];
   for(let i=1;i<data.length-1;i++){
     const v=data[i].inflow;
     if(data[i-1].inflow<v&&v>=data[i+1].inflow)peaks.push(i);
   }
   const range=(k,arr=data)=>{
     let l=Infinity,h=-Infinity;
     for(const v of arr){l=min(l,v[k]);h=max(h,v[k])}
     return h-l;
   };
   const level=data.reduce((s,v)=>max(s,v.inflow),0);
   const change=level?range('inflow')/level:0;
   const periods=[],swings=[];
   for(let i=1;i<peaks.length;i++){
     const l=peaks[i-1],r=peaks[i];
     periods.push(data[r].t-data[l].t);
     swings.push(range('inflow',data.slice(l,r+1))/level);
   }
   const tail=periods.slice(-3),amp=swings.slice(-3);
   const repeat=tail.length===3&&min(...amp)>=.02&&max(...amp)<=1.05*min(...amp)&&max(...tail)<=1.05*min(...tail);
   const state=repeat?'repeat':change<.001?'flat':peaks.length>=3?'varying':'short';
   return {state,days:repeat?tail.reduce((a,b)=>a+b,0)/3:null,peaks:peaks.length,change,
     g:range('meanG'),color:range('meanColor'),observedG:range('g'),observedColor:range('color'),
     times:repeat?peaks.map(i=>data[i].t):[],tail,amp};
 }
 return {run,analyse,luminosity};
})();

// Critical equipotential, scaled to the adopted volume radius. Cartesian +x toward the compact object.
// Observer at phase zero of the published ephemerides sees the back of the donor.
const Roche=(()=>{
 const {sqrt,sin,cos,PI:pi,hypot,floor,min,max}=Math;
 function gauss(i,n){
   let x=cos(pi*(i+.75)/(n+.5)),d;
   for(let j=0;j<10;j++){
     let a=1,b=x;
     for(let k=2;k<=n;k++)[a,b]=[b,((2*k-1)*x*b-(k-1)*a)/k];
     d=n*(a-x*b)/(1-x*x);
     x-=b/d;if(Math.abs(b/d)<1e-15)break;
   }
   return [x,2/((1-x*x)*d*d)];
 }
 function surface(p,n=48){
   const w=p.M/p.m,omega=1+w,b=w/omega;
   let lo=0,hi=1;
   for(let j=0;j<60;j++){
     const x=(lo+hi)/2;
     if(1/x**2-w/(1-x)**2-omega*(x-b)>0)lo=x;else hi=x;
   }
   const l=lo;
   const U=(r,x,y)=>1/r+w/sqrt(1+r*r-2*r*x)+.5*omega*((r*x-b)**2+(r*y)**2);
   const crit=U(l,1,0);
   const cells=[];
   let vol=0,lum=0,area=0,err=0;
   for(let i=0;i<n;i++){
     const [x,wx]=gauss(i,n),t=sqrt(1-x*x);
     for(let j=0;j<2*n;j++){
       const ang=pi*(j+.5)/n,y=t*cos(ang),z=t*sin(ang);
       let a=0,c=l;
       for(let k=0;k<44;k++){
         const r=(a+c)/2;
         if(U(r,x,y)>crit)a=r;else c=r;
       }
       const r=(a+c)/2,f=w/(1+r*r-2*r*x)**1.5;
       const gx=x/r**2+f*(r*x-1)-omega*(r*x-b),gy=y/r**2+f*r*y-omega*r*y,gz=z/r**2+f*r*z;
       const g=hypot(gx,gy,gz),dot=(gx*x+gy*y+gz*z)/g,dA=r*r*wx*pi/(n*dot);
       if(!(dot>0))throw Error('Roche surface orientation');
       cells.push({x:gx/g,y:gy/g,z:gz/g,dA,g});
       vol+=r**3*wx/(4*n);area+=dA;lum+=dA*g**(4*p.grav);
       err=max(err,Math.abs(U(r,x,y)-crit));
     }
   }
   const radius=Math.cbrt(vol),norm=(4*pi*radius**2/lum)**.25;
   for(const cell of cells){
     cell.dA/=radius**2;
     cell.T=p.T*norm*cell.g**p.grav;
   }
   return {cells,radius,l,err,area:area/radius**2};
 }
 function create(p,op,level=1){
   const surf=surface(p,48*level),N=128*level;
   const proj=sin(p.inc*pi/180),pole=cos(p.inc*pi/180);
   const limb=p.limb;
   // Compress cell spectra in log(T) with linear weights. Keep projected weights for the SED.
   const indices=[...new Set(surf.cells.flatMap(c=>{
     const k=floor(300*(Math.log10(c.T)-2));return [k,k+1]
   }))].sort((a,b)=>a-b);
   const temp=indices.map(i=>10**(2+i/300));
   for(const c of surf.cells){
     const u=300*(Math.log10(c.T)-2);
     c.k=indices.indexOf(floor(u));c.frac=u-floor(u);
   }
   const table=Array.from({length:N+1},(_,j)=>{
     const phi=pi*j/N,x=proj*cos(phi),y=proj*sin(phi);
     const weight=new Float64Array(indices.length);
     for(const c of surf.cells){
       const u=x*c.x+y*c.y+pole*c.z;
       if(u<=0)continue;
       const a=c.dA*u*(1-limb+limb*u)/(pi*(1-limb/3));
       weight[c.k]+=a*(1-c.frac);weight[c.k+1]+=a*c.frac;
     }
     const bands=op.table.map(v=>indices.reduce((sum,k,i)=>sum+weight[i]*(temp[i]/p.T)**4*v[k],0));
     return {weight,bands};
   });
   function pair(phase){
     const x=2*N*min(phase,1-phase),k=min(N-1,max(0,floor(x)));
     return [table[k],table[k+1],x-k];
   }
   function at(phase){
     const [a,b,t]=pair(phase);
     return a.bands.map((v,i)=>v+(b.bands[i]-v)*t);
   }
   function spectrum(phase){
     const [a,b,t]=pair(phase);
     return temp.map((T,i)=>[T,(a.weight[i]*(1-t)+b.weight[i]*t)*(T/p.T)**4]);
   }
   return {at,spectrum,radius:surf.radius};
 }
 return {surface,create};
})();

// Binary subset of BHEF, SI internally. All quantities returned in documented units.
const Model = (() => {
 const {PI:pi,cos,sin,sqrt,log,log10,exp,abs,min,max}=Math;
 const G=6.6743e-11,c=299792458,h=6.62607015e-34,k=1.380649e-23,sigma=5.670374419e-8;
 const MS=1.98847e30,RS=6.957e8,LS=3.828e26,pc=3.085677581491367e16,D=86400,kev=1.602176634e-16/h;
 const grids=Array.from({length:1900},(_,i)=>10**(9+14*i/1899));
 function node(nu,av) {
   const um=c/nu*1e6,e=nu/kev;
   const dust=av*(max(um,.001)/.55)**-1.2/(1+(.06/um)**10)*log(10)/2.5;
   const gas=.24*e**-2.65/(1+(.0136/e)**16);
   const trans=exp(-min(700,dust+gas));
   return {nu,x:h*nu/k,y:2*pi*h*nu**3/c**2/sigma*trans,
    jet:exp(-((nu/3e16)**2))/(1+(nu/1e14)**.8)/FILTERS.normJet*trans,
    cor:e**(-.8)*exp(-e/100)/(1+(.05/e)**4)/FILTERS.normCorona*trans};
 }
 let prev;
 function optics(av) {
   if(prev?.av===av)return prev;
   const nodes=FILTERS.weights.map(([i,g,r,B,V])=>({...node(grids[i],av),g,r,B,V}));
   // Tabulate luminosity-normalized Planck integrals. Interpolate only in log T.
   const table=Array.from({length:4},()=>new Float64Array(2401));
   for(let i=0;i<=2400;i++){
     const T=10**(2+i/300);
     let g=0,r=0,B=0,V=0;
     for(const a of nodes){
       const b=a.y/Math.expm1(a.x/T);
       g+=b*a.g;r+=b*a.r;B+=b*a.B;V+=b*a.V;
     }
     table[0][i]=g/T**4;table[1][i]=r/T**4;
     table[2][i]=B/T**4;table[3][i]=V/T**4;
   }
   const parts=key=>['g','r','B','V'].map(b=>nodes.reduce((z,a)=>z+a[b]*a[key],0));
   prev={av,table,jet:parts('jet'),cor:parts('cor')};
   return prev;
 }
 function isco(a){
   const z=1+Math.cbrt(1-a*a)*(Math.cbrt(1+a)+Math.cbrt(1-a)),u=sqrt(3*a*a+z*z);
   return 3+u-Math.sign(a)*sqrt((3-z)*(3+z+2*u));
 }
 function roche(q){
   const u=Math.cbrt(q);
   return .49*u*u/(.6*u*u+Math.log1p(u));
 }
 const mag=f=>-2.5*log10(f/3.631e-23);
 const coord=T=>max(0,min(2399.99999,(log10(T)-2)*300));
 const interp=(v,x)=>v[x|0]+(x-(x|0))*(v[(x|0)+1]-v[x|0]);
 function create(input,resolution=1){
   if(input.target&&input.duration<input.period)return {invalid:'La comparación necesita al menos una órbita. Aumentá la ventana en Observación a '+input.period+' días o más.'};
   const p=Flow.parameters(input);
   if(p.target&&(p.R<.1||p.R>20))return {invalid:'El radio derivado queda fuera del intervalo del simulador.'};
   const gm=G*MS*p.M,rg=gm/c**2,q=p.m/p.M,P=p.period*D,inc=p.inc*pi/180;
   const sep=Math.cbrt(gm*(1+q)*(P/(2*pi))**2),a=sep/RS;
   const RL1=a*roche(1/q),RL2=a*roche(q),outer=rg*p.outer/RS;
   const active=p.path!==0;
   const limit=max(p.R/(.8*RL2),active?outer/RL1:0,p.R/(.25*a),p.R/a*Math.cbrt(1/(q*.05)));
   const factor=limit/(1-p.ecc);
   if(p.path!==1&&factor>1) {
     const value=p.period*factor**1.5;
     return {invalid:'Paso demasiado cercano. En el periastro se supera el límite de marea débil, de tamaño estelar o de disco.',
       minPeriod:value,RL1,RL2};
   }
   const dyn=sqrt((p.R*RS)**3/(G*p.m*MS));
   const tidalModel=Tides.create(p,a,dyn);
   if(tidalModel.maxStrain>.10||max(abs(tidalModel.minB),abs(tidalModel.maxB))>.02)
     return {invalid:'Respuesta excesiva para la aproximación perturbativa. Aumentá el período o reducí la excentricidad.'};
   const ri=isco(p.spin),eta=1-sqrt(1-2/(3*ri)),edd=4*pi*gm*c/.034;
   const md0=edd/(eta*c*c),dist=4*pi*(pc*p.dist)**2;
   const flow=Flow.create(p,a,512*resolution);
   if(flow.invalid)return flow;
   const coupled=p.path===1&&p.stage!==2&&p.response>0;
   const intrinsic=4*pi*(p.R*RS)**2*sigma*p.T**4;
   const forcing=p.coupling/100*(1-p.jet/100)*p.eff/100*(1-sqrt(1-(p.R/a)**2))*edd/intrinsic;
   const feedback=coupled?Feedback.run(p,flow,md0,forcing,resolution):null;
   if(feedback?.invalid)return feedback;
   const K2=2*pi*sep/P*sin(inc)/(1+q)/sqrt(1-p.ecc**2),fm=P*K2**3*(1-p.ecc**2)**1.5/(2*pi*G*MS);
   const r0=ri*rg,radii=Array.from({length:144},(_,j)=>r0*1.000001*(p.outer/(ri*1.000001))**(j/143));
   const weights=[],temperatures=[];
   let sum=0;
   for(const [j,r] of radii.entries()){
     let dr=((radii[j+1]??r)-(radii[j-1]??r))/2;
     const T4=3*gm*md0/(8*pi*sigma*r**3)*(1-sqrt(r0/r));
     weights.push(dr*r*T4);sum+=dr*r*T4;
     temperatures.push(1.7*T4**.25);
   }
   for(let j=0;j<144;j++)weights[j]/=sum;
   const op=optics(p.av),b0=op.table[0],b1=op.table[1];
   const surface=p.target?Roche.create(p,op,resolution):null;
   const fixed=surface?.at(.25);
   const jet=p.jet/100,cor=p.corona/100;
   const dissipation=tidalModel.loss*tidalModel.info.structureK*p.m*MS*(p.R*RS)**2/dyn**3;
   if(dissipation*p.duration*D>.01*gm*p.m*MS/(2*sep))
     return {invalid:'La disipación estimada supera el 1 % de la energía orbital en la ventana. La órbita fija pierde validez.'};
   const info={a,RL1,RL2,outer,eta,edd,ri,rg_km:rg/1000,K2:K2/1000,fm,md0,period:p.period,...flow.info,
     ...tidalModel.info,dissipation,drift:dissipation*p.duration*D/(gm*p.m*MS/(2*sep)),
     horizon_km:rg*(1+sqrt(1-p.spin**2))/1000};
   function state(t,override=null) {
     const phase=override===null?(t/p.period+p.phase/360)%1:0,shape=tidalModel.at(phase);
     const {theta,lit,distance,area,dx,dy}=shape,R=shape.radius;
     const baseT=p.T/area**.25,star=4*pi*(p.R*RS)**2*sigma*p.T**4;
     const transport=(feedback||flow).at(t),md=(override??transport.inflow)/md0;
     const L=edd*Feedback.luminosity(md);
     const heat=L*(1-jet)*.5*(1-sqrt(1-shape.interceptArea*(p.R/distance)**2))*p.eff/100;
     const direct=L*(1-jet)-heat;
     const hot=baseT*(1+2*heat/star)**.25,angular=shape.projected/area;
     const coldL=star*(1-lit)*angular,hotL=(star+2*heat)*lit*angular;
     const diskL=direct*(1-cor)*2*cos(inc),jetL=L*jet,corL=direct*cor;
     const cool=coord(baseT),warm=coord(hot),mult=md**.25;
     const raw=surface?.at(phase);
     const coldBand=(b,i)=>star*(raw?raw[i]:angular*interp(b,cool));
     const extra=b=>lit*angular*((star+2*heat)*interp(b,warm)-star*interp(b,cool));
     const sg=coldBand(b0,0)+extra(b0);
     const sr=coldBand(b1,1)+extra(b1);
     let dg=0,dr=0,dB=0,dV=0;
     if(diskL>0)for(let j=0;j<144;j++){
       const u=coord(temperatures[j]*mult);
       dg+=weights[j]*interp(b0,u);dr+=weights[j]*interp(b1,u);
       if(surface){dB+=weights[j]*interp(op.table[2],u);dV+=weights[j]*interp(op.table[3],u)}
     }
     const gL=sg+dg*diskL+corL*op.cor[0]+jetL*op.jet[0];
     const rL=sr+dr*diskL+corL*op.cor[1]+jetL*op.jet[1];
     const g=mag(gL/dist),r=mag(rL/dist),fill=R/(RL2*distance/a);
     // Replace the projected warm fraction by 1/2 at this same supply, without averaging magnitudes.
     const neutral=(v,b,i)=>mag((v+(raw?star*(fixed[i]-raw[i]):0)+angular*(.5-lit)*((star+2*heat)*interp(b,warm)-star*interp(b,cool)))/dist);
     const meanG=neutral(gL,b0,0),meanColor=meanG-neutral(rL,b1,1);
     const g0=mag(coldBand(b0,0)/dist),delta=g0-g;
     const r0mag=mag(coldBand(b1,1)/dist),color0=g0-r0mag;
     const bv={};
     if(raw)for(const i of [2,3]){
       const band=i===2?'B':'V',b=op.table[i],base=star*raw[i],zero=dist*FILTERS.zp[i]*1e-26;
       bv[band+'0']=-2.5*log10(base/zero);
       bv[band]=-2.5*log10((base+extra(b)+(i===2?dB:dV)*diskL+corL*op.cor[i]+jetL*op.jet[i])/zero);
     }
     const detectable=g<=p.limit&&delta>=p.contrast;
     const proj=shape.relGap,gap=distance*proj,hs=p.R*shape.along;
     const hd=diskL>0?outer*Math.hypot(dx,dy*cos(inc))/proj:0;
     const span=diskL>0?max(2*hs,2*hd,gap+hs+hd):2*hs;
     const uas=RS/(pc*p.dist)*206264806247;
     return {t,phase,orbitalPhase:(phase+.5)%1,...bv,R,fill,md,meanG,meanColor,nozzle:p.T,scaleKm:info.Hp,expansion:0,heights:p.gap,transmission:1,
       boost:p.stage===2?0:1,...transport,g0,r0mag,color0,delta,detectable,star,L,heat,baseT,hot,lit,g,r,color:g-r,
       ...shape,gap:gap*uas,extent:span*uas,starWidth:2*hs*uas,skyR:span,
       gs:mag(sg/dist),rs:mag(sr/dist),cs:-2.5*log10(sg/sr),share:sg/gL,jetShare:jetL*op.jet[0]/gL,
       diskShare:dg*diskL/gL,corShare:corL*op.cor[0]/gL,solar:(star+L)/LS,starSolar:(star+heat)/LS,
       rv:-K2*(sin(theta)+p.ecc*sin(p.peri*pi/180))/1e3,echo:distance*RS/c*(1+sin(inc)*cos(theta)),
       tide:100*(angular-1),angular,
       coldL,hotL,diskL,jetL,corL,mult};
   }
   function spectrum(s){
     const mix=surface?.spectrum(s.phase);
     const temps=temperatures.map(v=>max(1,v*s.mult));
     function planck(a,T){return a.y/Math.expm1(a.x/T)/T**4}
     function point(nu){
       const a=node(nu,p.av);
       let disk=0;
       if(s.diskL)for(let j=0;j<144;j++)disk+=weights[j]*planck(a,temps[j]);
       const corr=mix?s.star*(mix.reduce((v,[T,w])=>v+w*planck(a,T),0)-planck(a,s.baseT)):0;
       const star=(planck(a,s.baseT)*s.coldL+planck(a,s.hot)*s.hotL+corr)/dist;
       const total=star+(disk*s.diskL+a.jet*s.jetL+a.cor*s.corL)/dist;
       return {nu,star,total};
     }
     const optical=Array.from({length:121},(_,i)=>{const nm=350+4*i;return {...point(c/(nm*1e-9)),nm}});
     function integrate(lo,hi){
       const xs=[lo,...grids.filter(f=>f>lo&&f<hi),hi];
       let f0=point(lo).total,z=0;
       for(let j=1;j<xs.length;j++){
         const f=point(xs[j]).total;z+=.5*(f+f0)*(xs[j]-xs[j-1]);f0=f;
       }
       return z;
     }
     return {optical,soft:integrate(.3*kev,2*kev),hard:integrate(15*kev,50*kev)};
   }
   if(p.duration/p.period>250)return {invalid:'Más de 250 órbitas en pantalla. Acortá la ventana de observación.'};
   const N=resolution*max(320,Math.ceil((96+160*p.ecc)*p.duration/p.period),
     coupled?Math.ceil(10*p.duration/min(flow.info.tau,p.thermal,p.response===2?p.delay:Infinity)):0);
   const ts=new Set(Array.from({length:N+1},(_,i)=>p.duration*i/N));
   for(let orbit=0;orbit<=1+p.duration/p.period;orbit++){
     for(const offset of [0,.5]){
       const when=(orbit+offset-p.phase/360)*p.period;
       if(when>=0&&when<=p.duration)ts.add(when);
     }
   }
   if(p.stage!==0)for(let j=1;j<=240*resolution;j++){
     const t=j*flow.info.tau/(12*resolution);
     if(t<=p.duration)ts.add(t);
   }
   const rows=[...ts].sort((a,b)=>a-b).filter((v,j,x)=>!j||v-x[j-1]>1e-10).map(t=>state(t));
   info.peakDay=rows.reduce((a,b)=>b.inflow>a.inflow?b:a).t;
   info.visible=Flow.visible(rows,p);info.source=Flow.visible(rows,p,false);
   info.coupled=coupled;
   if(p.path===1&&p.stage!==2)info.cycles=Feedback.analyse(rows,p.duration);
   if(p.target)info.rocheVolume=surface.radius;
   if(coupled||p.target){
     if(coupled)Object.assign(info,feedback.info);
     info.life={reason:'feedback'};info.gw=info.life;
     return {info,state,spectrum,rows,p};
   }
   function margin(rate){
     const s=state(0,rate);return min(p.limit-s.g,s.delta-p.contrast);
   }
   if(p.path===1)info.heatingRatio=state(0,flow.info.loss).heat/rows[0].star;
   info.life=Flow.clock(p,flow,md0,margin);
   info.gw=Flow.clock(p,flow,md0,margin,true);
   if(p.path===1&&p.stage===2&&flow.info.loss<=md0&&margin(flow.info.loss)>0){
     let l=0,r=100;
     for(let j=0;j<50;j++){
       const x=(l+r)/2;
       if(margin(flow.info.loss*exp(-x))>=0)l=x;else r=x;
     }
     info.drainBound=l*flow.info.tau;
   }
   return {info,state,spectrum,rows,p};
 }
 return {create};
})();

// Phase zero = inferior conjunction of the donor. First orbit, no arbitrary phase shift.
// Local, schematic canvas rendering. Photometry comes only from model.js.
const Art=(()=>{
 const {PI:pi,cos,sin,sqrt,abs,min,max,exp,log10}=Math;
 const tau=2*pi;
 function context(canvas){
   const w=canvas.clientWidth,h=canvas.clientHeight,d=min(2,devicePixelRatio||1);
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
     canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
   }
   const ctx=canvas.getContext('2d');
   ctx.setTransform(d,0,0,d,0,0);
   ctx.clearRect(0,0,w,h);
   return {ctx,w,h};
 }
 function random(seed){
   return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 }
 function rgb(a,alpha=1){return 'rgba('+a.map(v=>Math.round(min(255,v))).join(',')+','+alpha+')'}
 function mix(a,b,u){return a.map((v,j)=>v+(b[j]-v)*u)}
 function palette(x,stops){
   for(let j=1;j<stops.length;j++)if(x<=stops[j][0]){
     const [u,a]=stops[j-1],[v,b]=stops[j];return mix(a,b,max(0,(x-u)/(v-u)));
   }
   return stops.at(-1)[1];
 }
 function temperature(T){return palette(T,[[2000,[255,77,18]],[4400,[255,160,71]],[6000,[255,226,182]],[8500,[245,248,255]],[20000,[148,202,255]],[60000,[116,163,255]]])}
 function colorIndex(v){return palette(v,[[-.5,[139,184,255]],[.1,[219,236,255]],[.38,[255,248,228]],[.8,[255,207,147]],[1.5,[255,136,67]],[2.4,[246,77,31]]])}
 function glow(ctx,x,y,r,col,k){
   if(r<=0)return;
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,rgb(col,k));g.addColorStop(.35,rgb(col,.52*k));g.addColorStop(.7,rgb(col,.12*k));g.addColorStop(1,rgb(col,0));
   ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 const paint=document.createElement('canvas'),pw=320;
 paint.width=paint.height=pw;
 const pen=paint.getContext('2d'),pixels=pen.createImageData(pw,pw);
 let rnd=random(75);
 const granules=[];
 for(let j=0;j<pw*pw;j++){
   const x=((j%pw)+.5)*2/pw-1,y=((j/pw|0)+.5)*2/pw-1;
   if(x*x+y*y>=1)continue;
   const z=sqrt(1-x*x-y*y);
   const f=sin(24*x+5*sin(y*14))*sin(17*y+sin(13*z))*.035+sin(70*x+4*cos(26*y))*sin(82*y+sin(34*x))*.06;
   granules.push([j*4,x,z,(.45+.64*sqrt(z))*(1+f+(rnd()-.5)*.15)]);
 }
 function star(ctx,x,y,r,s,angle,plane=false){
   const night=temperature(s.baseT),day=temperature(s.hot),uz=2*s.lit-1,ux=sqrt(max(0,1-uz*uz));
   const flux=min(1.12,max(.45,1.04-(s.gs-15)*.044));
   const fade=.58+.42*(s.baseT/s.hot)**.5;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);
   if(!plane){
     const toward=Math.atan2(-s.dy,-s.dx);
     ctx.rotate(s.angle-toward);ctx.scale(s.major,s.minor);ctx.rotate(s.sunAngle);
   }
   ctx.globalCompositeOperation='lighter';
   glow(ctx,-.32*r,0,2.25*r,night,.36*flux);
   glow(ctx,.42*r,0,2.38*r,day,(.2+.54*s.lit)*flux);
   const rng=random(17);
   ctx.strokeStyle=rgb(mix(night,day,s.lit),.095);
   for(let j=0;j<195;j++){
     const a=tau*rng(),d=.04+.11*rng();
     ctx.beginPath();ctx.moveTo(.98*r*cos(a),.98*r*sin(a));
     ctx.quadraticCurveTo(r*(1+1.6*d)*cos(a+d),r*(1+1.6*d)*sin(a+d),r*.99*cos(a+1.6*d),r*.99*sin(a+1.6*d));ctx.stroke();
   }
   ctx.globalCompositeOperation='source-over';
   const data=pixels.data;
   for(const [i,u,z,b] of granules){
     const mu=ux*u+uz*z,lit=max(0,min(1,.5+mu*2.2));
     const shade=fade+(1-fade)*lit;
     for(let j=0;j<3;j++)data[i+j]=(night[j]*(1-lit)+day[j]*lit)*b*flux*shade;
     data[i+3]=255;
   }
   pen.putImageData(pixels,0,0);
   ctx.shadowBlur=14;ctx.shadowColor=rgb(day,.6);
   ctx.drawImage(paint,-r,-r,2*r,2*r);
   ctx.restore();
 }
 function disk(ctx,x,y,r,s,p,scaleMode){
   ctx.save();ctx.translate(x,y);
   const inclination=cos(p.inc*pi/180),ratio=scaleMode?inclination:.17+.44*inclination;
   const power=s.L?max(.16,min(1,(log10(s.L)-26)/4.4)):0;
   const hole=scaleMode?3:r*(.166+.005*p.M);
   if(power){
     const outer=[98,147,255],inner=[255,197,146];
     if(!scaleMode)ctx.rotate(-.14);
     ctx.globalCompositeOperation='lighter';
     if(s.jetL>0){
       const plume=min(1,.18+sqrt(p.jet/10))*power;
       for(const sign of [-1,1]){
         ctx.save();ctx.scale(1,sign);
         const len=r*(.45+1.25*sin(p.inc*pi/180));
         for(let i=1;i<=6;i++){
           const g=ctx.createLinearGradient(0,0,0,len);
           g.addColorStop(0,rgb([209,240,255],plume*.45));
           g.addColorStop(.55,rgb([98,183,255],plume*.14));g.addColorStop(1,rgb(outer,0));
           ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);
           const width=.022*r*i;ctx.lineTo(-width,len);ctx.lineTo(width,len);ctx.fill();
         }
         ctx.restore();
       }
     }
     glow(ctx,0,0,r*1.22,outer,.25*power);
     if(s.diskL>0){
     const rng=random(147);
     ctx.save();ctx.scale(1,ratio);
     glow(ctx,0,0,1.4*r,[117,139,255],.48*power);
     glow(ctx,0,0,.76*r,inner,.6*power);
     for(let i=0;i<560;i++){
       const k=.14+.86*rng(),a=tau*rng(),arc=.2+2*rng();
       const col=palette(k,[[.14,[255,238,187]],[.4,[255,145,82]],[.68,[159,166,255]],[1,[71,102,209]]]);
       ctx.strokeStyle=rgb(col,(1-k)*(.07+.16*rng())*(.96+.45*cos(a))*power);ctx.lineWidth=max(.4,r*.021*rng());
       ctx.beginPath();ctx.arc(0,0,r*k,a,a+arc);ctx.stroke();
     }
     ctx.restore();
     if(!scaleMode){
       for(let j=0;j<35;j++){
         const k=rng();
         ctx.strokeStyle=rgb(inner,power*.12*(1-k));ctx.lineWidth=r*.01;
         ctx.beginPath();ctx.ellipse(0,0,hole*(1.18+k*.54),hole*(1.06+k*.5),0,pi,2*pi);ctx.stroke();
       }
     }
     }
     ctx.globalCompositeOperation='source-over';
   }
   ctx.fillStyle='#030303';ctx.beginPath();ctx.arc(0,0,hole,0,tau);ctx.fill();
   ctx.lineWidth=scaleMode?1.3:1.7;
   ctx.strokeStyle=power?rgb([255,207,154],power):'#7e96bc';
   if(!power)ctx.setLineDash([3,4]);ctx.stroke();ctx.setLineDash([]);
   if(s.diskL&&!scaleMode){
     ctx.globalCompositeOperation='lighter';
     ctx.shadowBlur=10;ctx.shadowColor='#ffa458';ctx.strokeStyle=rgb([255,204,147],power);
     ctx.beginPath();ctx.arc(0,0,hole*1.04,0,tau);ctx.stroke();
     for(let j=-9;j<=9;j++){
       ctx.strokeStyle=rgb([255,192,139],power*.35*exp(-j*j/17));
       ctx.beginPath();ctx.ellipse(0,j*.9,hole*1.95,hole*.72*ratio,0,0,pi);ctx.stroke();
     }
   }
   ctx.restore();
 }
 function stream(ctx,w,cy,r,d,p,s){
   const x=w*.258+.82*r,end=w*.705-d*.32,length=end-x;
   const wind=p.path===2,level=max(.15,min(1,(log10(s.feed)-7)/8));
   const grad=ctx.createLinearGradient(x,0,end,0);
   grad.addColorStop(0,'#ffe1b8');grad.addColorStop(.56,'#ffbf8b');grad.addColorStop(1,'#b5ddff');
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=ctx.fillStyle=grad;
   for(let j=-12;j<=12;j++){
     const y=u=>cy-sin(pi*u)*length*.15+u*d*.055+j*(wind?1+u*length*.025:.24+.7*Math.abs(u-.5));
     ctx.globalAlpha=level*(wind?.09:.12);ctx.beginPath();
     for(let k=0;k<=40;k++)ctx.lineTo(x+length*k/40,y(k/40));
     ctx.stroke();ctx.globalAlpha=.75*level;
     const u=(s.t/p.period*2+(j+13)*.618034)%1;
     ctx.beginPath();ctx.arc(x+u*length,y(u),.5+level*.6,0,tau);ctx.fill();
   }
   ctx.restore();
 }
 function draw(canvas,p,m,s,view) {
   const {ctx,w,h}=context(canvas);
   ctx.fillStyle='#070708';ctx.fillRect(0,0,w,h);
   glow(ctx,w*.7,h*.45,w*.52,[51,66,133],.18);
   const rng=random(33);
   for(let i=0;i<w*h/365;i++){
     const x=w*rng(),y=h*rng(),r=rng()**4*1.1+.2;
     ctx.fillStyle=rgb([198,220,255],rng()*.6+.08);ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
   }
   if(!s)return;
   const cy=h*.49;
   if(view==='point'){
     const col=colorIndex(s.color),r=h*min(.21,max(.015,.095*10**((16-s.g)/12)));
     glow(ctx,w/2,cy,r*5.5,col,.22);glow(ctx,w/2,cy,r*2.4,col,.8);
     glow(ctx,w/2,cy,r,col,1);glow(ctx,w/2,cy,r*.42,[255,255,255],.96);
   }else if(view==='tide'){
     const r=min(.22*h,.212*w),x=w/2,off=s.offset*pi/180;
     ctx.save();ctx.translate(x,cy);
     ctx.strokeStyle='#91b6c7';ctx.setLineDash([3,5]);
     ctx.beginPath();ctx.moveTo(-w*.4,0);ctx.lineTo(w*.4,0);ctx.stroke();
     ctx.fillStyle='#c6deed';ctx.font='12px Segoe UI';ctx.textAlign='right';ctx.fillText('Hacia el BH →',w*.425,-9);
     ctx.setLineDash([]);
     ctx.save();ctx.rotate(off);
     ctx.scale(s.ra/p.R,s.rb/p.R);
     star(ctx,0,0,r,{...s,lit:.5},Math.atan2(-sin(off)/s.rb,cos(off)/s.ra),true);
     ctx.restore();
     ctx.strokeStyle='#fff9';ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
     ctx.rotate(off);ctx.setLineDash([]);
     ctx.strokeStyle='#ffb580';ctx.lineWidth=1.7;
     ctx.beginPath();ctx.ellipse(0,0,r*(1+s.stretch/20),r*(1+s.compression/20),0,0,tau);ctx.stroke();
     ctx.restore();
   }else if(view==='orbit'){
     const q=p.m/p.M,ci=cos(p.inc*pi/180);
     const extent=m.a*(1+p.ecc),rs=p.R*1.14,rd=s.diskL?m.outer:0;
     const k=min(.45*w/max(extent/(1+q)+rs,extent*q/(1+q)+rd),.296*h/(extent/(1+q)*ci+rs),.29*h/((extent*q/(1+q)+rd)*ci));
     const a=k*s.distance/(1+q),dx=a*s.dx,dy=a*s.dy;
     ctx.setLineDash([4,5]);ctx.strokeStyle='#657895';
     for(const f of [1,-q]){
       ctx.beginPath();
       for(let j=0;j<=180;j++){
         const o=Tides.kepler(j/180,p.ecc,p.peri*pi/180),rad=f*k*m.a*o.rho/(1+q);
         ctx.lineTo(w/2+rad*o.s,cy+rad*ci*o.c);
       }
       ctx.stroke();
     }
     ctx.setLineDash([]);
     const one=()=>star(ctx,w/2+dx,cy+dy,p.R*k,s,Math.atan2(-dy,-dx));
     const two=()=>disk(ctx,w/2-q*dx,cy-q*dy,m.outer*k,s,p,true);
     if(cos(s.theta)>0){one();two()}else{two();one()}
     const bar=10**Math.floor(log10(.18*w/k));
     ctx.strokeStyle='#b4c0d9';ctx.beginPath();ctx.moveTo(18,h-65);ctx.lineTo(18+k*bar,h-65);ctx.stroke();
     ctx.fillStyle='#bac6dd';ctx.font='12px Segoe UI';ctx.fillText(bar+' R☉',18,h-71);
   }else{
     const r=min(h*.245,w*.144)*min(1.11,.79*(p.R/.806)**.46);
     const d=min(w*.26,h*.59)*min(1.03,.88*(m.outer/1.8)**.25);
     if(s.feed>0)stream(ctx,w,cy,r,d,p,s);
     disk(ctx,w*.705,cy,d,s,p,false);
     star(ctx,w*.258,cy,r,s,0);
   }
 }
 return {draw,context,rgb,colorIndex};
})();

// Derived observing windows and local secular scenario. Values are never population forecasts.
const rateYear=v=>sci(v*Flow.Y/Flow.MS)+' M☉/año';
function timeSpan(days){
 if(days==null)return '—';
 if(days===0)return '0 h';
 if(days<1/24)return fmt(days*1440,1)+' min';
 return days<1?fmt(days*24,2)+' h':fmt(days,2)+' d';
}
function yearsSpan(v){
 if(v==null)return '—';
 if(v<1)return timeSpan(v*365.25);
 if(v>1e9)return sci(v)+' años';
 if(v>=1e6)return fmt(v/1e6,2)+' millones de años';
 return fmt(v,v<100?1:0)+' años';
}
function prediction(life){
 if(life.reason==='censored')return '≥ '+yearsSpan(life.years);
 if(life.reason==='crossing')return '≈ '+yearsSpan(life.years);
 return {driven:'El aporte no decrece',faint:'Bajo el umbral',unstable:'Respuesta inestable o marginal',regime:'Fuera del régimen'}[life.reason]??'Sin estimación';
}
function forecasts(info,p){
 const w=info.visible,src=info.source;
 const span=p.duration;
 const fraction=100*w.total/span;
 const mark=(z)=>z.windows.map(([a,b])=>'<i style="left:'+100*a/span+'%;width:'+100*(b-a)/span+'%"></i>').join('');
 $('visibility').innerHTML='<div class="line"><h2>Visibilidad de la acreción</h2><button class="link" id="observe">Ajustar límites</button></div>'+
 '<div class="line durationHead"><b>'+timeSpan(w.total)+' de '+timeSpan(span)+'</b><strong>'+fmt(fraction,1)+' %</strong></div>'+
 '<div class="track"><div class="source">'+mark(src)+'</div><div class="excess">'+mark(w)+'</div><span id="now"></span></div>'+
 '<div class="line foot"><span>0 d</span><span>Gris · fuente &nbsp; / &nbsp; Naranja · exceso visible</span><span>'+fmt(span,1)+' d</span></div>'+
 '<div class="rules">g ≤ '+fmt(p.limit,1)+' mag &nbsp; · &nbsp; Δg ≥ '+fmt(p.contrast,3)+' mag &nbsp; · &nbsp; <span id="instant"></span></div>';
 $('observe').onclick=()=>{group='time';controls();schedule();document.querySelector('.controls').scrollIntoView({block:'nearest'})};
 const last=w.windows.at(-1);
 const final=last?(last[1]>=span-1e-9?'Sigue al cierre':'Día '+fmt(last[1],4)):'Sin señal';
 const items=[['Fuente visible',timeSpan(src.total)],['Exceso acumulado',timeSpan(w.total)],['Intervalo más largo',timeSpan(w.longest)],['Última ventana',final]];
 let text='Los intervalos suponen seguimiento continuo y una comparación con la misma estrella sin acreción. Las ventanas en los bordes pueden estar recortadas.';
 const extra=[];
 if(p.target){
   text+=' La comparación óptica cubre fases orbitales. Las ventanas de visibilidad y la evolución temporal dependen de hipótesis de suministro sin calibrar. Se omite el reloj secular.';
 }else if(info.coupled){
   extra.push(['Temperatura de base',fmt(p.T,0)+' K'],['Máxima acreción / Eddington',fmt(info.peak*100,2)+' %']);
   text+=' La retroalimentación se integra sólo en esta ventana. El plazo secular de atmósfera fija queda desactivado. La sombra local y la respuesta térmica son hipótesis.';
   if(info.edge)text+=' La razón de masas requiere usar el borde de calibración de Ritter.';
 }else if(p.path===1&&p.stage!==2){
   extra.push(['Sin pérdida de momento orbital',prediction(info.life)],['Con contracción gravitacional',prediction(info.gw)]);
   text+=' Los dos plazos estiman hasta cuándo quedaría alguna fase orbital favorable bajo una evolución local de L1. El signo ≥ marca el límite del cálculo. El plazo se cuenta desde un disco establecido, sin sumar el arranque. Son escenarios sensibles a ζ★. Se omiten evolución nuclear, respuesta atmosférica a la irradiación y frenado magnético.';
   if(info.heatingRatio>.1)text+=' En régimen, la potencia absorbida equivale a '+fmt(info.heatingRatio,2)+' veces la luminosidad propia de la estrella. La hipótesis de atmósfera fija es especialmente incierta.';
   if(info.edge)text+=' La razón de masas exige fijar un coeficiente de Ritter en el borde de su calibración.';
 }else if(p.stage===2&&p.path){
   if(p.path===1)extra.push(['Límite por vaciado, mejor fase',info.loss>info.md0?'Régimen supercrítico':timeSpan(info.drainBound??0)]);
   text+=' El corte en el día cero es un supuesto. El gas que queda en el disco sigue alimentando el agujero negro.';
 }else if(p.path===2){
   text+=' La duración del viento es desconocida. El modelo estima ventanas repetibles mientras se mantenga. El cociente masa/pérdida no mide la vida del fenómeno.';
 }else text+=' El control sin transferencia muestra el brillo de la estrella sola.';
 const windowRows=w.windows.map(([a,b])=>'<tr><td>'+fmt(a,5)+'</td><td>'+fmt(b,5)+'</td><td>'+timeSpan(b-a)+'</td></tr>').join('');
 $('forecast').innerHTML='<div class="line"><h2>¿Cuánto tiempo se podría ver?</h2><button id="windowsFile">Intervalos CSV</button></div><div class="times">'+items.concat(extra).map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div><p>'+text+'</p>'+
 '<details><summary>'+w.windows.length+' intervalos con exceso detectable</summary><div class="windowList"><table><thead><tr><th>Desde el día</th><th>Hasta el día</th><th>Tiempo</th></tr></thead><tbody>'+windowRows+'</tbody></table></div></details>';
 $('windowsFile').onclick=()=>download('BH20-sistema-ventanas.csv','text/csv',['start_day,end_day,duration_day,left_censored,right_censored,limit_g_AB,minimum_delta_g,dist_pc,Av_mag',...w.windows.map(([a,b])=>[a,b,b-a,a<=1e-9,b>=span-1e-9,p.limit,p.contrast,p.dist,p.av].join(','))].join('\r\n'));
}
function transportReadout(m,s,p){
 const row={
   'Período orbital efectivo':fmt(m.period,6)+' d',
   'Pérdida instantánea':rateYear(s.lost),'Entrada al disco':rateYear(s.feed),
   'Acreción interior':rateYear(s.inflow),'Tiempo viscoso':timeSpan(m.tau),
   'Tasa / tasa de Eddington':sci(s.md),'Masa del disco':sci(s.disk)+' kg',
   'Cedido por la estrella':sci(s.donated)+' kg','Gas que escapó':sci(s.escaped)+' kg',
   'Color g − r sin acreción':fmt(s.color0,4),'Cambio del color total':fmt(s.color-s.color0,4)+' mag',
   'Cambio de color de la estrella':fmt(s.cs-s.color0,4)+' mag','Δg frente a la estrella sola':fmt(s.delta,5)+' mag','g sin acreción':fmt(s.g0,4)+' mag',
   'Contraste y brillo suficientes':s.detectable?'Sí':'No'
 };
 if(m.coupled)Object.assign(row,{'Temperatura local en L1':fmt(s.nozzle,1)+' K','Altura de presión actual':fmt(s.scaleKm,2)+' km','Expansión por escala':fmt(s.expansion,2)+' km','Separación en alturas actuales':fmt(s.heights,3),'Paso de luz hacia L1':fmt(s.transmission*100,3)+' %','Suministro / valor frío':fmt(s.boost,3),'Radio de circularización':fmt(p.circular,3)+' R☉'});
 else if(p.path===1)Object.assign(row,{'Altura de presión':fmt(m.Hp,2)+' km','Distancia a Roche':fmt(p.gap*m.Hp,2)+' km',
   'Radio de circularización':fmt(p.circular,3)+' R☉','Respuesta del lóbulo ζᴸ':fmt(m.life.zL,3),
   'Tiempo térmico':yearsSpan(m.life.kh),'Tiempo a mitad del aporte sin pérdidas de J':yearsSpan(m.life.half)});
 if(p.path===2)Object.assign(row,{'Velocidad terminal':fmt(m.terminal/1000,0)+' km/s','Captura media en régimen':sci(m.efficiency*100)+' %',
 'Radio de captura / distancia máx.':fmt(m.maxRatio,3)});
 row['Escala m / pérdida de referencia']=yearsSpan(m.clock);
 return row;
}

// L1 only. Both spark lines share a time axis and have independent magnitude scales.
function cyclePanel(m){
 const c=m.info.cycles,span=m.p.duration;
 const title={repeat:'Ciclo simulado · '+fmt(c.days,2)+' d',flat:'Acreción casi constante',varying:'Oscilación sin repetición estable',short:'Sin ciclos suficientes'};
 $('outcome').textContent=title[c.state];
 $('nextPeak').disabled=!c.days;
 $('nextPeak').onclick=()=>jump((c.times.find(x=>x>t+1e-6)??c.times[0])/span);
 function row(k,label,width,ink){
   const data=m.rows;
   let a=Infinity,b=-Infinity;
   for(const v of data){a=Math.min(a,v[k]);b=Math.max(b,v[k])}
   const size=Math.max(.001,b-a);
   const points=data.map(v=>[+(1000*v.t/span).toFixed(2),+(20+34*(v[k]-.5*(a+b))/size).toFixed(2)].join(',')).join(' ');
   return '<div class="trend" style="--ink:'+ink+'"><span>'+label+'</span><svg viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+points+'"/></svg><b>'+(width<.001?'&lt; 0,001':fmt(width,3))+' mag</b></div>';
 }
 $('spark').innerHTML=row('meanG','Brillo g',c.g,'#ffb580')+row('meanColor','Color g − r',c.color,'#d3b8ff')+
 '<div class="place"><div id="late"></div><i id="clockMark"></i></div>';
 $('cycleNote').textContent='Vista fija · 0 a '+fmt(span,1)+' d. Recorridos en la mitad sombreada. Órbita de '+fmt(m.info.period,3)+' d.';
 $('spark').onpointerdown=e=>{
   const box=$('spark').querySelector('svg').getBoundingClientRect();
   jump((e.clientX-box.left)/box.width);
 };
}

'use strict';
const $=id=>document.getElementById(id);
const fmt=(x,d=2)=>x==null?'—':x.toLocaleString('es-UY',{minimumFractionDigits:d,maximumFractionDigits:d});
const sci=(x,d=2)=>x===0?'0':x.toExponential(d).replace('.',',');
const base={target:0,grav:.25,limb:.6,response:0,coupling:50,thermal:.41,delay:.82,knee:1,steep:14,M:8.5,spin:0,m:.9,R:1,T:5300,period:6,phase:0,inc:60,dist:3000,av:.8,
 eff:50,jet:0,corona:22,outer:10000,ecc:0,peri:0,poly:1.5,law:2,damp:-9,duration:3,
 path:1,stage:0,gap:1,rho:-3.6,mu:1.3,zeta:-1/3,wind:-3,vinf:1.8,beta:1,alpha:.2,aspect:.08,limit:20.5,contrast:.1};
const systems={
 gro:{target:1,M:6.3,m:2.4,period:2.62191,inc:70.2,T:6336,spin:.70,dist:3200,av:3.72,grav:.25,limb:.6},
 lmc:{target:2,M:6.98,m:3.63,period:1.7048089,inc:69.24,T:15500,spin:.21,dist:48084,av:.223,grav:.25,limb:.35,mu:.62},
 maxi:{target:3,M:6.75,m:.49,period:.68549,inc:73.5,T:4250,spin:0,dist:2960,av:.713,grav:.08,limb:.7},
 aligned:{target:3,M:8.48,m:.611,period:.68549,inc:63,T:4250,spin:.14,dist:2960,av:.713,grav:.08,limb:.7}
};
for(const o of Object.values(systems))Object.assign(o,{phase:180,response:1,rho:-4.5,gap:6,duration:o.period*5});
const trial={gap:5,rho:-2.5,alpha:.4,aspect:.16,duration:72};
const presets={...systems,mix:{stage:1,duration:12,response:1},cycle:{...trial,response:2},smooth:{...trial,response:2,steep:5},hot:{...trial,response:1},
 fixed:{...trial},contact:{},onset:{stage:1,duration:12},drain:{stage:2,duration:55},
 wind:{path:2,M:8,m:12,T:25000,R:5.5,mu:.62,period:6,ecc:.35,wind:-2.5,dist:5500,duration:12,contrast:.01},
 quiet:{path:0,m:.6,R:.806,T:4500,period:1.5,ecc:.45,peri:90}};
const groups={
 geometry:[['grav','Gravedad · exponente β','',0,.35,.005],['limb','Limbo · coeficiente u','',0,1,.01]],
 feedback:[
  ['coupling','Irradiación hacia L1','%',0,100,1],
  ['thermal','Respuesta térmica','d',.03,10,.01,1],
  ['delay','Retardo de sombra','d',.03,30,.01,1],
  ['knee','Umbral de sombra','% Edd',.1,100,.01,1],
  ['steep','Pendiente de sombra','',1,20,.1]],
 flow:[],
 tide:[
  ['ecc','Excentricidad','e',0,.65,.001],
  ['period','Período orbital','d',.15,30,.00001,1],
  ['peri','Orientación del periastro','°',0,360,1],
  ['damp','Amortiguación','log₁₀ ζ',-10,-2,.1]],
 star:[
  ['T','Temperatura inicial','K',2500,45000,10],
  ['R','Radio estelar','R☉',.1,20,.001,1],
  ['m','Masa estelar','M☉',.1,40,.01,1],
  ['eff','Irradiación absorbida','%',0,100,1],
  ['ecc','Excentricidad','e',0,.65,.001],
  ['period','Período orbital','d',.15,30,.00001,1]],
 bh:[
  ['M','Masa del agujero','M☉',3,40,.1],
  ['spin','Espín','a*',-.998,.998,.001],
  ['alpha','Viscosidad α','',.01,.5,.005,1],
  ['aspect','Espesor del disco H/R','',.01,.2,.001,1],
  ['outer','Radio del disco','GM/c²',1000,500000,100,1],
  ['corona','Fracción coronal','%',0,100,1],
  ['jet','Luz del chorro','%',0,20,.1]],
 orbit:[
  ['period','Período orbital','d',.15,30,.00001,1],
  ['inc','Inclinación','°',0,85,1],
  ['phase','Anomalía media inicial','°',0,360,1],
  ['dist','Distancia','pc',10,75000,1,1],
  ['av','Extinción Aᵥ','mag',0,6,.01]],
 time:[
  ['duration','Ventana observada','d',.1,90,.1,1],
  ['limit','Magnitud límite g','AB',10,30,.1],
  ['contrast','Exceso mínimo Δg','mag',.001,4,.001,1],
  ['dist','Distancia a la Tierra','pc',10,75000,1,1],
  ['av','Extinción Aᵥ','mag',0,6,.01]]
};
const contact=[['gap','Distancia al lóbulo','Hₚ',0,8,.01],['rho','Densidad · log₁₀','kg/m³',-7,-2,.05],['zeta','Respuesta radial ζ★','',-1,2,.01]];
const winds=[['wind','Potencia · log₁₀','L★',-7,-1,.05],['vinf','Velocidad final','v esc',.6,4,.01],['beta','Exponente β','',.5,2,.01]];
const gas=['mu','Peso molecular μ','mₚ',.5,2,.01];
const schema=Object.fromEntries([...Object.values(groups).flat(),...contact,...winds,gas].map(v=>[v[0],v]));
let p={...base,...presets.gro},t=0,mode='scene',group='star',plot='g',model,ref=null,current,playing=false,then=0,pending=false;
let needsModel=true,timer;
function status(msg){
 clearTimeout(timer);$('message').textContent=msg;$('message').hidden=false;
 timer=setTimeout(()=>$('message').hidden=true,5500);
}
function toggle(id,key,v){
 for(const b of $(id).children)b.setAttribute('aria-pressed',String(b.dataset[key]===v));
}
function progress(el){
 el.style.setProperty('--progress',100*(el.value-el.min)/(el.max-el.min)+'%');
}
function edit(key,val){
 const pct=t/p.duration;p[key]=val;t=p.duration*pct;
 if(!playing)$('message').hidden=true;
 $('preset').selectedOptions[0].textContent=$('preset').selectedOptions[0].textContent.replace(/ · editado$/,'')+' · editado';
 schedule(true);
}
function controls(){
 const l1=p.path===1;
 $('targetRead').hidden=!p.target;$('path').disabled=!!p.target;
 groups.star=groups.star.filter(v=>!['grav','limb'].includes(v[0]));
 if(p.target)groups.star.push(...groups.geometry);
 const available=l1&&p.stage!==2;
 if(!available&&group==='feedback')group='flow';
 if(!available&&['intrinsic','tone','height'].includes(plot))graph('g');
 document.querySelector('[data-group=feedback]').hidden=!l1;
 document.querySelector('[data-group=feedback]').disabled=!available;
 document.querySelector('[data-group=tide]').hidden=l1;
 for(const b of document.querySelectorAll('[data-plot=intrinsic],[data-plot=tone],[data-plot=height]'))b.hidden=!available;
 $('fbControls').hidden=group!=='feedback';$('response').value=p.response;
 if(l1){
   if(group==='tide')group='flow';
   if(mode==='tide')choose('scene');
   if(['radial','tide'].includes(plot))graph('g');
 }
 for(const b of document.querySelectorAll('[data-group=tide],[data-view=tide],[data-plot=tide],[data-plot=radial]'))b.disabled=l1;
 $('feedSettings').hidden=group!=='flow';
 $('path').value=p.path;$('stage').value=p.stage;$('stage').disabled=!p.path;
 groups.flow=l1?[...contact,gas]:p.path===2?[...winds,gas]:[];
 toggle('groups','group',group);
 $('fields').replaceChildren();
 $('modes').hidden=group!=='tide';
 $('law').value=p.law;$('poly').value=p.poly;
 $('poly').disabled=p.law===0;
 for(const [key,name,unit,lo,hi,step,log] of groups[group]){
   if(l1&&['period','ecc','outer'].includes(key))continue;
   if(p.target&&['phase','R','zeta'].includes(key))continue;
   if(key==='zeta'&&(p.response||p.stage===2))continue;
   if(group==='feedback'&&(!p.response||p.response===1&&!['coupling','thermal'].includes(key)))continue;
   const box=document.createElement('div');box.className='field';
   const id='n-'+key;
   box.innerHTML='<div class="line"><label for="'+id+'">'+name+'</label><div class="number"><input type="number" id="'+id+'" min="'+lo+'" max="'+hi+'" step="any" aria-label="'+name+' en '+unit+'">'+unit+'</div></div><input type="range" min="0" max="10000" step="1" id="s-'+key+'" aria-label="'+name+'"><div class="bounds"><span>'+fmt(lo,Number.isInteger(lo)?0:lo===-.998?3:2)+'</span><span>'+fmt(hi,Number.isInteger(hi)?0:hi===.998?3:2)+'</span></div>';
   $('fields').append(box);
   const num=$(id),bar=$('s-'+key),offset=lo?0:step*10;
   const encode=v=>log?Math.log((v+offset)/(lo+offset))/Math.log((hi+offset)/(lo+offset)):(v-lo)/(hi-lo);
   const decode=u=>log?(lo+offset)*((hi+offset)/(lo+offset))**u-offset:lo+u*(hi-lo);
   function sync(){
     bar.value=10000*encode(p[key]);bar.setAttribute('aria-valuetext',p[key]+' '+unit);progress(bar);
   }
   num.value=String(+p[key].toPrecision(7));sync();if(key==='damp'&&p.law<2)num.disabled=bar.disabled=true;
   bar.onkeydown=e=>{
     const dir={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];
     if(!dir)return;
     e.preventDefault();
     const v=p[key]+dir*step*(e.shiftKey?10:1);
     num.value=Number(Math.max(lo,Math.min(hi,v)).toPrecision(9));
     edit(key,+num.value);sync();
   };
   bar.oninput=()=>{
     const v=Math.round(decode(+bar.value/10000)/step)*step;
     num.value=Number(Math.max(lo,Math.min(hi,v)).toPrecision(9));
     edit(key,+num.value);sync();
   };
   num.oninput=()=>{
     if(num.value!==''&&num.validity.valid){edit(key,+num.value);sync()}
   };
   num.onblur=()=>{if(num.value===''||!num.validity.valid)status('Valor fuera de rango para '+name+'. Se conserva el último válido.');num.value=String(+p[key].toPrecision(7))};
   num.onkeydown=e=>{if(e.key==='Enter')num.blur()};
 }
}
function note(m,s){
 const notes={
   feedback:!p.response?'Control con escala atmosférica fija. La cara irradiada sigue emitiendo luz.':p.response===1?'La irradiación local es una fracción del calentamiento medio del hemisferio. El gas se expande y aumenta la tasa de escape.':'La sombra atenúa sólo la luz que llega a L1. El umbral fija la mitad de transmisión. Una pendiente alta simula una transición brusca. Probá reducirla a 5.',
   flow:p.target?'El período queda fijo. El radio se ajusta al variar la distancia al lóbulo. La densidad y la irradiación son supuestos.':p.path===1?'Cada altura de presión adicional reduce el suministro de forma exponencial. El período se ajusta al lóbulo. La densidad y el peso molecular son supuestos de la atmósfera. Las mareas débiles quedan desactivadas.':p.path===2?'Sólo se captura una fracción del viento. Se supone que esa materia forma un disco. Probá variar el período y la excentricidad en Marea.':'Sistema de control sin aporte ni disco. Podés estudiar sus mareas.',
   tide:'El índice n fija la concentración de masa. Una ζ menor reduce el amortiguamiento. Aumentá la excentricidad para concentrar la marea cerca del periastro.',
   star:p.target?'Se integra una superficie de Roche. La temperatura es la referencia efectiva. Gravedad y limbo modifican la curva de la estrella.': 'La irradiación indica qué fracción de la luz interceptada se vuelve calor. El radio aislado y la masa determinan los tiempos naturales.',
   bh:'ṁ usa la tasa de Eddington con eficiencia del ISCO. El chorro recibe una parte del total y la corona una parte de la emisión directa restante.',
   orbit:p.target?'La fase cero es la conjunción inferior de la donante. La distancia y la extinción afectan sobre todo el brillo sin ajuste.': 'A 0° el sistema se ve de frente. La fase cero marca el periastro. La orientación se mide desde la conjunción superior. La distancia y el polvo cambian el brillo observado.',
   time:'Δg mide cuánto se aclara la fuente frente a la misma estrella sin acreción. La distancia a la Tierra modifica la magnitud aparente a extinción fija.'
 };
 const line=group==='feedback'?'L1 · '+fmt(s.nozzle,0)+' K · ΔH '+fmt(s.expansion,1)+' km · '+fmt(s.boost,2)+'× aporte':'Separación '+fmt(s.distance,4)+' R☉ · Período '+fmt(m.period,5)+' d';
 $('controlNote').innerHTML='<p><b>'+line+'</b></p><p>'+notes[group]+'</p>'+
 (p.path!==1&&p.law>=2&&p.ecc>0&&[m.modeMin,m.radialMin].some(min=>Math.abs(m.period*1440/min-Math.round(m.period*1440/min))<.03&&m.period*1440/min<65)?'<p class="warn">Un armónico queda cerca de un modo propio. Probá variar el período ±1 % para evaluar sensibilidad.</p>':'')+
 (m.coupled?'<p class="warn">Ensayo local sin calibración. ΔH es la expansión por escala de presión.</p>':s.heat>.1*s.star?'<p class="warn">Irradiación fuerte. La atmósfera de suministro se mantiene fija. La tasa y el plazo son inciertos.</p>':'')+
 (m.dissipation>.1*s.star?'<p class="warn">Disipación estimada superior al 10 % de la luz estelar propia. Se omite su respuesta térmica.</p>':'')+(s.md>1?'<p>Régimen supercrítico aproximado.</p>':s.md>0&&s.md<.01?'<p>Eficiencia reducida aproximada a baja tasa.</p>':'');
}
function chart(s,sp){
 const {ctx,w,h}=Art.context($('curve'));
 const sed=plot==='sed';
 const list=sed?sp.optical:model.rows;
 const x0=sed?350:0,x1=sed?830:p.duration;
 const labels={
   intrinsic:['g · mag AB','Magnitud con 50 % de cara expuesta visible, para aislar la variación propia. Tiempo en días.'],
   tone:['g − r · mag','Color con la misma orientación en todo el ensayo. Valores menores indican un color más azul. Tiempo en días.'],
   height:['Hₚ · km','Altura de presión local. Su aumento mide expansión por escala atmosférica, con radio estelar fijo. Tiempo en días.'],
   flow:['10⁻⁹ M☉/año','Entrada al disco y tasa interior en función del tiempo en días. En régimen constante pueden coincidir.'],
   tide:['Δ radio (%)','Desviación de los semiejes en el plano orbital frente al radio aislado. Tiempo en días.'],
   radial:['Δ radio (%)','Radio equivalente al volumen. La variación dinámica se calcula a segundo orden. Tiempo en días.'],
   color:['g − r · mag','Valores menores indican un color más azul. Estrella incluye la cara irradiada. Tiempo en días.'],
   g:['g · mag AB','Menor magnitud significa mayor brillo. Tiempo en días.'],
   temp:['Temperatura · K','Temperaturas de ambos hemisferios en función del tiempo en días.'],
   size:['Ancho aparente · µas','En microsegundos de arco sobre el eje entre los centros. El ancho orbital puede variar aunque el radio estelar sea fijo. Tiempo en días.'],
   sed:['Fν · mJy','Longitud de onda en nm. Continuo observado con extinción, sin líneas espectrales.']
 };
 const series={
   intrinsic:[['Sistema sin fase',v=>v.meanG],['Sin acreción',v=>v.g0]],
   tone:[['Sistema sin fase',v=>v.meanColor],['Sin acreción',v=>v.color0]],
   height:[['Cerca de L1',v=>v.scaleKm],['Fría',()=>model.info.Hp]],
   flow:[['Acreción',v=>v.inflow*Flow.Y/Flow.MS*1e9],['Suministro',v=>v.feed*Flow.Y/Flow.MS*1e9]],
   tide:[['Eje largo',v=>v.stretch],['Eje corto',v=>v.compression]],
   radial:[['Volumétrico',v=>v.radial],['Estrella aislada',()=>0]],
   color:[['Sistema',v=>v.color],['Estrella',v=>v.cs],['Sin acreción',v=>v.color0]],
   g:[['Sistema',v=>v.g],['Sin acreción',v=>v.g0]],
   temp:[['Cara expuesta',v=>v.hot],['Sin irradiar',v=>v.baseT],...(model.info.coupled?[["L1",v=>v.nozzle]]:[])],
   size:[['Estrella + disco',v=>v.extent],['Estrella',v=>v.starWidth]],
   sed:[['Sistema',v=>v.total*1e29],['Estrella',v=>v.star*1e29]]
 }[plot];
 const colors=['#ffb580','#d3b8ff','#e9ebe9'];
 $('chartTitle').textContent=sed?'Espectro':'Evolución';
 $('legend').innerHTML=series.map(([name],j)=>'<span style="--s:'+colors[j]+'">'+name+'</span>').join('')+labels[plot][0];
 $('chartNote').textContent=labels[plot][1];
 const values=series.flatMap(([,f])=>list.map(f));
 let a=Infinity,b=-Infinity;for(const v of values){a=Math.min(a,v);b=Math.max(b,v)}
 const margin=Math.max((b-a)*.1,plot==='flow'?Math.max(Math.abs(b)*.03,1e-12):plot==='temp'?10:sed?Math.abs(b)*.01:plot==='radial'||plot==='tide'?1e-9:plot==='size'?.005:.025);
 a-=margin;b+=margin;
 if(sed||plot==='flow')a=Math.max(0,a);
 const left=60,right=w-13,top=14,bottom=h-25;
 const X=u=>left+(right-left)*(u-x0)/(x1-x0);
 const Y=v=>top+(bottom-top)*((plot==='g'||plot==='intrinsic')?(v-a):(b-v))/(b-a);
 ctx.font='12px Segoe UI';ctx.textBaseline='middle';ctx.textAlign='right';
 for(let j=0;j<=4;j++){
   const v=a+(b-a)*j/4;
   ctx.strokeStyle='#393838';ctx.beginPath();ctx.moveTo(left,Y(v));ctx.lineTo(right,Y(v));ctx.stroke();
   ctx.fillStyle='#b9b8ba';ctx.fillText((Math.abs(v)>9999||b-a<.01)?sci(v,1):fmt(v,b-a>50?0:b-a<.1?3:2),left-7,Y(v));
 }
 ctx.textAlign='center';
 const steps=w<430?4:6;
 for(let j=0;j<=steps;j++){
   const v=x0+(x1-x0)*j/steps;
   ctx.fillText(sed?String(v):fmt(v,Number.isInteger(v)?0:2),Math.min(w-17,X(v)),h-10);
 }
 for(let k=series.length-1;k>=0;k--){
   const f=series[k][1];
   ctx.strokeStyle=colors[k];ctx.lineWidth=k===0?2.4:1.8;ctx.setLineDash(k===2?[2,4]:k?[5,4]:[]);
   ctx.beginPath();
   list.forEach((v,i)=>ctx[i?'lineTo':'moveTo'](X(sed?v.nm:v.t),Y(f(v))));
   ctx.stroke();ctx.setLineDash([]);
 }
 if(!sed){
   ctx.strokeStyle='#bfbab7';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X(t),top);ctx.lineTo(X(t),bottom);ctx.stroke();
   series.forEach(([,f],j)=>{ctx.fillStyle=colors[j];ctx.beginPath();ctx.arc(X(t),Y(f(s)),4,0,Math.PI*2);ctx.fill()});
 }
 $('curve').style.cursor=sed?'default':'crosshair';
}
function values(m,s,sp){
 const f=fmt;
 return {
 'Transferencia de materia':transportReadout(m,s,model.p),
 ...(p.path===1?{}:{ 'Marea y oscilaciones':{
 'Separación mínima':f(m.periastron,3)+' R☉','Intensidad ε':sci(s.eps),
 'Semieje largo en el plano':f(s.ra,6)+' R☉','Semieje corto en el plano':f(s.rb,6)+' R☉',
 'Radio polar':f(s.rz,6)+' R☉','Radio hacia el BH':f(s.depth,6)+' R☉',
 'Eje largo respecto al BH':p.law?f(s.offset,3)+'°':'—',
 'Cociente P / P₂':f(m.period*1440/m.modeMin,3),'Cociente P / P radial':f(m.period*1440/m.radialMin,3),
 'Radio volumétrico':f(s.R,7)+' R☉','Cambio de radio':sci(s.radial,3)+' %',
 'Recorrido por órbita':m.radialPP<1e-12?'≈ 0 %':sci(m.radialPP,3)+' %',
 'Período propio ℓ = 2':f(m.modeMin,2)+' min','Período propio radial':f(m.radialMin,2)+' min',
 'Disipación media ℓ = 2':sci(m.dissipation)+' W','Pérdida orbital estimada':sci(m.drift*100)+' %'}}),
 'Estrella compañera':{
 'Radio de referencia':f(model.p.R,4)+' R☉','Ancho angular':f(s.starWidth,3)+' µas',
 'Temperatura sin irradiar':f(s.baseT,0)+' K','Cara caliente':f(s.hot,0)+' K',
 'Cara caliente visible':f(100*s.lit,1)+' %','Luminosidad propia':sci(s.star/3.828e26)+' L☉',
 'Con calor absorbido':sci(s.starSolar)+' L☉','Potencia absorbida':sci(s.heat)+' W',
 'Color g − r':f(s.cs,3),'Magnitud g':f(s.gs,3),'Magnitud r':f(s.rs,3)},
 'Órbita y agujero negro':{
 'Separación':f(s.distance,3)+' R☉','Separación proyectada':f(s.gap,3)+' µas',
 'Roche indicativo':f(100*s.fill,1)+' %','Fase orbital':f(p.target?s.orbitalPhase:s.phase,4),
 'Velocidad radial':f(s.rv,1)+' km/s','Semiamplitud K₂':f(m.K2,1)+' km/s','Función de masa':f(m.fm,3)+' M☉',
 'Desvío geométrico de flujo':f(s.tide,4)+' %',
 'Eco geométrico':f(s.echo,2)+' s','Radio del horizonte':f(m.horizon_km,2)+' km',
 'ISCO ecuatorial':f(m.ri*m.rg_km,2)+' km','Radio exterior del disco':s.L?f(m.outer,3)+' R☉':'Sin emisión'},
 'Sistema y acreción':{
 'Brillo g / r':f(s.g,3)+' / '+f(s.r,3),'Color g − r':f(s.color,3),
 'Ancho estrella + disco':f(s.extent,3)+' µas',
 'Estrella en g':f(s.share*100,2)+' %','Disco en g':f(s.diskShare*100,2)+' %','Chorro en g':f(s.jetShare*100,2)+' %','Corona en g':sci(s.corShare*100)+' %',
 'Potencia de acreción':sci(s.L)+' W','Luminosidad total':sci(s.solar)+' L☉',
 'Entrada de masa':sci(s.inflow)+' kg/s','Masa que atravesó el borde interior':sci(s.mass)+' kg',
 '0,3–2 keV':sci(sp.soft)+' W/m²','15–50 keV':sci(sp.hard)+' W/m²'}
 };
}
function show(m,s,sp){
 $('captions').innerHTML=mode==='tide'?'<div class="center"><strong>Corte ecuatorial · '+$('law').selectedOptions[0].textContent+'</strong><small>Blanco: esfera inicial · Naranja · deformación ×5</small></div>':mode==='scene'?'<div><strong>Estrella</strong><small>'+fmt(s.R,3)+' R☉ · '+fmt(s.baseT,0)+' K de base</small></div><div><strong>Agujero negro'+(s.diskL?' y disco':'')+'</strong><small>'+fmt(p.M,p.target?2:1)+' M☉ · Esquema sin escala</small></div>':
 '<div class="center"><strong>'+(mode==='point'?'Fuente sin resolver':'Proyección orbital · '+fmt(s.extent,2)+' µas')+'</strong><small>'+(mode==='point'?'Color ilustrativo · Brillo comprimido':'Radios externos a escala · Centro ampliado')+'</small></div>';
 const items=mode==='tide'?[
 ['Eje largo',fmt(s.stretch,3),'%','Frente al radio aislado'],
 ['Radio de volumen',fmt(s.R,6),'R☉','Cambio '+sci(s.radial)+' %'],
 ['Separación',fmt(s.distance,3),'R☉','Marea ε = '+sci(s.eps)],
 ['Brillo en g',fmt(s.g,2),'mag','Color g − r = '+fmt(s.color,3)]
 ]:[
 ['Color total g − r','<i class="swatch" style="background:'+Art.rgb(Art.colorIndex(s.color))+'"></i>'+fmt(s.color,3),'','Sin acreción '+fmt(s.color0,3)],
 ['Brillo en g',fmt(s.g,2),'mag','Estrella irradiada '+fmt(s.gs,2)+' mag'],
 ['Acreción',sci(s.inflow*Flow.Y/Flow.MS),'','M☉/año · Interior del disco'],
 m.coupled?['Expansión en L1',fmt(s.expansion,1),'km','ΔH · '+fmt(s.nozzle,0)+' K']:['Exceso Δg',fmt(s.delta,3),'mag','Sin acreción '+fmt(s.g0,2)+' mag']
 ];
 $('metrics').innerHTML=items.map(([label,n,u,sub])=>'<div><span>'+label+'</span><b>'+n+' <em>'+u+'</em></b><small>'+sub+'</small></div>').join('');
 current=values(m,s,sp);
 $('readout').innerHTML=Object.entries(current).map(([title,rows])=>'<div><h3>'+title+'</h3>'+Object.entries(rows).map(([label,v])=>'<div class="line"><span>'+label+'</span><b>'+v+(ref?'<small>Ref. '+(ref[title]?.[label]??'—')+'</small>':'')+'</b></div>').join('')+'</div>').join('');
}
function halt(){
 playing=false;$('play').textContent='▶';$('play').setAttribute('aria-label','Reproducir evolución');
}
function render(){
 pending=false;
 const rebuild=needsModel;
 if(needsModel){model=Model.create(p);needsModel=false}
 const bad=!!model.invalid;
 $('analyze').disabled=bad;

 $('cycles').hidden=bad||!model.info?.cycles;
 for(const id of ['play','clock','max','pin','export','save'])$(id).disabled=bad;
 $('near').disabled=bad||p.path===1||p.ecc===0||(p.phase%360!==0&&(1-p.phase/360)*p.period>p.duration);
 $('visibility').hidden=$('forecast').hidden=bad;
 $('max').disabled=bad||!p.path||p.stage===0&&!model.info?.coupled&&(p.path===1||p.ecc===0);
 $('invalid').hidden=!bad;
 $('day').textContent=fmt(t,3);$('clock').value=t/p.duration*10000;progress($('clock'));
 if(bad){
   halt();$('invalid').textContent=model.invalid;
   if(model.minPeriod){
     const fixed=Math.ceil(model.minPeriod*1e5)/1e5;
     $('invalid').append(' La órbita requiere al menos '+fmt(fixed,5)+' días. ');
     if(fixed<=30){
       const fix=document.createElement('button');fix.textContent='Ampliar período';
       fix.onclick=()=>{edit('period',fixed);controls()};$('invalid').append(fix);
     }
   }
   $('invalid').append(document.createElement('br'));
   const reset=document.createElement('button');reset.textContent='Restablecer escenario';reset.onclick=()=>loadPreset();$('invalid').append(reset);
   for(const id of ['metrics','legend','chartNote','readout','captions'])$(id).replaceChildren();
   $('controlNote').textContent='La configuración está fuera del dominio. Ajustá el radio, el disco o el período.';
   Art.context($('curve'));Art.context($('sky'));return;
 }
 const s=model.state(t),sp=model.spectrum(s);
 if(rebuild){forecasts(model.info,model.p);if(model.info.cycles)cyclePanel(model)}
 if(p.target){p.R=model.p.R;}
 if(model.info.cycles)$('clockMark').style.left=100*t/p.duration+'%';
 $('now').style.left=100*t/p.duration+'%';
 $('instant').textContent=s.detectable?'Exceso visible':s.g<=p.limit?'Sólo fuente visible':'Bajo el límite de brillo';
 note(model.info,s);show(model.info,s,sp);chart(s,sp);Art.draw($('sky'),model.p,model.info,s,mode);
}
function schedule(rebuild=false){needsModel||=rebuild;if(!pending){pending=true;requestAnimationFrame(render)}}
function choose(v){
 mode=v;toggle('view','view',mode);schedule();
}
function graph(v){plot=v;toggle('plots','plot',v);schedule()}
const originalNames=Array.from($('preset').options,o=>o.textContent);
function loadPreset(){
 halt();const name=$('preset').value;
 Array.from($('preset').options).forEach((o,i)=>o.textContent=originalNames[i]);
 p={...base,...presets[name]};t=0;
 if(p.target){group='star';graph('g');}
 if(['cycle','smooth','hot','fixed'].includes(name)){group='feedback';graph('intrinsic')}
 else if(group==='feedback')group='flow';
 controls();schedule(true);
}
function jump(u){halt();t=Math.max(0,Math.min(1,u))*p.duration;schedule()}
$('clock').oninput=e=>jump(+e.target.value/10000);
$('max').onclick=()=>jump(model.info.peakDay/p.duration);
$('near').onclick=()=>{
 const f=(1-p.phase/360)%1,next=f+Math.floor(t/p.period-f+1e-8)+1;
 jump((next*p.period>p.duration+1e-10?f:next)*p.period/p.duration);
};
for(const id of ['poly','law','path','stage','response'])$(id).onchange=()=>{edit(id,+$(id).value);controls()};
$('preset').onchange=loadPreset;$('reset').onclick=loadPreset;
for(const b of $('view').children)b.onclick=()=>choose(b.dataset.view);
for(const b of $('plots').children)b.onclick=()=>graph(b.dataset.plot);
for(const b of $('groups').children)b.onclick=()=>{group=b.dataset.group;controls();schedule()};
function scrub(e){
 if(plot!=='sed'&&!model.invalid)jump((e.offsetX-60)/($('curve').clientWidth-73));
}
$('curve').onpointerdown=e=>{$('curve').setPointerCapture(e.pointerId);scrub(e)};
$('curve').onpointermove=e=>{if($('curve').hasPointerCapture(e.pointerId))scrub(e)};
function step(now){
 if(!playing)return;
 const dt=Math.min(150,now-then);then=now;
 t=Math.min(p.duration,t+dt*p.duration/24000*Number($('speed').value));
 if(t>=p.duration)halt();
 schedule();
 if(playing)requestAnimationFrame(step);
}
$('play').onclick=()=>{
 if(playing){halt();return}
 if(t>=p.duration)t=0;
 playing=true;then=performance.now();$('play').textContent='Ⅱ';$('play').setAttribute('aria-label','Pausar evolución');requestAnimationFrame(step);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
$('openTargets').onclick=()=>{halt();$('targets').showModal()};
$('dismiss').onclick=()=>$('targets').close();
$('help').onclick=$('limits').onclick=()=>{halt();$('guide').showModal()};
$('close').onclick=()=>$('guide').close();
$('pin').onclick=()=>{
 ref=ref?null:current;
 $('pin').textContent=ref?'Quitar referencia':'Fijar referencia';
 $('pinNote').textContent=ref?'Referencia en ámbar · Día '+fmt(t,3)+' · '+$('preset').selectedOptions[0].textContent:'Fijá los valores actuales para compararlos mientras movés los controles.';
 schedule();
};
function download(name,mime,body){
 const a=document.createElement('a');a.download=name;
 a.href=URL.createObjectURL(new Blob([body],{type:mime}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
$('save').onclick=()=>download('BH20-sistema.json','application/json',JSON.stringify({version:'2.0',module:'sistema',preset:$('preset').value,p,t},null,2));
$('load').onclick=()=>{halt();$('json').click()};
$('json').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
   if(file.size>32000)throw Error();
   applyScenario(JSON.parse(await file.text()));
   $('preset').selectedOptions[0].textContent+=' · JSON';schedule(true);
 }catch{status('Archivo no válido. Se conserva el escenario actual.')}
 finally{e.target.value=''}
};
function applyScenario(v){
   if(['0.5','0.6','0.7'].includes(v.version)){
     if(!v.p||typeof v.p!=='object'||Array.isArray(v.p))throw Error();
     const added={};
     if(v.version==='0.5')for(const k of ['response','coupling','thermal','delay','knee','steep'])added[k]=base[k];
     if(v.version!=='0.7')Object.assign(added,{target:0,grav:.25,limb:.6});
     if(Object.keys(added).some(k=>Object.hasOwn(v.p,k)))throw Error();
     v.p={...added,...v.p};v.version='2.0';v.module='sistema';
   }
   if(v.version!=='2.0'||v.module!=='sistema'||!Object.hasOwn(presets,v.preset)||typeof v.preset!=='string'||Object.keys(v.p).length!==Object.keys(schema).length+6||v.p.target!==(presets[v.preset].target??0)||![0,1,2].includes(v.p.response)||![0,1,2].includes(v.p.path)||![0,1,2].includes(v.p.stage)||![1,1.5,2].includes(v.p.poly)||![0,1,2,3].includes(v.p.law))throw Error();
   if(v.p.target&&(v.p.path!==1||v.p.phase!==180||v.p.period!==presets[v.preset].period))throw Error();
   for(const [key,[,,,lo,hi]] of Object.entries(schema)){
     if(!Number.isFinite(v.p[key])||v.p[key]<lo||v.p[key]>hi)throw Error();
   }
   if(!Number.isFinite(v.t)||v.t<0||v.t>v.p.duration||Model.create(v.p).invalid)throw Error();
   $('preset').value=v.preset;loadPreset();p=v.p;t=v.t;controls();
}
$('export').onclick=()=>{
 const columns={day:'t',g_fixed_view_AB:'meanG',color_fixed_view:'meanColor',T_L1_K:'nozzle',Hp_km:'scaleKm',delta_H_km:'expansion',gap_in_Hp:'heights',L1_transmission:'transmission',supply_ratio:'boost',phase:'phase',g_no_acc_AB:'g0',r_no_acc_AB:'r0mag',no_acc_g_r:'color0',delta_g:'delta',detectable:'detectable',lost_kg_s:'lost',feed_kg_s:'feed',donated_kg:'donated',escaped_kg:'escaped',supplied_kg:'supplied',disk_kg:'disk',g_AB:'g',r_AB:'r',g_r:'color',star_g_AB:'gs',star_r_AB:'rs',star_g_r:'cs',star_g_fraction:'share',disk_g_fraction:'diskShare',jet_g_fraction:'jetShare',corona_g_fraction:'corShare',Tday_K:'hot',Tbase_K:'baseT',Rstar_Rsun:'R',diameter_uas:'starWidth',extent_uas:'extent',separation_uas:'gap',Lstar_heated_Lsun:'starSolar',Ltotal_Lsun:'solar',Lacc_W:'L',Lheat_W:'heat',inflow_kg_s:'inflow',consumed_kg:'mass',rv_kms:'rv',echo_s:'echo',fill:'fill',geometric_flux_pct:'tide',sep_Rsun:'distance',epsilon:'eps',axis_a_Rsun:'ra',axis_b_Rsun:'rb',polar_Rsun:'rz',toward_BH_Rsun:'depth',vol_delta_pct:'radial',axis_delta_pct:'stretch',area_ratio:'area',projected_ratio:'projected'};
 if(p.target)Object.assign(columns,{phase_inferior:'orbitalPhase',B_Vega:'B',V_Vega:'V',B_donor:'B0',V_donor:'V0'});
 if(model.p.path!==1)for(const k of ['g_fixed_view_AB','color_fixed_view','T_L1_K','Hp_km','delta_H_km','gap_in_Hp','L1_transmission','supply_ratio'])delete columns[k];
 if(!model.info.coupled)delete columns.L1_transmission;
 const params=Object.keys(base);
 const lines=[[...Object.keys(columns),'period_days','outer_rg','effective_e','effective_tide',...params.map(k=>'input_'+k)].join(',')];
 for(const s of model.rows)lines.push([...Object.values(columns).map(k=>s[k]),model.p.period,model.p.outer,model.p.ecc,model.p.law,...params.map(k=>p[k])].join(','));
 download('BH20-sistema-curva.csv','text/csv',lines.join('\r\n'));
};
window.addEventListener('resize',()=>schedule());
const opening=document.body.dataset.start;
$('preset').value=opening;
loadPreset();
if(opening==='quiet'){group='tide';mode='tide';plot='tide'}
else if(opening==='mix'){group='star';mode='point';plot='color'}
else group='flow';
controls();choose(mode);graph(plot);schedule(true);
$('analyze').onclick=()=>{
 halt();
 if(needsModel)render();
 if(model.invalid)return;
 const rows=model.rows.map(s=>[s.t,s.g,s.r,s.rv,s.share]);
 if(!rows.every(row=>row.every(Number.isFinite))){
   status('No hay una serie completa para analizar. Revisá los límites físicos.');return;
 }
 try{
   sessionStorage.setItem('BH2:'+new URL('.',location.href).pathname, JSON.stringify({
    v:'2.0',title:$('preset').selectedOptions[0].textContent,rows,p,preset:$('preset').value,t
   }));
   location.href='huella.html#simulacion';
 }catch{status('No hay espacio local para la serie. Usá Curva CSV y abrila en el comparador.')}
};


for(const b of document.querySelectorAll('[data-candidate]'))b.onclick=()=>{
 $('targets').close();$('preset').value=b.dataset.candidate;loadPreset();
};

/* Per-tab, per-tool. Validate saved input through the same checks as a JSON file. */
(()=>{
 const key='BH20:scenario:'+location.pathname;
 const validOption=(attribute,value)=>Array.from(document.querySelectorAll('[data-'+attribute+']')).some(b=>b.dataset[attribute]===value);
 try{
  const saved=JSON.parse(sessionStorage.getItem(key));
  if(saved){
   applyScenario(saved);
   if(validOption('group',saved.group))group=saved.group;
   if(validOption('view',saved.mode))choose(saved.mode);
   if(validOption('plot',saved.plot))graph(saved.plot);
   controls();schedule(true);
  }
 }catch{}
 window.addEventListener('pagehide',()=>{
  try{
   if(model?.invalid||needsModel)return;
   sessionStorage.setItem(key,JSON.stringify({version:'2.0',module:'sistema',preset:$('preset').value,p,t,group,mode,plot}));
  }catch{}
 });
})();
