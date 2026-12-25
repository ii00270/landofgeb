/* Bixxville cosmos: a black hole dies, a universe begins, Earth, humankind, exchange. Drawn live, black and white, 4K-class canvas with adaptive detail. */
(()=>{
const $=id=>document.getElementById(id)||{style:{},textContent:'',setAttribute(){},querySelector(){return{style:{}}},appendChild(){},addEventListener(){},children:[],firstChild:null};
const W=600,H=800,cv=$('c'),ctx=cv.getContext('2d');
const QL=[2160,1620,1080];let qi=0,DPR=QL[0]/H;
function setQ(i){qi=i;DPR=QL[i]/H;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);const q=$('q');if(q)q.textContent=QL[i]>=2160?'4K detail':QL[i]+'p detail'}
setQ(0);
const TAU=Math.PI*2,CX=300,CY=400;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,u)=>a+(b-a)*u;
const sm=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
const eio=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2, eo=u=>1-Math.pow(1-u,3);
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(11);
const SC=[
 {n:'A black hole dies',s:0,e:12,c:['A black hole, near the end of its life','It starves, shrinks and gives way']},
 {n:'A universe begins',s:12,e:21,c:['It gives way, and a universe begins','Light, then matter, then the first galaxies']},
 {n:'Earth',s:21,e:31,c:['Earth','']},
 {n:'Humankind',s:31,e:58,c:['The progression of man','Nine steps, from walking upright to leaving the planet']},
 {n:'Economics',s:58,e:76,c:['The progression of exchange','Six steps, from barter to records anyone can check']}
];
const TOTAL=76;
/* stars */
const stars=Array.from({length:1100},()=>({x:R()*W,y:R()*H,b:.25+R()*.75,r:R()<.08?1.6:.9,p:R()*TAU}));
function bgStars(t,a=1){for(const s of stars){const tw=.7+.3*Math.sin(t*1.3+s.p);ctx.fillStyle=`rgba(255,255,255,${s.b*tw*a})`;ctx.fillRect(s.x,s.y,s.r,s.r)}}
/* ---------- 1 · black hole ---------- */
const disk=Array.from({length:6500},()=>{const q=R();return{r:1.55+Math.pow(q,1.4)*3.6,th:R()*TAU,j:R()}});
function blackHole(t,u){
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  bgStars(t,.9-.4*sm(.7,1,u));
  const rh0=58,shrink=clamp((u-.42)/.58),rh=rh0*(1-Math.pow(shrink,2.4)*.97)+.6;
  const edge=5.2*(1-.72*sm(.1,.85,u)),dAlpha=1-sm(.3,.88,u),k=rh/rh0;
  const hr=Math.min(rh*7,285);const halo=ctx.createRadialGradient(CX,CY,rh,CX,CY,hr);halo.addColorStop(0,`rgba(255,255,255,${.32*dAlpha+.05})`);halo.addColorStop(.5,`rgba(255,255,255,${(.32*dAlpha+.05)*.25})`);halo.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=halo;ctx.fillRect(0,0,W,H);
  const pts=[];
  for(const p of disk){
    const r=p.r;if(r>edge)continue;
    const reff=Math.max(r*rh0*k+ (1-k)*0, rh*1.55);
    const w=2.4/Math.pow(r,1.5);const th=p.th+t*w*(1+(1-k)*.6);
    const x=Math.cos(th)*reff,y=Math.sin(th)*reff*.27;
    const b=(.35+.65*(.5+.5*Math.cos(th)))*clamp(1.35-(r-1.55)/3.2)*dAlpha*(.6+.4*p.j);
    pts.push([x,y,b,Math.sin(th)<0,reff]);
  }
  const dot=(x,y,b,s)=>{ctx.fillStyle=`rgba(255,255,255,${clamp(b)})`;ctx.fillRect(CX+x-s/2,CY+y-s/2,s,s)};
  for(const q of pts){if(q[3]){dot(q[0],q[1],q[2]*.6,1.6);
    const rl=rh*1.3+(q[4]-rh*1.55)*.1,xx=Math.max(-rl*.985,Math.min(rl*.985,q[0]*.62));
    dot(xx,-Math.sqrt(rl*rl-xx*xx),q[2]*.95,1.7);
    const r2=rh*1.16+(q[4]-rh*1.55)*.05,x2=Math.max(-r2*.985,Math.min(r2*.985,q[0]*.5));dot(x2,Math.sqrt(r2*r2-x2*x2)*.86,q[2]*.35,1.2)}}
  ctx.save();ctx.shadowColor='#fff';ctx.shadowBlur=10;ctx.lineCap='round';
  for(const [m,al,wd] of [[1.32,.75,2.2],[1.5,.4,1.4]]){ctx.strokeStyle=`rgba(255,255,255,${al*dAlpha})`;ctx.lineWidth=wd;ctx.beginPath();ctx.ellipse(CX,CY-rh*.02,rh*m*1.02,rh*m*.98,0,Math.PI*1.04,Math.PI*1.96);ctx.stroke();ctx.beginPath();ctx.ellipse(CX,CY,rh*m*.9,rh*m*.55,0,.1,Math.PI-.1);ctx.stroke()}
  ctx.restore();
  ctx.fillStyle='#000';ctx.beginPath();ctx.arc(CX,CY,rh*1.02,0,TAU);ctx.fill();
  ctx.save();ctx.shadowColor='#fff';ctx.shadowBlur=14;ctx.strokeStyle=`rgba(255,255,255,${.35+.6*dAlpha})`;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(CX,CY,rh*1.2,0,TAU);ctx.stroke();ctx.restore();
  for(const q of pts){if(!q[3])dot(q[0],q[1],q[2],2.0)}
  ctx.save();ctx.shadowColor='#fff';ctx.shadowBlur=8;for(const m of [1.7,2.3,3.1]){ctx.strokeStyle=`rgba(255,255,255,${.5*dAlpha/(m*.7)})`;ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(CX,CY,rh*m,rh*m*.27,0,0,Math.PI);ctx.stroke()}ctx.restore()
  /* Hawking light leaving the horizon, stronger as it shrinks */
  const lvl=.12+.88*shrink;
  for(let i=0;i<90;i++){const h1=((i*7919)%997)/997,h2=((i*104729)%991)/991;const ph=(t*(.5+h2*.6)+h1)%1;const a=h2*TAU+i,rr=rh*(1.08+ph*4.4);
    ctx.fillStyle=`rgba(255,255,255,${(1-ph)*lvl*.9})`;ctx.fillRect(CX+Math.cos(a)*rr,CY+Math.sin(a)*rr,1.4,1.4)}
  if(u>.9){ctx.fillStyle=`rgba(255,255,255,${(u-.9)*8})`;ctx.beginPath();ctx.arc(CX,CY,2+(u-.9)*70,0,TAU);ctx.fill()}
}

