// Câmara de foco: a mesma sala de máquinas em quatro fases, e o que o monstro usa em cada uma.
import { room } from './world.js';

const cut = room.src.indexOf('vec2 body(vec3 p){'), end = room.src.indexOf('\n}', cut) + 2;
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('trecho não encontrado: ' + a.slice(0, 60)); return s.replace(a, b); };

const SHARED = `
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
  { // 2: incubadora, com espécimes no líquido
    glow: '.45,1.5,.75', arch: '7.,22.,11.', side: '1.6,4.2,2.6', fog: '.022,.044,.034', glass: '.065,.25,.115',
    code: `s=U(s,vec2(max(r-2.56,abs(c.z+.55)-.05),GLASS)); { float a=mod(an+.3927,.7854)-.3927; s=U(s,vec2(max(max(abs(r*sin(a))-.045,abs(c.z+.44)-.05),-(r-1.05)),RUST)); s=U(s,vec2(max(abs(r-1.05)-.07,abs(c.z+.42)-.07),RUST)); }
  { vec3 x=vec3(q.x-2.72,p.y,p.z+2.6); s=U(s,vec2(cyl(x,vec3(0,.7,0),vec3(0,4.55,0),.52),GLASS)); float cp=min(cyl(x,vec3(0,-.1,0),vec3(0,.72,0),.66),cyl(x,vec3(0,4.5,0),vec3(0,4.95,0),.64))-.03; for(float i=0.;i<4.;i++){ vec3 z=x; z.xz*=rot(.785+i*1.5708); cp=min(cp,cyl(z,vec3(.58,.6,0),vec3(.58,4.6,0),.035)); } cp=min(cp,max(abs(length(x.xz)-.56)-.05,abs(p.y-2.6)-.05)); s=U(s,vec2(cp,RUST)); s=U(s,vec2(cable(x,vec3(0,4.9,0),vec3(0,5.6,0),vec3(.5,6.3,-.6),vec3(.7,8.4,-.8),.12)-.016*sin(p.y*40.),DARK)); float kb=6.28318/12., ab_=mod(atan(x.x,x.z)+kb*.5,kb)-kb*.5; float rr=length(x.xz); s=U(s,vec2(length(vec3(rr*cos(ab_)-.68,rr*sin(ab_),p.y-.42))-.045,BRASS)); }` },
  { // 3: bobinas e turbina, em alta tensão
    glow: '.55,.95,2.3', arch: '7.,12.5,27.', side: '1.4,2.4,6.2', fog: '.024,.032,.058', glass: '.030,.050,.12',
    code: `{ float k9=6.28318/9., a=mod(an+k9*.5+r*.16,k9)-k9*.5; vec2 u=r*vec2(cos(a),sin(a)); float bl=max(max(abs(u.y)-.08-.18*u.x*.6,abs(c.z+.7+u.y*.6)-.035),max(r-2.45,.75-r)); s=U(s,vec2(bl*.55,RUST)); s=U(s,vec2(sph(c+vec3(0,0,.55),.62),GLOW)); s=U(s,vec2(min(torus(c+vec3(0,0,.30),.74,.10),torus(c+vec3(0,0,.35),1.62,.06)),BRASS)); for(float i=0.;i<4.;i++){ vec3 z=c; z.xy*=rot(.785+i*1.5708); s=U(s,vec2(cone(z,vec3(.66,0,-.25),vec3(2.6,0,-.2),.06,.06),BRASS)); } }
  { vec3 x=vec3(q.x-2.62,p.y,p.z+1.75); float cl=cyl(x,vec3(0,-.1,0),vec3(0,.70,0),.62)-.03; cl=min(cl,cyl(x,vec3(0,.7,0),vec3(0,.95,0),.44)-.02); s=U(s,vec2(cl,RUST)); s=U(s,vec2(cyl(x,vec3(0,.9,0),vec3(0,4.35,0),.27)-.030*abs(sin(p.y*26.)),BRASS)); s=U(s,vec2(min(cyl(x,vec3(0,2.55,0),vec3(0,2.68,0),.36),cyl(x,vec3(0,4.3,0),vec3(0,4.42,0),.36)),BONE)); s=U(s,vec2(min(torusY(x-vec3(0,4.72,0),.52,.19),torusY(x-vec3(0,5.08,0),.32,.13)),RUST)); s=U(s,vec2(sph(x-vec3(0,5.38,0),.17),GLOW)); for(float i=0.;i<3.;i++) s=U(s,vec2(torusY(x-vec3(0,.30+.0*i,0),.66,.03),BRASS)); }
  for(float i=0.;i<4.;i++){ float t=clamp(p.x/2.6*.5+.5,0.,1.); float yy=i<2.?mix(5.40,5.42,t)+.55*sin(3.14159*t)+(.55*noise(vec3(p.x*2.6,i*7.,1.))+.25*noise(vec3(p.x*7.,i*5.,3.))-.4):mix(5.0,4.9,t)+(.7*noise(vec3(p.x*2.2,i*9.,5.))+.28*noise(vec3(p.x*8.,i*3.,2.))-.5); s=U(s,vec2(max(length(vec2(p.y-yy,p.z+1.8+.3*noise(vec3(p.x*3.,i,8.))))-.018,q.x-2.6)*.45,GLOW)); }` },
  { // 4: eclipse, com velas e coluna de vértebras
    glow: '2.3,1.05,.30', arch: '25.,11.,5.', side: '3.6,1.1,5.2', fog: '.040,.024,.050', glass: '.070,.030,.085',
    code: `s=U(s,vec2(ell(c+vec3(0,0,.55),vec3(1.42,1.42,.40)),DARK)); s=U(s,vec2(torus(c+vec3(0,0,.72),1.50,.085+.05*noise(vec3(an*6.,2.,1.))),GLOW));
  { float ks=6.28318/28., i=floor(an/ks+.5), a=an-i*ks, t=h11(mod(i+28.,28.)+4.); vec3 z=vec3(r*cos(a),r*sin(a),c.z+.35); s=U(s,vec2(cone(z,vec3(1.72,0,0),vec3(2.25+.75*t,.05*(t-.5),.35+.3*t),.075,.008)*.8,BONE)); s=U(s,vec2(torus(c+vec3(0,0,.38),1.74,.09)-.02*sin(an*56.),BRASS)); }
  { vec3 x=vec3(q.x-2.68,p.y,p.z+2.0); float iy=clamp(floor(p.y/.40+.5),0.,14.); vec3 y=x-vec3(.10*sin(iy*.55),.40*iy,0); float v=ell(y,vec3(.30,.135,.26)); v=smin(v,cone(vec3(abs(y.x),y.yz),vec3(.2,0,0),vec3(.62-.02*iy,.07,.10),.075,.02),.06); v=smin(v,cone(y,vec3(0,0,.2),vec3(0,-.10,.52),.075,.02),.05); s=U(s,vec2(v*.85,BONE)); s=U(s,vec2(cone(x,vec3(0,-.2,0),vec3(0,5.7,0),.13,.13),GORE)); }
  if(p.z<.9){ float kc=6.28318/16., i=floor(at/kc+.5), a=at-i*kc, t=h11(mod(i+16.,16.)+2.); vec3 z=vec3(R*cos(a)-2.30,p.y-.13,R*sin(a)); float H=.22+.42*t; s=U(s,vec2(cone(z,vec3(0,0,0),vec3(0,H,0),.095,.075)+.02*noise(p*14.),mod(i,3.)<.5?WAX:BONE)); s=U(s,vec2(ell(z-vec3(0,H+.17,0),vec3(.042,.105,.042)),GLOW)); }` },
];

/** Mesma câmera da sala: o monstro fica em z = 0. */
export function chamber(n) {
  const P = PHASES[n - 1], V = (v) => `vec3(${v})`;
  let s = room.src.slice(0, cut) + SHARED.replace('PHASE', P.code) + room.src.slice(end);
  s = swap(s, 'fan=vec3(0,6.2,-7.5), red=vec3(-7.0,6.6,-1.5)', 'fan=vec3(0,3.9,-2.7), red=vec3(-6.2,4.6,1.6)');
  s = swap(s, 'if(++j>34||s2<.01||p.z+normalize(fan-p).z*st<-4.7)', 'if(++j>34||s2<.01||st>length(fan-p)-.7)');
  s = swap(s, 'vec3 fog=mix(vec3(.030,.038,.034),vec3(.060,.062,.048),uOn);', `vec3 fog=${V(P.fog)};`);
  s = swap(s, 'vec3(16.,20.,17.5)*(.75+.25*uOn)/(6.+db*db)', `${V(P.arch)}/(3.5+db*db)`);
  s = swap(s, 'vec3(7.0,.85,.35)*mix(1.,.45,uOn)/(3.+de*de)', `${V(P.side)}*2.2/(4.+de*de)`);
  s = s.replace(/if\(id==GLOW\) em=mix\(.*?,uOn\); if\(id==GLASS\) em=.*?;\n/, `if(id==GLOW) em=${V(P.glow)}*(.55+.65*fbm(p*5.)); if(id==GLASS){ float bb=smoothstep(.70,.80,noise(p*vec3(5.,3.,5.)+3.)); em=${V(P.glass)}*(.35+1.1*fbm(p*vec3(1.6,.8,1.6)))*(1.-.75*smoothstep(.50,.66,fbm(p*vec3(1.1,.62,1.1)+${n}.7))) + ${V(P.glass)}*bb*.6; }\n`);
  return s;
}

/** Jarro de tomates da primeira fase. uBend 0: armação; 1: o que vai dentro. */
export const jar = {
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
};
