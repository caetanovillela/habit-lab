export const remendo = {
  nape: [.04, 'FLESH'],
  colors: { A: '#87856a', B: '#7a5248', C: '#4d4636' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.34); p.xy*=rot(-.05); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.14,-.08),vec3(.50,.52,.58));
  d=smin(d,ell(p-vec3(0,.70,.12),vec3(.34,.44,.40)),.16);
  d=smin(d,cone(q,vec3(.31,.52,.08),vec3(.10,.17,.40),.10,.115),.10);
  d=smin(d,ell(q-vec3(.31,.80,.30),vec3(.13,.075,.17)),.07);
  d=smin(d,cone(q,vec3(.07,1.02,.47),vec3(.33,1.045,.33),.062,.055),.07);
  d=smax(d,-sph(q-vec3(.60,1.05,.25),.20),.12);
  d=smax(d,-ell(q-vec3(.42,.53,.34),vec3(.13,.21,.20)),.13);
  d=smax(d,-ell(q-vec3(.20,.90,.52),vec3(.145,.125,.17)),.06);
  d=smin(d,cone(p,vec3(0,.98,.49),vec3(.01,.77,.60),.045,.055),.05);
  d=smax(d,-ell(q-vec3(.035,.70,.60),vec3(.030,.055,.09)),.025);
  d=smax(d,-ell(p-vec3(.0,.42,.52),vec3(.25,.125,.24)),.05);
  d=smin(d,ell(q-vec3(.50,.88,-.04),vec3(.05,.15,.10)),.04);
  if(p.z>0.){ d+=carve(q.xy,vec2(.10,1.16),vec2(.30,1.19),.02,.018)+carve(q.xy,vec2(.06,1.25),vec2(.30,1.29),.02,.015)+carve(q.xy,vec2(.12,.77),vec2(.28,.72),.022,.022)+carve(q.xy,vec2(.14,.72),vec2(.27,.50),.02,.018)
    +carve(q.xy,vec2(.27,.53),vec2(.29,.30),.016,.014); for(float i=0.;i<4.;i++) d+=carve(q.xy,vec2(.04+.055*i,.565),vec2(.05+.06*i,.63),.013,.013)+carve(q.xy,vec2(.04+.05*i,.27),vec2(.03+.045*i,.20),.013,.013); }
  vec2 s=vec2(d,FLESH); if(p.x<-.10+.16*(noise(p*5.)-.5)&&p.y<.90+.14*(noise(p*6.+3.)-.5)) s.y=FLESH2;
  // olho direito saltado; esquerdo costurado
  vec3 e=vec3(.19,.90,.42); s=U(s,vec2(smax(sph(p-e,.158),-(sph(p-e-vec3(0,.02,.05),.148)),.02),FLESH));
  float lid=max(sph(p-e,.153),-(abs(p.y-.895)-.066)); s=SU(s,vec2(lid,FLESH),.03);
  eyeAt(p,e,.135,vec3(-.25,-.05,1),vec3(.30,.28,.16),0.); s=U(s,vec2(sph(p-e,.135),EYE));
  s=SU(s,vec2(ell(p-vec3(-.19,.90,.405),vec3(.135,.10,.10)),FLESH2),.05);
  s=sutured(s,p,vec2(-.33,.905),vec2(-.06,.88),.017,6.,.2);
  s=sutured(s,p,vec2(-.40,1.36),vec2(.36,1.30),.022,11.,0.);
  s=sutured(s,p,vec2(-.10,.86),vec2(-.27,.20),.014,7.,.1);
  // gengiva e dentes à mostra
  s=U(s,vec2(ell(p-vec3(0,.42,.34),vec3(.235,.115,.15)),GORE));
  s=U(s,vec2(teeth(p,vec3(0,.515,.505),.21,.062,1.5,.10,.033,-1.,2.),BONE));
  s=U(s,vec2(teeth(p,vec3(.01,.325,.49),.19,.058,1.5,.095,.031,1.,7.),BONE));
  // fios de cabelo
  for(float i=0.;i<9.;i++){ float r=h11(i*3.7+1.), a=-1.5+i*.40; vec3 A=vec3(sin(a)*.40,1.52-.12*abs(sin(a)),cos(a)*.10-.05), B=A+vec3(sin(a)*.20+.04*(r-.5),-.42-.30*r,.12*cos(a)), C=B+vec3(.05*(r-.5),-.35*r-.12,.02);
    float k=min(cone(p,A,B,.012,.009),cone(p,B,C,.009,.003)); s=U(s,vec2(k,THREAD)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 o=ab(p); p.xz*=rot(.10); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.32,-.02),vec3(.66,.72,.42));
  d=smin(d,cone(q,vec3(.12,1.86,.16),vec3(.80,1.80,.0),.085,.10),.10);
  d=smin(d,cone(q,vec3(.08,2.02,-.12),vec3(.66,1.84,-.08),.20,.13),.14);
  d=shoulder(d,o,1.,.183);
  d=smin(d,ell(q-vec3(.30,1.58,.27),vec3(.27,.14,.11)),.12); d=smin(d,throat(p,CUT,1.),.14);
  d=smin(d,ell(p-vec3(0,.52,-.05),vec3(.36,.56,.24)),.20);
  d=smin(d,ell(p-vec3(0,.06,-.02),vec3(.50,.27,.31)),.16);
  d=smin(d,cone(q,vec3(.42,.36,.10),vec3(.20,.10,.28),.075,.06),.09);
  d=smax(d,-ell(p-vec3(0,.70,.42),vec3(.27,.33,.20)),.20);
  d=smax(d,-ell(q-vec3(.34,1.96,.20),vec3(.20,.07,.12)),.08);
  // costelas sob a pele
  float ry=p.y+.42*q.x*q.x-.10*q.x, rm=smoothstep(.78,.95,p.y)*smoothstep(1.58,1.40,p.y)*smoothstep(.05,.14,q.x)*smoothstep(-.25,.05,p.z);
  d-=.030*rm*pow(.5+.5*cos(ry*41.),1.6)-.012*rm;
  if(p.z>0.){ d+=carve(p.xy,vec2(0,1.60),vec2(0,1.05),.030,.028)+carve(q.xy,vec2(.03,.98),vec2(.42,.66),.045,.035)+carve(p.xy,vec2(0,.90),vec2(0,.32),.022,.020)+carve(q.xy,vec2(.02,.60),vec2(.20,.57),.018,.013); d+=.04*exp(-pow(length(p.xy-vec2(.01,.42))/.032,2.)); }
  vec2 s=vec2(d,FLESH); if(noise(p*1.9+vec3(4,0,0))>.66&&p.x>.0) s.y=FLESH2;
  // ferida aberta com costelas
  vec3 w=p-vec3(.34,1.20,.36); float hole=ell(w,vec3(.21,.25,.20))+.05*(noise(p*11.)-.5); float skin=s.x; s.x=smax(s.x,-hole,.03); if(-hole>skin-.02&&s.x<.05) s.y=GORE; s.x-=.02*exp(-pow(hole/.03,2.));
  for(float i=0.;i<3.;i++){ vec3 r=p-vec3(0,1.33-.135*i,-.02); r.y+=.22*r.x; float k=length(vec2(length(r.xz*vec2(.86,1.26))-.52,r.y))-.034; if(p.x>.1&&p.x<.62&&p.z>0.) s=U(s,vec2(max(k,hole-.03),BONE)); }
  // autópsia em Y
  s=sutured(s,p,vec2(-.52,1.76),vec2(-.02,1.46),.020,9.,.0);
  s=sutured(s,p,vec2(.52,1.76),vec2(.02,1.46),.020,9.,.0);
  s=sutured(s,p,vec2(.0,1.46),vec2(-.01,.42),.024,15.,.0);
  // trapo
  float hip=ell(p-vec3(0,.02,-.02),vec3(.53,.34,.34)); float r=max(rag(hip,p,-.30,.30,.02),p.y-.17-.05*noise(p*6.));
  s=U(s,vec2(r,CLOTH)); s=U(s,vec2(length(vec2(length(p.xz*vec2(1.,1.42))-.535,p.y-.17-.05*sin(p.x*3.)))-.026,STRAW));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.12,-.06), wr=vec3(.20,-2.10,.14);
  vec2 s=vec2(armBase(p,el,wr,.140,.125),FLESH); if(p.y<-1.42+.05*sin(p.x*20.)) s.y=FLESH2;
  s=SU(s,hand(p-wr-vec3(0,-.04,.02),1.05,.052,.10,FLESH2,3.),.05);
  float ring=abs(p.y+1.42-.05*sin(p.x*20.)); if(p.z>-.1){ s.x+=.03*exp(-ring*ring/.0006); if(ring<.012&&s.x<.03) s.y=GORE; }
  for(float i=0.;i<7.;i++){ float x=wr.x-.17+i*.052; vec2 q=p.xy-vec2(x,-1.42+.05*sin(x*20.)); q.x+=q.y*(.3*h11(i)-.15); float th=max(abs(q.x)-.010,abs(q.y)-.055-.02*h11(i+4.)); if(p.z>0.&&th<.012){ float e=smoothstep(.012,-.004,th); s.x-=e*.032; if(e>.35) s.y=THREAD; } }
  s=sutured(s,p,vec2(.02,-.50),vec2(.14,-.90),.016,6.,.0);
  s=sutured(s,p,vec2(.0,-2.36),vec2(.12,-2.52),.012,4.,.0);
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.09,-1.14,.08), an=vec3(.10,-2.20,-.04);
  vec2 s=vec2(legBase(p,kn,an,.235,.165),FLESH); if(p.y>-.86+.06*sin(p.x*13.)) s.y=FLESH2;
  s=SU(s,foot(p-an,.095,.04,FLESH,5.),.05);
  // canela aberta até o osso
  vec3 w=p-vec3(.06,-1.62,.17); float hole=ell(w,vec3(.075,.24,.12))+.03*(noise(p*14.)-.5), skin=s.x; s.x=smax(s.x,-hole,.02); if(-hole>skin-.02&&s.x<.05) s.y=GORE; s.x-=.014*exp(-pow(hole/.02,2.));
  s=U(s,vec2(cone(p,vec3(.075,-1.3,.10),vec3(.07,-1.95,.09),.045,.04),BONE));
  s=sutured(s,p,vec2(-.10,-.30),vec2(.05,-.84),.018,7.,.0);
  // calça em trapos
  float th=cone(p,vec3(0,.10,0),kn,.29,.215); s=U(s,vec2(max(rag(th,p,-.92,.42,.02),p.y-.12),CLOTH));
  return s;
}`,
};

/** Enxerto: gente que virou árvore, ou o contrário. */
export const planta = {
  nape: [.08, 'WOOD'], cap: 'WOOD',
  colors: { A: '#6b6048', B: '#5f4238', C: '#3f3a2a' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(-.24); p.xy*=rot(.06); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.02,-.06),vec3(.40,.56,.44));
  d=smin(d,ell(p-vec3(0,.56,.10),vec3(.27,.44,.32)),.14);
  d=smin(d,cone(q,vec3(.05,1.10,.38),vec3(.32,1.18,.22),.07,.06),.08);
  d=smin(d,cone(p,vec3(0,1.06,.40),vec3(.02,.80,.47),.05,.06),.06);
  for(float i=0.;i<6.;i++){ float a=-1.7+i*.62; d=smin(d,cone(p,vec3(sin(a)*.20,.62,cos(a)*.20-.05),vec3(sin(a+.7)*.17,CUT+.10,cos(a+.7)*.17-.08),.055,.05),.05); }
  d-=.035*ridge(vec3(p.x*5.+sin(p.y*4.),p.y*1.1,p.z*5.))-.012;
  vec2 s=vec2(d,WOOD); if(noise(p*2.7+vec3(1,5,0))>.60&&p.z>0.) s.y=FLESH2;
  s=dig(s,ell(q-vec3(.165,.965,.44),vec3(.105,.125,.24)),.05,DARK);
  s=dig(s,ell(p-vec3(.02,.50,.46),vec3(.125,.235,.28)),.05,DARK);
  vec3 e=vec3(.165,.96,.27); eyeAt(p,e,.085,vec3(-.2,.05,1),vec3(.42,.30,.08),0.); s=U(s,vec2(sph(p-e,.085),EYE));
  s=U(s,vec2(teeth(p,vec3(.02,.70,.36),.12,.062,1.,.10,.026,-1.,4.),BONE));
  s=U(s,vec2(teeth(p,vec3(.02,.30,.34),.12,.062,1.,.09,.026,1.,9.),BONE));
  // galhos no lugar do cabelo
  for(float i=0.;i<7.;i++){ float r=h11(i*2.7+3.), a=-1.25+i*.42; vec3 A=vec3(sin(a)*.30,1.30+.18*cos(a),-.05), B=A+vec3(sin(a)*.26,.26+.20*r,.10*(r-.5)), C=B+vec3(sin(a)*.30+.22*(r-.5),.22+.26*r,-.05), D=B+vec3(-.10+.35*(r-.5),.32,.08);
    float k=smin(cone(p,A,B,.055,.034),cone(p,B,C,.034,.007),.02); k=min(k,cone(p,B,D,.026,.005)); k=min(k,cone(p,mix(A,B,.5),mix(A,B,.5)+vec3(.10*sign(a+.01),.02,.06),.02,.003)); s=SU(s,vec2(k,WOOD),.04); }
  s=U(s,vec2(strands(p,vec3(-.26,.40,.20),vec3(.26,.40,.20),6.,.52,.013,2.),WOOD));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.34,-.04),vec3(.58,.66,.38));
  d=smin(d,cone(q,vec3(.10,1.86,-.02),vec3(.76,1.76,0),.17,.14),.12);
  d=smin(d,cone(p,vec3(0,.95,-.05),vec3(.03,.35,-.03),.36,.25),.18);
  d=smin(d,ell(p-vec3(0,.05,-.02),vec3(.44,.28,.28)),.16);
  for(float i=0.;i<5.;i++){ float a=-1.4+i*.7; d=smin(d,cone(p,vec3(sin(a)*.46,1.75,cos(a)*.26),vec3(sin(a+.9)*.30,.10,cos(a+.9)*.22),.075,.07),.06); }
  // pescoço: tronco de árvore com raízes que descem para os ombros
  d=smin(d,cone(p,vec3(0,1.84,-.08),vec3(0,CUT+.05,0),.19,.165),.10); for(float i=0.;i<5.;i++){ float a=-2.2+i*1.1; vec3 J=vec3(sin(a+.6)*.155,CUT-.30,cos(a+.6)*.155-.03); d=smin(d,cone(p,vec3(sin(a)*.38,1.82,cos(a)*.22-.06),J,.080,.050),.06); d=smin(d,cone(p,J,vec3(sin(a+1.2)*.145,CUT+.04,cos(a+1.2)*.145),.050,.040),.04); }
  d=shoulder(d,q,.96,.178); d=smin(d,cone(q,vec3(.80,1.72,.02),vec3(.99,2.08,.0),.07,.012),.07); d=smin(d,cone(q,vec3(.88,1.70,.02),vec3(1.10,1.86,.03),.036,.004),.03);
  d-=.04*ridge(vec3(p.x*4.+sin(p.y*3.),p.y*.9,p.z*4.))-.014;
  vec2 s=vec2(d,WOOD); if(noise(p*1.8+vec3(7,2,0))>.62) s.y=FLESH2;
  s=dig(s,ell(p-vec3(0,1.24,.42),vec3(.29,.42,.36)),.06,DARK);
  float hr=ell(p-vec3(.03,1.24,.20),vec3(.155,.20,.14)); hr=smin(hr,cone(p,vec3(.05,1.38,.22),vec3(-.03,1.62,.16),.055,.04),.05); hr=smin(hr,cone(p,vec3(.09,1.34,.24),vec3(.22,1.56,.14),.04,.03),.04); s=U(s,vec2(hr-.012*ridge(p*8.),GORE));
  for(float i=0.;i<5.;i++){ vec3 r=p-vec3(0,.96+.145*i,-.04); r.y+=.045*sin(r.x*9.+i*2.); float k=length(vec2(length(r.xz*vec2(.95,1.30))-.55,r.y))-.030-.012*noise(p*9.); if(p.z>0.) s=SU(s,vec2(k,WOOD),.03); }
  s=SU(s,vec2(strands(p,vec3(-.42,.02,.16),vec3(.42,.02,.16),9.,.62,.034,5.),WOOD),.04);
  for(float i=0.;i<6.;i++){ float r=h11(i+2.); vec3 A=vec3((r-.5)*.9,.45+i*.22,.24); s=U(s,vec2(cone(p,A,A+vec3((r-.5)*.24,.05,.20),.028,.002),CLAW)); }
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.24,-1.08,-.06), wr=vec3(.14,-2.10,.14);
  float d=cone(p,vec3(-.10,.02,0),el,.17,.095); d=smin(d,sph(p-el,.13),.06); d=smin(d,cone(p,el,wr,.115,.075),.05);
  vec3 ax=p.y>el.y?mix(vec3(0),el,clamp(p.y/el.y,0.,1.)):mix(el,wr,clamp((p.y-el.y)/(wr.y-el.y),0.,1.));
  float t=p.y*6.5; d=smin(d,(length(p-ax-vec3(cos(t),0,sin(t))*.105)-.045)*.7,.03); d=smin(d,(length(p-ax-vec3(cos(t+2.6),0,sin(t+2.6))*.095)-.03)*.7,.03);
  d=smin(d,cone(p,el,el+vec3(.26,.20,-.02),.06,.008),.05); 
  d-=.025*ridge(vec3(p.x*8.,p.y*1.6,p.z*8.))-.008;
  vec2 s=vec2(d,WOOD); if(noise(p*2.6+vec3(3,0,2))>.60) s.y=FLESH2;
  s=SU(s,hand(p-wr-vec3(0,-.02,.02),1.35,.050,.18,WOOD,6.),.06);
  for(float i=0.;i<6.;i++){ float r=h11(i*2.+1.); vec3 A=mix(i<3.?vec3(0):el,i<3.?el:wr,.25+.25*mod(i,3.)); s=U(s,vec2(cone(p,A,A+vec3(.24*(r>.5?1.:-1.),.06,.12),.03,.002),CLAW)); }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.10,-1.08,.10), an=vec3(.06,-2.14,-.02);
  float d=cone(p,vec3(0,.05,0),kn,.24,.14); d=smin(d,sph(p-kn,.17),.07); d=smin(d,cone(p,kn,an,.14,.12),.06);
  vec3 ax=p.y>kn.y?mix(vec3(0),kn,clamp(p.y/kn.y,0.,1.)):mix(kn,an,clamp((p.y-kn.y)/(an.y-kn.y),0.,1.));
  float t=p.y*5.; d=smin(d,(length(p-ax-vec3(cos(t),0,sin(t))*.14)-.055)*.7,.04); d=smin(d,(length(p-ax-vec3(cos(t+3.),0,sin(t+3.))*.13)-.045)*.7,.04);
  for(float i=0.;i<7.;i++){ float a=-1.5+i*.55, r=h11(i+4.); vec3 M=an+vec3(sin(a)*.20,-.20,cos(a)*.18), E=an+vec3(sin(a)*(.40+.18*r),-.33,cos(a)*(.36+.1*r)); d=smin(d,smin(cone(p,an,M,.08,.065),cone(p,M,E,.065,.018),.03),.05); }
  d-=.03*ridge(vec3(p.x*6.,p.y*1.2,p.z*6.))-.01;
  vec2 s=vec2(max(d,-(p.y+2.50)),WOOD); if(noise(p*2.2+vec3(3,1,8))>.60) s.y=FLESH2;
  s=dig(s,ell(p-vec3(.10,-1.62,.20),vec3(.07,.18,.12)),.03,GORE);
  s=U(s,vec2(cone(p,kn+vec3(.05,.02,.10),kn+vec3(.16,.10,.36),.045,.003),CLAW));
  return s;
}`,
};

