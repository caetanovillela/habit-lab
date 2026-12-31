// Câmara de foco: a mesma sala de máquinas em quatro fases, e o que o monstro usa em cada uma.
import { room } from './world.js';

const cut = room.src.indexOf('vec2 body(vec3 p){'), end = room.src.indexOf('\n}', cut) + 2;
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('trecho não encontrado: ' + a.slice(0, 60)); return s.replace(a, b); };

const HEX = `
vec4 hexAt(vec2 u){ const vec2 S=vec2(1.,1.7320508); vec4 h=floor(vec4(u,u-vec2(.5,.8660254))/S.xyxy)+.5; vec4 k=vec4(u-h.xy*S,u-(h.zw+.5)*S); return dot(k.xy,k.xy)<dot(k.zw,k.zw)?vec4(k.xy,h.xy):vec4(k.zw,h.zw+9.3); }
float hexWall(vec2 k){ k=abs(k); return .5-max(dot(k,vec2(.5,.8660254)),k.x); }`; // favo: posição na célula e distância até a parede

const SHARED = `
PRE
float hub(vec3 p, vec3 c, float R){ p-=c; float w=torus(p,R,R*.16); for(float i=0.;i<3.;i++){ float a=i*1.0472; vec2 u=vec2(cos(a),sin(a))*R; w=min(w,cone(p,vec3(-u,0),vec3(u,0),R*.09,R*.09)); } return min(w,cyl(p,vec3(0,0,-.35),vec3(0,0,.06),R*.22)); }
vec2 gauge(vec2 s, vec3 p, vec3 c, float R, float a){ p-=c; s=U(s,vec2(max(length(p.xy)-R,abs(p.z)-.10)-.03,BRASS)); s=U(s,vec2(max(length(p.xy)-R*.84,abs(p.z-.07)-.07),BONE)); s=U(s,vec2(cone(p,vec3(0,0,.15),vec3(sin(a),cos(a),0)*R*.72+vec3(0,0,.15),.022,.012),DARK)); float k=mod(atan(p.x,p.y),.5236)-.2618; float r=length(p.xy); return U(s,vec2(max(max(abs(r-R*.70)-.035,abs(k)*r-.009),abs(p.z-.14)-.01),DARK)); }
float flange(vec3 p, vec3 a, float r){ return max(length(p.xz-a.xz)-r,abs(p.y-a.y)-.06)-.015; }
vec2 body(vec3 p){
  vec3 q=ab(p); vec2 s=vec2(p.y+.12,FLOOR);
  // paredes: chapas rebitadas e reboco em cima
  float wz=p.z+4.6, wx=8.1-q.x, w=min(wz,wx); vec2 uv=wz<wx?p.xy:vec2(p.z,p.y), g=uv/vec2(1.55,1.30), f=abs(fract(g)-.5)*vec2(1.55,1.30); float pl=max(f.x-.775,f.y-.65); float id=uv.y<5.25?RUST:CONC;
  if(id==RUST){ w-=.06*smoothstep(-.02,-.05,pl); vec2 rv=f-vec2(.66,.54); w=min(w,length(vec3(rv,max(w-.0,0.)))-.045); }
  s=U(s,vec2(w,id)); s=U(s,vec2(8.4-p.y,CONC)); s=U(s,vec2(max(abs(p.y-5.32)-.12,w-.16)-.02,RUST));
  // grande abertura redonda, com aro parafusado
  vec3 c=p-vec3(0,3.75,-4.6); float r=length(c.xy), an=atan(c.y,c.x); s.x=max(s.x,-max(r-2.62,abs(c.z)-1.5));
  s=U(s,vec2(max(r-2.62,abs(c.z+1.5)-.05),CONC)); s=U(s,vec2(max(abs(r-2.80)-.20,abs(c.z)-.26)-.03,RUST)); s=U(s,vec2(max(abs(r-2.58)-.05,abs(c.z)-.34)-.02,BRASS));
  float k=6.28318/20., b=mod(an+k*.5,k)-k*.5; s=U(s,vec2(length(vec3(r*cos(b)-2.82,r*sin(b),c.z-.28))-.085,BRASS));
  // plataforma com degrau, grade e mangueiras
  vec2 e=p.xz-vec2(0,-.1); float R=length(e), at=atan(e.y,e.x); float pf=max(R-2.75,abs(p.y+.02)-.09)-.02; vec2 gr=abs(fract(p.xz/.26)-.5); if(R<2.0) pf+=.03*smoothstep(.34,.28,max(gr.x,gr.y)); s=U(s,vec2(pf,RUST)); s=U(s,vec2(max(abs(R-2.30)-.13,abs(p.y-.09)-.05)-.015,BRASS));
  float kk=6.28318/24., bb=mod(at+kk*.5,kk)-kk*.5; s=U(s,vec2(length(vec3(R*cos(bb)-2.60,p.y-.09,R*sin(bb)))-.055,BRASS));
  s=U(s,vec2(min(cable(q,vec3(2.55,.05,.4),vec3(3.1,.02,.9),vec3(3.7,.0,.2),vec3(4.1,.6,-2.),.10),cable(q,vec3(2.45,.05,-.9),vec3(3.0,.0,-1.),vec3(3.3,.2,-2.6),vec3(3.42,1.2,-4.2),.12))-.018*sin((q.x+q.z)*46.),DARK));
  // canos com flanges, registros e mostradores
  float pp=min(cyl(q,vec3(3.42,-1.,-4.25),vec3(3.42,8.6,-4.25),.19),cyl(q,vec3(3.88,-1.,-4.32),vec3(3.88,8.6,-4.32),.11)); pp=min(pp,min(cyl(p,vec3(-9.,6.15,-4.2),vec3(9.,6.15,-4.2),.17),cyl(p,vec3(-9.,6.62,-4.3),vec3(9.,6.62,-4.3),.10))); pp=min(pp,cyl(p,vec3(-9.,.62,-4.2),vec3(9.,.62,-4.2),.14));
  for(float i=0.;i<4.;i++) pp=min(pp,flange(q,vec3(3.42,1.3+1.55*i,-4.25),.29)); pp=min(pp,max(length(p.yz-vec2(6.15,-4.2))-.27,abs(q.x-1.6)-.06)); s=U(s,vec2(pp,RUST));
  s=U(s,vec2(hub(p,vec3(-3.42,2.25,-3.92),.36),RUST)); s=U(s,vec2(hub(p,vec3(3.42,4.75,-3.92),.32),BRASS));
  s=gauge(s,p,vec3(-3.42,3.70,-3.95),.40,-.7); s=gauge(s,p,vec3(3.42,3.15,-3.95),.44,.9); s=gauge(s,p,vec3(3.95,2.35,-3.95),.26,-1.5);
  // estante de vidros à esquerda
  vec3 h=p-vec3(-5.55,0,-3.7); h.xz*=rot(.22); float ar=box(h-vec3(0,2.15,-.42),vec3(1.15,2.2,.04),.01); for(float i=0.;i<4.;i++) ar=min(ar,box(h-vec3(0,.45+1.12*i,0),vec3(1.15,.045,.42),.01)); ar=min(ar,box(vec3(abs(h.x)-1.12,h.y-2.15,h.z),vec3(.05,2.2,.42),.01)); s=U(s,vec2(ar,RUST));
  for(float i=0.;i<9.;i++){ float t=h11(i*3.+1.); vec3 j=h-vec3(-.72+.72*mod(i,3.),.50+1.12*floor(i/3.),.08); float H=.50+.26*t; s=U(s,vec2(cyl(j,vec3(0,.02,0),vec3(0,H,0),.25)-.01,GLASS)); s=U(s,vec2(cyl(j,vec3(0,H,0),vec3(0,H+.10,0),.21)-.012,BRASS)); }
  // painel de comando à direita
  vec3 m=p-vec3(5.35,0,-2.7); m.xz*=rot(-.42); float pn=box(m-vec3(0,.85,0),vec3(1.25,.95,.50),.05); vec3 sl=m-vec3(0,1.95,.12); sl.yz*=rot(-.62); pn=min(pn,box(sl,vec3(1.25,.09,.62),.03)); pn=min(pn,box(m-vec3(0,2.95,-.36),vec3(1.25,.85,.22),.05)); s=U(s,vec2(pn,RUST));
  s=U(s,vec2(box(m-vec3(-.42,3.05,-.12),vec3(.60,.46,.05),.06),GLOW)); s=U(s,vec2(max(box(m-vec3(-.42,3.05,-.10),vec3(.72,.58,.07),.05),-box(m-vec3(-.42,3.05,0),vec3(.57,.43,.4),.05)),BRASS)); s=gauge(s,m,vec3(.72,3.32,-.10),.26,.5); s=gauge(s,m,vec3(.72,2.68,-.10),.26,-1.1);
  for(float i=0.;i<4.;i++){ float x=-.95+.34*i, t=h11(i+8.)-.5; vec3 A=vec3(x,.06,.15), B=A+vec3(0,.42,.55*t); s=U(s,vec2(cone(sl,A,B,.028,.024),RUST)); s=U(s,vec2(sph(sl-B,.075),BRASS)); } for(float i=0.;i<6.;i++) s=U(s,vec2(ell(sl-vec3(.45+.24*mod(i,3.),.10,-.18+.36*floor(i/3.)),vec3(.065,.05,.065)),mod(i,2.)<.5?GLOW:BONE));
  // luminárias de gaiola, correntes e fios
  vec3 l=q-vec3(3.05,6.55,-1.6); s=U(s,vec2(ell(l,vec3(.17,.26,.17)),GLOW)); float cg=9.; for(float i=0.;i<3.;i++){ vec3 z=l; z.xz*=rot(i*1.047); cg=min(cg,torus(z*vec3(1.,.75,1.),.27,.022)); } cg=min(cg,cyl(l,vec3(0,.30,0),vec3(0,.48,0),.22)); cg=min(cg,cone(l,vec3(0,.4,0),vec3(0,2.,0),.035,.035)); s=U(s,vec2(cg,RUST));
  s=U(s,vec2(min(cable(p,vec3(-3.2,8.4,-2.4),vec3(-2.6,6.9,-2.5),vec3(-1.7,6.8,-3.2),vec3(-1.2,6.35,-4.),.07),min(cable(p,vec3(1.1,8.4,-2.),vec3(1.5,7.1,-2.2),vec3(2.4,6.9,-3.),vec3(3.2,6.2,-4.),.08),cable(p,vec3(1.6,8.4,-2.2),vec3(1.9,7.4,-2.3),vec3(2.6,7.2,-3.),vec3(3.6,6.7,-4.),.05))),DARK));
  s=U(s,vec2(min(chain(p,vec3(-4.45,8.4,-1.2),vec3(-4.45,4.9,-1.2),18.,.06),chain(p,vec3(4.25,8.4,-.9),vec3(4.25,5.4,-.9),15.,.06)),RUST));
  PHASE
  return s;
}`;