/* ---------- 2 · birth ---------- */
const burst=Array.from({length:3200},()=>({a:R()*TAU,v:Math.pow(R(),.55)*620+20,j:R()}));
const gal=Array.from({length:15},()=>({x:80+R()*440,y:150+R()*500,s:.5+R()*1.1,rot:R()*TAU,sp:(R()<.5?-1:1)*(.12+R()*.2),t0:.38+R()*.25,arms:2+(R()<.3?1:0),tilt:.35+R()*.6}));
function birth(t,lt,u){
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  const flash=lt<.9?1:Math.max(0,1-(lt-.9)/1.6);
  bgStars(t,sm(.35,.8,u));
  const ex=eo(clamp(lt/6));
  ctx.lineCap='round';
  for(const p of burst){const d=p.v*ex*(1+.4*p.j),d0=p.v*eo(clamp((lt-.1)/6))*(1+.4*p.j);const x=CX+Math.cos(p.a)*d,y=CY+Math.sin(p.a)*d*1.15;const x0=CX+Math.cos(p.a)*d0,y0=CY+Math.sin(p.a)*d0*1.15;
    const al=clamp(1.15-lt/6.5)*(.5+.5*p.j);if(al<=0)continue;ctx.strokeStyle=`rgba(255,255,255,${al})`;ctx.lineWidth=1.15;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);ctx.stroke()}
  for(let i=0;i<3;i++){const rr=(lt-i*.35)*190;if(rr>0){ctx.strokeStyle=`rgba(255,255,255,${Math.max(0,.55-rr/900)})`;ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(CX,CY,rr,0,TAU);ctx.stroke()}}
  for(const g of gal){const a=sm(g.t0,g.t0+.18,u);if(a<=0)continue;const sc=g.s*(.4+.6*a)*(1+u*.8);
    for(let arm=0;arm<g.arms;arm++)for(let i=0;i<120;i++){const q=i/120,r=q*46*sc,th=g.rot+t*g.sp+arm*TAU/g.arms+q*5.2;const x=g.x+Math.cos(th)*r,y=g.y+Math.sin(th)*r*g.tilt;ctx.fillStyle=`rgba(255,255,255,${a*(1-q*.7)*.9})`;ctx.fillRect(x,y,1.1,1.1)}
    const gl=ctx.createRadialGradient(g.x,g.y,0,g.x,g.y,16*sc);gl.addColorStop(0,`rgba(255,255,255,${a*.7})`);gl.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=gl;ctx.fillRect(g.x-18*sc,g.y-18*sc,36*sc,36*sc)}
  if(flash>0){ctx.fillStyle=`rgba(255,255,255,${flash})`;ctx.fillRect(0,0,W,H)}
  else if(lt<.9+1.6){}
}