/** Afogado: semanas debaixo d'água. */
export const brejo = {
  nape: [.06, 'FLESH'],
  colors: { A: '#6f7d6c', B: '#566a6e', C: '#2f372c' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.20); p.xy*=rot(.10); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.06,-.08),vec3(.48,.50,.52));
  d=smin(d,ell(q-vec3(.24,.62,.12),vec3(.27,.30,.32)),.16);
  d=smin(d,ell(p-vec3(0,.34,.10),vec3(.40,.24,.34)),.16);
  d=smin(d,ell(p-vec3(0,.78,.42),vec3(.085,.12,.10)),.07);
  d=smax(d,-ell(q-vec3(.03,.75,.52),vec3(.022,.03,.06)),.015);
  float lip=torus((p-vec3(0,.42,.36))*vec3(1.,.80,1.),.185,.050); d=smin(d,lip,.05);
  if(p.z>0.){ d+=carve(q.xy,vec2(.10,.86),vec2(.34,.74),.03,.03)+carve(q.xy,vec2(.12,.62),vec2(.26,.34),.03,.03)+carve(q.xy,vec2(.04,1.24),vec2(.30,1.26),.03,.02)+carve(q.xy,vec2(0,.24),vec2(.32,.30),.03,.035); }
  vec2 s=vec2(d,FLESH); if(noise(p*2.1+2.)>.58) s.y=FLESH2;
  s=dig(s,ell(p-vec3(0,.42,.48),vec3(.155,.215,.34)),.03,DARK);
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.20*k,.96,.36); s=SU(s,vec2(smax(sph(p-e,.165),-(sph(p-e-vec3(0,-.02,.07),.150)),.02),FLESH2),.04); eyeAt(p,e,.140,vec3(.28*k,.22,1),vec3(.5),1.); s=U(s,vec2(sph(p-e,.140),EYE)); }
  s=U(s,vec2(teeth(p,vec3(0,.615,.42),.13,.048,1.,.065,.022,-1.,3.),BONE)); s=U(s,vec2(teeth(p,vec3(0,.235,.40),.11,.048,1.,.055,.020,1.,6.),BONE));
  // algas saindo da boca e cabelo molhado
  s=U(s,vec2(strands(p,vec3(-.10,.27,.50),vec3(.08,.25,.50),4.,.62,.024,8.),SLIME));
  for(float i=0.;i<15.;i++){ float r=h11(i*3.3+2.), a=-1.75+i*.25; vec3 A=vec3(sin(a)*.24,1.53-.06*abs(a),cos(a)*.26-.10), B=vec3(sin(a)*.50,1.12-.12*r,cos(a)*.44-.10), C=vec3(sin(a)*(.52+.05*r),.62-.40*r,cos(a)*.40-.06); if(abs(a)<.62){ B=vec3(sin(a)*.55+.03,1.08,.47+.03*cos(a*3.)); C=vec3(sin(a)*.60+.05*(r-.5),.62-.45*r,.50); } s=U(s,vec2(min(cone(p,A,B,.026,.022),cone(p,B,C,.022,.005)),THREAD)); }
  for(float i=0.;i<6.;i++){ float r=h11(i*5.+1.), g=h11(i*2.3+7.); vec3 c=vec3(-.36+.13*r,1.24-.26*g,.20+.14*r), n=normalize(c-vec3(0,1.0,-.1)); float k=cone(p,c,c+n*.09,.062,.034); k=max(k,-cone(p,c+n*.05,c+n*.16,.012,.04)); s=U(s,vec2(k,BONE)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.38,-.04),vec3(.66,.58,.42));
  d=smin(d,cone(q,vec3(.10,1.90,-.06),vec3(.76,1.74,-.02),.19,.16),.14);
  d=shoulder(d,q,1.10,.183); d=smin(d,ell(q-vec3(.30,1.30,.28),vec3(.27,.22,.17)),.10);
  d=smin(d,ell(p-vec3(.03,.62,.10),vec3(.66,.58,.52)),.14); d=smin(d,throat(p,CUT,1.2),.14); d=smin(d,ell(p-vec3(0,mix(1.95,CUT,.50),-.02),vec3(.30,.11,.28)),.07);
  d=smin(d,ell(p-vec3(0,.04,-.04),vec3(.52,.30,.36)),.16);
  if(p.z>0.){ d+=carve(q.xy,vec2(.04,1.08),vec2(.50,1.16),.035,.05)+carve(p.xy,vec2(-.52,.22),vec2(.54,.20),.04,.05)+.10*exp(-pow(length(p.xy-vec2(.03,.56))/.045,2.)); for(float i=0.;i<5.;i++) d+=carve(q.xy,vec2(.40+.03*i,.38+.12*i),vec2(.56+.02*i,.50+.12*i),.014,.012); }
  vec2 s=vec2(d,FLESH); if(noise(p*1.5+vec3(2,9,0))>.56) s.y=FLESH2;
  vec2 g=p.xy-vec2(-.24,.70); s=dig(s,ell(p-vec3(-.24,.72,.56),vec3(.055+.02*sin(p.y*20.),.30,.16)),.025,GORE);
  s=U(s,vec2(strands(p,vec3(-.27,.70,.60),vec3(-.20,.52,.62),4.,.55,.030,4.),SLIME));
  // corda e corrente que o prenderam ao fundo
  for(float i=0.;i<3.;i++){ vec3 r=p-vec3(.0,1.02+.075*i,.02); r.y+=.10*r.x; float a=atan(r.x,r.z); s=U(s,vec2(length(vec2(length(r.xz*vec2(.92,1.12))-.565-.03*sin(a*2.+i),r.y))-.034-.006*sin(a*60.+r.y*90.),STRAW)); }
  s=U(s,vec2(chain(p,vec3(-.62,1.70,.24),vec3(.40,.30,.66),13.,.050),RUST));
  for(float i=0.;i<9.;i++){ float r=h11(i*5.+3.), h=h11(i*2.3+9.); vec3 c=vec3(.34+.26*r,1.56-.34*h,.30-.16*r), n=normalize(c-vec3(.1,1.3,-.2)); float k=cone(p,c,c+n*.09,.07,.036); k=max(k,-cone(p,c+n*.05,c+n*.16,.014,.045)); s=U(s,vec2(k,BONE)); }
  float hip=ell(p-vec3(0,.02,-.03),vec3(.55,.33,.39)); s=U(s,vec2(max(rag(hip,p,-.36,.26,.02),p.y-.14),CLOTH));
  s=U(s,vec2(strands(p,vec3(-.46,.10,.32),vec3(.46,.10,.32),8.,.60,.020,9.),SLIME));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.18,-1.02,-.04), wr=vec3(.20,-1.96,.12);
  float d=armBase(p,el,wr,.205,.185); d=smin(d,ell(p-vec3(.10,-1.36,.03),vec3(.22,.34,.21)),.08);
  if(p.z>0.) d+=carve(p.xy,vec2(.04,-1.02),vec2(.34,-1.05),.03,.03)+carve(p.xy,vec2(.06,-1.82),vec2(.32,-1.80),.03,.03);
  vec2 s=vec2(d,FLESH); if(noise(p*2.+vec3(5,1,0))>.55) s.y=FLESH2;
  vec3 h=p-wr-vec3(0,-.03,.02); s=SU(s,hand(h,.95,.064,.09,FLESH2,4.),.05);
  float web=ell(h-vec3(.02,-.55,.07),vec3(.21,.24,.022)); web=max(web,-(h.y+.70+.35*pow(abs(sin((h.x-.03)*28.)),2.))); s=SU(s,vec2(web,FLESH2),.03);
  s=dig(s,ell(p-vec3(.06,-.60,.20),vec3(.045,.17,.10)),.03,GORE);
  s=U(s,vec2(strands(p,vec3(-.06,-.95,.14),vec3(.32,-1.05,.14),5.,.62,.018,3.),SLIME));
  for(float i=0.;i<4.;i++){ float r=h11(i*5.+8.); vec3 c=vec3(.16+.10*r,-.46-.12*i,.17); float k=cone(p,c,c+vec3(.05,.01,.07),.06,.03); k=max(k,-cone(p,c+vec3(.03,0,.04),c+vec3(.08,.01,.12),.012,.04)); s=U(s,vec2(k,BONE)); }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.09,-1.12,.06), an=vec3(.08,-2.18,-.04);
  float d=legBase(p,kn,an,.285,.225); d=smin(d,ell(p-vec3(.09,-1.95,-.02),vec3(.21,.26,.21)),.08);
  if(p.z>0.) d+=carve(p.xy,vec2(-.12,-1.98),vec2(.30,-1.96),.03,.035)+carve(p.xy,vec2(-.12,-1.30),vec2(.30,-1.32),.03,.03);
  vec2 s=vec2(d,FLESH); if(noise(p*1.9+vec3(1,1,6))>.55) s.y=FLESH2;
  s=SU(s,foot(p-an-vec3(0,-.02,0),.13,.05,FLESH2,2.),.06);
  s=U(s,vec2(torusY(p-an-vec3(0,.14,.0),.205,.045),RUST)); s=U(s,vec2(chain(p,an+vec3(.16,.10,.16),an+vec3(.42,-.27,.34),6.,.045),RUST));
  float th=cone(p,vec3(0,.10,0),kn,.335,.27); s=U(s,vec2(max(rag(th,p,-.98,.36,.02),p.y-.12),CLOTH));
  s=U(s,vec2(strands(p,vec3(-.18,-.86,.24),vec3(.30,-.86,.24),6.,.6,.018,6.),SLIME));
  return s;
}`,
};

/** Hospedeiro: o corpo ainda anda, mas quem manda é o fungo. */
export const fungo = {
  nape: [.04, 'FLESH'],
  colors: { A: '#80755f', B: '#8d6b48', C: '#443a2c' },
  head: `
