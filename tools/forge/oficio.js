// Monstros de ofício e de palco: madeira, carne exposta, brilho e pano. As cores uA, uB, uC e uE vêm de `colors`.

import { guru } from './guru.js';

/** O corpo com que todo mundo começa: madeira ainda por entalhar. */
export const esboco = {
  nape: [.10, 'CARVE'], cap: 'CARVE',
  colors: { A: '#94816a', B: '#4f3a26', C: '#4a3d2e' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(-.12); p.xy*=rot(.03); vec3 q=ab(p);
  // metade do rosto já saiu da madeira
  float d=ell(p-vec3(0,1.06,-.06),vec3(.43,.50,.49)); d=smin(d,ell(p-vec3(0,.68,.11),vec3(.30,.42,.34)),.16); d=smin(d,ell(p-vec3(.02,.36,.25),vec3(.12,.09,.12)),.08); d=smin(d,ell(q-vec3(.25,.83,.27),vec3(.11,.06,.13)),.06);
  d=smin(d,cone(q,vec3(.06,1.075,.41),vec3(.31,1.105,.28),.062,.052),.05); d=smax(d,-ell(q-vec3(.180,.945,.49),vec3(.125,.095,.16)),.04); d=smin(d,cone(p,vec3(0,1.05,.40),vec3(.01,.79,.54),.045,.066),.035); d=smax(d,-ell(q-vec3(.31,.59,.36),vec3(.10,.17,.15)),.06); d=smin(d,ell(p-vec3(.41,.90,-.04),vec3(.05,.13,.09)),.04);
  if(p.z>0.) d+=carve(p.xy,vec2(-.14,.565),vec2(.17,.575),.020,.050)+carve(p.xy,vec2(.08,.79),vec2(.20,.57),.018,.024)+carve(p.xy,vec2(.10,1.22),vec2(.32,1.25),.016,.018)-carve(p.xy,vec2(0,.60),vec2(.14,.605),.030,.020);
  d+=gouge(p,.028)-.012;
  // a outra metade ainda é bloco, com o olho só riscado
  vec3 b=p-vec3(-.250,1.05,-.05); b.xy*=rot(.06); float bl=box(b,vec3(.205,.51,.46),.015); bl=max(bl,dot(b-vec3(-.205,.30,0),normalize(vec3(-.62,.78,0)))); bl=max(bl,dot(b-vec3(-.205,0,.22),normalize(vec3(-.74,.10,.66)))); bl=max(bl,dot(b-vec3(-.205,-.22,0),normalize(vec3(-.80,-.60,0)))); bl=max(bl,dot(b-vec3(0,.36,-.46),normalize(vec3(-.10,.62,-.78))))+gouge(p*1.2+4.,.018); vec2 s=vec2(min(d,bl),CARVE);
  if(p.x<-.11&&p.z>.35){ vec2 g=p.xy-vec2(-.235,.945); float l=min(abs(length(g*vec2(1.,1.7))-.105),abs(length(g)-.036)); l=min(l,min(abs(g.y+.012*sin(p.x*30.)),abs(p.x+.235))+.0035); l=min(l,abs(p.y-1.16-.10*(p.x+.3))); if(l<.0085&&noise(p*22.)>.24) s.y=DARK; }
  // um olho úmido nasceu ali dentro
  vec3 e=vec3(.180,.945,.345); s=U(s,vec2(smax(sph(p-e,.120),-(abs(p.y-.945)-.058),.02),CARVE)); eyeAt(p,e,.098,vec3(-.10,-.02,1),vec3(.24,.17,.08),0.); s=U(s,vec2(sph(p-e,.098),EYE));
  if(p.z>.1){ float t=min(seg2(p.xy,vec2(.19,.87),vec2(.215,.42)),seg2(p.xy,vec2(.14,.87),vec2(.130,.62)))+.020*(noise(p*15.)-.5), k=smoothstep(.026,.008,t); s.x-=k*.014; if(k>.35&&s.y==CARVE) s.y=WAX; } // seiva escura, chorada
  // rachadura e nó da madeira
  if(p.z>-.1){ float c=seg2(p.xy,vec2(.06,1.56),vec2(.13,1.16))+.045*(noise(p*vec3(11.,4.,11.))-.5); s.x+=.05*smoothstep(.030,.004,c); if(c<.013&&s.y==CARVE) s.y=DARK; }
  // formão cravado no alto, lascas enroladas
  vec3 a=vec3(.17,1.44,-.02), u=normalize(vec3(.42,.88,.10)); s=U(s,vec2(max(cone(p,a,a+u*.34,.045,.040),abs(dot(p-a,normalize(cross(u,vec3(0,0,1)))))-.040),RUST)); s=U(s,vec2(cone(p,a+u*.33,a+u*.40,.050,.056),BRASS)); s=U(s,vec2(smin(cone(p,a+u*.40,a+u*.74,.052,.075),sph(p-a-u*.76,.078),.03),WOOD));
  for(float i=0.;i<6.;i++){ float r=h11(i*3.7+2.), k=h11(i*5.1+6.); vec3 c=p-vec3(-.42+.17*i,1.63-.10*abs(i-2.)*r-.14*step(3.5,i),.22-.30*k); c.xz*=rot(r*3.); c.yz*=rot(k*2.); float t=length(vec2(length(c.xy)-.075-.035*r-.010*atan(c.y,c.x),0.)); s=U(s,vec2(max(max(t-.007,abs(c.z)-.034),-.012-c.x*step(r,.4)),STRAW)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.40,-.03),vec3(.58,.60,.38)); d=smin(d,cone(q,vec3(.10,1.96,-.11),vec3(.68,1.82,-.05),.16,.14),.13); d=shoulder(d,q,1.,.175); d=smin(d,ell(q-vec3(.26,1.55,.21),vec3(.25,.16,.13)),.06); d=smin(d,ell(p-vec3(0,.68,-.03),vec3(.335,.54,.25)),.17); d=smin(d,throat(p,CUT,1.),.13);
  float ry=p.y+.42*q.x*q.x, rm=smoothstep(.86,1.0,p.y)*smoothstep(1.48,1.32,p.y)*smoothstep(.06,.16,q.x)*smoothstep(-.1,.1,p.z)*step(0.,p.x); d-=.034*rm*pow(.5+.5*cos(ry*41.),1.6);
  if(p.z>0.) d+=carve(p.xy,vec2(0,1.72),vec2(0,.42),.024,.026)+carve(p.xy,vec2(.02,1.00),vec2(.34,.74),.035,.030);
  d+=(gouge(p,.034)-.012)*smoothstep(2.12,1.90,p.y);
  // o quadril ainda é o cepo
  vec3 b=p-vec3(0,.00,-.02); float bl=box(b,vec3(.445,.30,.315),.020); bl=max(bl,(abs(b.x)+abs(b.z)-.625)*.72)+gouge(p*1.1+2.,.022); vec2 s=vec2(min(d,bl),CARVE);
  // riscos de carvão: eixo, medidas e a barriga que falta fazer
  if(p.z>0.){ float l=min(abs(p.x+.016*sin(p.y*7.)),min(abs(p.y-1.74+.10*q.x),abs(p.y-1.12+.03*p.x))); l=min(l,abs(length((p.xy-vec2(-.01,.66))*vec2(1.,.78))-.185)); l=min(l,max(abs(p.y-.02),q.x-.40)); l=min(l,max(abs(abs(p.x+.02)-.20-.3*(p.y-.0)),p.y-.25)); if(l<.0085&&p.y<1.90&&noise(p*20.)>.27) s.y=DARK; }
  // rachadura funda, presa com grampos
  if(p.z>0.){ float c=seg2(p.xy,vec2(-.20,1.92),vec2(-.31,1.02))+.05*(noise(p*vec3(9.,3.,9.))-.5); s.x+=.075*smoothstep(.040,.004,c); if(c<.018) s.y=DARK; }
  for(float i=0.;i<3.;i++){ vec3 c=vec3(-.225-.035*i,1.74-.25*i,.0); float g=max(max(abs(p.y-c.y-.12*(p.x-c.x))-.020,abs(p.x-c.x)-.115),abs(d-.012)-.020); if(p.z>0.) s=U(s,vec2(g*.85,RUST)); s=U(s,vec2(length(vec3(abs(p.x-c.x)-.092,p.y-c.y-.12*(p.x-c.x),max(d-.030,0.)))-.022+step(p.z,0.),BRASS)); }
  // formão esquecido entre as costelas, corda do cepo
  vec3 u=normalize(vec3(.62,.34,.70)), a=vec3(.24,1.18,.26); s=U(s,vec2(max(cone(p,a,a+u*.26,.050,.036),abs(dot(p-a,normalize(cross(u,vec3(0,1,0)))))-.050),RUST)); s=U(s,vec2(cone(p,a+u*.25,a+u*.31,.046,.052),BRASS)); s=U(s,vec2(smin(cone(p,a+u*.31,a+u*.52,.048,.062),sph(p-a-u*.54,.064),.03),WOOD)); if(p.z>0.){ float t=seg2(p.xy,vec2(.25,1.16),vec2(.23,.70))+.024*(noise(p*13.)-.5), k=smoothstep(.034,.010,t); s.x-=k*.016; if(k>.35&&s.y==CARVE) s.y=WAX; }
  float an=atan(p.x,p.z), rp=length(vec2(max(bl,-.02)-.010,p.y-.12-.03*sin(an*2.+1.)))-.036-.007*sin(an*46.+p.y*60.); s=U(s,vec2(rp*.8,STRAW)); s=U(s,vec2(length(vec2(max(bl,-.02)-.010,p.y-.055-.03*sin(an*2.+1.4)))*.8-.029-.005*sin(an*46.+p.y*60.),STRAW));
  s=U(s,vec2(min(cone(p,vec3(-.28,.10,.36),vec3(-.33,-.30,.40),.030,.020),cone(p,vec3(-.27,.08,.36),vec3(-.20,-.20,.40),.028,.020)),STRAW));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.142,.122)+(gouge(p,.028)-.010)*smoothstep(-.35,-.6,p.y); vec2 s=vec2(d,CARVE);
  // cotovelo de encaixe, com a cavilha à vista
  vec3 g=p-el; float cut=abs(g.y)-.020; s.x=max(s.x,-max(cut,abs(g.x)-.045)); s=SU(s,vec2(sph(g,.112),CARVE),.02); s=U(s,vec2(cyl(p,el+vec3(-.155,0,0),el+vec3(.170,0,0),.042),WOOD)); s=U(s,vec2(min(sph(p-el-vec3(.172,0,0),.036),sph(p-el-vec3(-.157,0,0),.036)),BRASS));
  // mão desbastada: os dedos ainda grossos e quadrados
  vec3 w=p-wr-vec3(0,-.03,.02); vec2 h=hand(w,.92,.066,.0,CARVE,3.); h.x+=gouge(p*2.1,.012)-.004; s=SU(s,vec2(h.x,CARVE),.04);
  // medidas a carvão
  if(p.y<-1.3&&p.y>-1.98){ float l=abs(fract(p.y*6.3)-.5)/6.3; if(l<.007&&noise(p*24.)>.30&&p.z>0.) s.y=DARK; }
  if(p.z>0.){ float c=seg2(p.xy,vec2(.10,-1.30),vec2(.17,-1.92))+.03*(noise(p*vec3(9.,3.,9.))-.5); s.x+=.040*smoothstep(.022,.003,c); if(c<.010&&s.y==CARVE) s.y=DARK; }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.08), an=vec3(.08,-2.14,-.02); float d=legBase(p,kn,an,.232,.158)+(gouge(p,.032)-.012)*smoothstep(-.35,-.6,p.y); vec2 s=vec2(d,CARVE);
  vec3 g=p-kn; s.x=max(s.x,-max(abs(g.y)-.022,abs(g.x)-.060)); s=SU(s,vec2(sph(g,.142),CARVE),.02); s=U(s,vec2(cyl(p,kn+vec3(-.185,0,0),kn+vec3(.195,0,0),.050),WOOD)); s=U(s,vec2(min(sph(p-kn-vec3(.197,0,0),.044),sph(p-kn-vec3(-.187,0,0),.044)),BRASS));
  // pé em bloco, com os dedos só marcados
  vec3 f=p-vec3(.14,-2.36,.12); f.xz*=rot(.34); float b=box(f,vec3(.135+.03*f.z,.115-.09*max(f.z,0.),.330),.030)+gouge(f*2.+3.,.014); if(f.z>.12) for(float i=0.;i<4.;i++) b+=carve(f.xz,vec2(-.080+.055*i,.14),vec2(-.090+.060*i,.40),.010,.024); s=SU(s,vec2(b,CARVE),.05);
  if(p.z>0.){ float l=min(max(abs(p.x-.05-.02*sin(p.y*7.)),max(p.y+.35,-.95-p.y)),max(abs(p.y+1.42),abs(p.x-.08)-.2)); if(l<.0075&&noise(p*20.)>.28&&s.y==CARVE) s.y=DARK; float c=seg2(p.xy,vec2(.16,-.42),vec2(.13,-.98))+.045*(noise(p*vec3(9.,3.,9.))-.5); s.x+=.060*smoothstep(.034,.004,c); if(c<.015&&s.y==CARVE) s.y=DARK; }
  s=U(s,vec2(max(max(abs(p.y+.70)-.020,abs(p.x-.145)-.10),abs(d-.012)-.020)+step(p.z,0.),RUST));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Estrela de um palco que não existe mais: nem homem nem mulher, metade máquina. */