export const PHASES = [
  { // 1: a despensa de tomates, com o calor da fornalha
    glow: '1.9,.62,.16', arch: '26.,9.5,3.2', side: '7.5,1.6,.45', fog: '.050,.026,.018', glass: '.085,.022,.012',
    code: `float sh=9.; for(float i=0.;i<4.;i++) sh=min(sh,max(box(c-vec3(0,-1.75+1.12*i,-.62),vec3(2.6,.06,.60),.01),r-2.6)); s=U(s,vec2(sh,WOOD));
  { vec3 x=c-vec3(0,-1.42,-.35); float iy=clamp(floor(x.y/1.12+.5),0.,3.); x.y-=1.12*iy; float o=mod(iy,2.)*.27, ix=floor((x.x-o)/.54+.5); vec3 y=vec3(x.x-o-.54*ix,x.y,x.z); float t=h11(ix*3.7+iy*11.+2.); if(abs(ix)<5.&&length(vec2(ix*.54+o,iy*1.12-1.42))<2.2){ y-=vec3(.05*(t-.5),-.02+.03*t,.10*(t-.5)); float R0=.225+.035*t; float to=ell(y,vec3(R0,R0*.84,R0)); to+=.012*cos(5.*atan(y.x,y.z)); s=U(s,vec2(to*.8,TOMATO)); float st=ell(y-vec3(0,R0*.80,0),vec3(.10,.03,.10)); s=U(s,vec2(min(st,cone(y,vec3(0,R0*.8,0),vec3(.03,R0*1.25,.02),.018,.012)),LEAF)); } }
  { vec3 x=vec3(q.x-2.55,p.y-.05,p.z+1.75); x.xz*=rot(p.x>0.?.25:-.2); float bx=box(x-vec3(0,.45,0),vec3(.72,.42,.50),.02); bx=max(bx,-box(x-vec3(0,.60,0),vec3(.64,.42,.42),.02)); bx=max(bx,-max(abs(fract(x.y/.28)-.5)*.28-.012,-bx-.03)); s=U(s,vec2(bx*.9,WOOD));
    vec3 y=x-vec3(0,.80,0); vec2 ii=clamp(floor(y.xz/.36+.5),vec2(-1),vec2(1)); y.xz-=ii*.36; float t=h11(ii.x*5.+ii.y*3.+(p.x>0.?9.:1.)); y.y-=.12*(1.-.6*length(ii))+.06*t; float to=ell(y,vec3(.21,.175,.21))+.010*cos(5.*atan(y.x,y.z)); s=U(s,vec2(to*.8,TOMATO)); s=U(s,vec2(ell(y-vec3(0,.165,0),vec3(.085,.025,.085)),LEAF)); }
  for(float i=0.;i<6.;i++){ float t=h11(i*7.+3.); vec3 A=vec3(-2.5+1.0*i+.3*t,6.05,-3.95), B=A+vec3(.15*(t-.5),-.55-.75*t,.12); s=U(s,vec2(cone(p,A,B,.030,.018),LEAF)); s=U(s,vec2(ell(p-B,vec3(.13,.115,.13)),TOMATO)); s=U(s,vec2(ell(p-mix(A,B,.55)-vec3(.09,0,.03),vec3(.12,.05,.03)),LEAF)); }` },
  { // 2: a colmeia
    colors: { A: '#d08a1c', B: '#a8702a', C: '#5a4a3a' },
    glow: '2.3,1.25,.22', arch: '19.,10.5,2.6', side: '6.5,2.9,.5', fog: '.044,.031,.012', glass: '.66,.205,.006', pre: HEX,
    code: `{ float bg=.20*noise(vec3(c.xy*.9,3.))+.10*cos(c.x*1.1), W=.47; vec3 y=c+vec3(0,0,.62-bg); vec4 k=hexAt(c.xy/W); float t=h31(vec3(k.zw,4.)), wd=hexWall(k.xy)*W; vec2 hc=c.xy-k.xy*W;
    float lobe=max(r-2.54,-(c.y+2.02+.45*noise(vec3(c.x*1.5,1.,2.))+.30*cos(c.x*2.6))); float cb=max(max(abs(y.z)-.24,lobe),-max(.036-wd,-.12-y.z)); s=U(s,vec2(cb*.75,FUNGUS));
    float lev=t<.50?.13:t<.66?.17+.5*wd:-.08; s=U(s,vec2(max(max(.030-wd,abs(y.z-lev+.12)-.12),lobe)*.75,t<.50?GLASS:t<.66?FUNGUS:DARK));
    if(t>.66&&t<.76&&length(hc)<2.2){ vec3 z=vec3(k.xy*W,y.z-.05); s=U(s,vec2(sph(z,.165)*.8,BONE)); s=U(s,vec2(sph(z-vec3(.05*(h11(k.z*3.+k.w)-.5),-.02,.115),.078)*.8,DARK)); }
    for(float i=0.;i<9.;i++){ float u=h11(i*3.7+1.), v=h11(i*5.1+4.), g=6.2832*(i+.4*u)/9.; vec3 z=y-vec3(sin(g)*(1.35+.85*v),cos(g)*(1.35+.85*v),.33); if(length(z)<.5){ z.xy*=rot(6.28*v); float bd=min(ell(z,vec3(.085,.150,.085)),sph(z-vec3(0,.17,0),.062)); s=U(s,vec2(bd*.8,fract(z.y*11.)<.5?CLAW:STRAW)); s=U(s,vec2(ell(vec3(abs(z.x)-.10,z.y-.0,z.z-.07),vec3(.09,.05,.012))*.7,BONE)); } } }
  { vec3 x=vec3(q.x-2.68,p.y,p.z+1.85); float bx=box(x-vec3(0,.32,0),vec3(.84,.34,.64),.03); bx=max(bx,-max(abs(fract(x.y/.30)-.5)*.30-.010,-bx-.03)); s=U(s,vec2(bx*.9,WOOD)); // cortiços de palha
    vec3 y=x-vec3(0,.66,0); float sk=max(ell(y,vec3(.76,1.62,.72)),-y.y); sk-=.045*sqrt(abs(sin(y.y*18.5+.25*y.x))); s=U(s,vec2(sk*.7,STRAW)); s=U(s,vec2(cyl(y,vec3(0,1.56,0),vec3(0,1.74,0),.07),WOOD)); s=dig(s,ell(y-vec3(-.12,.26,.74),vec3(.19,.16,.30)),.03,DARK);
    float hn=smin(cone(y,vec3(-.12,.13,.70),vec3(-.14,-.28,.72),.075,.05),cone(y,vec3(-.02,.12,.71),vec3(-.01,-.08,.73),.045,.045),.05); hn=smin(hn,sph(y-vec3(-.14,-.32,.73),.072),.04); s=U(s,vec2(hn,GLASS)); }
  for(float i=0.;i<4.;i++){ float t=h11(i*7.+3.); vec3 A=vec3(-2.35+1.55*i+.2*t,6.02,-3.95), z=p-A+vec3(0,.42+.18*t,0); float fv=ell(z,vec3(.46,.52+.2*t,.10)); if(fv<.3){ vec4 k=hexAt(z.xy/.17); fv+=.035*smoothstep(.06,.16,hexWall(k.xy)); } s=U(s,vec2(fv*.7,FUNGUS)); vec3 B=A+vec3(.12*(t-.5),-1.02-.36*t,.06); s=U(s,vec2(min(cone(p,B+vec3(0,.2,0),B-vec3(0,.35+.4*t,0),.045,.014),sph(p-B+vec3(0,.38+.4*t,0),.045)),GLASS)); }` },
  { // 3: a relojoaria; os ponteiros são do app, porque andam
    colors: { A: '#87856a', B: '#93763a', C: '#5a4a3a' },
    glow: '1.25,1.75,1.70', arch: '11.,17.5,18.', side: '6.5,3.4,1.3', fog: '.020,.033,.036', glass: '.045,.135,.140',
    pre: `float num(vec2 u, float h){ float n=h<4.5?h:h<8.5?h-5.:h<9.5?1.:h-10., d=9.; bool sy=h>4.5, ix=h>8.5&&h<9.5; float X=ix?.08:-.05*n, x0=!sy?-.0475*(n-1.):ix?-.11:X+.17;
  if(n>.5){ float i=clamp(floor((u.x-x0)/.095+.5),0.,n-1.); d=seg2(u,vec2(x0+i*.095,-.19),vec2(x0+i*.095,.19)); }
  if(sy){ vec2 v=u-vec2(X,0); d=min(d,h<8.5?min(seg2(v,vec2(-.10,.19),vec2(0,-.19)),seg2(v,vec2(.10,.19),vec2(0,-.19))):min(seg2(v,vec2(-.10,.19),vec2(.10,-.19)),seg2(v,vec2(.10,.19),vec2(-.10,-.19)))); }
  return d-.026; }`,
    code: `{ vec3 y=c+vec3(0,0,.30); s=U(s,vec2(max(max(r-2.52,1.40-r),abs(y.z)-.05),BONE)); s=U(s,vec2(min(torus(y-vec3(0,0,.05),1.40,.075),torus(y-vec3(0,0,.05),2.50,.06)),BRASS));
    float ca=atan(c.x,c.y), i=floor(ca/.5236+.5), f=ca-i*.5236; float mk=num(vec2(sin(f)*r,cos(f)*r-1.83),mod(i+11.,12.)+1.); float g=mod(ca+.05236,.10472)-.05236; mk=min(mk,max(abs(g)*r-.013,abs(r-2.28)-.075)); mk=min(mk,abs(abs(r-2.28)-.085)-.011); s=U(s,vec2(max(mk,abs(y.z-.06)-.02),DARK));
    s=U(s,vec2(max(r-1.5,abs(c.z+1.30)-.04),GLASS)); s=U(s,vec2(min(gear(c-vec3(-.70,.48,-.78),.78,.07,22.),gear(c-vec3(.60,-.58,-.80),.74,.07,20.)),BRASS)); s=U(s,vec2(min(gear(c-vec3(.66,.62,-.62),.60,.06,16.),gear(c-vec3(-.62,-.68,-.62),.56,.06,15.)),RUST)); }
  { float sd=p.x>0.?1.:-1.; vec3 x=vec3(q.x-2.80,p.y,p.z+2.25); x.xz*=rot(.22); float bx=min(box(x-vec3(0,.42,0),vec3(.62,.52,.42),.04),box(x-vec3(0,1.85,0),vec3(.44,1.05,.32),.03)); bx=min(bx,box(x-vec3(0,3.42,0),vec3(.60,.60,.40),.04)); bx=min(bx,max(length(vec2(x.x,x.y-3.92))-.58,abs(x.z)-.38)); bx=min(bx,min(box(x-vec3(0,.98,0),vec3(.56,.06,.40),.02),box(x-vec3(0,2.86,0),vec3(.60,.06,.42),.02))); s=U(s,vec2(bx,WOOD)); s=U(s,vec2(sph(x-vec3(0,4.60,.05),.11),BRASS)); // relógios de armário
    s=dig(s,box(x-vec3(0,1.86,.34),vec3(.30,.82,.20),.03),.02,DARK); vec3 B=vec3(.13*sd,1.42,.27); s=U(s,vec2(cone(x,vec3(0,2.66,.27),B,.022,.022),BRASS)); vec3 z=x-B; s=U(s,vec2(max(length(z.xy)-.19,abs(z.z)-.035)-.015,BRASS)); s=gauge(s,x,vec3(0,3.44,.40),.44,sd*1.9+.6);
    for(float i=0.;i<4.;i++){ float t=h11(i*4.1+sd*3.+5.); vec3 w=vec3(q.x-2.05-.52*i,p.y-.22-.10*t,p.z+1.20-.16*i); w.yz*=rot(.30+.35*t); w.xy*=rot(t-.5); s=gauge(s,w,vec3(0),.21+.12*t,6.28*t); } }
  for(float i=0.;i<6.;i++){ float t=h11(i*7.+3.); vec3 A=vec3(-2.5+1.0*i+.3*t,6.05,-3.95), B=A-vec3(0,.60+.85*t,-.12); s=U(s,vec2(chain(p,A,B,floor(6.+8.*t),.030),BRASS)); s=U(s,vec2(torus(p-B+vec3(0,.05,0),.07,.022),BRASS)); s=gauge(s,p,B-vec3(0,.31,0),.20,5.*t); }` },
  { // 4: a destilaria
    colors: { A: '#87856a', B: '#b4683c', C: '#5a4a3a' },
    glow: '2.0,.80,.20', arch: '15.,8.5,21.', side: '6.5,2.4,3.2', fog: '.036,.023,.046', glass: '.30,.060,.56',
    code: `float sh=9.; for(float i=0.;i<4.;i++) sh=min(sh,max(box(c-vec3(0,-1.75+1.12*i,-.62),vec3(2.6,.06,.60),.01),r-2.6)); s=U(s,vec2(sh,WOOD));
  { float iy=clamp(floor((c.y+1.69)/1.12),0.,3.), o=mod(iy,2.)*.30, ix=floor((c.x-o)/.60+.5); float t=h11(ix*3.7+iy*11.+2.), u=h11(ix*5.3+iy*2.9+8.); vec3 y=vec3(c.x-o-.60*ix,c.y+1.69-1.12*iy,c.z+.42+.12*u); if(length(vec2(ix*.60+o,iy*1.12-1.30))<2.24){ float id=u<.22?GLOW:GLASS, b;
      if(t<.86){ if(t<.36) b=min(ell(y-vec3(0,.27,0),vec3(.255)),cyl(y,vec3(0,.40,0),vec3(0,.74,0),.07)); else if(t<.62) b=min(cyl(y,vec3(0,.03,0),vec3(0,.50,0),.17)-.02,cyl(y,vec3(0,.5,0),vec3(0,.76,0),.065)); else b=max(cone(y,vec3(0,.10,0),vec3(0,.76,0),.25,.065),-y.y);
        s=U(s,vec2(b*.85,id)); s=U(s,vec2(min(cone(y,vec3(0,.74,0),vec3(0,.82,0),.095,.075),cone(y,vec3(.05,.76,.06),vec3(.06,.56-.1*u,.075),.032,.02))*.85,WAX)); s=U(s,vec2(torusY(y-vec3(0,.52,0),t<.36?.10:t<.62?.19:.14,.016),BRASS)); }
      else { b=smin(ell(y-vec3(0,.36,-.02),vec3(.22,.23,.25)),box(y-vec3(0,.12,.08),vec3(.12,.11,.12),.04),.10); vec3 z=ab(y); b=smax(b,-ell(z-vec3(.085,.33,.22),vec3(.062,.068,.10)),.02); b=smax(b,-ell(y-vec3(0,.23,.24),vec3(.026,.045,.08)),.01); if(abs(y.y-.11)<.06) b+=.02*step(.6,fract(y.x*18.)); s=U(s,vec2(b*.8,BONE)); } } }
  { vec3 x=vec3(q.x-2.68,p.y,p.z+1.85); s=U(s,vec2(cyl(x,vec3(0,-.1,0),vec3(0,.72,0),.68)-.03,RUST)); s=dig(s,box(x-vec3(-.05,.36,.66),vec3(.34,.20,.30),.06),.02,GLOW); for(float i=0.;i<4.;i++) s=U(s,vec2(cone(x,vec3(-.29+.16*i,.12,.70),vec3(-.29+.16*i,.60,.70),.022,.022),RUST)); // alambiques de cobre
    float pt=smin(ell(x-vec3(0,1.38,0),vec3(.80,.74,.78)),ell(x-vec3(0,2.36,0),vec3(.46,.50,.46)),.16); pt+=.02*smoothstep(.55,.8,noise(x*3.)); s=U(s,vec2(pt,BRASS)); s=U(s,vec2(min(torusY(x-vec3(0,1.38,0),.79,.040),torusY(x-vec3(0,2.02,0),.40,.055)),RUST)); float kb=6.28318/14., a=mod(atan(x.x,x.z)+kb*.5,kb)-kb*.5, rr=length(x.xz); s=U(s,vec2(length(vec3(rr*cos(a)-.83,rr*sin(a),x.y-1.38))-.042,BRASS));
    vec3 g=x; float sw=min(cone(g,vec3(0,2.72,0),vec3(.04,3.25,0),.19,.15),min(cone(g,vec3(.04,3.25,0),vec3(.30,3.62,0),.15,.13),min(cone(g,vec3(.30,3.62,0),vec3(.72,3.58,.05),.13,.11),min(cone(g,vec3(.72,3.58,.05),vec3(1.02,3.10,.10),.11,.085),cone(g,vec3(1.02,3.10,.10),vec3(1.20,1.90,.15),.085,.05))))); s=U(s,vec2(sw,BRASS));
    vec3 f=x-vec3(1.22,0,.15); s=U(s,vec2(min(sph(f-vec3(0,1.24,0),.37),cyl(f,vec3(0,1.5,0),vec3(0,1.90,0),.095)),GLASS)); s=U(s,vec2(min(torusY(f-vec3(0,1.02,0),.31,.045),torusY(f-vec3(0,1.90,0),.10,.03)),BRASS)); for(float i=0.;i<3.;i++){ float w=.5+i*2.094; vec3 d=vec3(sin(w),0,cos(w)); s=U(s,vec2(cone(f,d*.31+vec3(0,1.02,0),d*.44-vec3(0,.1,0),.035,.03),RUST)); } }
  for(float i=0.;i<6.;i++){ float t=h11(i*7.+3.); vec3 A=vec3(-2.5+1.0*i+.3*t,6.05,-3.95), B=A-vec3(0,.55+.85*t,-.12); s=U(s,vec2(cone(p,A,B,.018,.018),STRAW)); s=U(s,vec2(cone(p,B-vec3(0,.02,0),B-vec3(0,.12,0),.075,.055),WAX)); s=U(s,vec2(min(cone(p,B-vec3(0,.10,0),B-vec3(0,.30,0),.045,.06),ell(p-B+vec3(0,.38,0),vec3(.14,.17,.14))),t<.5?GLOW:GLASS)); }` },
];