float shelf(vec3 p, vec3 c, float r, float tilt){ p-=c; p.yz*=rot(tilt); float d=ell(p,vec3(r,r*.20,r*.80)); d=smax(d,-ell(p+vec3(0,r*.20,0),vec3(r*.92,r*.18,r*.74)),.02); return d-.012*sin(length(p.xz)*70.)*smoothstep(0.,.02,p.y+.01); }
vec2 body(vec3 p){
  p.xz*=rot(.28); p.xy*=rot(-.12); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.02,-.10),vec3(.44,.48,.50));
  d=smin(d,ell(p-vec3(0,.62,.10),vec3(.30,.42,.36)),.14);
  d=smin(d,cone(q,vec3(.27,.46,.06),vec3(.09,.15,.36),.09,.10),.09);
  d=smax(d,-ell(q-vec3(.38,.50,.32),vec3(.12,.19,.18)),.12);
  if(p.z>0.) d+=carve(q.xy,vec2(.12,.66),vec2(.24,.40),.02,.02);
  vec2 s=vec2(d,FLESH);
  // poros
  float c=cells(p*8.5); float po=smoothstep(.40,.18,c)*smoothstep(.35,.62,noise(p*2.2+4.)); s.x+=po*.045; if(po>.55) s.y=DARK;
  s=dig(s,ell(p-vec3(0,.37,.46),vec3(.19,.15,.26)),.05,GORE);
  s=U(s,vec2(teeth(p,vec3(0,.485,.43),.17,.058,1.4,.09,.030,-1.,2.),BONE)); s=U(s,vec2(teeth(p,vec3(0,.255,.42),.15,.056,1.4,.08,.028,1.,5.),BONE));
  // o rosto abre onde ficavam os olhos
  s=dig(s,ell(p-vec3(.02,1.00,.44),vec3(.30,.17,.24)),.05,GORE);
  float m=shelf(p,vec3(.02,.90,.40),.34,-.35); m=smin(m,shelf(p,vec3(-.12,1.05,.42),.29,-.25),.03); m=smin(m,shelf(p,vec3(.16,1.18,.36),.30,-.15),.03); m=smin(m,shelf(p,vec3(-.06,1.33,.24),.36,-.05),.03); m=smin(m,shelf(p,vec3(.32,1.02,.18),.24,-.2),.03); m=smin(m,shelf(p,vec3(-.40,.86,.10),.18,-.2),.03);
  s=SU(s,vec2(m,FUNGUS),.03);
  for(float i=0.;i<8.;i++){ float r=h11(i*2.9+1.), g=h11(i*4.1+6.), a=-1.1+i*.32; vec3 A=vec3(sin(a)*.24,1.36,cos(a)*.12-.08), B=A+vec3(sin(a)*.12,.20+.22*r,.05*(g-.5)), C=B+vec3(sin(a)*.14+.10*(g-.5),.16+.22*g,.04); float k=smin(cone(p,A,B,.028,.018),cone(p,B,C,.018,.014),.02); k=smin(k,ell(p-C,vec3(.034,.062,.034)),.02); s=SU(s,vec2(k,FUNGUS),.03); }
  s=U(s,vec2(strands(p,vec3(-.24,.80,.52),vec3(.26,.80,.52),7.,.34,.009,3.),SLIME));
  return s;
}`,
  torso: `