/* ---------- 4 · Earth ---------- */
const TW=1280,TH=640,tex=new Uint8Array(TW*TH);
(function(){const P=new Uint8Array(512),rr=rng(5);const perm=[...Array(256).keys()].sort(()=>rr()-.5);for(let i=0;i<512;i++)P[i]=perm[i&255];const hv=(x,y,z)=>P[P[P[x&255]+y&255]+z&255]/255;
 const sm3=u=>u*u*(3-2*u);const vn=(x,y,z)=>{const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=sm3(x-xi),yf=sm3(y-yi),zf=sm3(z-zi);let r=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)r+=hv(xi+a,yi+b,zi+c)*(a?xf:1-xf)*(b?yf:1-yf)*(c?zf:1-zf);return r};
 const fb=(x,y,z,o)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=vn(x*f,y*f,z*f)*a;a/=2;f*=2}return s};
 for(let j=0;j<TH;j++){const la=(.5-(j+.5)/TH)*Math.PI;for(let i=0;i<TW;i++){const lo=(i+.5)/TW*TAU;const x=Math.cos(la)*Math.cos(lo),y=Math.sin(la),z=Math.cos(la)*Math.sin(lo);
  const n=fb(x*2.3+3,y*2.3+3,z*2.3+3,6),c=fb(x*5+9,y*5+9,z*5+9,4),m=fb(x*14,y*14,z*14,3);let v;
  if(n>.5){v=95+(n-.5)*260+m*70}else v=6+n*26+m*10;if(Math.abs(la)>1.25)v=215+30*c;
  v=lerp(v,255,clamp((c-.52)*2.4)*.55);tex[j*TW+i]=clamp(v,0,255)}}})();
const ER=420,ES=ER*2,ec=document.createElement('canvas');ec.width=ec.height=ES;const ex=ec.getContext('2d'),eimg=ex.createImageData(ES,ES);
const eLon=new Float32Array(ES*ES),eRow=new Uint16Array(ES*ES),eSh=new Float32Array(ES*ES),eIn=new Uint8Array(ES*ES);
for(let y=0;y<ES;y++)for(let x=0;x<ES;x++){const nx=(x+.5-ER)/ER,ny=(y+.5-ER)/ER,d=nx*nx+ny*ny,i=y*ES+x;if(d>1)continue;eIn[i]=1;const nz=Math.sqrt(1-d),la=Math.asin(-ny),lo=Math.atan2(nx,nz);eLon[i]=lo;eRow[i]=Math.min(TH-1,Math.floor((.5-la/Math.PI)*TH));
 const lx=-.55,ly=-.35,lz=.75,len=Math.hypot(lx,ly,lz);eSh[i]=Math.pow(clamp((nx*lx+ny*ly+nz*lz)/len*1.15+.08),.8)}
function drawEarthSprite(rot){const d=eimg.data;for(let i=0;i<ES*ES;i++){const o=i*4;if(!eIn[i]){d[o+3]=0;continue}let u=((eLon[i]+rot)/TAU)%1;if(u<0)u+=1;const fx=u*TW,x0=Math.floor(fx),fr=fx-x0,rw=eRow[i]*TW,x1=(x0+1)%TW;const v=(tex[rw+x0]*(1-fr)+tex[rw+x1]*fr)*eSh[i];d[o]=d[o+1]=d[o+2]=v;d[o+3]=255}ex.putImageData(eimg,0,0)}
function earth(t,lt){
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  const A=eio(clamp(lt/10));const rad=Math.exp(lerp(Math.log(8),Math.log(300),Math.pow(A,1.2)));
  bgStars(t,1-sm(.5,.9,A));
  drawEarthSprite(lt*.32);
  const cy=CY;
  const ag=ctx.createRadialGradient(CX,cy,rad*.96,CX,cy,rad*1.12);ag.addColorStop(0,`rgba(255,255,255,${.5})`);ag.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=ag;ctx.beginPath();ctx.arc(CX,cy,rad*1.12,0,TAU);ctx.fill();
  ctx.imageSmoothingEnabled=true;ctx.drawImage(ec,CX-rad,cy-rad,rad*2,rad*2);
}