/** Mesma câmera da sala: o monstro fica em z = 0. */
export function chamber(n) {
  const P = PHASES[n - 1], V = (v) => `vec3(${v})`;
  let s = room.src.slice(0, cut) + SHARED.replace('PRE', () => P.pre || '').replace('PHASE', () => P.code) + room.src.slice(end);
  s = swap(s, 'fan=vec3(0,6.2,-7.5), red=vec3(-7.0,6.6,-1.5)', 'fan=vec3(0,3.9,-2.7), red=vec3(-6.2,4.6,1.6)');
  s = swap(s, 'if(++j>34||s2<.01||p.z+normalize(fan-p).z*st<-4.7)', 'if(++j>34||s2<.01||st>length(fan-p)-.7)');
  s = swap(s, 'vec3 fog=mix(vec3(.030,.038,.034),vec3(.060,.062,.048),uOn);', `vec3 fog=${V(P.fog)};`);
  s = swap(s, 'vec3(16.,20.,17.5)*(.75+.25*uOn)/(6.+db*db)', `${V(P.arch)}/(3.5+db*db)`);
  s = swap(s, 'vec3(7.0,.85,.35)*mix(1.,.45,uOn)/(3.+de*de)', `${V(P.side)}*2.2/(4.+de*de)`);
  s = s.replace(/if\(id==GLOW\) em=mix\(.*?,uOn\); if\(id==GLASS\) em=.*?;\n/, `if(id==GLOW) em=${V(P.glow)}*(.55+.65*fbm(p*5.)); if(id==GLASS){ float bb=smoothstep(.70,.80,noise(p*vec3(5.,3.,5.)+3.)); em=${V(P.glass)}*(.35+1.1*fbm(p*vec3(1.6,.8,1.6)))*(1.-.75*smoothstep(.50,.66,fbm(p*vec3(1.1,.62,1.1)+${n}.7))) + ${V(P.glass)}*bb*.6; }\n`);
  return s;
}