float shelf(vec3 p, vec3 c, float r, float tilt, float yaw){ p-=c; p.xz*=rot(yaw); p.yz*=rot(tilt); float d=ell(p,vec3(r,r*.20,r*.80)); d=smax(d,-ell(p+vec3(0,r*.20,0),vec3(r*.92,r*.18,r*.74)),.02); return d-.012*sin(length(p.xz)*60.)*smoothstep(0.,.02,p.y+.01); }
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.34,-.03),vec3(.62,.66,.40));
  d=smin(d,cone(q,vec3(.10,1.98,-.10),vec3(.70,1.80,-.05),.18,.13),.14); d=shoulder(d,q,1.,.183); d=smin(d,throat(p,CUT,1.),.14);
  d=smin(d,ell(p-vec3(.04,.58,-.02),vec3(.42,.54,.30)),.18); d=smin(d,ell(p-vec3(0,.05,-.02),vec3(.48,.27,.31)),.16);
  float ry=p.y+.42*q.x*q.x, rm=smoothstep(.82,.98,p.y)*smoothstep(1.62,1.42,p.y)*smoothstep(.05,.14,q.x)*smoothstep(-.25,.05,p.z); d-=.022*rm*pow(.5+.5*cos(ry*41.),1.6);
  if(p.z>0.) d+=carve(p.xy,vec2(0,1.62),vec2(0,1.0),.03,.028);
  vec2 s=vec2(d,FLESH); if(noise(p*1.7+vec3(2,4,1))>.63) s.y=FLESH2;
  float c=cells(p*7.); float po=smoothstep(.42,.18,c)*smoothstep(.40,.60,noise(p*1.7+vec3(9,3,0))); s.x+=po*.060; if(po>.55) s.y=DARK;
  s=dig(s,ell(p-vec3(-.22,.98,.42),vec3(.22,.34,.24)),.05,GORE);
  float m=shelf(p,vec3(-.24,.80,.32),.24,-.3,.2); m=smin(m,shelf(p,vec3(-.30,.98,.34),.28,-.25,.3),.03); m=smin(m,shelf(p,vec3(-.18,1.14,.36),.24,-.2,.1),.03); m=smin(m,shelf(p,vec3(-.34,1.28,.28),.22,-.15,.4),.03);
  m=min(m,shelf(p,vec3(.60,1.86,.06),.30,-.12,-.3)); m=smin(m,shelf(p,vec3(.74,2.00,-.04),.24,-.05,-.4),.03); m=smin(m,shelf(p,vec3(.50,1.68,.24),.20,-.3,-.3),.03); m=min(m,shelf(p,vec3(.36,.40,.24),.20,-.25,-.5)); m=smin(m,shelf(p,vec3(.42,.26,.20),.17,-.25,-.5),.03);
  m=min(m,shelf(p,vec3(-.19,CUT-.20,.08),.15,-.2,.6)); m=smin(m,shelf(p,vec3(-.17,CUT-.32,.12),.12,-.2,.5),.03);
  s=SU(s,vec2(m,FUNGUS),.03); for(float i=0.;i<4.;i++){ float r=h11(i*2.9+4.); vec3 A=vec3(-.68-.07*i,1.90-.03*i,-.02), B=A+vec3(-.04*(i-1.),.13+.12*r,.03); s=SU(s,vec2(smin(cone(p,A,B,.022,.014),ell(p-B,vec3(.030,.044,.030)),.02),FUNGUS),.03); }
  float hip=ell(p-vec3(0,.02,-.02),vec3(.51,.32,.34)); s=U(s,vec2(max(rag(hip,p,-.34,.30,.02),p.y-.13-.05*noise(p*6.)),CLOTH));
  return s;
}`,
  arm: `
