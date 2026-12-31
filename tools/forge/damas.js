// As damas: rosto, busto e quadril vêm de `visage` e `femme`, em common.glsl.js.

/** Cozinha de 1962: máscara de plástico, bobes no cabelo e luvas de borracha. */
export const anfitria = {
  nape: [.28, 'SLICK'], cap: 'WOOL',
  colors: { A: '#c79a7c', B: '#b99a3a', C: '#5d8f88', E: '#8a4a2c' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(-.10); p.xy*=rot(-.09); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.03,-.10),vec3(.36,.45,.40)); d=smin(d,ell(p-vec3(0,.70,.04),vec3(.22,.30,.24)),.15); vec2 s=vec2(d,SLICK);
  // a máscara: lisa, sorridente, presa por elástico e um pouco torta
  vec3 m=p; m.xy*=rot(.05); vec3 n=ab(m); float f=visage(m,n)-.030; float mk=max(max(f,-(f+.030)),.10-m.z-.10*n.x); vec2 hv=(n.xy-vec2(.150,.955))*vec2(1.,1.55); mk=smax(mk,-(length(hv)-.085),.012); float sm=length(vec2(m.x,m.y-.80))-.165; float mo=max(abs(sm)-.024,m.y-.70); mk=smax(mk,-max(mo,-m.z),.010); s=U(s,vec2(mk*.8,SLICK));
  if(m.z>.1&&mk<.02){ if(abs(sm)<.050&&m.y<.725&&n.x<.150) s.y=WAX; float br=seg2(n.xy,vec2(.075,1.075),vec2(.215,1.105)); if(br<.014) s.y=DARK; float ck=length((n.xy-vec2(.225,.800)))+.03*(noise(m*16.)-.5); if(ck<.066) s.y=FLESH2; float cr=seg2(m.xy,vec2(.10,1.30),vec2(.20,1.06))+.018*noise(m*20.); s.x+=.020*smoothstep(.018,.004,cr); if(cr<.012) s.y=DARK; }
  // por trás dos furos, olhos de verdade
  s=U(s,vec2(ell(vec3(q.x-.15,q.y-.955,q.z-.235),vec3(.115,.085,.06)),DARK)); for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.150*k,.950,.262); eyeAt(p,e,.074,vec3(.05,-.03,1),vec3(.24,.20,.10),0.); s=U(s,vec2(sph(p-e,.074),EYE)); }
  // cabelo armado e bobes em fileiras
  float hc=ell(p-vec3(0,1.12,-.13),vec3(.405,.460,.435)); hc=max(hc,dot(p-vec3(0,1.36,.18),vec3(0,-.45,.89))); hc=max(hc,.58-p.y); s=U(s,vec2(hc*.85,TRESS));
  for(float i=0.;i<4.;i++){ float a=.30+i*.62; vec3 c=vec3(0,1.12,-.12)+vec3(0,cos(a)*.475,cos(1.57-a)*-.47+.18*(1.-i/3.)); for(float k=-1.;k<=1.;k++){ vec3 g=p-c-vec3(k*.225,-.045*abs(k)-.03*abs(k)*i,0.); float l=length(g.yz)-.088; float ro=max(l+.010*step(.5,fract(atan(g.y,g.z)*2.2))*step(.4,fract(g.x*24.)),abs(g.x)-.098); s=U(s,vec2(ro*.85,TRESS)); s=U(s,vec2(max(abs(l-.004)-.010,abs(abs(g.x)-.092)-.012),SLICK)); s=U(s,vec2(max(length(g.yz)-.030,abs(g.x)-.112),DARK)); } }
  for(float i=0.;i<3.;i++) s=U(s,vec2(length(vec3(p.x,length((p-vec3(0,.86-.21*i,-.05)).yz*vec2(.2,1.))-(.42-.05*i),0.))*.0+max(length((q-vec3(.365,.98-.17*i,-.04)).yz)-.070,abs(q.x-.375+.03*i)-.085),TRESS));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=femme(p,q,1.06); float an=atan(p.x,p.z); vec2 s=vec2(d,SLICK);
  // vestido de casa, gola redonda e botões
  float dr=d-.024-.008*ridge(vec3(p.x*3.,p.y*4.,p.z*3.)); dr=max(dr,p.y-1.90-.10*step(p.z,0.)+.55*smoothstep(.20,.0,q.x)*step(0.,p.z)*.35); float sk=cone(p*vec3(1.,1.,1.10),vec3(0,.42,-.03),vec3(0,-.58,-.02),.33,.60)-.042*pow(.5+.5*sin(an*13.),1.5)*smoothstep(.45,.0,p.y); sk=max(max(sk,p.y-.56),-(p.y+.46)); s=U(s,vec2(smin(dr,sk,.05)*.8,WOOL));
  float gl=max(max(abs(length((p.xz-vec2(0,-.03))*vec2(1.,1.))-.30-.35*(1.98-p.y))-.026,abs(p.y-1.90)-.080),.028-q.x*step(0.,p.z)); s=U(s,vec2(gl*.8,BAND));
  // avental branco com mancha que não é de molho
  float ap=d-.052; ap=max(ap,-p.z); float up=max(q.x-.225-.05*p.y,p.y-1.56-.05*cos(p.x*12.)); float lo=max(p.y-.66,-(p.y+.40)); vec2 a=vec2(max(max(ap,abs(ap)-.012),max(up,.62-p.y)),BAND); s=U(s,a); s=U(s,vec2(max(max(abs(sk-.018)-.014,-p.z-.0),max(q.x-.40-.05*sin(p.y*28.),lo)),BAND));
  if(s.y==BAND&&p.z>.1){ float bl=min(length((p.xy-vec2(.10,1.05))*vec2(1.2,.7))-.13,min(length((p.xy-vec2(-.12,.10))*vec2(1.,.6))-.13,seg2(p.xy,vec2(.10,1.0),vec2(.14,.25))-.035))+.12*(noise(p*8.)-.5); if(bl<0.) s.y=WAX; }
  s=U(s,vec2(max(abs(p.y-.66)-.050,abs(d-.058)-.018),BAND)); for(float k=-1.;k<=1.;k+=2.) s=U(s,vec2(min(torus((p-vec3(.10*k,.70,-.335))*vec3(.8,1.,1.),.080,.026),cone(p,vec3(.02*k,.66,-.34),vec3(.12*k,.14,-.50),.030,.050)),BAND));
  s=U(s,vec2(max(abs(q.x-.215-.05*(p.y-1.5))-.030,max(abs(d-.050)-.014,max(p.y-1.98,1.50-p.y))),BAND));
  // fio de telefone enrolado no pescoço, com o fone pendurado
  float t=an*30.+p.y*0., h=.20+.02*sin(an*2.); for(float i=0.;i<2.;i++){ float y=2.02+.095*i+.030*sin(an+i*2.); vec2 c=vec2(length(p.xz-vec2(0,-.055))-(.235-.016*i),p.y-y); c-=.022*vec2(cos(an*34.),sin(an*34.)); s=U(s,vec2((length(c)-.015)*.55,SCALE)); }
  for(float i=0.;i<1.;i++){ vec3 A=vec3(.20,2.00,.12), B=vec3(.33,1.30,.40); float v=clamp((A.y-p.y)/(A.y-B.y),0.,1.); vec3 c=mix(A,B,v)+vec3(.03*sin(v*6.),0,.10*sin(v*3.14)); vec2 w=(p-c).xz-.024*vec2(cos(p.y*88.),sin(p.y*88.)); s=U(s,vec2(max(length(w)-.016,max(p.y-A.y,B.y-p.y))*.5,SCALE)); }
  vec3 g=p-vec3(.35,1.14,.42); g.xy*=rot(.25); float fo=cone(g,vec3(0,-.20,.03),vec3(0,.20,.03),.036,.036); fo=smin(fo,min(cyl(g,vec3(0,.20,.03),vec3(0,.205,-.05),.066),cyl(g,vec3(0,-.20,.03),vec3(0,-.205,-.05),.066)),.03); s=U(s,vec2(fo,DARK));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.126,.104); vec2 s=vec2(d,SLICK); float a=atan(p.x-.15,p.z);
  // manga curta e fofa
  float sl=ell(p-vec3(.03,-.44,-.01),vec3(.235,.30,.235))-.018*pow(.5+.5*sin(a*11.),1.4); sl=max(sl,-(p.y+.70)); s=U(s,vec2(sl*.8,WOOL)); s=U(s,vec2(max(abs(p.y+.700)-.030,abs(length(p.xz-vec2(.09,-.02))-.185)-.018),BAND));
  // luva de borracha até o cotovelo, com a boca dobrada
  float g=d-.020-.008*ridge(vec3(p.x*3.,p.y*7.,p.z*3.)); g=max(g,p.y+1.22+.02*sin(a*2.)); s=U(s,vec2(g,RUBBER)); s=U(s,vec2(max(abs(p.y+1.235+.02*sin(a*2.))-.045,abs(d-.040)-.018),RUBBER)); vec2 h=hand(p-wr-vec3(0,-.03,.02),.98,.058,.0,RUBBER,3.); h.y=RUBBER; s=SU(s,h,.05);
  if(s.y==RUBBER){ float b=p.y-wr.y+.36+.22*noise(p*vec3(9.,3.,9.)); if(b<0.) s.y=WAX; }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.07), an=vec3(.08,-2.08,-.02); float d=legBase(p,kn,an,.205,.138); vec2 s=vec2(d,SLICK);
  // meia de náilon com fio puxado
  if(p.z>0.){ float r=seg2(p.xy,vec2(.10,-1.24),vec2(.05,-1.95))+.02*noise(p*12.); if(r<.014) s.y=FLESH2; }
  s=U(s,vec2(skirt(p,-1.02,.03,.345,.440,9.,.050)*.75,WOOL));
  s=U(s,vec2(max(abs(p.y+1.00)-.022,abs(length(p.xz*vec2(1.,1.))-.40)-.030)*.0+max(skirt(p,-1.04,.03,.352,.448,9.,.050),p.y+.965)*.75,BAND));
  // sapato de salto
  vec3 f=p-an; float b=cone(f,vec3(.0,-.13,.0),vec3(.13,-.335,.36),.092,.080); b=smin(b,ell(f-vec3(-.02,-.13,-.075),vec3(.088,.095,.10)),.05); b=max(b,f.y+.085+.30*smoothstep(.02,.26,f.z)*.35); s=U(s,vec2(b,LEATHER)); s=U(s,vec2(cone(f,vec3(-.03,-.16,-.10),vec3(-.03,-.42,-.08),.056,.026),LEATHER)); float ft=cone(f,vec3(0,.05,0),vec3(0,-.13,.02),.090,.086); ft=smin(ft,cone(f,vec3(0,-.13,.02),vec3(.11,-.30,.30),.085,.066),.05); s=SU(s,vec2(ft,SLICK),.02);
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Chorava por dinheiro em velórios. O grito ficou. */
export const carpideira = {
  nape: [.24, 'FLESH'], cap: 'WOOL',
  colors: { A: '#c2bfb0', B: '#8a827c', C: '#2c2830' },
  head: `
vec2 body(vec3 p){
  p.xy*=rot(-.10); p.yz*=rot(-.06); vec3 q=ab(p);
  // o queixo caiu até o peito
  float d=visage(p,q); d=smin(d,ell(p-vec3(0,.40,.16),vec3(.150,.17,.19)),.14); d=smin(d,cone(q,vec3(.25,.72,.08),vec3(.10,.30,.18),.085,.070),.08); d=smax(d,-ell(q-vec3(.245,.62,.34),vec3(.085,.24,.15)),.06); d=smax(d,-ell(q-vec3(.150,.960,.45),vec3(.112,.092,.16)),.04);
  if(p.z>0.) d+=carve(q.xy,vec2(.05,1.12),vec2(.10,1.24),.014,.022)+carve(q.xy,vec2(.10,1.17),vec2(.27,1.16),.016,.018)+carve(q.xy,vec2(.09,.79),vec2(.17,.50),.016,.026); vec2 s=vec2(d,FLESH);
  s=dig(s,ell(p-vec3(0,.480,.40),vec3(.098,.205,.22)),.022,DARK); s=U(s,vec2(teeth(p,vec3(0,.655,.345),.085,.028,1.5,.052,.016,-1.,3.),BONE)); s=U(s,vec2(teeth(p,vec3(0,.315,.320),.070,.027,1.5,.046,.015,1.,9.),BONE)); s=U(s,vec2(ell(p-vec3(0,.350,.250),vec3(.056,.070,.10)),GORE));
  // rímel que escorreu a noite toda
  if(p.z>.08&&(s.y==FLESH||s.y==FLESH2)){ float e=length((q.xy-vec2(.150,.955))*vec2(1.,1.1)); e=min(e,seg2(p.xy,vec2(.150,.92),vec2(.175,.36))+.098); e=min(e,seg2(p.xy,vec2(.110,.90),vec2(.112,.62))+.106); e=min(e,seg2(p.xy,vec2(-.155,.92),vec2(-.185,.44))+.096); e=min(e,seg2(p.xy,vec2(-.195,.90),vec2(-.235,.66))+.108); if(e+.05*(noise(p*17.)-.5)<.122) s.y=DARK; }
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.150*k,.965,.290); eyeAt(p,e,.084,vec3(.02*k,.20,1),vec3(.30,.32,.30),0.); s=U(s,vec2(sph(p-e,.084),EYE)); }
  // cabelo molhado, colado no rosto
  float hc=ell(p-vec3(0,1.09,-.12),vec3(.415,.475,.460)); hc=max(hc,dot(p-vec3(0,1.40,.15),vec3(0,-.50,.87))); hc=max(hc,-.30+.42*noise(p*vec3(13.,.8,13.))-p.y); s=U(s,vec2(hc*.85,RAVEN)); float bk=cone(p,vec3(0,1.0,-.24),vec3(0,-.10,-.26),.38,.30); bk=max(bk,-.36+.40*noise(p*vec3(13.,.8,13.)+3.)-p.y)+.03*ridge(vec3(p.x*8.,p.y*.8,p.z*8.)); s=U(s,vec2(max(bk*.8,p.z+.04),RAVEN));
  for(float i=0.;i<18.;i++){ float r=h11(i*2.3+5.), h=h11(i*4.7+1.), k=mod(i,2.)<.5?-1.:1., t=floor(i*.5)/8.; vec3 A=vec3(k*(.03+.32*t),1.565-.32*t*t,.13-.36*t), B=vec3(k*(.345+.09*t),1.02+.05*r,.17-.33*t), C=vec3(k*(.325+.13*t-.05*r),.46+.10*h,.20-.30*t), D=C+vec3(k*.05*(h-.4),-.34-.50*h,.0); s=U(s,vec2(min(cone(p,A,B,.054,.042),min(cone(p,B,C,.042,.030),cone(p,C,D,.030,.003)))*.85,RAVEN)); }
  for(float i=0.;i<3.;i++){ float r=h11(i*3.3+2.); vec3 A=vec3(.05-.05*i,1.53,.20), B=vec3(.24-.23*i,1.16,.34-.05*abs(i-1.)), C=vec3(.265-.26*i,.80+.10*r,.36+.05*step(.5,i)*step(i,1.5)); s=U(s,vec2(min(cone(p,A,B,.026,.013),cone(p,B,C,.015,.003))*.85,RAVEN)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=femme(p,q,1.0); float an=atan(p.x,p.z); vec2 s=vec2(d,FLESH); if(noise(p*2.2)>.6) s.y=FLESH2;
  // vestido de luto fechado, com renda no alto
  float dr=d-.026-.012*pow(.5+.5*sin(an*15.+.8*noise(p*2.)),2.)*smoothstep(1.3,.7,p.y); dr=max(dr,p.y-1.74); s=U(s,vec2(dr*.82,WOOL)); float lc=max(d-.012,p.y-2.13); float gr=max(abs(fract((an*7.+p.y*9.))-.5),abs(fract((an*7.-p.y*9.))-.5)); if(gr>.34||p.y>2.085) s=U(s,vec2(lc,LEATHER)); 
  for(float i=0.;i<3.;i++){ float y=1.74-.0*i; s=U(s,vec2(length(vec2(d-.030-.014*sin(an*22.+i*2.),p.y-y+.050*i))-.026,WOOL)); }
  for(float i=0.;i<6.;i++) s=U(s,vec2(length(vec3(p.x,p.y-1.50+.155*i,max(dr-.008,0.)))-.028+step(p.z,0.),LEATHER));
  // faixa na cintura e saia que começa a abrir
  s=U(s,vec2(max(abs(p.y-.70+.03*cos(an))-.075,abs(d-.044)-.018)-.004*sin(p.y*60.),WOOL)); float sk=cone(p*vec3(1.,1.,1.10),vec3(0,.52,-.03),vec3(0,-.58,-.02),.33,.60)-.052*pow(.5+.5*sin(an*11.+1.5*noise(p*1.3)),1.5)*smoothstep(.6,.1,p.y); sk=max(max(sk,p.y-.64),-(p.y+.42+.16*noise(vec3(p.x*6.,1.,p.z*6.)))); s=U(s,vec2(sk*.75,WOOL));
  // camafeu com retrato apagado, moedas costuradas no peito
  vec3 g=p-vec3(0,1.86,.235); s=U(s,vec2(ell(g,vec3(.070,.088,.040)),BONE)); s=U(s,vec2(length(vec2(length(g.xy*vec2(1.25,1.))-.090,g.z-.01))-.016,BRASS)); if(length(g.xy*vec2(1.4,1.))<.045&&g.z>.0) s.y=DARK;
  for(float i=0.;i<5.;i++){ float r=h11(i*3.1+4.); vec3 c=vec3(.16+.085*i-.02*r,1.60-.10*i+.05*r,0.); s=U(s,vec2(max(length(p.xy-c.xy)-.044,abs(d-.038)-.012)+step(p.z,0.),BRASS)); }
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.116,.096); vec2 s=vec2(d,FLESH); float a=atan(p.x-.15,p.z);
  float sl=smin(d-.022,cone(p,vec3(0,.04,0),el,.165,.140),.05); sl=min(sl,cone(p,el,vec3(.20,-1.94,.09),.140,.215)); sl-=.022*pow(.5+.5*sin(a*8.+1.5*noise(p*1.8)+p.y*2.),1.6)*smoothstep(-.3,-.8,p.y); sl=max(sl,-(p.y+1.92+.34*(noise(vec3(p.x*8.,1.,p.z*8.))-.5))); sl=max(sl,-(sl+.045)); s=U(s,vec2(sl*.78,WOOL)); s=U(s,vec2(max(abs(p.y+.96)-.030,abs(sl-.004)-.016),LEATHER));
  s=SU(s,hand(p-wr-vec3(0,-.03,.02),1.16,.043,.22,FLESH,5.),.04); if(p.y<wr.y-.78+.10*noise(p*9.)&&s.y==FLESH) s.y=DARK; // ponta dos dedos preta de terra
  // lenço preso no punho
  s=U(s,vec2(max(abs(length((p-wr).xz-vec2(0,-.02))-.090)-.020,abs(p.y-wr.y-.05)-.045)-.010*sin(a*7.+p.y*50.),BAND)); vec3 k=p-wr-vec3(.10,-.05,.04); s=U(s,vec2(max(cone(k,vec3(0,.05,0),vec3(.05,-.30,.01),.030,.090),abs(k.z-.02*sin(k.x*40.))-.014)*.7,BAND));
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.07), an=vec3(.08,-2.18,-.02); vec2 s=vec2(cone(p,kn,an,.110,.078),FLESH); s=SU(s,foot(p-an-vec3(0,-.02,.02),.086,.05,FLESH2,8.),.05);
  float k=skirt(p,-2.26,.52,.345,.470,8.,.058); s=U(s,vec2(k*.74,WOOL)); float u=skirt(p,-2.30,.30,.300,.400,6.,.040); s=U(s,vec2(u*.76,LEATHER));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Serpentes no lugar do cabelo, bronze no lugar do vestido. */
export const gorgona = {
  nape: [.26, 'SCALE'], cap: 'SCALE',
  colors: { A: '#8b8c74', B: '#8a6d3c', C: '#4d5540', E: '#c8d040' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.14); vec3 q=ab(p); float d=visage(p,q); d=smin(d,cone(q,vec3(.05,1.075,.35),vec3(.26,1.13,.24),.040,.034),.04); vec2 s=vec2(d,SLICK);
  // escamas na testa, nas têmporas e no pescoço
  float sc=smoothstep(.02,-.05,ell(p-vec3(0,.86,.40),vec3(.215,.34,.40))+.05*(noise(p*9.)-.5)); if(sc<.5){ s.x-=scales(p-vec3(0,0,-.07),22.,.085,.024); s.y=SCALE; }
  s=SU(s,vec2(lips(p,.035),WAX),.008); s=dig(s,ell(p-vec3(0,.645,.38),vec3(.066,.018,.10)),.008,DARK); for(float k=-1.;k<=1.;k+=2.) s=U(s,vec2(cone(p,vec3(.040*k,.660,.372),vec3(.036*k,.560,.395),.013,.002),BONE));
  if(p.z>.08&&s.y==SLICK){ float t=seg2(p.xy,vec2(.036,.60),vec2(.050,.44))+.010*noise(p*20.); if(t<.014) s.y=WAX; if(length((q.xy-vec2(.152,.958))*vec2(1.,1.4))+.03*(noise(p*18.)-.5)<.108) s.y=DARK; }
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.150*k,.955,.285); s=U(s,vec2(smax(sph(p-e,.100),-(abs(p.y-.952-.16*(abs(p.x)-.15))-.046),.012),SCALE)); eyeAt(p,e,.086,vec3(.0,.0,1),vec3(.70,.66,.10),2.); s=U(s,vec2(sph(p-e,.086),EYE)); }
  s=U(s,vec2(ell(q-vec3(.385,.90,-.03),vec3(.030,.10,.07)),SCALE));
  float cp=ell(p-vec3(0,1.10,-.12),vec3(.395,.450,.440)); cp=max(cp,dot(p-vec3(0,1.38,.15),vec3(0,-.50,.87))); cp=max(cp,.40-p.y); s=U(s,vec2((cp-scales(p,18.,.10,.03))*.8,SCALE));
  // as serpentes
  for(float i=0.;i<15.;i++){ float r=h11(i*2.7+1.), h=h11(i*4.9+3.), a=i*2.399, t=sqrt((i+.7)/15.2); vec3 n=normalize(vec3(sin(a)*t,1.06-.80*t,cos(a)*t*.80-.30)); vec3 A=vec3(0,1.10,-.12)+n*.36, B=A+n*(.20+.06*r)+vec3(0,.03,0), C=B+vec3(n.x*.24+.14*(r-.5),.06-.20*t*step(n.z,.3)-.05*h,n.z*.10+.04), D=C+vec3(.12*(h-.5)+.16*n.x,.02-.18*t*step(n.z,.3)+.14*r,.10+.05*h), F=D+normalize(D-C+vec3(0,0,.06))*.085;
    float b=smin(cone(p,A,B,.060,.054),cone(p,B,C,.054,.046),.03); b=smin(b,cone(p,C,D,.046,.034),.03); b-=.006*sin((p.x+p.y+p.z)*90.); s=U(s,vec2(b*.85,SCALE)); float hd=smin(sph(p-D,.046),cone(p,D,F,.046,.024),.02); s=U(s,vec2(hd,SCALE)); vec3 w=normalize(cross(F-D,vec3(0,1,0)))*.030; s=U(s,vec2(min(sph(p-mix(D,F,.45)-w-vec3(0,.018,0),.012),sph(p-mix(D,F,.45)+w-vec3(0,.018,0),.012)),DARK)); if(r>.45) s=U(s,vec2(cone(p,F,F+(F-D)*.75,.006,.004),WAX)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=femme(p,q,1.10); float an=atan(p.x,p.z); float bl=ell(p-vec3(0,.72,.30),vec3(.15,.40,.20)); vec2 s=vec2(d-scales(p,26.,.105,.026)*smoothstep(-.02,.06,bl),SCALE); if(bl<.0){ s.y=SLICK; s.x=d+carve(p.xy,vec2(0,1.0),vec2(0,.4),.016,.016); if(abs(fract(p.y*9.)-.5)<.07) s.x+=.008; }
  // couraça de bronze moldada no busto, com um olho no centro
  float c=d-.036; float top=1.70+.10*smoothstep(.10,.45,q.x)-.16*smoothstep(.16,.0,q.x); float bot=1.12-.16*smoothstep(.30,.0,q.x)*step(0.,p.z); c=max(max(c,p.y-top),bot-p.y); s=U(s,vec2(c*.9,BRASS)); float ed=min(abs(p.y-top+.018),abs(p.y-bot-.018)); s=U(s,vec2(max(ed-.018,abs(d-.046)-.018),BRASS));
  for(float i=0.;i<3.;i++){ float r=length(q.xy-vec2(.205,1.40)); s=U(s,vec2(max(abs(r-.060-.055*i)-.008,abs(d-.040)-.012)+step(p.z,0.),BRASS)); } vec3 g=p-vec3(0,1.42,.285); s=U(s,vec2(ell(g,vec3(.078,.060,.050)),BRASS)); eyeAt(p,vec3(0,1.42,.305),.040,vec3(0,.05,1),vec3(.60,.50,.08),2.); s=U(s,vec2(sph(p-vec3(0,1.42,.305),.040),EYE));
  float st=max(abs(q.x-.36-.10*(p.y-1.7))-.052,abs(d-.024)-.018); st=max(st,max(p.y-2.04,1.62-p.y)); s=U(s,vec2(st,LEATHER)); s=U(s,vec2(length(vec3(q.x-.36,p.y-1.68,max(d-.044,0.)))-.036+step(p.z,0.),BRASS));
  // cinturão e tiras de couro, com pontas de bronze
  float hb=d-.040; s=U(s,vec2(max(abs(p.y-.34+.05*cos(an))-.066,abs(hb)-.022),BRASS)); s=U(s,vec2(max(length(p.xy-vec2(0,.28))-.095,abs(hb-.020)-.022)+step(p.z,0.),BRASS)); float n=20./6.28318, f=(fract(an*n)-.5)/n, sk=cone(p*vec3(1.,1.,1.12),vec3(0,.34,-.03),vec3(0,-.60,-.02),.42,.58); float ln=-.36-.05*mod(floor(an*n),2.); float tr=max(max(abs(sk)-.018,abs(f)*.50-.062),max(p.y-.32,ln-p.y)); s=U(s,vec2(tr*.8,LEATHER)); s=U(s,vec2(max(max(abs(sk-.012)-.018,abs(f)*.50-.064),max(p.y-ln-.11,ln-.03-p.y))*.8,BRASS)); s=U(s,vec2(max(max(slacks(p,q,.96),p.y-.2),0.-9.),SCALE));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.126,.106); vec3 c=mix(vec3(0),el,clamp(p.y/el.y,0.,1.)); if(p.y<el.y) c=mix(el,wr,clamp((p.y-el.y)/(wr.y-el.y),0.,1.)); vec2 s=vec2(d-scales(p-vec3(c.x,0,c.z),13.,.095,.022),SCALE);
  // serpente de bronze enrolada no antebraço
  float a=atan(p.x-c.x,p.z-c.z), y=(p.y+1.88)/.17-a/6.28318; float h=(fract(y)-.5)*.17; float w=length(vec2(h,length(p.xz-c.xz)-.128+.030*(p.y+1.5)*-1.))-.030; w=max(w,max(p.y+1.30,-1.90-p.y)); s=U(s,vec2(w*.75,BRASS)); vec3 hd=vec3(.30,-1.24,.10); s=U(s,vec2(smin(sph(p-hd,.044),cone(p,hd,hd+vec3(.03,.10,.03),.044,.022),.02),BRASS));
  s=SU(s,hand(p-wr-vec3(0,-.03,.02),1.10,.048,.26,SCALE,3.),.04); s=U(s,vec2(max(abs(length(p.xz-vec2(.055,-.02))-.150)-.016,abs(p.y+.66)-.045),BRASS));
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.08), an=vec3(.08,-2.14,-.02); float d=legBase(p,kn,an,.238,.150); vec3 c=mix(vec3(0),kn,clamp(p.y/kn.y,0.,1.)); if(p.y<kn.y) c=mix(kn,an,clamp((p.y-kn.y)/(an.y-kn.y),0.,1.)); vec2 s=vec2(d-scales(p-vec3(c.x,0,c.z),17.,.115,.028),SCALE);
  // greva de bronze com rosto no joelho
  float g=d-.040; g=max(g,-(p.z-c.z)-.03); g=max(max(g,p.y+.98-.10*cos((p.x-.08)*9.)),-(p.y+1.98)); s=U(s,vec2(g*.9,BRASS)); if(p.z>0.){ s.x+=carve(p.xy,vec2(.08,-1.24),vec2(.08,-1.94),.014,.018); s.x+=carve(p.xy,vec2(.02,-1.02),vec2(.06,-1.05),.012,.02)+carve(p.xy,vec2(.14,-1.02),vec2(.10,-1.05),.012,.02)+carve(p.xy,vec2(.05,-1.15),vec2(.11,-1.15),.010,.02); }
  s=U(s,vec2(max(min(abs(p.y+1.30),abs(p.y+1.74))-.026,abs(d-.020)-.018),LEATHER)); s=SU(s,foot(p-an-vec3(0,-.02,.02),.096,.12,SCALE,5.),.05);
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Condessa: vestido vermelho de sangue antigo, gola alta de morcego. */
export const condessa = {
  nape: [.26, 'SLICK'], cap: 'WOOL',
  colors: { A: '#cdc6bc', B: '#8f7a3e', C: '#5c1420', E: '#8a867c' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(-.12); p.xy*=rot(.05); vec3 q=ab(p); float d=visage(p,q); d=smin(d,cone(q,vec3(.055,1.085,.345),vec3(.255,1.150,.24),.034,.028),.04); d=smax(d,-ell(q-vec3(.235,.665,.32),vec3(.068,.135,.11)),.07); d=smin(d,cone(q,vec3(.375,.95,-.06),vec3(.455,1.17,-.13),.048,.008),.04); vec2 s=vec2(d,SLICK);
  if(p.z>.05&&length((q.xy-vec2(.152,.965))*vec2(1.,1.35))+.035*(noise(p*17.)-.5)<.112) s.y=DARK;
  // boca vermelha, presas e um fio de sangue
  s=SU(s,vec2(lips(p,.05),WAX),.008); s=dig(s,ell(p-vec3(0,.645,.38),vec3(.064,.026,.10)),.008,DARK); s=U(s,vec2(teeth(p,vec3(0,.672,.352),.054,.022,1.5,.022,.010,-1.,3.),BONE)); for(float k=-1.;k<=1.;k+=2.) s=U(s,vec2(cone(p,vec3(.036*k,.668,.368),vec3(.031*k,.578,.384),.013,.002),BONE));
  if(p.z>.1){ float t=min(seg2(p.xy,vec2(.045,.61),vec2(.060,.40)),seg2(p.xy,vec2(-.010,.60),vec2(-.012,.47))+.004)+.008*noise(p*22.); if(t<.0135&&s.y==SLICK) s.y=WAX; }
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.150*k,.958,.285); s=U(s,vec2(smax(sph(p-e,.099),-(abs(p.y-.950-.14*(abs(p.x)-.15))-.042),.012),DARK)); eyeAt(p,e,.085,vec3(.02*k,-.02,1),vec3(.62,.05,.03),0.); s=U(s,vec2(sph(p-e,.085),EYE)); }
  // cabelo preso no alto em dois chifres, mecha branca, tiara
  float hc=ell(p-vec3(0,1.13,-.13),vec3(.395,.460,.440)); hc=max(hc,dot(p-vec3(0,1.345,.20),vec3(0,-.40,.92))); hc=max(hc,.62+.5*max(p.z+.1,0.)-p.y); float up=ell(p-vec3(0,1.62,-.20),vec3(.30,.30,.28)); up=smin(up,cone(q,vec3(.20,1.60,-.18),vec3(.40,2.00,-.16),.190,.110),.10); up=smin(up,cone(q,vec3(.40,2.00,-.16),vec3(.28,2.16,-.12),.110,.045),.08); hc=smin(hc,up,.10); hc+=.022*ridge(vec3(p.x*9.,p.y*2.2,p.z*9.)); float wh=abs(q.x-.20-.22*(p.y-1.45))-.045; s=U(s,vec2(hc*.8,wh<0.&&p.z>-.15?TRESS:RAVEN));
  float ti=length(vec2(length((p-vec3(0,1.47,-.14)).xz*vec2(1.,.92))-.355,p.y-1.47-.10*(p.z)))-.022; s=U(s,vec2(ti,BRASS)); for(float i=0.;i<5.;i++){ float u=(i-2.)*.30; vec3 c=vec3(sin(u)*.36,1.50,-.14+cos(u)*.385); s=U(s,vec2(cone(p,c,c+vec3(sin(u)*.02,.13-.03*abs(i-2.),.02),.020,.004),BRASS)); if(i==2.) s=U(s,vec2(sph(p-c-vec3(0,.0,.025),.034),WAX)); }
  for(float k=-1.;k<=1.;k+=2.){ s=U(s,vec2(min(cone(p,vec3(.385*k,.80,-.02),vec3(.390*k,.60,.0),.006,.006),sph(p-vec3(.390*k,.56,.0),.032)),BRASS)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=femme(p,q,1.10); float an=atan(p.x,p.z); vec2 s=vec2(d,SLICK);
  // corpete de couro sobre o vestido, com ilhoses e fita
  float dr=d-.024-.010*pow(.5+.5*sin(an*14.),2.); dr=max(dr,p.y-1.58-.22*smoothstep(.12,.46,q.x)-.5*step(p.z,-.02)*.6); s=U(s,vec2(dr*.85,WOOL)); float co=d-.044; float top=1.33+.05*cos(q.x*14.), bot=.42-.22*smoothstep(.22,.0,q.x)*step(0.,p.z); co=max(max(co,p.y-top),bot-p.y); co-=.010*smoothstep(.10,.03,abs(fract(an*2.6)-.5)); s=U(s,vec2(co*.85,LEATHER));
  float ed=min(abs(p.y-top+.012),abs(p.y-bot-.012)); s=U(s,vec2((length(vec2(ed,d-.056))-.018-.006*sin(an*70.))*.8,BRASS)); if(p.z>0.) for(float i=0.;i<6.;i++){ float y=1.20-.125*i; s=U(s,vec2(length(vec3(q.x-.060,p.y-y,max(d-.054,0.)))-.017,BRASS)); s=U(s,vec2(max(length(vec2(abs(p.y-y+.062)-.062*q.x/.060,max(d-.056,0.)))-.010,q.x-.062),WAX)); }
  // gola alta em leque, forro vermelho e varetas
  vec3 g=p-vec3(0,1.86,-.10); float r=length(g.xz*vec2(1.,1.10)), ga=atan(g.x,-g.z), R=.22+.62*max(g.y,0.)*(1.+.3*g.y); float hh=.50+.10*abs(sin(ga*3.))-.18*abs(ga)*.55; float gl=max(max(abs(r-R)-.016,abs(ga)-1.95),max(g.y-hh,-g.y-.10)); s=U(s,vec2(gl*.62,r<R?WAX:WOOL)); float va=abs(fract(ga*.955+.5)-.5)/.955*r; s=U(s,vec2(max(length(vec2(va,r-R))-.018,max(abs(ga)-1.99,max(g.y-hh-.03,-g.y-.10)))*.62,LEATHER));
  // camafeu e cauda do vestido
  s=U(s,vec2(length(vec2(length(p.xz-vec2(0,-.055))-.222-.10*max(1.98-p.y,0.),p.y-1.985+.05*cos(an)))-.018,LEATHER)); vec3 c=p-vec3(0,1.90,.200); s=U(s,vec2(ell(c,vec3(.048,.062,.034)),WAX)); s=U(s,vec2(length(vec2(length(c.xy*vec2(1.25,1.))-.064,c.z-.004))-.013,BRASS));
  float sk=cone(p*vec3(1.,1.,1.08),vec3(0,.46,-.03),vec3(0,-.60,-.02),.36,.64)-.050*pow(.5+.5*sin(an*12.+1.3*noise(p*1.4)),1.6)*smoothstep(.45,.0,p.y); sk=max(max(sk,p.y-.40),-(p.y+.46)); s=U(s,vec2(sk*.75,WOOL)); for(float k=-1.;k<=1.;k+=2.) s=U(s,vec2(chain(p,vec3(.05*k,.30,.44),vec3(.42*k,.18,.26),8.,.018),BRASS));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.118,.098); vec2 s=vec2(d,SLICK); float a=atan(p.x-.15,p.z);
  float sl=smin(d-.020,ell(p-vec3(.02,-.40,-.01),vec3(.205,.30,.205)),.06)-.014*pow(.5+.5*sin(a*10.),1.5)*smoothstep(-.8,-.5,p.y); sl=max(sl,-(p.y+1.52-.10*cos(a))); s=U(s,vec2(sl*.82,WOOL)); s=U(s,vec2(max(abs(p.y+.72)-.022,abs(sl-.004)-.016),BRASS));
  // renda preta e caída a partir do cotovelo
  float r=cone(p,vec3(.17,-1.30,-.04),vec3(.21,-1.95,.06),.130,.290)-.026*pow(.5+.5*sin(a*7.),1.5); r=max(max(r,-(r+.030)),max(p.y+1.34,-(p.y+1.80+.07*cos(a*7.)-.16*sin(a)))); s=U(s,vec2(r*.68,LEATHER));
  s=SU(s,hand(p-wr-vec3(0,-.03,.02),1.18,.040,.34,SLICK,6.),.04); if(s.y==CLAW) s.y=WAX; vec3 g=p-wr-vec3(-.055,-.60,.12); s=U(s,vec2(length(vec2(length(g.xz)-.036,g.y))-.012,BRASS)); s=U(s,vec2(sph(g-vec3(0,0,.046),.024),WAX));
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.07), an=vec3(.08,-2.14,-.02); vec2 s=vec2(cone(p,kn,an,.110,.080),SLICK); s=U(s,vec2(shoe(p,an+vec3(0,.0,.01),.86),LEATHER));
  float a=atan(p.x-.05,p.z), k=skirt(p,-2.30,.10,.380,.560,8.,.062); if(p.z>0.) k=max(k,.12-.20*(p.y+.2)*-1.*.3-p.x+(p.y+.2)*.10); s=U(s,vec2(k*.72,WOOL)); float u=skirt(p,-2.24,.16,.335,.470,11.,.044); s=U(s,vec2(u*.74,LEATHER)); s=U(s,vec2(max(abs(p.y+2.18-.05*sin(a*4.))-.020,abs(k-.004)-.016)*.75,BRASS));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Dama de Ferro: o instrumento de tortura, de pé e com rosto. */
export const dama = {
  nape: [.20, 'IRON'], cap: 'IRON',
  colors: { A: '#8f8578', B: '#7a5c30', C: '#3a2f2a', E: '#ff5a2a' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.08); vec3 q=ab(p); float d=visage(p,q)-.034; d=smin(d,cone(q,vec3(.05,1.09,.37),vec3(.26,1.15,.25),.030,.026),.035); float hood=ell(p-vec3(0,1.12,-.10),vec3(.45,.56,.49)); hood=max(hood,dot(p-vec3(0,.98,.20),vec3(0,-.10,.99))); float f=min(d,hood); vec2 s=vec2(f,IRON); if(d<hood&&p.z>.05){ s.y=BRASS; }
  // a máscara é uma porta: dobradiças, fenda no meio e fresta nos olhos
  if(p.z>0.) s.x+=carve(p.xy,vec2(.0,1.60),vec2(.0,.30),.009,.040); s=dig(s,ell(q-vec3(.152,.958,.42),vec3(.088,.026,.20)),.012,DARK); for(float k=-1.;k<=1.;k+=2.) s=U(s,vec2(sph(p-vec3(.152*k,.957,.27),.024),uShut>.5?DARK:GLOW));
  s=dig(s,ell(p-vec3(0,.645,.42),vec3(.085,.013,.16)),.008,DARK); if(p.z>.1){ for(float k=-1.;k<=1.;k+=2.){ float t=seg2(p.xy,vec2(.150*k,.92),vec2((.165+.02*k)*k,.48))+.010*noise(p*18.); if(t<.016) s.y=WAX; } }
  for(float i=0.;i<3.;i++){ float y=.72+.30*i; s=U(s,vec2(cyl(q,vec3(.40-.03*abs(i-1.),y-.05,.14),vec3(.40-.03*abs(i-1.),y+.05,.14),.034),RUST)); s=U(s,vec2(max(max(abs(q.y-y)-.024,abs(q.x-.34)-.075),abs(d-.012)-.014)+step(p.z,.0),RUST)); }
  // coroa de cravos: uma fileira para fora, outra para dentro
  for(float i=0.;i<11.;i++){ float a=(i-5.)*.50; vec3 n=normalize(vec3(sin(a),.55,cos(a))), c=vec3(0,1.18,-.10)+n*vec3(.43,.52,.47); s=U(s,vec2(cone(p,c,c+n*(.22-.012*abs(i-5.)),.034,.004),RUST)); s=U(s,vec2(sph(p-c,.044),BRASS)); }
  s=U(s,vec2(length(vec2(length((p-vec3(0,1.42,-.10)).xz*vec2(1.08,1.))-.415,p.y-1.42))-.026,RUST)); for(float i=0.;i<3.;i++){ vec3 n=normalize(vec3((i-1.)*.55,1.,-.05)), c=vec3(0,1.18,-.10)+n*vec3(.43,.52,.47); s=U(s,vec2(cone(p,c,c+n*.30,.038,.004),RUST)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=femme(p,q,1.12)-.030; float an=atan(p.x,p.z); vec2 s=vec2(d,IRON);
  // cintas rebitadas acompanhando o corpo
  for(float i=0.;i<4.;i++){ float y=1.68-.0*i-.42*i+.05*cos(an)*(i<1.?1.:-1.); s=U(s,vec2(max(abs(p.y-y)-.046,abs(d-.014)-.018),BRASS)); float f=abs(fract(an*3.2)-.5); s=U(s,vec2(length(vec3(f*.20,p.y-y,max(d-.032,0.)))-.026,RUST)); }
  // couraça lisa por cima do busto: chapa única com moldura, painéis e cravos
  if(p.z>0.){ float pl=smin(d-.020,ell(p-vec3(0,1.38,.16),vec3(.455,.36,.335)),.05); pl=max(pl,abs(p.y-1.38)-.30+.12*q.x*q.x*3.); s=U(s,vec2(pl,IRON)); s=U(s,vec2(max(abs(abs(p.y-1.38)-.275+.36*q.x*q.x)-.026,abs(pl-.008)-.020),BRASS)); for(float i=0.;i<3.;i++) for(float j=0.;j<2.;j++){ vec2 c=vec2(.12+.115*i,1.49-.20*j); float z=.16+.335*sqrt(max(0.,1.-pow(c.x/.455,2.)-pow((c.y-1.38)/.36,2.))); vec3 n=normalize(vec3(c.x*1.2,(c.y-1.38)*.6,.42)); s=U(s,vec2(cone(q,vec3(c,z-.02),vec3(c,z)+n*.12,.036,.004),RUST)); s=U(s,vec2(sph(q-vec3(c,z),.044),BRASS)); } s.x+=.018*smoothstep(.016,.004,q.x)*step(abs(p.y-1.38),.30); d=min(d,pl); }
  // portas entreabertas: por dentro, carne e pregos
  if(p.z>-.05){ float w=.105*smoothstep(1.62,1.30,p.y)*smoothstep(.10,.55,p.y); float sl=max(q.x-w-.012*noise(p*14.),-(p.z)); float ho=max(sl,-(d+.16)); s.x=smax(s.x,-max(ho,abs(p.y-.88)-.80),.012); vec2 in_=vec2(d+.13,MUSCLE); s=U(s,in_); for(float i=0.;i<9.;i++){ float y=1.42-.105*i, k=mod(i,2.)<.5?1.:-1.; float x=.105*smoothstep(1.62,1.30,y)*smoothstep(.10,.55,y); vec3 c=vec3(k*(x+.03),y,.0); float zz=max(d+.045,-(d+.10)); s=U(s,vec2(max(length(vec2(p.y-y,zz))*1.0-.026*smoothstep(-x*.6,x+.03,k*p.x),k*p.x*-1.-x*.6)*.7+step(x+.06,q.x),RUST)); } if(q.x<w+.05&&q.x>w-.004) s.x-=.010; }
  // fechadura, dobradiças nas laterais, cravos nos seios da armadura não: nos ombros
  s=U(s,vec2(max(max(abs(p.x-.16)-.070,abs(p.y-.80)-.090),abs(d-.018)-.022)+step(p.z,0.),BRASS)); if(length((p.xy-vec2(.16,.82))*vec2(1.,.8))<.020&&p.z>0.) s.y=DARK; for(float i=0.;i<3.;i++) s=U(s,vec2(cyl(q,vec3(.40-.10*step(.5,i)*step(i,1.5),1.30-.45*i-.08,.02),vec3(.40-.10*step(.5,i)*step(i,1.5),1.30-.45*i+.08,.02),.036)+0.,RUST));
  for(float i=0.;i<4.;i++){ vec3 c=vec3(.36+.13*i,2.00-.035*i-.030*i*i,-.05), n=normalize(vec3(.20+.22*i,1.,.0)); s=U(s,vec2(cone(q,c-n*.05,c+n*.17,.036,.004),RUST)); s=U(s,vec2(sph(q-c,.046),BRASS)); }
  // saiote de lâminas e corrente com cadeado
  float n=11./6.28318, f=(fract(an*n)-.5)/n, sk=cone(p*vec3(1.,1.,1.10),vec3(0,.36,-.03),vec3(0,-.60,-.02),.40,.60); s=U(s,vec2(max(max(abs(sk)-.020,abs(f)*.52-.128),max(p.y-.34,-.44+.10*abs(f)*8.-p.y))*.75,IRON)); s=U(s,vec2(length(vec3(f*.52,p.y-.20,max(sk-.018,0.)))-.030,BRASS)); s=U(s,vec2(max(sk+.05,max(p.y-.30,-.40-p.y))*.8,LEATHER));
  s=U(s,vec2(chain(p,vec3(-.42,.42,.18),vec3(.02,.12,.52),9.,.026),RUST)); s=U(s,vec2(chain(p,vec3(.44,.40,.18),vec3(.02,.12,.52),9.,.026),RUST)); vec3 l=p-vec3(.02,-.01,.54); s=U(s,vec2(box(l,vec3(.075,.075,.030),.014),BRASS)); s=U(s,vec2(torus(l-vec3(0,.090,0),.048,.015),RUST)); if(length(l.xy)<.018&&l.z>0.) s.y=DARK;
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.134,.118); vec2 s=vec2(d-.010,IRON); float a=atan(p.x-.15,p.z);
  s.x+=.020*exp(-pow((p.y+1.10)/.045,2.)); s=U(s,vec2(sph(p-el,.132),RUST)); s=U(s,vec2(cyl(p,el-vec3(.150,0,0),el+vec3(.155,0,0),.050),BRASS)); s=U(s,vec2(cone(p,el+vec3(0,0,-.10),el+vec3(.03,-.02,-.32),.044,.005),RUST));
  // manopla em lâminas, cravos no antebraço
  float g=cone(p,vec3(.18,-1.26,-.02),wr,.142,.158)-.016*fract(-p.y*8.); g=max(g,max(p.y+1.26,-(p.y+2.02))); s=U(s,vec2(g*.8,IRON)); s=U(s,vec2(max(abs(p.y+1.30)-.032,abs(g-.006)-.020),BRASS)); for(float i=0.;i<4.;i++){ float y=-1.42-.14*i; vec3 c=vec3(.31+.002*i,y,.02+.05*i*.5); s=U(s,vec2(cone(p,c,c+vec3(.17,.03,.0),.034,.004),RUST)); }
  s=U(s,vec2(max(min(abs(p.y+.62),abs(p.y+.86))-.028,abs(d-.014)-.018),BRASS)); vec2 h=hand(p-wr-vec3(0,-.03,.02),1.06,.056,.24,IRON,4.); if(h.y==CLAW) h.y=RUST; s=SU(s,h,.03);
  s=U(s,vec2(chain(p,wr+vec3(.10,.02,.06),wr+vec3(.16,-.62,.02),8.,.022),RUST));
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.08), an=vec3(.08,-2.14,-.02); float d=legBase(p,kn,an,.232,.150)-.012; vec2 s=vec2(d,IRON); s.x+=.012*smoothstep(.06,.0,abs(fract(p.y*3.1)-.5)/3.1*2.);
  // joelheira com cravo, cintas rebitadas
  float k=ell(p-kn-vec3(0,.0,.07),vec3(.150,.180,.120)); s=U(s,vec2(k,BRASS)); s=U(s,vec2(cone(p,kn+vec3(0,0,.17),kn+vec3(0,.03,.40),.046,.005),RUST)); float a=atan(p.x-.08,p.z); for(float i=0.;i<4.;i++){ float y=-.52-.24*i-.36*step(1.5,i); s=U(s,vec2(max(abs(p.y-y)-.036,abs(d-.012)-.016),BRASS)); s=U(s,vec2(length(vec3((fract(a*1.9)-.5)*.16,p.y-y,max(d-.028,0.)))-.022,RUST)); }
  // sapato de ferro em lâminas
  float b=shoe(p,an+vec3(0,.02,0),1.06)-.012*fract(p.z*9.)*step(.05,p.z); s=U(s,vec2(b*.85,IRON)); s=U(s,vec2(cone(p,an+vec3(.14,-.24,.40),an+vec3(.21,-.28,.60),.060,.006),RUST));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Sereia do fundo, onde a única luz é a isca que ela carrega na testa. */
export const sereia = {
  nape: [.28, 'SLICK'], cap: 'SCALE',
  colors: { A: '#5f7470', B: '#40565a', C: '#2f5560', E: '#b8ffe0' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.10); vec3 q=ab(p); float d=visage(p,q); d=smin(d,ell(p-vec3(0,.62,.10),vec3(.235,.20,.24)),.10); d=smax(d,-ell(q-vec3(.165,.970,.44),vec3(.122,.100,.13)),.05); vec2 s=vec2(d,SLICK); if(noise(p*3.1+4.)>.58) s.y=FLESH2;
  // guelras e boca rasgada cheia de agulhas
  for(float i=0.;i<3.;i++) if(p.z<.30) s.x+=carve(vec2(p.z,p.y),vec2(.16-.075*i,.72-.02*i),vec2(.10-.075*i,.50),.016,.034)*step(.12,q.x);
  float my=p.y-.625-.75*q.x*q.x; float mo=max(ell(vec3(p.x,my,p.z-.34),vec3(.205,.042,.24)),-p.z); s=dig(s,mo,.012,GORE); for(float i=0.;i<11.;i++){ float u=(i-5.)/5., r=h11(i*3.3+2.), x=.180*u, y=.625+.75*x*x, z=.365-1.5*x*x; s=U(s,vec2(cone(p,vec3(x,y+.040,z),vec3(x+.012*(r-.5),y-.045-.045*r,z+.035),.0115,.0015),BONE)); x+=.017; s=U(s,vec2(cone(p,vec3(x,y-.040,z-.01),vec3(x,y+.040+.045*r,z+.030),.0110,.0015),BONE)); }
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=p-vec3(.165*k,.965,.290); s=U(s,vec2(sph(e,.106),uShut>.5?SLICK:GLASS)); }
  // isca luminosa
  float li=smin(cone(p,vec3(0,1.40,.24),vec3(.03,1.92,.36),.030,.018),cone(p,vec3(.03,1.92,.36),vec3(.10,1.98,.66),.018,.012),.03); li=smin(li,cone(p,vec3(.10,1.98,.66),vec3(.13,1.76,.74),.012,.012),.02); s=SU(s,vec2(li,SLICK),.04); s=U(s,vec2(sph(p-vec3(.13,1.70,.745),.070),GLOW)); for(float i=0.;i<4.;i++) s=U(s,vec2(cone(p,vec3(.13,1.65,.745),vec3(.07+.04*i,1.50-.03*mod(i,2.),.74),.010,.003),SLICK));
  // barbatana no lugar das orelhas e crista
  { vec3 f=q-vec3(.34,.95,-.05); float a=atan(f.y,f.x+.08), r=length(vec2(f.x+.08,f.y)); float fi=max(abs(f.z+.45*f.x+.012*sin(a*18.))-.010,max(r-.36-.05*sin(a*9.),abs(a)-1.05)); s=U(s,vec2(fi*.7,SLICK)); float ry=max(length(vec2((fract(a*2.9)-.5)/2.9*r,f.z+.45*f.x))-.014,max(r-.39,abs(a)-1.08)); s=U(s,vec2(ry*.7,BONE)); }
  // cabelo como algas, molhado
  float hc=ell(p-vec3(0,1.10,-.13),vec3(.400,.465,.450)); hc=max(hc,dot(p-vec3(0,1.40,.14),vec3(0,-.50,.87))); hc=max(hc,.50+.2*noise(p*vec3(12.,1.,12.))-p.y); s=U(s,vec2(hc*.85,RAVEN)); for(float i=0.;i<16.;i++){ float r=h11(i*2.3+5.), h=h11(i*4.7+1.), k=mod(i,2.)<.5?-1.:1., t=floor(i*.5)/7.; vec3 A=vec3(k*(.05+.30*t),1.56-.30*t*t,.11-.36*t), B=vec3(k*(.38+.07*t),1.05+.06*r,.12-.32*t), C=vec3(k*(.42+.08*r),.50+.10*h,.08-.26*t), D=C+vec3(k*.14*(h-.3),-.42-.36*h,.04); s=U(s,vec2(min(cone(p,A,B,.050,.040),min(cone(p,B,C,.040,.034),cone(p,C,D,.034,.006)))*.8+.004*sin(p.y*40.),mod(i,5.)<1.?SCALE:RAVEN)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=femme(p,q,1.10); float an=atan(p.x,p.z); vec2 s=vec2(d,SLICK); if(noise(p*2.4+7.)>.60) s.y=FLESH2;
  // escamas cobrem o busto, as costas e o quadril
  float e=min(p.y-1.62+.10*cos(q.x*9.),1.10-p.y); float hi=p.y-.62+.16*cos(an*2.); float co=min(max(p.y-1.64+.08*cos(q.x*10.),1.10+.10*smoothstep(.0,.2,q.x)*0.-p.y),hi)+.05*(noise(p*8.)-.5); if(p.z<-.02) co=min(co,p.y-1.85); if(co<0.){ s.x-=scales(p,24.,.092,.026)*smoothstep(.0,-.03,co); s.y=SCALE; }
  // rede de pesca presa no corpo, boias de cortiça, anzol
  float nx=an*4.4, ny=p.y*5.6; float ne=min(abs(fract(nx+ny)-.5),abs(fract(nx-ny)-.5))/5.; float dg=p.y-1.05-.55*p.x; float nt=max(length(vec2(ne,d-.034))-.011,abs(dg)-.33); s=U(s,vec2(nt*.7,STRAW)); for(float k=-1.;k<=1.;k+=2.) s=U(s,vec2(length(vec2(dg-.33*k,d-.040))*.85-.020,STRAW)); for(float i=0.;i<3.;i++){ float x=-.28+.24*i, y=.72+.55*x; vec3 c=vec3(x,y,.0); s=U(s,vec2(max(length(p.xy-c.xy)-.060,abs(d-.055)-.040)+step(p.z,0.),WOOD)); }
  { vec3 g=p-vec3(.26,1.10,.42); g.xy*=rot(.4); s=U(s,vec2(min(cone(g,vec3(.05,.17,-.06),vec3(.05,-.02,.0),.010,.010),max(length(vec2(length(g.xy)-.050,g.z))-.010,g.y)),RUST)); }
  // conchas, cracas e barbatana nas costas
  for(float i=0.;i<9.;i++){ float r=h11(i*2.9+4.), h=h11(i*5.3+1.); vec2 c=vec2(-.34+.20*r,1.86-.05*i-.03*h)+vec2(.70*step(4.5,i),.10); s=U(s,vec2(max(length(p.xy-c)-.040-.014*h,abs(d-.014)-.022)+step(p.z,-.05),BONE)); if(length(p.xy-c)<.018&&s.y==BONE) s.y=DARK; }
  float fb=max(max(abs(p.x+.012*sin(p.y*16.))-.012,-p.z-.62+.10*sin(p.y*9.)+.30*abs(p.y-1.05)),max(p.z+.10,abs(p.y-1.05)-.72)); s=U(s,vec2(fb*.7,SLICK));
  // cinto de corda e retalhos de alga no quadril
  s=U(s,vec2((length(vec2(d-.034,p.y-.36-.04*sin(an*2.)))-.030-.006*sin(an*42.+p.y*60.))*.8,STRAW)); float n=15./6.28318, f=(fract(an*n)-.5)/n, id=floor(an*n), sk=cone(p*vec3(1.,1.,1.10),vec3(0,.36,-.03),vec3(0,-.60,-.02),.42,.55)+.018*sin(p.y*16.+id*2.); float le=-.30-.14*h11(id+20.); s=U(s,vec2(max(max(abs(sk)-.012,abs(f)*.50-.078*smoothstep(le-.02,le+.35,p.y)-.012),max(p.y-.36,le-p.y))*.65,mod(id,3.)<1.?WOOL:SCALE));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.120,.102); vec2 s=vec2(d,SLICK); vec3 c=mix(vec3(0),el,clamp(p.y/el.y,0.,1.)); if(p.y<el.y) c=mix(el,wr,clamp((p.y-el.y)/(wr.y-el.y),0.,1.)); if(p.y>-.80+.05*noise(p*8.)||(p.y<-1.30&&p.y>-1.80)){ s.x-=scales(p-vec3(c.x,0,c.z),12.,.085,.020); s.y=SCALE; }
  // barbatana do cotovelo ao punho
  { float t=clamp((p.y-el.y-.10)/(wr.y-el.y-.10),0.,1.); vec3 b=mix(el,wr,t); float w=(.32*sin(pow(t,.7)*3.14)+.05)*(1.+.12*sin(p.y*30.)); vec3 g=p-b; float fi=max(max(abs(g.x-.35*-g.z*.3+.010*sin(p.y*22.))-.010,-g.z-w),max(g.z,max(p.y-el.y-.08,wr.y+.10-p.y))); s=U(s,vec2(fi*.6,SLICK)); float ry=max(max(length(vec2((fract(p.y*8.+g.z*1.2)-.5)/8.,g.x-.35*-g.z*.3))-.012,-g.z-w-.03),max(g.z,max(p.y-el.y-.06,wr.y+.12-p.y))); s=U(s,vec2(ry*.6,BONE)); }
  // mão com membrana entre os dedos
  vec3 w=p-wr-vec3(0,-.03,.02); s=SU(s,hand(w,1.20,.044,.22,SLICK,4.),.04); float me=max(max(abs(w.z-.05-.09*smoothstep(-.40,-.75,w.y)+.10*smoothstep(-.8,-1.1,w.y))-.007,abs(w.x-.02)-.16-.30*max(-w.y-.40,0.)),max(w.y+.34,-(w.y+.80+.10*sin(w.x*32.)))); s=U(s,vec2(me*.7,FLESH2));
  s=U(s,vec2((length(vec2(d-.018,p.y+2.00))-.020-.005*sin(atan(p.x-.2,p.z-.1)*24.))*.8,STRAW));
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.08), an=vec3(.08,-2.14,-.02); float d=legBase(p,kn,an,.240,.150); vec3 c=mix(vec3(0),kn,clamp(p.y/kn.y,0.,1.)); if(p.y<kn.y) c=mix(kn,an,clamp((p.y-kn.y)/(an.y-kn.y),0.,1.)); vec2 s=vec2(d-scales(p-vec3(c.x,0,c.z),16.,.098,.024),SCALE);
  // barbatanas na panturrilha e do lado do joelho
  { float t=clamp((p.y+1.20)/(-.86),0.,1.); vec3 g=p-c; float w=.13+.30*sin(pow(t,.8)*3.14)*(1.+.10*sin(p.y*28.)); float fi=max(max(abs(g.x+.012*sin(p.y*20.))-.011,-g.z-w),max(g.z,max(p.y+1.20,-2.06-p.y))); s=U(s,vec2(fi*.6,SLICK)); float ry=max(max(length(vec2((fract(p.y*7.+g.z*1.3)-.5)/7.,g.x))-.013,-g.z-w-.03),max(g.z,max(p.y+1.22,-2.04-p.y))); s=U(s,vec2(ry*.6,BONE)); }
  // pé aberto em nadadeira
  s=SU(s,vec2(cone(p,an+vec3(0,.08,0),an+vec3(.02,-.18,.04),.090,.110),SCALE),.05); vec3 f=p-an-vec3(.02,-.24,.0); f.xz*=rot(.32); float ra=length(f.xz+vec2(0,.05)), fa=atan(f.x,f.z+.05); float ft=max(abs(f.y+.10*0.+.18*(ra-.1)-.02-.010*sin(fa*22.))-.030*smoothstep(.62,.1,ra)-.010,max(ra-.60-.05*cos(fa*11.),abs(fa)-.62)); s=SU(s,vec2(ft*.7,SLICK),.05); float fr=max(length(vec2((fract(fa*3.4)-.5)/3.4*ra,f.y+.18*(ra-.1)-.035))-.018,max(ra-.62,abs(fa)-.66)); s=U(s,vec2(fr*.7,BONE));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};