const EYE = (y, look) => `vec3 e=vec3(.13,${y},.44); eyeAt(p,e,.165,vec3(${look}),vec3(.35,.42,.12),0.); s=U(s,vec2(sph(p-e,.165),EYE));`;

/** O que o monstro abraça em cada fase. uBend 0: armação; 1: o que vai dentro e aparece com o tempo. */
export const props = {
  // o grimório, aberto e visto de fora; as medidas das capas são as de tome(), em common.glsl.js
  book: {
    colors: { A: '#8a5a44', B: '#a07a38', C: '#4a2a22' },
    body: `
vec2 body(vec3 p){
  float c=cos(.55), s_=sin(.55); p.yz=vec2(c*p.y+s_*p.z,-s_*p.y+c*p.z); float sd=p.x<0.?-1.:1.; vec3 q=vec3(abs(p.x),p.y,p.z+.22*abs(p.x)); vec2 s=vec2(9.,DARK);
  if(uBend>.5){
    float w=.004*sin(q.z*260.)+.010*(noise(vec3(q.z*46.,p.y*2.,sd))-.5); s=U(s,vec2((box(q-vec3(.315,0,-.090-.02*sin(q.x*4.)),vec3(.305,.425,.055),.012)+w)*.7,BONE));
  } else {
    float cover=box(q-vec3(.345,0,0),vec3(.325,.46,.026),.014)-.006*noise(p*7.); s=U(s,vec2(cover*.85,FLESH)); float sp=max(length(vec2(p.x*.9,p.z+.055))-.105,abs(p.y)-.46); s=U(s,vec2(sp*.8,LEATHER));
    for(float i=-2.;i<=2.;i++) s=U(s,vec2(max(length(vec2(length(vec2(p.x*.9,p.z+.055))-.108,p.y-i*.17))-.020,-p.z-.04),LEATHER));
    vec2 k=vec2(.67,.46)-vec2(q.x,abs(p.y)); float cr=max(max(k.x+k.y-.19,-min(k.x,k.y)-.012),abs(q.z)-.042); s=U(s,vec2(cr*.6-.004,BRASS)); s=U(s,vec2(sph(vec3(k-.055,q.z-.040),.022),BRASS));
    // a pele da capa foi costurada de vários pedaços
    float y0=.10+.20*(q.x-.3)+.03*sin(q.x*13.); if(sd<0.){ if(q.z>0.){ float l=abs(p.y-y0); s.x+=.010*smoothstep(.022,.0,l); if(l<.006) s.y=GORE; } for(float i=0.;i<8.;i++){ float x=.15+.062*i, y=.10+.20*(x-.3)+.03*sin(x*13.), t=h11(i*3.1)-.5; s=U(s,vec2(cone(q,vec3(x-.014*t,y-.042,.030),vec3(x+.02*t,y+.045,.030),.0095,.0095)*.8,THREAD)); } }
    // e na frente ficou um olho, com a pálpebra
    if(sd>0.){ vec3 e=vec3(.345,.13,-.020), o=q-e; float r=length(o.xy*vec2(1.,1.5)); s=SU(s,vec2(max(abs(r-.150)-.026,abs(q.z-.022)-.026),FLESH2),.035); for(float i=0.;i<10.;i++){ float a=(i+.5)*.6283; vec3 A=vec3(e.xy+vec2(cos(a),sin(a)*.67)*.165,.045), B=vec3(e.xy+vec2(cos(a),sin(a)*.67)*.225,.030); s=U(s,vec2(cone(q,A,B,.010,.008)*.8,THREAD)); }
      vec3 g=vec3(p.x,p.y,q.z), G=vec3(e.xy,-.045); eyeAt(g,G,.118,vec3(-.12,.10,1),vec3(.42,.34,.10),0.); if(r<.150) s=U(s,vec2(sph(g-G,.118),EYE)); }
  }
  return s;
}`,
  },
  // o peso de ferro da atividade física: a alça passa pelos dedos e a bola tem cara
  bell: {
    colors: { A: '#87856a', B: '#7d5f2c', C: '#5a4a3a' },
    body: `
vec2 body(vec3 p){
  vec2 s=vec2(9.,DARK); if(uBend>.5) return s; vec3 q=vec3(abs(p.x),p.y,p.z), b=p-vec3(0,-.22,0);
  float d=ell(b,vec3(.60,.56,.56)); d=smax(d,-(b.y+.50),.04); d=smin(d,ell(q-vec3(.27,-.52,.34),vec3(.16,.10,.18)),.10); d=smin(d,cone(q,vec3(.08,-.045,.54),vec3(.42,-.075,.40),.060,.050),.08); d=smin(d,cone(p,vec3(0,-.10,.55),vec3(0,-.24,.60),.035,.050),.04);
  d=smax(d,-ell(q-vec3(.225,-.195,.56),vec3(.150,.125,.30)),.04); d=smax(d,-cone(p,vec3(0,-.30,.62),vec3(0,-.38,.60),.030,.055),.03); d+=.05*smoothstep(.030,.004,abs(p.y+.535-.05*cos(p.x*5.)))*smoothstep(.36,.28,q.x)*step(0.,p.z); if(p.z>0.) d+=.035*smoothstep(.016,.002,abs(q.x-.075*floor(q.x/.075+.5)))*smoothstep(.075,.05,abs(p.y+.535))*smoothstep(.33,.28,q.x);
  s=U(s,vec2(d*.8,IRON));
  float h=min(cone(q,vec3(.34,.20,0),vec3(.40,.62,0),.105,.080),cone(q,vec3(.40,.62,0),vec3(.27,.80,0),.080,.074)); h=smin(h,cone(q,vec3(.27,.80,0),vec3(0,.82,0),.074,.074),.05); s=SU(s,vec2(h*.9,IRON),.05);
  return s;
}`,
  },
  jar: {
  colors: { A: '#87856a', B: '#8a6a34', C: '#5a4a3a' },
  body: `
vec2 body(vec3 p){
  float an=atan(p.x,p.z), R=length(p.xz); vec2 s=vec2(9.,DARK);
  if(uBend>.5){
    for(float i=0.;i<5.;i++){ float k=6.28318/6., o=i*.55, j=floor((an+o)/k+.5), a=j*k-o, t=h11(j*3.+i*7.+1.); vec3 c=vec3(sin(a)*.34,-.62+.33*i+.05*(t-.5),cos(a)*.34), y=p-c; y.xy*=rot(1.6*(t-.5)); float r=.195+.025*t; float d=ell(y,vec3(r,r*.86,r))+.010*cos(5.*atan(y.x,y.z)); s=U(s,vec2(d*.8,TOMATO)); s=U(s,vec2(ell(y-vec3(0,r*.82,0),vec3(.085,.022,.085))-.02*max(0.,cos(5.*atan(y.x,y.z)))*.6,LEAF)); s=U(s,vec2(cone(y,vec3(0,r*.8,0),vec3(.02,r*1.2,.02),.016,.011),LEAF)); }
    s=U(s,vec2(ell(p-vec3(0,.86,0),vec3(.24,.19,.24))+.01*cos(5.*an),TOMATO)); s=U(s,vec2(ell(p-vec3(0,1.03,.04),vec3(.11,.025,.10)),LEAF));
    vec3 e=vec3(.13,.05,.44); eyeAt(p,e,.165,vec3(.15,.1,1),vec3(.35,.42,.12),0.); s=U(s,vec2(sph(p-e,.165),EYE));
    s=U(s,vec2(max(R-.50,abs(p.y+.74)-.10)+.02*noise(p*9.),GORE));
  } else {
    s=U(s,vec2(max(R-.585,abs(p.y+.86)-.05)-.02,RUST)); s=U(s,vec2(torusY(p-vec3(0,.80,0),.555,.045),BRASS)); s=U(s,vec2(torusY(p-vec3(0,.70,0),.575,.022),RUST));
    for(float i=0.;i<4.;i++){ float a=.785+i*1.5708; vec3 u=vec3(sin(a)*.585,0,cos(a)*.585); s=U(s,vec2(cone(p,u+vec3(0,-.85,0),u+vec3(0,.78,0),.020,.020),RUST)); s=U(s,vec2(sph(p-u-vec3(0,-.72,0),.038),BRASS)); }
    s.x=max(s.x,-p.z-.02);
  }
  return s;
}`,
  },
  honey: {
    colors: { A: '#d9860f', B: '#96591a', C: '#6d6046' },
    body: `${HEX}
vec2 body(vec3 p){
  float an=atan(p.x,p.z), R=length(p.xz); vec2 s=vec2(9.,DARK);
  if(uBend>.5){
    float d=max(R-.505,abs(p.y-.02)-.86); vec4 k=hexAt(vec2(an*.5,p.y)/.215); float wd=hexWall(k.xy)*.215, t=h31(vec3(k.zw,2.)), cm=smoothstep(.42,.52,noise(p*2.1+vec3(4.,1.,0.)));
    s=U(s,vec2((d+.055*cm*smoothstep(.012,.030,wd))*.7,cm>.5&&wd<.022?FUNGUS:t>.86&&cm>.5?FUNGUS:SLIME));
    vec3 z=p-vec3(-.19,.44,.53); z.xy*=rot(.7); s=U(s,vec2(min(ell(z,vec3(.075,.130,.07)),sph(z-vec3(0,.15,0),.055))*.8,fract(z.y*13.)<.5?CLAW:STRAW)); s=U(s,vec2(ell(vec3(abs(z.x)-.09,z.y,z.z-.05),vec3(.08,.045,.012))*.7,BONE));
    ${EYE('-.12', '-.1,.15,1')}
  } else {
    s=U(s,vec2(max(R-.59,abs(p.y+.92)-.07)-.02,WOOD)); float cp=max(ell(p-vec3(0,.86,0),vec3(.60,.26,.60)),.84-p.y); cp=min(cp,max(abs(R-.575-.05*sin(an*15.)*smoothstep(.86,.62,p.y))-.014,abs(p.y-.76)-.13-.03*sin(an*9.))); s=U(s,vec2(cp*.7,CLOTH));
    s=U(s,vec2(torusY(p-vec3(0,.84,0),.605,.034)-.008*sin(an*44.+p.y*70.),STRAW)); s=U(s,vec2(min(cable(p,vec3(.10,.84,.61),vec3(.20,.66,.66),vec3(.14,.50,.64),vec3(.19,.36,.62),.020),cable(p,vec3(.08,.84,.61),vec3(-.02,.70,.67),vec3(.04,.58,.66),vec3(.0,.46,.63),.020)),STRAW));
    s=U(s,vec2(min(cone(p,vec3(-.24,.72,.56),vec3(-.26,.34,.58),.050,.028),sph(p-vec3(-.26,.32,.58),.045)),SLIME));
    s.x=max(s.x,-p.z-.02);
  }
  return s;
}`,
  },
  hourglass: {
    colors: { A: '#a89468', B: '#93763a', C: '#5a4a3a' },
    body: `
vec2 body(vec3 p){
  float an=atan(p.x,p.z), R=length(p.xz); vec2 s=vec2(9.,DARK);
  if(uBend>.5){
    float h=abs(p.y-.05), w=.045+.415*smoothstep(0.,.52,h)-.05*smoothstep(.60,.88,h); s=U(s,vec2((max(R-w,h-.86)+.016*noise(p*34.)+.02*noise(p*9.))*.6,BONE));
    ${EYE('-.50', '-.1,.25,1')}
    vec3 z=p-vec3(-.17,-.36,.40); s=U(s,vec2(smin(cone(z,vec3(-.10,-.05,0),vec3(.08,.06,.03),.030,.026),min(sph(z-vec3(-.11,-.03,.01),.040),sph(z-vec3(.09,.05,.04),.038)),.03),BONE)); s=U(s,vec2(teeth(p,vec3(-.06,.62,.42),.12,.075,1.,.10,.030,-1.,3.),BONE));
  } else {
    for(float k=-1.;k<=1.;k+=2.){ float y=p.y-.05-.97*k; s=U(s,vec2(max(R-.60,abs(y)-.055)-.02,WOOD)); s=U(s,vec2(min(torusY(vec3(p.x,y,p.z),.615,.030),torusY(vec3(p.x,y+.09*k,p.z),.44,.040)),BRASS)); }
    for(float k=-1.;k<=1.;k+=2.){ vec3 z=p-vec3(.512*k,0,.155); float f=abs(z.y-.05); float c=cone(z,vec3(0,-.84,0),vec3(0,.94,0),.050,.050)+.018*smoothstep(.1,.5,f); c=smin(c,min(sph(z-vec3(.035,.82,.02),.070),sph(z-vec3(-.035,.82,.02),.066)),.06); c=smin(c,min(sph(z-vec3(.035,-.72,.02),.070),sph(z-vec3(-.035,-.72,.02),.066)),.06); s=U(s,vec2(c,BONE)); }
    s.x=max(s.x,-p.z-.02);
  }
  return s;
}`,
  },
  flask: {
    colors: { A: '#b06a86', B: '#a8623a', C: '#5a4a3a', E: '#7a34e0' },
    body: `
vec2 body(vec3 p){
  float an=atan(p.x,p.z), R=length(p.xz); vec2 s=vec2(9.,DARK); vec3 c=p-vec3(0,-.28,0);
  if(uBend>.5){
    s=U(s,vec2(smin(sph(c,.535),cyl(p,vec3(0,0,0),vec3(0,.88,0),.115),.10),GLOW));
    vec3 z=c-vec3(-.02,.04,.50); z.xy*=rot(-.25); float b=ell(z-vec3(-.03,.17,0),vec3(.185,.165,.17)); b=smin(b,cone(z,vec3(.06,.05,0),vec3(.12,-.14,0),.095,.105),.07); b=smin(b,cone(z,vec3(.12,-.14,0),vec3(-.04,-.27,.01),.095,.060),.06); // um homúnculo encolhido
    b=smin(b,cone(z,vec3(-.04,-.27,.02),vec3(-.15,-.13,.05),.055,.036),.04); b=smin(b,cone(z,vec3(.02,-.01,.09),vec3(-.12,-.06,.10),.036,.030),.03); b=smin(b,sph(z-vec3(-.17,-.10,.06),.038),.03); s=U(s,vec2(b,FLESH)); s=U(s,vec2(cable(z,vec3(.02,-.15,.09),vec3(-.06,-.30,.12),vec3(.16,-.38,.08),vec3(.30,-.30,.0),.022),GORE));
    vec3 e=vec3(-.120,-.105,.625); eyeAt(p,e,.072,vec3(-.2,.05,1),vec3(.30,.12,.42),0.); s=U(s,vec2(sph(p-e,.072),EYE));
  } else {
    s=U(s,vec2(cone(p,vec3(0,.92,0),vec3(0,1.08,0),.165,.140),WAX)); for(float i=0.;i<5.;i++){ float a=-1.2+.6*i, t=h11(i*3.+1.); vec3 u=vec3(sin(a)*.155,0,cos(a)*.155); s=SU(s,vec2(cone(p,u+vec3(0,.94,0),u+vec3(0,.78-.22*t,0),.040,.030),WAX),.04); }
    s=U(s,vec2(torusY(p-vec3(0,.32,0),.175,.034),BRASS)); s=U(s,vec2(torusY(p-vec3(0,-.62,0),.495,.042),BRASS));
    for(float i=0.;i<3.;i++){ float a=-1.0+i*1.0; vec3 d=vec3(sin(a),0,cos(a)); float g=cone(p,d*.50+vec3(0,-.62,0),d*.60+vec3(0,-.98,0),.050,.040); g=smin(g,cone(p,d*.50+vec3(0,-.62,0),d*.585+vec3(0,-.38,0),.045,.014),.04); s=U(s,vec2(g,BRASS)); s=U(s,vec2(sph(p-d*.61-vec3(0,-.98,0),.062),CLAW)); }
    s=U(s,vec2(chain(p,vec3(-.17,.30,.06),vec3(-.42,-.60,.30),9.,.026),RUST));
    s.x=max(s.x,-p.z-.02);
  }
  return s;
}`,
  },
};