/* ---------- 5 · humankind ---------- */
const GY=612;
function limb(x1,y1,a1,l1,a2,l2){const x2=x1+Math.sin(a1)*l1,y2=y1+Math.cos(a1)*l1,x3=x2+Math.sin(a2)*l2,y3=y2+Math.cos(a2)*l2;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.stroke();return[x3,y3]}
function person(x,ph,o){
  const s=o.s||1,lean=o.lean||0,bob=Math.abs(Math.sin(ph))*2*s*(o.walk?1:0);
  const hipY=GY-60*s-bob,hx=x,sx=hx+Math.sin(lean)*38*s,sy=hipY-Math.cos(lean)*38*s;
  ctx.strokeStyle='#fff';ctx.fillStyle='#fff';ctx.lineWidth=3.4*s;ctx.lineCap='round';ctx.lineJoin='round';
  const sw=o.walk?Math.sin(ph)*.55:0;
  limb(hx,hipY,sw,30*s,sw-.35*(sw>0?0:-1)*0-(sw>0?0:-.0),30*s);limb(hx,hipY,-sw,30*s,-sw-.0,30*s);
  ctx.beginPath();ctx.moveTo(hx,hipY);ctx.lineTo(sx,sy);ctx.stroke();
  const arms=o.arms||[[.15,.1],[-.15,-.1]],ends=[];
  for(const a of arms)ends.push(limb(sx,sy,a[0]+(o.walk&&!o.armsFixed?Math.sin(ph+Math.PI)*.4*(a===arms[0]?1:-1):0),17*s,a[1],17*s));
  const hr=(o.head||8)*s,hxp=sx+Math.sin(lean)*(o.fwd||10)*s,hyp=sy-Math.cos(lean)*14*s;ctx.beginPath();ctx.arc(hxp,hyp,hr,0,TAU);ctx.stroke();
  if(o.helmet){ctx.lineWidth=2.4*s;ctx.beginPath();ctx.arc(hxp,hyp,hr*1.45,0,TAU);ctx.stroke()}
  return{ends,sx,sy,hx:hxp,hy:hyp};
}
function ground(off,a=.8){ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(0,GY);ctx.lineTo(W,GY);ctx.stroke();ctx.strokeStyle=`rgba(255,255,255,${a*.4})`;ctx.lineWidth=1;for(let i=-2;i<24;i++){const x=((i*60+off)%1440+1440)%1440-60;ctx.beginPath();ctx.moveTo(x,GY+10);ctx.lineTo(x+24,GY+10);ctx.stroke();ctx.beginPath();ctx.moveTo(x+30,GY+22);ctx.lineTo(x+44,GY+22);ctx.stroke()}}
const dim='rgba(255,255,255,.42)',dim2='rgba(255,255,255,.22)';
function line(a,w=1.3){ctx.strokeStyle=a;ctx.lineWidth=w}
const ERAS=[
 {n:'Stands up and walks',d:'About 3.6 million years ago',draw(t,p){ground(-t*80);line(dim);ctx.beginPath();ctx.moveTo(60,GY);ctx.quadraticCurveTo(170,GY-80,300,GY);ctx.moveTo(380,GY);ctx.quadraticCurveTo(480,GY-60,600,GY);ctx.stroke();
   line(dim2);ctx.beginPath();ctx.moveTo(470,GY);ctx.lineTo(470,GY-100);ctx.moveTo(430,GY-100);ctx.lineTo(510,GY-100);ctx.moveTo(445,GY-112);ctx.lineTo(495,GY-112);ctx.stroke();
   person(300,t*4.2,{walk:1,lean:.34,fwd:14,arms:[[.1,.05],[-.1,-.05]],head:8})}},
 {n:'Makes tools',d:'Over 2.5 million years ago',draw(t,p){ground(-t*70);
   line(dim);for(let i=0;i<7;i++){const x=120+i*55,y=GY-3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+9,y-8);ctx.lineTo(x+16,y);ctx.closePath();ctx.stroke()}
   const q=person(300,t*3.6,{walk:1,lean:.12,armsFixed:1,arms:[[2.5+Math.sin(t*5)*.35,2.9+Math.sin(t*5)*.3],[.2,.1]]});
   const e=q.ends[0];ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(e[0],e[1]-9);ctx.lineTo(e[0]+8,e[1]+6);ctx.lineTo(e[0]-8,e[1]+6);ctx.closePath();ctx.fill()}},
 {n:'Keeps fire',d:'More than 400,000 years ago',draw(t,p){ground(-t*60);line(dim);ctx.beginPath();ctx.arc(470,GY,110,Math.PI,TAU);ctx.stroke();ctx.beginPath();ctx.arc(470,GY,70,Math.PI,TAU);ctx.stroke();
   const q=person(290,t*3.4,{walk:1,lean:.1,armsFixed:1,arms:[[2.4,2.0],[.15,.05]]});const e=q.ends[0];
   ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(e[0],e[1]);ctx.lineTo(e[0]+6,e[1]-34);ctx.stroke();
   for(let i=0;i<5;i++){const f=Math.sin(t*14+i*1.7)*3;ctx.fillStyle=`rgba(255,255,255,${.95-i*.15})`;ctx.beginPath();ctx.ellipse(e[0]+6+f*.5,e[1]-42-i*3.5,5-i*.8,10-i*1.3,0,0,TAU);ctx.fill()}}},
 {n:'Draws what they mean',d:'Over 40,000 years ago',draw(t,p){ground(0,.7);
   line('#fff',1.6);ctx.beginPath();ctx.moveTo(330,GY);ctx.lineTo(330,GY-190);ctx.arc(420,GY-190,90,Math.PI,TAU);ctx.lineTo(510,GY);ctx.stroke();
   const prog=clamp(p*1.5);line('#fff',2);ctx.beginPath();
   const pts=[[360,GY-95],[380,GY-118],[410,GY-122],[438,GY-110],[470,GY-112],[484,GY-96],[470,GY-80],[440,GY-84],[408,GY-80],[372,GY-82],[360,GY-95]];
   const n=Math.floor(pts.length*prog);for(let i=0;i<n;i++)i?ctx.lineTo(pts[i][0],pts[i][1]):ctx.moveTo(pts[i][0],pts[i][1]);ctx.stroke();
   if(prog>.7){ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.4;const hx=455,hy=GY-170;ctx.beginPath();ctx.arc(hx,hy,15,0,TAU);ctx.stroke();for(let f=-2;f<=2;f++){ctx.beginPath();ctx.moveTo(hx+f*5,hy-14);ctx.lineTo(hx+f*5.5,hy-30)}ctx.stroke()}
   const q=person(270,0,{lean:.08,armsFixed:1,arms:[[2.55+Math.sin(t*3)*.25,2.1],[.12,.06]]})}},
 {n:'Plants and stays',d:'About 12,000 years ago',draw(t,p){ground(-t*90);
   line(dim);for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(0,GY+36+i*16);ctx.lineTo(W,GY+36+i*16);ctx.stroke()}
   ctx.beginPath();ctx.arc(480,GY-190,38,0,TAU);ctx.stroke();for(let k=0;k<12;k++){const a=k/12*TAU;ctx.beginPath();ctx.moveTo(480+Math.cos(a)*48,GY-190+Math.sin(a)*48);ctx.lineTo(480+Math.cos(a)*62,GY-190+Math.sin(a)*62);ctx.stroke()}
   const q=person(250,t*3,{walk:1,lean:.22,armsFixed:1,arms:[[1.5,1.2],[1.4,1.1]]});
   ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(q.ends[0][0],q.ends[0][1]);ctx.lineTo(q.ends[0][0]+46,GY-4);ctx.lineTo(q.ends[0][0]+62,GY-4);ctx.stroke()}},
 {n:'Writes it down',d:'About 5,000 years ago',draw(t,p){ground(-t*50,.7);line(dim);ctx.beginPath();ctx.moveTo(360,GY);ctx.lineTo(480,GY-140);ctx.lineTo(600,GY);ctx.moveTo(400,GY-47);ctx.lineTo(560,GY-47);ctx.moveTo(430,GY-94);ctx.lineTo(530,GY-94);ctx.stroke();ctx.beginPath();ctx.arc(150,GY-200,30,0,TAU);ctx.stroke();
   const q=person(260,0,{lean:.05,armsFixed:1,arms:[[1.2+Math.sin(t*6)*.12,1.7],[1.0,1.6]]});ctx.strokeStyle='#fff';ctx.lineWidth=2;const tx=q.ends[1][0]-4,ty=q.ends[1][1]-8;ctx.strokeRect(tx,ty,30,22);
   for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(tx+5,ty+6+i*5);ctx.lineTo(tx+5+(Math.min(1,p*3-i*.4)>0?18*clamp(p*3-i*.4):0),ty+6+i*5);ctx.stroke()}}},
 {n:'Prints and counts',d:'1450s',draw(t,p){ground(0,.7);line(dim);ctx.strokeRect(380,GY-150,130,150);ctx.beginPath();ctx.moveTo(445,GY-150);ctx.lineTo(445,GY-190);ctx.moveTo(420,GY-190);ctx.lineTo(470,GY-190);ctx.stroke();
   const sp=Math.sin(t*3)*14;line('#fff',2);ctx.beginPath();ctx.moveTo(445,GY-190);ctx.lineTo(445,GY-120+sp);ctx.stroke();ctx.strokeRect(405,GY-120+sp,80,10);
   for(let i=0;i<4;i++){ctx.strokeStyle='rgba(255,255,255,.5)';ctx.strokeRect(120+i*6,GY-12-i*7,52,7)}
   const q=person(300,0,{lean:.05,armsFixed:1,arms:[[1.55+Math.sin(t*3)*.1,1.5],[1.5,1.4]]})}},
 {n:'Builds engines and wires the world',d:'1800s',draw(t,p){ground(-t*110);line(dim);ctx.strokeRect(400,GY-110,110,110);ctx.strokeRect(520,GY-190,22,190);
   for(let i=0;i<4;i++){const r=(t*30+i*14)%50;ctx.beginPath();ctx.arc(531+r*.4,GY-196-r,5+r*.25,0,TAU);ctx.strokeStyle=`rgba(255,255,255,${.4*(1-r/50)})`;ctx.stroke()}
   line(dim2);for(let i=0;i<3;i++){const x=40+i*190;ctx.beginPath();ctx.moveTo(x,GY);ctx.lineTo(x,GY-130);ctx.moveTo(x-26,GY-112);ctx.lineTo(x+26,GY-112);ctx.stroke()}
   ctx.beginPath();ctx.moveTo(0,GY-112);ctx.quadraticCurveTo(95,GY-90,190,GY-112);ctx.quadraticCurveTo(285,GY-90,380,GY-112);ctx.quadraticCurveTo(475,GY-90,600,GY-112);ctx.stroke();
   ctx.strokeStyle='#fff';ctx.lineWidth=2;const gx=380,gy=GY-30,gr=24;ctx.beginPath();ctx.arc(gx,gy,gr,0,TAU);ctx.stroke();for(let k=0;k<8;k++){const a=k/8*TAU+t*2;ctx.beginPath();ctx.moveTo(gx+Math.cos(a)*gr,gy+Math.sin(a)*gr);ctx.lineTo(gx+Math.cos(a)*(gr+7),gy+Math.sin(a)*(gr+7));ctx.stroke()}
   person(230,t*4.4,{walk:1,lean:.04})}},
 {n:'Leaves the planet',d:'1969',draw(t,p){ground(0,.6);
   const lift=Math.max(0,p-.45)*Math.max(0,p-.45)*3600;line('#fff',2);const rx=470,top=GY-250-lift;
   ctx.beginPath();ctx.moveTo(rx-18,GY-lift);ctx.lineTo(rx-18,top+60);ctx.lineTo(rx,top);ctx.lineTo(rx+18,top+60);ctx.lineTo(rx+18,GY-lift);ctx.closePath();ctx.stroke();
   ctx.beginPath();ctx.moveTo(rx-18,GY-lift-40);ctx.lineTo(rx-36,GY-lift);ctx.moveTo(rx+18,GY-lift-40);ctx.lineTo(rx+36,GY-lift);ctx.stroke();
   if(p>.4){for(let i=0;i<10;i++){const f=Math.sin(t*18+i)*4;ctx.fillStyle=`rgba(255,255,255,${.9-i*.08})`;ctx.beginPath();ctx.ellipse(rx+f*.4,GY-lift+10+i*9,10-i*.6,9,0,0,TAU);ctx.fill()}}
   person(240,0,{lean:-.06,helmet:1,head:8,fwd:0,armsFixed:1,arms:[[2.7+Math.sin(t*3)*.12,2.7],[.12,.06]]})}}
];
function eraScene(list,S,t,lt,sc){
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  bgStars(t,.85*clamp(lt/1.5));
  const per=(S.e-S.s)/list.length,i=Math.min(list.length-1,Math.floor(lt/per)),p=(lt-i*per)/per,E=list[i];
  const a=Math.min(sm(0,.14,p),1-sm(.86,1,p));
  ctx.save();ctx.globalAlpha=a;const sl=(1-sm(0,.14,p))*30-(sm(.86,1,p))*30;ctx.translate(sl,0);if(sc){ctx.translate(CX,GY);ctx.scale(1.3,1.3);ctx.translate(-CX,-GY)}E.draw(lt,p);ctx.restore();
  ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='500 22px Hanken Grotesk,system-ui,sans-serif';ctx.fillText(E.n,CX,170);ctx.font='400 13px Hanken Grotesk,system-ui,sans-serif';ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillText(E.d.toUpperCase(),CX,196);ctx.restore();
  const n=list.length,w=Math.min(34,(380-(n-1)*9)/n);for(let k=0;k<n;k++){ctx.fillStyle=k<=i?'#fff':'rgba(255,255,255,.28)';ctx.fillRect(CX-(n*(w+9)-9)/2+k*(w+9),700,w,2)}
}