float shelf(vec3 p, vec3 c, float r, float yaw){ p-=c; p.xz*=rot(yaw); p.yz*=rot(-.25); float d=ell(p,vec3(r,r*.20,r*.80)); d=smax(d,-ell(p+vec3(0,r*.20,0),vec3(r*.92,r*.18,r*.74)),.02); return d-.010*sin(length(p.xz)*70.)*smoothstep(0.,.02,p.y+.01); }
vec2 body(vec3 p){
  vec3 el=vec3(.20,-1.10,-.05), wr=vec3(.12,-2.10,.14); vec2 s=vec2(armBase(p,el,wr,.150,.125),FLESH); if(noise(p*2.4+vec3(0,3,5))>.60) s.y=FLESH2;
  float po=smoothstep(.42,.18,cells(p*8.5))*smoothstep(.42,.60,noise(p*2.+vec3(1,1,4))); s.x+=po*.045; if(po>.55) s.y=DARK;
  s=SU(s,hand(p-wr-vec3(0,-.03,.02),1.15,.050,.12,FLESH2,8.),.05);
  float m=shelf(p,vec3(.28,-1.28,.06),.20,-.7); m=smin(m,shelf(p,vec3(.30,-1.44,.10),.24,-.6),.03); m=smin(m,shelf(p,vec3(.24,-1.62,.14),.20,-.5),.03); m=smin(m,shelf(p,vec3(.22,-1.78,.16),.15,-.5),.03); m=min(m,shelf(p,vec3(.16,-.62,.10),.19,-.5)); m=smin(m,shelf(p,vec3(.18,-.76,.10),.15,-.5),.03);
  s=SU(s,vec2(m,FUNGUS),.03);
  return s;
}`,
  leg: `
