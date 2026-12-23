/* Harsh's eagle, with the Eye of Horus. Drawn on canvas, in a 500 px square. */
(function(){
const BIRD=new Path2D("M121.800 207C119 202 118.300 194 119.500 188C122 178 132 171.500 143 169.500C146 166.300 152 165.200 161 165C167 159.500 176 154.800 188 152.300C206 148.500 232 148.200 250 152.600C282 160 302 182 316 209C328 232 336 262 360 287C382 309 414 326 448 351C468 365 485 380 500 394L520 412V520H256C222 482 198 446 184 414C171 385 165 350 169 308C172 284 182.500 262 182.500 238C182.500 224 180 214 172 207.500C166 202 160 199 150 198.500C143 200 133 198.500 125.500 195.300C123 198 123.800 203 121.800 207Z"),INK='#14202b',PAPER='#e9eef2',HOT='#f5141c',SKY='#6fa8e6',YEL='#ffbd3d',SP='#04060b';
const EYE=[{"d": "M190 164.3C200 164.3 204 157.6 213.500 157.4C224 157.2 230 162.200 238 162C242 161.9 245.200 160.400 248 158C246 162 242 164.2 237 164.3C228 164.500 223 160.6 214 160.8C206 161 202 167.300 190 167.300Z", "k": 0, "r": "nonzero"}, {"d": "M193 174.300C200 170.500 205 164.200 214 163.800C224 163.400 231 169 239 168.700C243.500 168.500 247 167.500 250 164.800C247.500 169.500 243.500 171.200 238.500 171.700C231 172.300 226 176.800 214.500 176.800C206 176.800 201 172.800 193 174.300ZM200.500 171C205 173 208.500 174.200 214 174.200C221 174.200 225.500 171.800 230 170C225.500 168.200 220.500 166.500 214 166.500C208 166.500 204.500 169 200.500 171Z", "k": 0, "r": "evenodd"}, {"d": "M201.500 173.300C206.500 175 206.500 179.500 202.500 183.500C206 185 208.500 189 209.500 193.500C211 190 208.800 184 209.300 176Z", "k": 0, "r": "nonzero"}, {"d": "M211 176C215 186 224 190.800 233 190.500C241.500 190.200 245.800 185 245.400 181C245 177 241 175.800 238 177.400C235 179 235.500 183.200 238.600 183.300", "k": 2.3, "r": "nonzero"}, {"d": "M209.3 170.0a4.5 4.5 0 1 0 9.0 0a4.5 4.5 0 1 0 -9.0 0Z", "k": 0, "r": "nonzero"}];
const ctxOf=(el,w,h)=>{el.width=w*2;el.height=h*2;el.style.width=w+'px';const x=el.getContext('2d');x.scale(2,2);return x};
const probe=document.createElement('canvas').getContext('2d'),inB=(x,y)=>probe.isPointInPath(BIRD,x,y);
const eye=(x,col)=>{for(const s of EYE){const p=new Path2D(s.d);if(s.k){x.strokeStyle=col;x.lineWidth=s.k;x.lineCap='round';x.stroke(p)}else{x.fillStyle=col;x.fill(p,s.r)}}};
let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const dot=(x,X,Y,r,c,a=1)=>{x.globalAlpha=a;x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.globalAlpha=1};
const nearEye=(X,Y)=>{const a=(X-218)/37,b=(Y-174)/23.5;return a*a+b*b<1};
// dots pinned to the outline keep the beak and head sharp; an even grid fills the inside
function outline(step){const s=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('d',"M121.800 207C119 202 118.300 194 119.500 188C122 178 132 171.500 143 169.500C146 166.300 152 165.200 161 165C167 159.500 176 154.800 188 152.300C206 148.500 232 148.200 250 152.600C282 160 302 182 316 209C328 232 336 262 360 287C382 309 414 326 448 351C468 365 485 380 500 394L520 412V520H256C222 482 198 446 184 414C171 385 165 350 169 308C172 284 182.500 262 182.500 238C182.500 224 180 214 172 207.500C166 202 160 199 150 198.500C143 200 133 198.500 125.500 195.300C123 198 123.800 203 121.800 207Z");const L=s.getTotalLength(),o=[];for(let l=0;l<L;l+=step){const p=s.getPointAtLength(l);if(p.x<499&&p.y<499)o.push([p.x,p.y])}return o}
function birdDots(step){const out=outline(step*.86).map(p=>[p[0],p[1],1]);for(let j=0,y=140;y<520;y+=step*.866,j++)for(let X=100+(j%2)*step/2;X<520;X+=step)if(inB(X,y)&&!nearEye(X,y)&&!out.some(p=>p[2]&&Math.hypot(p[0]-X,p[1]-y)<step*.78))out.push([X,y,0]);return out}
const edge=[...outline(4)].filter(p=>p[0]>232&&p[1]<460);
const lit=(X,Y,d)=>edge.some(p=>Math.hypot(p[0]-X,p[1]-Y)<Math.min(d,(p[0]-232)*.09));
const turn=(x,X,Y,a)=>{x.translate(X,Y);x.rotate(a);x.translate(-X,-Y);x.fill(BIRD)};
const part=(x,l,w,f)=>{x.save();x.beginPath();x.rect(l,90,w,440);x.clip();f();x.restore()};
let LIGHT=SKY;const solid=(x,body)=>{x.fillStyle=LIGHT;x.fill(BIRD);x.save();x.clip(BIRD);x.fillStyle=body;
 x.fillRect(156,90,76,440);part(x,230,300,()=>turn(x,232,148,.034));part(x,80,77,()=>turn(x,159,164,-.105));x.restore()};
const ridge=p=>p[2]&&p[0]<154&&(p[1]<194||p[0]<124.6);
const mask=x=>{x.save();x.clip(BIRD);x.fillStyle=INK;x.beginPath();x.ellipse(218,174,40,26,0,0,7);x.fill();x.restore();eye(x,YEL)};
const ALM=new Path2D('M200.5 171C205 173 208.5 174.2 214 174.2C221 174.2 225.5 171.8 230 170C225.5 168.200 220.5 166.5 214 166.5C208 166.5 204.5 169 200.5 171Z');
const view=(x,s,ox,oy)=>{x.scale(s,s);x.translate(-ox,-oy)};
const PTS=outline(1),near=(X,Y)=>{let b=0,m=1e9;PTS.forEach((p,i)=>{const d=Math.hypot(p[0]-X,p[1]-Y);if(d<m){m=d;b=i}});return b};
const full=(()=>{const q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d','M121.800 207C119 202 118.300 194 119.500 188C122 178 132 171.500 143 169.500C146 166.300 152 165.200 161 165C167 159.500 176 154.800 188 152.300C206 148.500 232 148.200 250 152.600C282 160 302 182 316 209C328 232 336 262 360 287C382 309 414 326 448 351C468 365 485 380 500 394L680 530V760H416L256 520C222 482 198 446 184 414C171 385 165 350 169 308C172 284 182.500 262 182.500 238C182.500 224 180 214 172 207.500C166 202 160 199 150 198.500C143 200 133 198.500 125.500 195.300C123 198 123.800 203 121.800 207Z');const L=q.getTotalLength();return{q,L,at:l=>{const p=q.getPointAtLength((l+L)%L);return[p.x,p.y]},find:(X,Y)=>{let b=0,m=1e9;for(let l=0;l<L;l++){const p=q.getPointAtLength(l),d=Math.hypot(p.x-X,p.y-Y);if(d<m){m=d;b=l}}return b}}})();
// matching places on the back edge and the chest edge
const PAIRS=[[121.8,207,121.8,207],[121,184,125.5,195.300],[146,167,143,199.5],[188,152.3,166,203],[250,152.6,181,222],[300,184,182,250],[338,262,170,300],[392,318,170,350],[448,351,184,414],[520,410,242,502],[680,530,416,760]].map(([a,b,c,d],i)=>[i?full.find(a,b):0,i?full.find(c,d):full.L]);
const smooth=(k,t)=>{const n=PAIRS.length-1,f=t*n,i=Math.min(n-1,f|0),u=f-i,g=j=>PAIRS[Math.max(0,Math.min(n,j))][k],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);const lo=Math.min(b,c),hi=Math.max(b,c);return Math.max(lo,Math.min(hi,.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)))};
const N=27,ROWS=[];{const T=1400,A=[],B2=[];for(let i=0;i<=T;i++){A.push(full.at(smooth(0,i/T)));B2.push(full.at(smooth(1,i/T)))}
 for(let n=0;n<=N;n++){const u=n/N,row=[];let acc=n%2?0:.5,last=null;for(let i=0;i<=T;i++){const a=A[i],b=B2[i],w=Math.hypot(a[0]-b[0],a[1]-b[1])/N,X=a[0]+(b[0]-a[0])*u,Y=a[1]+(b[1]-a[1])*u;if(last)acc+=Math.hypot(X-last[0],Y-last[1])/Math.max(1.6,w*1.02);last=[X,Y];if(acc>=1){acc-=1;row.push([X,Y,w,u,i/T])}}ROWS.push(row)}}
const EDGE=outline(1);const inset=(X,Y,r)=>{let m=1e9,q=null;for(const p of EDGE){const d=Math.hypot(p[0]-X,p[1]-Y);if(d<m){m=d;q=p}}if(m>=r)return[X,Y];const dx=X-q[0],dy=Y-q[1],l=Math.hypot(dx,dy);if(l<.3)return null;return[q[0]+dx/l*r,q[1]+dy/l*r]};
// solid head that breaks into feathers of dots down the neck
function feather(x,body,back,fade){
 if(back){x.fillStyle=back;x.fill(BIRD)}
 // the solid part, faded out by drawing it only above the neck line
 x.save();x.beginPath();x.moveTo(80,90);x.lineTo(330,90);x.lineTo(312,196);x.quadraticCurveTo(262,240,150,252);x.lineTo(80,252);x.closePath();x.clip();solid(x,body);x.restore();
 x.save();x.beginPath();x.rect(80,90,440,440);x.clip();
 for(const row of ROWS)for(const[X,Y,w,u,t]of row){const f=Math.max(0,Math.min(1,(t-.5)/.3)),r=w*(.76-.35*Math.pow(f,.62));if(t<.5)continue;if(fade&&Y>fade[0]&&fade[1]-Y<=0)continue;const fk=fade?Math.min(1,(fade[1]-Y)/(fade[1]-fade[0])):1;const lt=u<.004+.05*Math.min(1,Math.max(0,t-.45)/.25);dot(x,X,Y,r*Math.sqrt(fk),lt?LIGHT:body)}
 x.restore();
}
const sunDots=(x,cx,cy,R0,k)=>{for(let r=R0,i=0;r>4;r-=k,i++){const n=Math.round(2*Math.PI*r/k);for(let j=0;j<n;j++){const a=(j+(i%2)/2)/n*2*Math.PI,X=cx+r*Math.cos(a),Y=cy+r*Math.sin(a);if(!inB(X,Y)&&[0,1,2,3,4,5,6,7].every(q=>!inB(X+4.2*Math.cos(q*.785),Y+4.2*Math.sin(q*.785))))dot(x,X,Y,k*.37,HOT)}}};

const head=(x,body)=>{x.save();x.beginPath();x.moveTo(80,90);x.lineTo(330,90);x.lineTo(312,196);x.quadraticCurveTo(262,240,150,252);x.lineTo(80,252);x.closePath();x.clip();solid(x,body);x.restore()};
const place=(x,s,X,Y,f)=>{x.save();x.translate(X,Y);x.scale(s,s);f();x.restore()};
// every dot of the eagle as data: [x, y, radius, colour], for the homepage animation
const collect=fade=>{const o=[];const fake=new Proxy({},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});let c=null;
 fake.arc=(X,Y,r)=>{if(r>.25)o.push([X,Y,r,fake.fillStyle])};sunDots(fake,300,222,106,6.6);feather(fake,INK,null,fade);
 for(let j=0,y=148;y<250;y+=5,j++)for(let X=110+(j%2)*3;X<320;X+=5.8)if(inB(X,y)&&y<262-(X-150)*.2&&[0,1,2,3,4,5,6,7].every(q=>inB(X+3.4*Math.cos(q*.785),y+3.4*Math.sin(q*.785))))o.push([X,y,2.6,INK]);return o};
// the Eye of Horus as yellow dots
const eyeDots=k=>{const o=[],P=EYE.map(e=>[new Path2D(e.d),e]);probe.lineCap='round';for(let j=0,y=154;y<196;y+=k*.866,j++)for(let X=186+(j%2)*k/2;X<252;X+=k)if(P.some(([p,e])=>{if(e.k){probe.lineWidth=e.k+.8;return probe.isPointInStroke(p,X,y)}return probe.isPointInPath(p,X,y,e.r)}))o.push([X,y,k*.48,YEL]);return o};
// the Earth that turns behind the white eagle
let LANDV=null;
function globe(x,turned,beat){const E=HSMGlobe,L=HSMLand,D=Math.PI/180,g=Math.PI*(3-Math.sqrt(5)),m=E.model(-44*D+turned,-.6,.1),r=150,cx=306,cy=262;
 if(!LANDV){LANDV=[];for(let i=0;i<L.n;i++)if(parseInt(L.bits[i>>2],16)>>(3-(i&3))&1)LANDV.push(E.vec(Math.asin(1-2*(i+.5)/L.n),i*g%(2*Math.PI)))}
 let gr=x.createRadialGradient(cx,cy,r*.98,cx,cy,r*1.22);gr.addColorStop(0,'#6fa8e6aa');gr.addColorStop(.25,'#6fa8e640');gr.addColorStop(1,'#6fa8e600');x.fillStyle=gr;x.beginPath();x.arc(cx,cy,r*1.22,0,7);x.fill();
 gr=x.createRadialGradient(cx+r*.45,cy-r*.55,r*.1,cx+r*.2,cy-r*.25,r*1.3);gr.addColorStop(0,'#1c4a7c');gr.addColorStop(.55,'#0e2a4a');gr.addColorStop(1,'#050d1a');x.fillStyle=gr;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
 for(const q of LANDV){const v=E.apply(m,q);if(v[2]>0){const li=Math.max(0,Math.min(1,.55+.5*v[0]*.6+.5*v[1]*.8));dot(x,cx+v[0]*r,cy-v[1]*r,.9+1.35*Math.sqrt(v[2]),li>.72?'#a9cdf5':SKY,.25+.75*li)}}
 x.strokeStyle='#bfdcff';x.globalAlpha=.75;x.lineWidth=1.1;x.beginPath();x.arc(cx,cy,r,-1.75,.35);x.stroke();x.globalAlpha=1;

 for(const[A,B,home]of[[23.59,58.41],[11.66,78.15],[12.97,77.59],[-33.87,151.21,1]]){const v=E.apply(m,E.vec(A*D,B*D)),f=Math.max(0,Math.min(1,v[2]/.25));if(!f)continue;const X=cx+v[0]*r,Y=cy-v[1]*r;
  if(home){dot(x,X,Y,3.4*(1+beat*2.6),YEL,f*(1-beat)*.8);dot(x,X,Y,3.4,YEL,f)}else{dot(x,X,Y,6.5,HOT,.28*f);dot(x,X,Y,2.7,HOT,f)}}}
// white eagle, no accent, yellow Eye of Horus, dark edge optional
function white(x,back,edge){LIGHT='#f2f6fa';feather(x,'#f2f6fa',back);LIGHT=SKY;
 if(edge){x.strokeStyle=INK;x.lineJoin=x.lineCap='round';for(const e of EYE){x.lineWidth=(e.k||0)+2;x.stroke(new Path2D(e.d))}}
 eye(x,YEL)}
window.HSMEagle={BIRD,head,feather,sunDots,solid,eye,globe,white,place,collect,eyeDots,YEL,INK,HOT,SKY};
})();