export const astro = {
  nape: [.30, 'SLICK'], cap: 'SEQUIN',
  colors: { A: '#cdc3be', B: '#8a6f84', C: '#7d86a8', E: '#c02a18' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.16); p.xy*=rot(-.06); vec3 q=ab(p);
  float d=visage(p,q); d=smin(d,ell(q-vec3(.165,.610,.10),vec3(.095,.090,.15)),.08); d=smax(d,-ell(q-vec3(.240,.680,.31),vec3(.070,.130,.11)),.07);
  vec2 s=vec2(d,SLICK);
  // maquiagem de lantejoula de têmpora a têmpora, contorno preto escorrido
  if(p.z>.02){ float y=p.y-.985-.22*q.x*q.x*3.; if(abs(y)+.018*(noise(p*20.)-.5)<.098) s.y=SEQUIN; float e=length((q.xy-vec2(.152,.960))*vec2(1.,1.35)); e=min(e,seg2(p.xy,vec2(.150,.93),vec2(.168,.66))+.088); e=min(e,seg2(q.xy,vec2(.18,.965),vec2(.335,1.035))+.082); if(e+.022*(noise(p*24.)-.5)<.103) s.y=DARK; }
  s=SU(s,vec2(lips(p,0.),WAX),.008); if(p.z>0.) s.x+=carve(p.xy,vec2(-.072,.644),vec2(.072,.644),.007,.020);
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.150*k,.955,.280); s=U(s,vec2(smax(sph(p-e,.099),-(abs(p.y-.944-.10*(abs(p.x)-.15))-.036),.012),DARK)); eyeAt(p,e,.084,vec3(.03*k,-.04,1),k<0.?vec3(.55,.05,.03):vec3(.28,.40,.52),k<0.?0.:0.); s=U(s,vec2(sph(p-e,.084),EYE)); }
  // chapa no lado do crânio, com entrada de cabo
  float an=atan(p.z+.07,p.y-1.05); s=U(s,vec2(max(length((p-vec3(-.335,1.02,-.06)).yz)-.135,abs(d-.004)-.016)+step(0.,p.x),RUST)); s=U(s,vec2(cyl(p,vec3(-.33,1.02,-.06),vec3(-.43,1.02,-.06),.050),BRASS)); s=U(s,vec2(cable(p,vec3(-.42,1.02,-.06),vec3(-.56,.86,-.10),vec3(-.45,.50,-.16),vec3(-.24,.26,-.20),.026),DARK));
  // cabelo vermelho, curto e espetado
  float hc=ell(p-vec3(0,1.12,-.13),vec3(.385,.450,.445)); hc=max(hc,dot(p-vec3(0,1.36,.17),vec3(0,-.42,.90))); hc=max(hc,.78+.10*noise(p*vec3(16.,1.,16.))-p.y-.6*max(-p.z,0.)); if(p.x<-.2) hc=max(hc,-(length((p-vec3(-.335,1.02,-.06)).yz)-.16)); s=U(s,vec2(hc*.85,TRESS));
  for(float i=0.;i<38.;i++){ float r=h11(i*2.7+1.), h=h11(i*4.3+7.), a=i*2.399, t=sqrt((i+.5)/38.); vec3 n=normalize(vec3(sin(a)*t*1.05,1.10-.95*t,cos(a)*t-.28)), A=vec3(0,1.12,-.13)+n*vec3(.36,.42,.42), B=A+normalize(n+vec3(.5*(r-.5),.10,-.10+.5*(h-.5)))*(.10+.13*r), C=B+vec3(.20*n.x+.16*(h-.5),.06-.24*h,.16*n.z-.04); s=U(s,vec2(min(cone(p,A,B,.052,.030),cone(p,B,C,.030,.002))*.85,TRESS)); }
  for(float i=0.;i<4.;i++){ float r=h11(i*3.9+3.); s=U(s,vec2(min(cone(p,vec3(-.10+.10*i,1.50,.16),vec3(-.05+.10*i,1.28,.36),.044,.030),cone(p,vec3(-.05+.10*i,1.28,.36),vec3(.02+.09*i,1.12-.05*r,.38),.030,.003))*.85,TRESS)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=femme(p,q,.84); d=smin(d,slacks(p,q,.98),.06); vec2 s=vec2(d,SLICK); float an=atan(p.x,p.z);
  // macacão de lantejoula, fechado até a gola
  float su=d-.020-.006*ridge(vec3(p.x*3.,p.y*6.,p.z*3.)); su=max(su,p.y-1.98); s=U(s,vec2(su,SEQUIN)); if(p.z>0.){ s=U(s,vec2(max(max(abs(p.x)-.016,abs(d-.030)-.016),max(p.y-1.92,.34-p.y)),DARK)); s=U(s,vec2(max(max(abs(p.x)-.026,abs(fract(p.y*18.)-.5)/18.-.012),max(abs(d-.036)-.012,max(p.y-1.92,.34-p.y)))*.8,BRASS)); s=U(s,vec2(max(length(p.xy-vec2(0,1.62))-.030,abs(d-.052)-.014),BRASS)); }
  // a barriga abre e mostra a máquina
  float ho=ell(p-vec3(.17,.74,.28),vec3(.155,.215,.22))+.012*noise(p*12.); s=dig(s,ho,.015,GORE); s=U(s,vec2(max(abs(ho)-.018,abs(d-.024)-.020),RUST)); for(float i=0.;i<6.;i++){ float a=i*1.047+.3; s=U(s,vec2(length(vec3(p.xy-vec2(.17+sin(a)*.150,.74+cos(a)*.205),max(d-.045,0.)))-.017+step(p.z,0.),BRASS)); }
  if(p.z>0.){ vec3 g=p-vec3(.145,.80,.165); g.xy*=rot(.3); s=U(s,vec2(gear(g,.105,.022,9.)*.8,BRASS)); g=p-vec3(.225,.655,.155); s=U(s,vec2(gear(g,.080,.022,7.)*.8,RUST)); s=U(s,vec2(cable(p,vec3(.08,.60,.10),vec3(.11,.67,.21),vec3(.07,.86,.20),vec3(.13,.93,.12),.017),WAX)); }
  // boá de plumas vermelhas
  vec3 b=p-vec3(0,1.97,-.02); b.y+=.10*cos(an)*step(0.,p.z)+.05; float bo=length(vec2(length(b.xz*vec2(1.,1.15))-.40,b.y))-.115; bo=min(bo,cone(p,vec3(-.34,1.86,.26),vec3(-.37,1.02,.38),.105,.095)); bo=min(bo,cone(p,vec3(-.37,1.02,.38),vec3(-.31,.52,.42),.095,.06)); bo=min(bo,cone(p,vec3(.33,1.86,.26),vec3(.42,1.42,.36),.105,.060)); bo-=.055*noise(p*vec3(15.,15.,15.))+.040*noise(p*vec3(34.,30.,34.))-.030; s=U(s,vec2(bo*.62,TRESS));
  // cinto de metal
  float hy=p.y-.26+.10*cos(an*2.)*.3; s=U(s,vec2(max(abs(hy)-.045,abs(d-.034)-.022),LEATHER)); s=U(s,vec2(max(abs(length((p.xy-vec2(-.02,.255))*vec2(.8,1.))-.075)-.018,abs(d-.056)-.020)+step(p.z,0.),BRASS)); s=U(s,vec2(length(vec3((fract(an*4.)-.5)*.10,hy,d-.052))-.018,BRASS));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.122,.102); vec2 s=vec2(d,SLICK); float an=atan(p.x-.15,p.z+.02);
  // manga que abre em sino depois do cotovelo
  float sl=d-.018; sl=max(sl,-(p.y+1.02)); float be=cone(p,el+vec3(0,.10,0),vec3(.20,-1.78,.04),.125,.270); be-=.022*pow(.5+.5*sin(an*7.+1.5*noise(p*2.)),1.5); be=max(be,-(p.y+1.74-.10*sin(an+.6))); be=max(be,-(be+.040)); s=U(s,vec2(min(sl,be*.8),SEQUIN)); s=U(s,vec2(max(abs(p.y+1.74-.10*sin(an+.6))-.026,abs(be+.016)-.034)*.8,TRESS));
  // punho parafusado e dedos de unha comprida
  s=U(s,vec2(max(abs(length((p-wr).xz-vec2(0,-.02))-.090)-.014,abs(p.y-wr.y-.07)-.040),RUST)); for(float i=0.;i<5.;i++){ float a=i*1.2566; s=U(s,vec2(sph(p-wr-vec3(sin(a)*.106,.07,cos(a)*.106-.02),.019),BRASS)); }
  vec2 h=hand(p-wr-vec3(0,-.03,.02),1.14,.044,.20,SLICK,6.); if(h.y==CLAW) h.y=WAX; s=SU(s,h,.03);
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.08), an=vec3(.08,-2.06,-.02); float d=legBase(p,kn,an,.248,.140); vec2 s=vec2(d-.014,SEQUIN);
  // joelho de máquina
  s=U(s,vec2(max(length((p-kn).xy)-.120,abs(p.z-kn.z-.10)-.045)-.015,RUST)); s=U(s,vec2(gear(p-kn-vec3(0,0,.165),.085,.018,8.)*.8,BRASS));
  // bota prateada de cano largo, plataforma alta
  float b=cone(p,vec3(.09,-1.40,-.02),an,.205,.128); b=max(b,p.y+1.40+.05*cos(atan(p.x-.09,p.z)*2.)); b=smin(b,cone(p,an+vec3(0,-.08,0),vec3(.19,-2.16,.32),.130,.105),.10); b=smin(b,ell(p-an-vec3(-.02,-.10,-.08),vec3(.115,.13,.14)),.06); b-=.006*ridge(vec3(p.x*4.,p.y*8.,p.z*4.)); s=U(s,vec2(b,LEATHER));
  vec3 u=p-vec3(.13,-2.36,.11); u.xz*=rot(.32); float so=box(u,vec3(.140-.03*smoothstep(.1,.4,abs(u.z)),.140,.335),.030); so=max(so,-(length(vec2(u.y+.14,u.z+.05))-.105)); s=U(s,vec2(so,SEQUIN)); s=U(s,vec2(max(max(b-.014,abs(p.y+1.47)-.030),-(b-.0)),RUST));
  for(float i=0.;i<3.;i++){ float h=abs(p.y+1.62+.16*i); s=U(s,vec2(max(h-.022,abs(b-.016)-.012),RUST)); s=U(s,vec2(max(max(abs(p.x-.10)-.036,h-.036),abs(b-.032)-.012)+step(p.z,0.),BRASS)); }
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** A pele virou roupa: desceu até a cintura e ficou amarrada pelas mangas. */
export const esfolado = {
  nape: [.06, 'MUSCLE'], cap: 'MUSCLE',
  colors: { A: '#a98f78', B: '#8b5a48', C: '#5a4a3a' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.18); p.xy*=rot(.05); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.12,-.08),vec3(.44,.50,.52)); d=smin(d,ell(p-vec3(0,.70,.12),vec3(.29,.40,.34)),.15); d=smin(d,cone(q,vec3(.29,.80,.16),vec3(.20,.44,.20),.115,.085),.07); d=smin(d,ell(q-vec3(.27,.84,.28),vec3(.11,.050,.13)),.05); d=smin(d,cone(q,vec3(.06,1.07,.42),vec3(.29,1.09,.30),.055,.050),.05);
  d=smax(d,-ell(q-vec3(.170,.935,.48),vec3(.130,.110,.16)),.04); d=smin(d,cone(p,vec3(0,1.02,.42),vec3(0,.88,.47),.040,.036),.04); d=smax(d,-ell(q-vec3(.034,.790,.52),vec3(.030,.066,.12)),.02); d=smin(d,ell(p-vec3(0,.36,.27),vec3(.12,.075,.10)),.06);
  // anéis de músculo em volta do olho e da boca
  if(p.z>0.){ float r=length((q.xy-vec2(.170,.935))*vec2(1.,1.15)); d-=.016*sin(r*95.)*smoothstep(.25,.20,r)*smoothstep(.12,.14,r); d+=carve(q.xy,vec2(.09,.80),vec2(.30,.66),.016,.030)+carve(q.xy,vec2(.10,.74),vec2(.27,.52),.014,.026)+carve(q.xy,vec2(.31,.82),vec2(.235,.46),.018,.030); for(float i=0.;i<4.;i++) d+=carve(q.xy,vec2(.05+.07*i,1.16),vec2(.04+.085*i,1.46),.012,.016); }
  vec2 s=vec2(d,MUSCLE);
  // topo do crânio limpo até o osso
  float sk=ell(p-vec3(.05,1.60,-.04),vec3(.30,.20,.34))+.07*(noise(p*8.)-.5); if(sk<.0){ s.y=BONE; s.x+=.016; } else if(sk<.03) s.y=GORE;
  // sem pálpebras, sem lábios
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.170*k,.940,.345); eyeAt(p,e,.115,vec3(.04*k,.0,1),vec3(.22,.30,.32),0.); s=U(s,vec2(sph(p-e,.115),EYE)); }
  s=dig(s,ell(p-vec3(0,.565,.44),vec3(.205,.092,.20)),.02,GORE); s=U(s,vec2(teeth(p,vec3(0,.640,.430),.20,.050,1.5,.085,.027,-1.,2.),BONE)); s=U(s,vec2(teeth(p,vec3(0,.492,.415),.18,.047,1.5,.080,.025,1.,7.),BONE));
  // sobra de pele presa na nuca
  float fl=ell(p-vec3(0,.78,-.14),vec3(.40+.05*(1.-p.y),.70,.44)); fl=max(abs(fl)-.016,p.y-.80-.12*noise(p*9.)); fl=max(max(fl,p.z+.24+.10*noise(p*7.)),.16+.16*noise(p*vec3(11.,2.,11.))-p.y); s=U(s,vec2(fl*.7,FLESH));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.36,-.03),vec3(.62,.68,.40)); d=smin(d,cone(q,vec3(.10,1.95,-.11),vec3(.70,1.82,-.05),.17,.15),.12); d=shoulder(d,q,1.05,.180); d=smin(d,ell(q-vec3(.27,1.54,.23),vec3(.27,.19,.14)),.05); d=smin(d,ell(p-vec3(0,.60,-.04),vec3(.34,.56,.25)),.17); d=smin(d,ell(p-vec3(0,.04,-.02),vec3(.47,.30,.32)),.15); d=smin(d,throat(p,CUT,1.05),.12);
  // gomos da barriga, serrátil e costelas
  if(p.z>0.){ d-=.034*smoothstep(.20,.10,q.x)*pow(abs(cos((p.y-.30)*9.6)),.6)*smoothstep(.28,.36,p.y)*smoothstep(1.16,1.04,p.y); d+=carve(p.xy,vec2(0,1.72),vec2(0,.34),.020,.034)+carve(q.xy,vec2(.02,1.36),vec2(.44,1.38),.030,.034)+carve(q.xy,vec2(.225,1.10),vec2(.20,.36),.022,.026); for(float i=0.;i<4.;i++) d+=carve(q.xy,vec2(.30+.02*i,1.24-.13*i),vec2(.50,1.36-.13*i),.018,.026); for(float i=0.;i<6.;i++) d+=carve(q.xy,vec2(.04,1.44+.045*i),vec2(.62,1.66+.030*i),.009,.013); }
  else { d+=carve(p.xy,vec2(0,2.0),vec2(0,.30),.030,.040)+carve(q.xy,vec2(.04,1.10),vec2(.60,1.62),.028,.030)+carve(q.xy,vec2(.05,.55),vec2(.44,1.20),.024,.024); }
  vec2 s=vec2(d,MUSCLE);
  // janela nas costelas, com o coração lá dentro
  float w=ell(p-vec3(.20,1.16,.36),vec3(.165,.205,.22))+.05*(noise(p*11.)-.5); s=dig(s,w,.02,GORE); s=U(s,vec2(ell(p-vec3(.17,1.17,.16),vec3(.115,.140,.10))-.010*ridge(p*13.),WAX)); for(float i=0.;i<3.;i++){ vec3 r=p-vec3(0,1.30-.125*i,-.02); r.y+=.20*r.x; float k=length(vec2(length(r.xz*vec2(.90,1.30))-.515,r.y))-.030; if(p.x>.0&&p.z>0.) s=U(s,vec2(max(k,w-.03),BONE)); }
  // a pele amarrada na cintura: dobras, barra e o nó das mangas
  float an=atan(p.x,p.z), hp=ell(p-vec3(0,-.02,-.02),vec3(.56,.42,.42)); float fo=.030*sin(an*9.+p.y*8.+3.*noise(p*2.2))+.026*sin(p.y*26.+an*2.); float r=max(hp-.030-fo,p.y-.24-.05*sin(an*5.)-.05*noise(p*7.)); r=max(r,-(p.y+.42)); s=U(s,vec2(r*.72,FLESH));
  float kn=ell(p-vec3(.02,.17,.45),vec3(.115,.090,.085))-.014*sin(p.x*30.+p.y*22.); float sl=cone(p,vec3(.46,.20,.18),vec3(.06,.17,.44),.070,.075); sl=smin(sl,cone(p,vec3(-.46,.22,.18),vec3(-.02,.17,.44),.070,.075),.03); sl=smin(sl,kn,.03);
  sl=min(sl,cone(p,vec3(.05,.12,.48),vec3(.15,-.22,.52),.060,.074)); sl=min(sl,cone(p,vec3(-.03,.12,.48),vec3(-.13,-.16,.52),.060,.070)); // as mãos vazias, penduradas
  for(float i=0.;i<4.;i++){ float f=i-1.5; sl=smin(sl,cone(p,vec3(.150+.030*f,-.24,.52),vec3(.165+.055*f,-.40-.02*abs(f),.51),.024,.018),.02); sl=smin(sl,cone(p,vec3(-.130+.030*f,-.18,.52),vec3(-.150+.055*f,-.34-.02*abs(f),.51),.024,.018),.02); }
  sl-=.008*sin(p.y*44.+p.x*12.); s=U(s,vec2(sl*.8,FLESH));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.12,-.06), wr=vec3(.20,-2.10,.14); float d=armBase(p,el,wr,.146,.128); vec2 s;
  float a=atan(p.x-.14,p.z); d+=.022*smoothstep(.55,1.,sin(a*4.+p.y*2.2))*smoothstep(-.4,-.6,p.y); if(p.z>0.) d+=carve(p.xy,vec2(.12,-.42),vec2(.20,-.98),.020,.030)+carve(p.xy,vec2(.02,-.46),vec2(.10,-1.0),.018,.024); s=vec2(d,MUSCLE);
  // osso do cotovelo e do punho à mostra
  s=U(s,vec2(sph(p-el-vec3(.03,0,-.055),.086),BONE)); s=U(s,vec2(min(sph(p-wr-vec3(.080,.03,-.03),.046),sph(p-wr-vec3(-.075,.03,-.01),.040)),BONE));
  vec2 h=hand(p-wr-vec3(0,-.03,.02),1.08,.050,.05,MUSCLE,4.); if(h.y==CLAW) h.y=BONE; s=SU(s,h,.04);
  // tendões esticados até os dedos
  if(p.z>0.) for(float i=0.;i<4.;i++){ s=U(s,vec2(cone(p,mix(el,wr,.72)+vec3(-.05+.03*i,0,.085),wr+vec3(-.115+.085*i,-.40,.095),.011,.009),BONE)); }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.08), an=vec3(.08,-2.18,-.02); float d=legBase(p,kn,an,.240,.158); float a=atan(p.x-.07,p.z); d+=.026*smoothstep(.55,1.,sin(a*4.+p.y*1.8+1.))*smoothstep(-.25,-.5,p.y);
  if(p.z>0.) d+=carve(p.xy,vec2(.16,-.20),vec2(-.02,-.94),.020,.034)+carve(p.xy,vec2(.20,-.30),vec2(.15,-.98),.018,.026); vec2 s=vec2(d,MUSCLE);
  s=U(s,vec2(ell(p-kn-vec3(0,.02,.105),vec3(.086,.100,.060)),BONE)); s=U(s,vec2(cone(p,kn+vec3(-.02,-.14,.060),an+vec3(-.03,.24,.075),.024,.018),BONE));
  s=SU(s,foot(p-an-vec3(0,-.02,.02),.092,.03,MUSCLE,4.),.05); if(s.y==CLAW) s.y=BONE;
  // a pele das pernas, arriada no tornozelo
  float y=p.y-an.y, r=length(p.xz-vec2(.08,-.02)); float f=length(vec2(r-.150-.030*sin(y*30.+a),y-.09))-.090; f=max(f,abs(y-.10)-.150); f=max(abs(r-.170-.030*sin(y*36.+a*2.+3.*noise(p*4.))-.10*max(.10-y,0.))-.022,abs(y-.09-.03*sin(a*3.))-.150); s=U(s,vec2(f*.62,FLESH));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** O próprio Mestre: a cabeça é a do guru, com a barba aparada para caber no corpo. */