float shelf(vec3 p, vec3 c, float r, float yaw){ p-=c; p.xz*=rot(yaw); p.yz*=rot(-.25); float d=ell(p,vec3(r,r*.20,r*.80)); d=smax(d,-ell(p+vec3(0,r*.20,0),vec3(r*.92,r*.18,r*.74)),.02); return d-.010*sin(length(p.xz)*70.)*smoothstep(0.,.02,p.y+.01); }
vec2 body(vec3 p){
  vec3 kn=vec3(.10,-1.13,.08), an=vec3(.08,-2.20,-.04); vec2 s=vec2(legBase(p,kn,an,.225,.160),FLESH); if(noise(p*2.+vec3(6,3,5))>.60) s.y=FLESH2;
  float po=smoothstep(.42,.18,cells(p*7.5))*smoothstep(.42,.60,noise(p*1.9+vec3(4,1,4))); s.x+=po*.050; if(po>.55) s.y=DARK;
  s=SU(s,foot(p-an,.09,.05,FLESH,7.),.05);
  float m=shelf(p,vec3(.20,-1.42,.08),.20,-.6); m=smin(m,shelf(p,vec3(.24,-1.58,.08),.24,-.6),.03); m=smin(m,shelf(p,vec3(.22,-1.76,.08),.19,-.6),.03); m=min(m,shelf(p,vec3(-.06,-1.00,.20),.17,.3)); m=smin(m,shelf(p,vec3(-.04,-1.13,.22),.13,.3),.03);
  s=SU(s,vec2(m,FUNGUS),.03);
  float th=cone(p,vec3(0,.10,0),kn,.28,.205); s=U(s,vec2(max(rag(th,p,-.62,.42,.02),p.y-.12),CLOTH));
  return s;
}`,
};

/** Harpia: rosto de gente num corpo de ave de rapina, o cabelo sempre no vento. */
export const harpia = {
  nape: [.34, 'FLESH'], cap: 'PLUME',
  colors: { A: '#a59c90', B: '#7d6a48', C: '#2b2a2e', E: '#ffb040' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.20); p.xy*=rot(-.05); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.05,-.07),vec3(.37,.46,.43)); d=smin(d,ell(p-vec3(0,.74,.12),vec3(.225,.32,.24)),.15); d=smin(d,ell(q-vec3(.195,.86,.24),vec3(.09,.055,.10)),.07); d=smin(d,ell(p-vec3(0,.475,.23),vec3(.085,.07,.09)),.07); d=smax(d,-ell(q-vec3(.235,.67,.32),vec3(.075,.14,.11)),.08);
  d=smin(d,ell(q-vec3(.15,1.085,.32),vec3(.12,.034,.06)),.05); d=smax(d,-ell(q-vec3(.160,.965,.42),vec3(.112,.092,.13)),.05); d=smin(d,cone(p,vec3(0,1.07,.33),vec3(0,.86,.49),.040,.050),.05);
  vec2 s=vec2(d,FLESH);
  // o nariz endurece e vira bico
  float bk=min(cone(p,vec3(0,.90,.45),vec3(0,.765,.560),.052,.038),cone(p,vec3(0,.765,.560),vec3(0,.655,.525),.038,.005)); s=SU(s,vec2(bk,CLAW),.02);
  // boca fina, dentes de agulha
  s=dig(s,ell(p-vec3(0,.600,.40),vec3(.110,.026,.16)),.012,GORE); s=U(s,vec2(teeth(p,vec3(0,.622,.335),.09,.022,1.1,.034,.009,-1.,6.),BONE)); s=U(s,vec2(teeth(p,vec3(0,.580,.332),.08,.022,1.1,.030,.009,1.,2.),BONE));
  // olheira escura e olho de ave
  if(p.z>.05&&(s.y==FLESH||s.y==FLESH2)&&length((q.xy-vec2(.160,.955))*vec2(1.,1.15))+.05*(noise(p*16.)-.5)<.118) s.y=DARK;
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.157*k,.960,.285); eyeAt(p,e,.094,vec3(.04*k,-.02,1),vec3(.62,.30,.045),0.); s=U(s,vec2(sph(p-e,.094),EYE)); }
  // penas nas têmporas e em volta do queixo
  for(float i=0.;i<9.;i++){ float r=h11(i*3.3+4.), t=i/8.; vec3 A=mix(vec3(.335,1.14,.10),vec3(.14,.47,.12),t)+vec3(.02*r,0,-.10*r), B=A+vec3(.115-.05*t,-.24-.07*r,-.05); s=U(s,vec2(cone(q,A,B,.050,.006)*.85,PLUME)); }
  // cabelo preto puxado pelo vento
  float hc=ell(p-vec3(0,1.09,-.11),vec3(.405,.475,.455)); hc=max(hc,dot(p-vec3(0,1.36,.17),vec3(0,-.48,.88))); hc=max(hc,.44+.14*noise(p*vec3(18.,1.,18.))-p.y); s=U(s,vec2(hc*.85,RAVEN));
  for(float i=0.;i<17.;i++){ float r=h11(i*2.7+1.), h=h11(i*5.3+3.), t=i/16.; vec3 A=vec3(-.26+.50*h,1.55-.24*t-.50*h*h,.10-.42*r), B=A+vec3(.36+.10*r,.05-.26*t,-.10), C=B+vec3(.30+.12*h,-.06-.20*t+.10*r,-.06), D=C+vec3(.18+.16*r,.10-.34*t*h,.02); s=U(s,vec2(min(cone(p,A,B,.066,.050),min(cone(p,B,C,.050,.030),cone(p,C,D,.030,.004)))*.85,RAVEN)); }
  for(float i=0.;i<4.;i++){ float r=h11(i*3.1+8.); s=U(s,vec2(min(cone(p,vec3(-.10-.08*i,1.50-.05*i,.12-.12*i),vec3(-.37-.03*i,1.02,.14-.15*i),.046,.036),cone(p,vec3(-.37-.03*i,1.02,.14-.15*i),vec3(-.26-.05*i,.46+.14*r,.16-.14*i),.036,.005))*.85,RAVEN)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.36,-.03),vec3(.60,.62,.42)); d=smin(d,cone(q,vec3(.10,1.95,-.11),vec3(.68,1.80,-.05),.17,.14),.14); d=shoulder(d,q,1.03,.175); d=smin(d,ell(p-vec3(0,1.38,.20),vec3(.17,.46,.24)),.12); d=smin(d,ell(p-vec3(0,.62,-.04),vec3(.34,.52,.25)),.18); d=smin(d,ell(p-vec3(0,.06,-.03),vec3(.48,.34,.36)),.16); d=smin(d,throat(p,CUT,.90),.13);
  // peito e barriga nus, costelas marcadas; o resto é pena
  float ry=p.y+.42*q.x*q.x, rm=smoothstep(.72,.86,p.y)*smoothstep(1.46,1.30,p.y)*smoothstep(.04,.13,q.x)*smoothstep(-.1,.1,p.z), bare=ell(p-vec3(.02,1.02,.42),vec3(.30,.66,.36))+.15*(noise(p*vec3(8.,5.,8.))-.5);
  float sk=d-.034*rm*pow(.5+.5*cos(ry*41.),1.6); if(p.z>0.) sk+=carve(p.xy,vec2(0,1.66),vec2(0,.40),.026,.022); vec2 s=vec2(sk,FLESH);
  float up=smoothstep(2.02,1.80,p.y+.07*noise(p*12.)), f=d-(.012+plumes(p,20.,.150,.074))*up; if(bare>0.&&up>.05) s=U(s,vec2(f*.72,PLUME));
  // gola e ombreiras de penas compridas
  for(float i=0.;i<9.;i++){ float a=-.15+i*.41, r=h11(i*2.9+6.); vec3 A=vec3(sin(a)*.26,1.98-.03*cos(a),cos(a)*.22-.07), B=A+vec3(sin(a)*(.24+.06*r),.10-.20*step(0.,cos(a)),cos(a)*.17); s=U(s,vec2(cone(q,A,B,.058,.007)*.85,PLUME)); }
  for(float i=0.;i<5.;i++){ float r=h11(i*4.1+2.); vec3 A=vec3(.62+.05*i,1.90-.05*i,.12-.10*i), B=A+vec3(.24+.03*i,.17-.07*i+.05*r,-.05); s=U(s,vec2(cone(q,A,B,.070,.008)*.85,PLUME)); }
  // asas recolhidas nas costas
  float wg=ell(q-vec3(.40,1.30,-.36),vec3(.25,.52,.13)); s=SU(s,vec2((wg-plumes((q-vec3(.40,0,-.36)),14.,.17,.05))*.75,PLUME),.06);
  for(float i=0.;i<6.;i++){ float r=h11(i*3.9+5.); vec3 A=vec3(.22+.085*i,1.16+.05*i,-.44), B=vec3(.10+.105*i,-.30+.13*i+.08*r,-.45-.03*i); s=U(s,vec2(cone(q,A,B,.074,.014)*.85,PLUME)); }
  // anca de penas caídas
  for(float i=0.;i<9.;i++){ float a=i*.393, r=h11(i*2.3+9.); vec3 A=vec3(sin(a)*.44,.16,cos(a)*.31-.03), B=vec3(sin(a)*.54,-.36-.16*r,cos(a)*.37-.03); s=U(s,vec2(cone(q,A,B,.100,.014)*.85,PLUME)); }
  // anilha de criador, com o número raspado
  s=U(s,vec2(chain(p,vec3(-.20,1.92,.20),vec3(.0,1.60,.42),6.,.026),RUST)); s=U(s,vec2(chain(p,vec3(.20,1.92,.20),vec3(.0,1.60,.42),6.,.026),RUST)); s=U(s,vec2(max(length(p.xy-vec2(0,1.53))-.070,abs(p.z-.445)-.012)*.9,BRASS));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.19,-1.08,-.06), wr=vec3(.20,-2.06,.14); float d=armBase(p,el,wr,.132,.114); vec2 s=vec2(d,FLESH2);
  // antebraço de escama, como canela de ave
  float ft=smoothstep(-1.28,-1.46,p.y); if(p.y<-1.1){ float k=fract(p.y*8.+.25*sin(atan(p.x-.2,p.z)*3.)); s.x-=ft*.020*smoothstep(0.,.25,k)*smoothstep(1.,.6,k); }
  vec3 c=mix(vec3(0),el,clamp(p.y/el.y,0.,1.)); float up=smoothstep(-1.52,-1.30,p.y+.10*noise(p*11.)); s=U(s,vec2((d-(.010+plumes(p-vec3(c.x,0,c.z),13.,.150,.066))*up-.03*up)*.75,up>.1?PLUME:FLESH2));
  // o que restou da asa: penas longas para fora
  for(float i=0.;i<8.;i++){ float r=h11(i*3.7+3.), t=i/7.; vec3 A=(t<.55?mix(vec3(.06,-.36,-.08),el+vec3(.08,0,-.06),t/.55):mix(el+vec3(.08,0,-.06),mix(el,wr,.62)+vec3(.06,0,-.06),(t-.55)/.45)), B=A+vec3(.20+.13*sin(t*3.1)+.05*r,-.34-.34*sin(t*2.6)-.10*r,-.12); s=U(s,vec2(min(cone(p,A,mix(A,B,.6),.052,.046),cone(p,mix(A,B,.6),B,.046,.006))*.85,PLUME)); }
  s=SU(s,hand(p-wr-vec3(0,-.03,.02),1.12,.054,.27,FLESH2,5.),.05);
  s=U(s,vec2(max(abs(length((p-wr).xz-vec2(.0,-.02))-.098)-.016,abs(p.y-wr.y-.14)-.058),RUST));
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  // coxa de penas, canela fina de ave, quatro dedos com garras
  vec3 kn=vec3(.10,-1.00,.16), an=vec3(.09,-2.30,-.02); float th=cone(p,vec3(0,.04,0),kn,.262,.128); th=smin(th,ell(p-vec3(.05,-.40,.04),vec3(.25,.46,.26)),.12); vec3 c=mix(vec3(0),kn,clamp(p.y/kn.y,0.,1.)); vec2 s=vec2((th-plumes(p-vec3(c.x,0,c.z),15.,.160,.070))*.75,PLUME);
  for(float i=0.;i<8.;i++){ float a=i*.785, r=h11(i*2.1+7.); vec3 A=kn+vec3(sin(a)*.10,.16,cos(a)*.10), B=kn+vec3(sin(a)*.19,-.30-.16*r,cos(a)*.19-.03); s=U(s,vec2(cone(p,A,B,.070,.010)*.85,PLUME)); }
  float sh=cone(p,kn,an,.090,.062); sh=smin(sh,ell(p-kn,vec3(.115,.13,.115)),.06); float k=fract(p.y*9.+.2*sin(atan(p.x-.09,p.z)*2.)); sh-=.016*smoothstep(0.,.25,k)*smoothstep(1.,.6,k);
  for(float i=0.;i<4.;i++){ float a=i<3.?-.42+.62*i:3.35, l=i<3.?.27-.03*abs(i-1.):.17; vec3 D=vec3(sin(a),0,cos(a)), A=an+vec3(0,-.02,0), B=an+D*l+vec3(0,-.045,0), C=an+D*l*1.85+vec3(0,-.135,0); sh=smin(sh,cone(p,A,B,.066,.054),.05); sh=smin(sh,sph(p-B,.062),.03); sh=smin(sh,cone(p,B,C,.052,.038),.03); s=U(s,vec2(min(cone(p,C,C+D*.09+vec3(0,.030,0),.036,.026),cone(p,C+D*.09+vec3(0,.030,0),C+D*.19+vec3(0,-.045,0),.026,.004)),CLAW)); }
  s=U(s,vec2(sh*.9,FLESH2)); s=U(s,vec2(max(abs(length(p.xz-vec2(.092,.02))-.100)-.015,abs(p.y+1.94)-.060),BRASS));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};