/* ---------- 5 · economics ---------- */
function txt(str,x,y,sz=13,a=.85,al='center',w=400){ctx.save();ctx.textAlign=al;ctx.fillStyle=`rgba(255,255,255,${a})`;ctx.font=`${w} ${sz}px Hanken Grotesk,system-ui,sans-serif`;ctx.fillText(str,x,y);ctx.restore()}
function grain(x,y,a=1){ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+22);ctx.lineTo(x,y-22);for(let k=0;k<4;k++){ctx.moveTo(x,y-4-k*9);ctx.lineTo(x-7,y-11-k*9);ctx.moveTo(x,y-4-k*9);ctx.lineTo(x+7,y-11-k*9)}ctx.stroke()}
function jar(x,y,a=1){ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-9,y-22);ctx.lineTo(x+9,y-22);ctx.lineTo(x+9,y-16);ctx.quadraticCurveTo(x+20,y-6,x+16,y+14);ctx.quadraticCurveTo(x,y+26,x-16,y+14);ctx.quadraticCurveTo(x-20,y-6,x-9,y-16);ctx.closePath();ctx.stroke()}
const CAND=(()=>{const r=rng(31);let v=300;const a=[];for(let i=0;i<30;i++){const o=v,c=o+(r()-.46)*38;const h=Math.max(o,c)+r()*16,l=Math.min(o,c)-r()*16;a.push([o,h,l,c]);v=c}return a})();
const ECON=[
 {n:'Trades what each has',d:'Long before coins',draw(t,p){ground(0,.5);
   const q=sm(.3,.7,p),ar=-Math.sin(q*Math.PI)*60;
   person(165,0,{s:1.35,lean:.05,armsFixed:1,arms:[[1.1,1.4],[.1,.05]]});person(435,0,{s:1.35,lean:-.05,armsFixed:1,arms:[[-1.1,-1.4],[-.1,-.05]]});
   grain(lerp(235,365,q),lerp(GY-110,GY-110,q)+ar);jar(lerp(365,235,q),GY-110+ar);
   ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1.4;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(240,GY-190);ctx.quadraticCurveTo(300,GY-240,360,GY-190);ctx.moveTo(360,GY-180);ctx.quadraticCurveTo(300,GY-130,240,GY-180);ctx.stroke();ctx.setLineDash([]);
   txt('grain for oil',300,GY-262,13,.8)}},
 {n:'Money is struck',d:'About 2,600 years ago',draw(t,p){
   const cw=Math.max(.06,Math.abs(Math.cos(t*2)));ctx.strokeStyle='#fff';ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(300,300,70*cw,70,0,0,TAU);ctx.stroke();ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(300,300,56*cw,56,0,0,TAU);ctx.stroke();
   if(cw>.5){ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(300-14*cw,318);ctx.lineTo(300,276);ctx.lineTo(300+14*cw,318);ctx.moveTo(300-8*cw,302);ctx.lineTo(300+8*cw,302);ctx.stroke()}
   const tilt=Math.sin(t*1.4)*.1;ctx.save();ctx.translate(300,470);ctx.strokeStyle='#fff';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(0,150);ctx.lineTo(0,0);ctx.moveTo(-34,150);ctx.lineTo(34,150);ctx.stroke();ctx.rotate(tilt);ctx.beginPath();ctx.moveTo(-130,0);ctx.lineTo(130,0);ctx.stroke();
   for(const sd of[-1,1]){const x=sd*130;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-30,64);ctx.moveTo(x,0);ctx.lineTo(x+30,64);ctx.stroke();ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(x-34,64);ctx.quadraticCurveTo(x,84,x+34,64);ctx.stroke()}
   ctx.restore();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(170-Math.sin(t*1.4)*3,548+tilt*130,18,6,0,0,TAU);ctx.stroke();ctx.beginPath();ctx.ellipse(430+Math.sin(t*1.4)*3,548-tilt*130,18,6,0,0,TAU);ctx.stroke();
   txt('a weight of metal, a promise of value',300,690,12,.6)}},
 {n:'Both sides are written down',d:'1494',draw(t,p){
   ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(130,250,340,330);ctx.beginPath();ctx.moveTo(300,250);ctx.lineTo(300,580);ctx.moveTo(130,290);ctx.lineTo(470,290);ctx.stroke();
   txt('DEBIT',215,276,12,.8,'center',600);txt('CREDIT',385,276,12,.8,'center',600);
   const rows=[['Tools','120'],['Grain','80'],['Wages','200'],['Rent','60'],['Cart','140']],vals=['120','80','200','60','140'];
   rows.forEach((r,i)=>{const a=clamp(p*7-i);if(a<=0)return;const y=324+i*46;ctx.strokeStyle=`rgba(255,255,255,${.25*a})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(130,y+16);ctx.lineTo(470,y+16);ctx.stroke();txt(r[0],146,y,14,a*.9,'left');txt(vals[i],284,y,14,a*.9,'right');txt(vals[i],316,y,14,a*.9,'left');txt('✓',452,y,14,clamp(a*2-1),'center')});
   txt('every entry has a matching entry',300,640,12,.6);if(p>.8)txt('debits = credits',300,610,15,sm(.8,.95,p),'center',500)}},
 {n:'Markets set a price',d:'Amsterdam, 1602 onward',draw(t,p){
   const x0=95,x1=505,yb=590,n=Math.floor(clamp(p*1.3)*CAND.length)+1;const cw=(x1-x0)/CAND.length;
   ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x0,250);ctx.lineTo(x0,yb);ctx.lineTo(x1,yb);ctx.stroke();
   const yy=v=>yb-(v-200)*2.1;let ma=[];
   for(let i=0;i<Math.min(n,CAND.length);i++){const [o,h,l,c]=CAND[i],x=x0+10+i*cw+cw/2;ctx.strokeStyle='#fff';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x,yy(h));ctx.lineTo(x,yy(l));ctx.stroke();
     ctx.beginPath();ctx.rect(x-cw*.32,Math.min(yy(o),yy(c)),cw*.64,Math.max(2,Math.abs(yy(o)-yy(c))));if(c<o){ctx.fillStyle='#fff';ctx.fill()}else{ctx.fillStyle='#000';ctx.fill();ctx.stroke()}
     const k=Math.max(0,i-4);let sum=0,m=0;for(let j=k;j<=i;j++){sum+=CAND[j][3];m++}ma.push([x,yy(sum/m)])}
   if(ma.length>1){ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1.6;ctx.setLineDash([3,5]);ctx.beginPath();ma.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();ctx.setLineDash([])}
   txt('price',x0-6,248,12,.7,'right');txt('time',x1,yb+22,12,.7,'right');txt('each candle: open, high, low, close',300,660,12,.6)}},
 {n:'Price finds where wants meet',d:'1890',draw(t,p){
   const ox=130,oy=600,dx=sm(.55,.9,p)*70;ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(ox,250);ctx.lineTo(ox,oy);ctx.lineTo(480,oy);ctx.stroke();
   txt('Price',ox-8,246,12,.8,'right');txt('Quantity',480,oy+22,12,.8,'right');
   const dq=y=>1,seg=(x1,y1,x2,y2,a,w=2.4,dash)=>{ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=w;ctx.setLineDash(dash||[]);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1+(x2-x1)*clamp(p*3),y1+(y2-y1)*clamp(p*3));ctx.stroke();ctx.setLineDash([])};
   seg(150,290,450,560,1);txt('Demand',455,572,13,.9,'left');
   seg(150,560,450,290,1);txt('Supply',455,285,13,.9,'left');
   if(dx>0){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(150+dx,560);ctx.lineTo(450+dx*.0,290+0);ctx.stroke();ctx.setLineDash([])}
   const X=300+dx/2,Y=425+.45*dx,a=sm(.3,.5,p);ctx.fillStyle=`rgba(255,255,255,${a})`;ctx.beginPath();ctx.arc(X,Y,6,0,TAU);ctx.fill();ctx.strokeStyle=`rgba(255,255,255,${.6*a})`;ctx.lineWidth=1.2;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(ox,Y);ctx.lineTo(X,Y);ctx.lineTo(X,oy);ctx.stroke();ctx.setLineDash([]);
   txt('Qd = Qs',300,200,16,a,'center',500);txt('MR = MC',300,226,12,a*.7)}},
 {n:'Trust moves into shared records',d:'2009 onward',draw(t,p){
   const N=9,cx=300,cy=420,Rr=140,nodes=[];for(let i=0;i<N;i++){const a=i/N*TAU-Math.PI/2+t*.05;nodes.push([cx+Math.cos(a)*Rr,cy+Math.sin(a)*Rr])}
   ctx.lineWidth=1;for(let i=0;i<N;i++){ctx.strokeStyle='rgba(255,255,255,.28)';const j=(i+1)%N,k=(i+3)%N;ctx.beginPath();ctx.moveTo(nodes[i][0],nodes[i][1]);ctx.lineTo(nodes[j][0],nodes[j][1]);ctx.moveTo(nodes[i][0],nodes[i][1]);ctx.lineTo(nodes[k][0],nodes[k][1]);ctx.stroke()}
   for(let i=0;i<N;i++){ctx.strokeStyle='rgba(255,255,255,.15)';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(nodes[i][0],nodes[i][1]);ctx.stroke()}
   for(let k=0;k<7;k++){const ph=(t*.7+k*.31)%1,i=(k*5+Math.floor(t*.7+k*.31)*3)%N,j=(i+(k%2?1:3))%N;const x=lerp(nodes[i][0],nodes[j][0],ph),y=lerp(nodes[i][1],nodes[j][1],ph);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,3,0,TAU);ctx.fill()}
   nodes.forEach(n=>{ctx.fillStyle='#000';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(n[0],n[1],9,0,TAU);ctx.fill();ctx.stroke()});
   const pulse=.5+.5*Math.sin(t*2);ctx.fillStyle='#000';ctx.strokeStyle='#fff';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(cx,cy,38,0,TAU);ctx.fill();ctx.stroke();ctx.lineWidth=1.2;ctx.strokeStyle=`rgba(255,255,255,${.4*pulse})`;ctx.beginPath();ctx.arc(cx,cy,50+pulse*8,0,TAU);ctx.stroke();
   ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx-12,cy);ctx.lineTo(cx-3,cy+10);ctx.lineTo(cx+14,cy-10);ctx.stroke();
   txt('everyone holds a copy, anyone can check',300,660,12,.6)}}
];

/* ---------- loop ---------- */
const t1=$('t1'),t2=$('t2'),seg=$('seg');
SC.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=s.n+'<i></i>';b.addEventListener('click',()=>{T=s.s+.01;if(paused)frame(0,true)});seg.appendChild(b)});
const segB=[...seg.children];
let T=0,last=performance.now(),paused=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const pp=$('pp');pp.textContent=paused?'Play':'Pause';
pp.onclick=()=>{paused=!paused;pp.textContent=paused?'Play':'Pause'};$('rp').onclick=()=>{T=0;if(paused)frame(0,true)};
let ema=16,slow=0;
function frame(dt,force){
  if(dt>0&&dt<.2){ema=ema*.9+dt*1000*.1;if(ema>36&&qi<QL.length-1){slow+=dt;if(slow>1.6){setQ(qi+1);slow=0;ema=16}}else slow=0}
  if(!paused||force)T+=dt;if(T>=TOTAL)T-=TOTAL;
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=1;ctx.textAlign='start';
  let si=SC.findIndex(s=>T>=s.s&&T<s.e);if(si<0)si=0;const S=SC[si],lt=T-S.s,u=lt/(S.e-S.s);
  if(si===0)blackHole(T,u);else if(si===1)birth(T,lt,u);else if(si===2)earth(T,lt);else if(si===3)eraScene(ERAS,S,T,lt,true);else eraScene(ECON,S,T,lt,false);
  let fade=0;const fi=si===1?0:1-sm(0,.8,lt),fo=si===0?0:sm((S.e-S.s)-.8,(S.e-S.s),lt);fade=Math.max(fi,fo,si===0&&T<.8?1-T/.8:0);
  if(si===0&&u>.985){fade=Math.max(fade,0)}
  if(fade>0){ctx.fillStyle=`rgba(0,0,0,${fade})`;ctx.fillRect(0,0,W,H)}
  let c=S.c[0],c2=S.c[1];
  if(t1.textContent!==c)t1.textContent=c;if(t2.textContent!==c2)t2.textContent=c2;
  segB.forEach((b,k)=>{b.setAttribute('aria-current',k===si);b.firstChild&&0;b.querySelector('i').style.width=(k<si?100:k===si?u*100:0)+'%'});
}
let vis=true;if('IntersectionObserver' in window)new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(cv);
cv.addEventListener('click',()=>{if(!document.getElementById('pp'))paused=!paused});
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(vis)frame(dt);requestAnimationFrame(loop)}
frame(0,true);requestAnimationFrame(loop);
window.__cosmos={jump:s=>{T=s;frame(0,true)},pause:()=>{paused=true;pp.textContent='Play'},total:TOTAL};
})();