export const sutura = {
  nape: [.05, 'FLESH'], cap: 'CLOTH',
  colors: guru.colors,
  head: guru.head
    .replace('vec2 body(vec3 p){', 'vec2 master(vec3 p){').replace('float mo=uBend;', 'float mo=0.;')
    .replace('d=smin(d,cone(p,vec3(0,.5,-.14),vec3(0,-.6,-.12),.23,.28),.14);', '') // o pescoço é do tronco
    .replace('vec3(.83,-1.10,.10),.22,.03)', 'vec3(.64,-.26,.06),.20,.03)').replace('vec3(.70,.10,-.12),.16,.23)', 'vec3(.58,.34,-.12),.15,.19)').replace('vec3(.70,.12,-.10)', 'vec3(.58,.36,-.10)').replace('vec3(.60,-.80,.26),.15,.02)', 'vec3(.50,-.12,.22),.13,.02)')
    .replace('g=smin(g,cone(b,vec3(0,-.15,.36),vec3(.03,-1.62,.42),.40,.07),.20); g=smin(g,cone(b,vec3(-.16,-.3,.36),vec3(-.20,-1.30,.44),.20,.03),.08); g=smin(g,cone(b,vec3(.18,-.3,.36),vec3(.22,-1.12,.44),.20,.02),.08);', 'g=smin(g,cone(b,vec3(0,.10,.38),vec3(.02,-.44,.46),.26,.05),.16);')
    .replace('ell(b-vec3(0,.10,.34),vec3(.50,.58,.28))', 'ell(b-vec3(0,.24,.32),vec3(.42,.42,.26))').replace('vec3(.30,.05,.36),.11,.20)', 'vec3(.24,.18,.34),.10,.16)')
    .replace('for(float i=0.;i<3.;i++){ vec3 r=b-vec3(.012+.006*i,-.86-.13*i,.40); s=U(s,vec2(torusY(r,.225-.035*i,.030),i==1.?STRAW:BRASS)); }', 'for(float i=0.;i<2.;i++){ vec3 r=b-vec3(.012+.006*i,-.16-.12*i,.44); s=U(s,vec2(torusY(r,.165-.045*i,.026),BRASS)); }')
    .replace('b-vec3(.17,-.42,.67)', 'b-vec3(.15,.06,.60)') + `
vec2 body(vec3 p){ vec2 s=master((p-vec3(0,.06,0))/.86); s.x*=.86; float bk=cone(p,vec3(0,1.12,-.30),vec3(0,.36,-.38),.33,.20)+.045*ridge(vec3(p.x*7.,p.y*.9,p.z*7.)); s=U(s,vec2(max(bk,.22+.16*noise(p*vec3(14.,1.,14.))-p.y)*.8,HAIR)); return s; }`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float an=atan(p.x,p.z); float d=ell(p-vec3(0,1.38,-.04),vec3(.56,.62,.37)); d=smin(d,cone(q,vec3(.10,1.96,-.12),vec3(.70,1.84,-.05),.16,.15),.13); d=shoulder(d,q,1.,.165); d=smin(d,ell(p-vec3(0,.62,-.04),vec3(.36,.58,.27)),.18); d=smin(d,ell(p-vec3(0,.05,-.02),vec3(.44,.30,.31)),.15); d=smin(d,throat(p,CUT,.98),.12); vec2 s=vec2(d,FLESH);
  float ry=p.y+.4*q.x*q.x; if(p.z>0.) s.x-=.024*smoothstep(.95,1.08,p.y)*smoothstep(1.66,1.5,p.y)*smoothstep(.03,.10,q.x)*pow(.5+.5*cos(ry*44.),1.6);
  s=sutured(s,p,vec2(0,1.96),vec2(0,.96),.022,15.,.0);
  // túnica de couro e lã aberta no peito, com barra bordada em latão
  float c=d-.036-.026*pow(.5+.5*sin(an*9.+1.6*noise(p*1.5)),2.)*smoothstep(.75,.2,p.y); c=smin(c,cone(p*vec3(1.,1.,1.12),vec3(0,.50,-.03),vec3(0,-.62,-.03),.36,.55)-.030*pow(.5+.5*sin(an*9.+1.6*noise(p*1.5)),2.),.10); float op=.07+.20*smoothstep(.95,1.9,p.y); if(p.z>0.&&p.y>.9) c=max(c,op-q.x); c=max(max(c,p.y-2.02),-(p.y+.46)); s=U(s,vec2(c*.8,CLOTH));
  if(p.z>0.&&p.y>.9){ s=U(s,vec2(max(max(abs(q.x-op-.035)-.034,abs(d-.052)-.020),p.y-1.98)*.85,LEATHER)); float l=abs(fract(p.y*9.)-.5)/9.; s=U(s,vec2(length(vec3(q.x-op-.035,l,max(d-.072,0.)))-.020,BRASS)); }
  // romeira de remendos nos ombros, franjada
  float m=smin(ell(p-vec3(0,1.78,-.05),vec3(.80,.36,.46)),d-.060,.10); float hm=1.44+.16*smoothstep(.0,.6,q.x)*step(0.,p.z)*.0+.09*abs(fract(an*4.2)-.5); m=max(max(m,-(m+.06)),max(hm-p.y,p.y-2.04)); if(p.z>0.) m=max(m,.16+.32*(2.0-p.y)-q.x); s=U(s,vec2(m*.72,LEATHER)); float ha=abs(fract(an*4.2*2.)-.5); s=U(s,vec2(length(vec3(ha*.16,p.y-hm-.055,max(m-.004,0.)))-.022,BRASS));
  // cinto de alfaiate: carretéis, tesoura e lamparina
  s=U(s,vec2(max(abs(p.y-.64+.05*cos(an+.6))-.075,abs(d-.066)-.022),LEATHER)); s=U(s,vec2(max(max(abs(p.x-.03)-.090,abs(p.y-.61)-.085),abs(d-.090)-.018)+step(p.z,0.),BRASS));
  for(float k=0.;k<2.;k++){ vec3 g=p-vec3(-.23-.12*k,.45-.03*k,.36-.06*k); s=U(s,vec2(max(length(g.xz)-.046-.005*sin(g.y*170.),abs(g.y)-.060),k<.5?THREAD:STRAW)); s=U(s,vec2(max(length(g.xz)-.056,abs(abs(g.y)-.068)-.012),WOOD)); }
  vec3 t=p-vec3(.30,.36,.36); s=U(s,vec2(min(length(vec2(length((ab(t)-vec3(.052,.10,0)).xy)-.045,t.z))-.014,min(cone(t,vec3(-.05,.06,0),vec3(.045,-.32,0),.020,.006),cone(t,vec3(.05,.06,.01),vec3(-.045,-.32,.01),.020,.006))),RUST));
  // braços a mais: finos, saídos da túnica, cosendo o próprio peito
  vec3 A=vec3(.30,1.00,.22), B=vec3(.44,.68,.44), W=vec3(.225,.90,.56); float a2=smin(cone(q,A,B,.070,.054),cone(q,B,W,.056,.040),.03); s=U(s,vec2(a2,FLESH)); s=U(s,vec2(max(smin(cone(q,A,B,.096,.080),cone(q,B,mix(B,W,.45),.080,.082),.03),-dot(q-mix(B,W,.40),normalize(B-W))),CLOTH)); vec3 h=q-W; vec2 dr=normalize(vec2(-.86,.50)); vec3 hp=vec3(dot(h.xy,vec2(dr.y,-dr.x)),-dot(h.xy,dr),h.z)/.52; vec2 hh=hand(hp,.95,.056,.10,FLESH,3.); hh.x*=.52; s=SU(s,hh,.03);
  s=U(s,vec2(cone(p,vec3(-.10,1.20,.62),vec3(.20,.98,.70),.012,.003),BRASS)); s=U(s,vec2(min(cone(p,vec3(-.10,1.20,.62),vec3(-.16,1.42,.46),.007,.007),cone(p,vec3(-.16,1.42,.46),vec3(0,1.60,.36),.007,.007)),WAX));
  // colar de dentes e relógio parado
  for(float i=0.;i<11.;i++){ float u=(i-5.)/5.; vec3 c2=vec3(.33*u,1.62+.30*u*u,.385-.20*u*u); s=U(s,vec2(cone(p,c2,c2-vec3(.02*u,.095,-.02),.026,.008),BONE)); }
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.122,.104); vec2 s=vec2(d,FLESH); float a=atan(p.x-.15,p.z);
  // manga larga de dois panos, costurados com fio grosso
  float sl=smin(d-.024,cone(p,vec3(0,.04,0),el,.180,.170),.05); sl=smin(sl,cone(p,el,vec3(.19,-1.70,.05),.170,.250),.05); sl-=.022*pow(.5+.5*sin(a*7.+1.6*noise(p*1.7)+p.y),1.6)*smoothstep(-.3,-.8,p.y); sl=max(sl,-(p.y+1.66+.10*(noise(vec3(p.x*9.,1.,p.z*9.))-.5))); sl=max(sl,-(sl+.05)); s=U(s,vec2(sl*.78,CLOTH)); s=U(s,vec2(max(abs(p.y+1.62)-.045,abs(sl-.004)-.018)*.8,LEATHER)); float f=abs(fract(a*2.2)-.5); s=U(s,vec2(length(vec3(f*.13,p.y+1.62,max(sl-.022,0.)))-.022,BRASS));
  float y=p.y+.98-.04*sin(a*2.); s=U(s,vec2(length(vec3((fract(a*2.4)-.5)*.13,max(abs(y)-.055,0.),sl-.008))*.8-.014,STRAW)); 
  // antebraço enfaixado, com agulhas espetadas
  float b=d-.020-wraps(p,5.); b=max(b,abs(p.y+1.80)-.17); s=U(s,vec2(b*.8,BAND)); for(float i=0.;i<4.;i++){ vec3 o=vec3(.22+.02*i,-1.72-.07*i,.16); vec3 u=normalize(vec3(.55-.25*i,.25,.75)); s=U(s,vec2(cone(p,o-u*.05,o+u*.17,.0075,.0055),RUST)); s=U(s,vec2(sph(p-o-u*.175,.017),mod(i,2.)<.5?WAX:BONE)); }
  s=SU(s,hand(p-wr-vec3(0,-.03,.02),1.20,.048,.16,FLESH,3.),.04);
  // dedal e fio vermelho entre os dedos
  { vec3 g=p-wr-vec3(0,-.03,.02); float r=h11(5.7+3.), r2=h11(3.); vec3 a1=vec3(-.035,-.443,.03), b1=a1+vec3(-.026,-.396*.94,.10+.05*r), c1=b1+vec3(-.015+.03*(r-.5),-.36*.94,-.02-.10*r); s=U(s,vec2(cone(g,mix(b1,c1,.55),c1+vec3(0,-.03,0),.040,.030),BRASS)); s=U(s,vec2(length(vec2(length((g-mix(a1,b1,.55)).xz)-.046,g.y-mix(a1,b1,.55).y))-.010,WAX)); s=U(s,vec2(min(cone(g,mix(a1,b1,.55)+vec3(0,0,.05),vec3(.10,-.95,.16),.006,.006),cone(g,vec3(.10,-.95,.16),vec3(.04,-1.20,.10),.006,.005)),WAX)); }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.07), an=vec3(.08,-2.18,-.02); float d=legBase(p,kn,an,.200,.125); vec2 s=vec2(d,FLESH); s=SU(s,foot(p-an-vec3(0,-.02,.02),.088,.05,FLESH,5.),.05); float w=max(d-.018-wraps(p,5.),max(p.y+1.30,-2.14-p.y)); s=U(s,vec2(w*.8,BAND));
  // túnica até o meio da canela, retalhos de couro cosidos
  float k=skirt(p,-1.72,.16,.355,.440,7.,.050); s=U(s,vec2(k*.76,CLOTH)); float a=atan(p.x-.05,p.z); for(float i=0.;i<3.;i++){ vec2 c=vec2(.35-.75*i+.4*step(1.5,i),-.62-.36*i+.2*step(1.5,i)); vec2 g=abs(vec2((a-c.x)*.36,p.y-c.y))-vec2(.115,.140); float e=max(max(g.x,g.y),abs(k-.006)-.014); s=U(s,vec2(e*.8,LEATHER)); vec2 h=abs(vec2((a-c.x)*.36,p.y-c.y)); float o=min(length(vec2(h.x-.115,(fract(p.y*11.)-.5)/11.*.6)),length(vec2(h.y-.140,(fract((a-c.x)*.36*11.)-.5)/11.*.6))); if(max(g.x,g.y)<.03) s=U(s,vec2(length(vec2(o,max(k-.014,0.)))*.8-.012,STRAW)); }
  float bh=p.y+1.63-.05*sin(a*3.); s=U(s,vec2(max(abs(bh)-.030,abs(k-.006)-.014)*.8,BRASS));
  // sandália de tiras
  float so=max(max(length((p.xz-an.xz-vec2(.08,.12))*vec2(1.,.52))-.185,abs(p.y+2.478)-.022),-9.); s=U(s,vec2(so*.8,LEATHER)); vec3 f=p-an-vec3(.07,-.20,.16); s=U(s,vec2(max(abs(f.z-.02)-.032,abs(s.x-.010)-.012)+step(f.y,-.12),LEATHER));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};
