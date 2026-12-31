/** Dissolvido: o que sobra no fundo do tacho. */
export const gosma = {
  nape: [.04, 'SLIME'], cap: 'SLIME',
  colors: { A: '#5e6338', B: '#6b4034', C: '#3c3a22' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.26); p.xy*=rot(-.08); vec3 q=ab(p);
  // caveira por baixo
  float k=ell(p-vec3(0,1.10,-.06),vec3(.40,.43,.46)); k=smin(k,ell(p-vec3(0,.72,.12),vec3(.27,.30,.32)),.12); k=smin(k,cone(q,vec3(.27,.84,.24),vec3(.14,.80,.40),.06,.05),.06); k=smax(k,-ell(q-vec3(.17,.97,.44),vec3(.125,.115,.22)),.04); k=smax(k,-ell(p-vec3(0,.76,.48),vec3(.055,.085,.12)),.03);
  float jw=ell(p-vec3(.05,.34,.12),vec3(.25,.12,.30)); jw=smin(jw,cone(p,vec3(.28,.70,-.02),vec3(.22,.36,.10),.05,.06),.05); k=min(k,jw);
  vec2 s=vec2(k,BONE); s=dig(s,ell(p-vec3(.17,.97,.36),vec3(.10,.09,.20)),.02,DARK);
  s=U(s,vec2(teeth(p,vec3(0,.58,.42),.19,.055,1.4,.085,.029,-1.,3.),BONE)); s=U(s,vec2(teeth(p,vec3(.05,.42,.40),.17,.055,1.4,.08,.028,1.,8.),BONE));
  vec3 e=vec3(.17,.95,.33); eyeAt(p,e,.095,vec3(-.25,-.10,1),vec3(.40,.36,.06),0.); s=U(s,vec2(sph(p-e,.095),EYE)); vec3 e2=vec3(-.30,.62,.36); eyeAt(p,e2,.105,vec3(-.4,-.45,1),vec3(.30,.32,.12),0.); s=U(s,vec2(sph(p-e2,.105),EYE)); 
  // carne liquefeita escorrendo por metade do rosto
  float g=ell(p-vec3(-.10,1.20,-.08),vec3(.46,.46,.52)); g=smin(g,ell(p-vec3(-.28,.78,.08),vec3(.28,.46,.36)),.18); g=smin(g,ell(p-vec3(-.12,.30,.02),vec3(.34,.26,.32)),.18);
  g=smax(g,-(ell(p-vec3(.24,.74,.48),vec3(.36,.52,.42))+.10*(noise(p*4.)-.5)),.08);
  for(float i=0.;i<9.;i++){ float r=h11(i*2.7+1.), a=-1.5+i*.33; vec3 A=vec3(sin(a)*.40-.06,1.05-.45*r,cos(a)*.34); vec3 B=A+vec3(.02*(r-.5),-.30-.42*r,.05); g=smin(g,cone(p,A,B,.055,.030),.07); g=smin(g,sph(p-B,.042+.02*r),.05); }
  float bu=cells(p*5.); g-=.03*smoothstep(.35,.1,bu)*smoothstep(.45,.6,noise(p*2.+3.));
  g=smax(g,-(sph(p-e2,.115)),.03);
  s=SU(s,vec2(g,SLIME),.03);
  s=U(s,vec2(strands(p,vec3(.02,.58,.44),vec3(.22,.58,.42),4.,.32,.012,4.),SLIME));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p);
  float sp=length(vec2(p.x-.015*sin(p.y*9.),p.z+.04))-.085-.022*sin(p.y*42.); sp=max(sp,abs(p.y-.95)-1.0); vec2 s=vec2(sp*.8,BONE);
  for(float i=0.;i<6.;i++){ float y=.92+.135*i; vec3 r=p-vec3(0,y,-.04); r.y+=.36*q.x-.06; float w=.50-.018*abs(i-3.)*abs(i-3.); float k=length(vec2(length(r.xz*vec2(.92,1.32))-w,r.y))-.034; if(!(i==2.&&p.x>.1)) s=U(s,vec2(k*.85,BONE)); }
  s=U(s,vec2(ell(p-vec3(0,1.30,.33),vec3(.065,.34,.04)),BONE)); s=U(s,vec2(cone(q,vec3(.05,1.78,.24),vec3(.72,1.78,.02),.045,.055),BONE));
  s=SU(s,vec2(ell(p-vec3(.06,1.22,.06),vec3(.20,.26,.20))-.02*ridge(p*8.),GORE),.02);
  float g=ell(p-vec3(-.22,1.36,-.10),vec3(.48,.60,.36)); g=smin(g,cone(q,vec3(.08,1.86,-.10),vec3(.76,1.74,-.04),.17,.15),.14); g=shoulder(g,q,1.,.178); g=smin(g,ell(p-vec3(0,.38,-.02),vec3(.46,.50,.36)),.22); g=smin(g,ell(p-vec3(0,.02,0),vec3(.52,.30,.36)),.14);
  // pescoço derretido
  g=smin(g,cone(p,vec3(0,1.84,-.09),vec3(0,CUT+.05,0),.205,.18),.12); for(float i=0.;i<6.;i++){ float r=h11(i*3.7+4.), a=-1.6+i*.64; vec3 A=vec3(sin(a)*.17,CUT-.04-.10*r,cos(a)*.17); g=smin(g,cone(p,A,A+vec3(sin(a)*.09,-.20-.22*r,cos(a)*.09),.050,.034),.05); }
  g=smax(g,-(ell(p-vec3(.20,1.18,.44),vec3(.52,.50,.44))+.12*(noise(p*3.6)-.5)),.10);
  for(float i=0.;i<11.;i++){ float r=h11(i*2.7+5.), h=h11(i*4.3+2.), a=-1.5+i*.30; vec3 A=vec3(sin(a)*.42,.42-.38*r,cos(a)*.30); vec3 B=A+vec3(0,-.36-.34*h,.03); g=smin(g,cone(p,A,B,.07,.032),.08); g=smin(g,sph(p-B,.045+.02*r),.05); }
  for(float i=0.;i<5.;i++){ float r=h11(i*3.1+9.); vec3 A=vec3(-.36+.17*i,1.66-.1*r,.22); g=smin(g,cone(p,A,A+vec3(.03,-.32-.34*r,.12),.05,.026),.06); }
  g-=.035*smoothstep(.35,.1,cells(p*4.2))*smoothstep(.45,.6,noise(p*1.7+3.));
  s=SU(s,vec2(g,SLIME),.03);
  vec3 e=vec3(-.24,.52,.32); s.x=smax(s.x,-sph(p-e,.115),.03); eyeAt(p,e,.105,vec3(.1,.3,1),vec3(.38,.34,.08),0.); s=U(s,vec2(sph(p-e,.105),EYE));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.18,-1.08,-.05), wr=vec3(.18,-2.02,.12);
  float b=min(cone(p,vec3(0),el,.06,.055),min(cone(p,el+vec3(-.03,0,.02),wr+vec3(-.04,0,0),.045,.038),cone(p,el+vec3(.05,0,-.02),wr+vec3(.05,0,0),.04,.035))); b=min(b,min(sph(p-el,.095),sph(p-wr,.075)));
  vec2 s=vec2(b,BONE); vec2 h=hand(p-wr-vec3(0,-.02,.02),1.1,.040,.05,BONE,9.); h.y=BONE; s=U(s,h);
  float g=armBase(p,el,wr,.165,.13); g=smax(g,-(ell(p-vec3(.24,-1.55,.12),vec3(.26,.46,.26))+.12*(noise(p*5.)-.5)),.07); g=smax(g,-(ell(p-vec3(-.02,-.66,.20),vec3(.12,.20,.16))+.06*(noise(p*7.)-.5)),.05); g=smax(g,-(p.y-wr.y-.10+.12*noise(p*6.)),.05);
  for(float i=0.;i<9.;i++){ float r=h11(i*2.7+3.), f=h11(i*5.1+1.); vec3 A=mix(mix(vec3(0),el,f),mix(el,wr,f*.8),step(4.5,i))+vec3((r-.5)*.26,-.02,.08); vec3 B=A+vec3((r-.5)*.10,-.24-.34*r,.02); g=smin(g,cone(p,A,B,.055,.026),.06); g=smin(g,sph(p-B,.036+.02*r),.04); }
  g-=.028*smoothstep(.35,.1,cells(p*5.5))*smoothstep(.45,.6,noise(p*2.+1.));
  s=SU(s,vec2(g,SLIME),.03);
  s=U(s,vec2(strands(p,wr+vec3(-.14,-.30,.08),wr+vec3(.16,-.34,.10),4.,.42,.014,6.),SLIME));
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.08), an=vec3(.08,-2.16,-.02);
  float b=min(cone(p,vec3(0),kn,.075,.07),cone(p,kn,an,.06,.05)); b=min(b,ell(p-kn-vec3(0,0,.05),vec3(.11,.12,.10))); vec2 s=vec2(b,BONE);
  float g=legBase(p,kn,an,.235,.165); g=smax(g,-(ell(p-vec3(.10,-1.24,.22),vec3(.17,.34,.22))+.10*(noise(p*5.)-.5)),.07);
  float pd=ell(p-vec3(.10,-2.46,.08),vec3(.46,.12,.42))-.04*noise(p*5.); g=smin(g,pd,.22); g=smin(g,ell(p-vec3(.42,-2.47,.26),vec3(.16,.06,.13)),.06);
  for(float i=0.;i<9.;i++){ float r=h11(i*2.7+7.), f=h11(i*5.1+4.), a=-1.3+i*.33; vec3 A=mix(vec3(0,-.3,0),an,f*.75)+vec3(sin(a)*.17,0,cos(a)*.14); vec3 B=A+vec3(sin(a)*.03,-.26-.34*r,.03); g=smin(g,cone(p,A,B,.06,.030),.07); g=smin(g,sph(p-B,.040+.02*r),.05); }
  g-=.030*smoothstep(.35,.1,cells(p*5.))*smoothstep(.45,.6,noise(p*2.+6.));
  s=SU(s,vec2(g,SLIME),.03);
  for(float i=0.;i<4.;i++){ float x=.02+.11*i; s=SU(s,vec2(cone(p,vec3(x,-2.42,.36),vec3(x+.03*i,-2.46,.60),.036,.020),BONE),.03); }
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Espantalho: palha, estopa e alguma coisa que ainda sangra. */
export const abobora = {
  nape: [.02, 'CLOTH'], cap: 'COAT',
  colors: { A: '#6b5c40', B: '#6e4236', C: '#5d4d33', E: '#ff6a18' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(-.24); p.xy*=rot(-.13); vec3 q=ab(p);
  float d=ell(p-vec3(0,.96,-.02),vec3(.45,.56,.45)); d=smin(d,ell(p-vec3(.03,.52,.04),vec3(.34,.30,.34)),.14); d=smin(d,cone(p,vec3(0,.34,-.02),vec3(0,.10,-.02),.20,.17),.10);
  float f=ridge(vec3(p.x*3.+p.y*.7,p.y*1.6,p.z*3.)); d+=.040*f*f; d+=.012*sin(atan(p.x,p.z)*20.)*smoothstep(.62,.2,p.y);
  vec2 s=vec2(d,CLOTH);
  s=U(s,vec2(length(vec2(length(p.xz-vec2(0,-.02))-.185,p.y-.13+.02*sin(p.x*8.)))-.036,STRAW)); s=U(s,vec2(cable(p,vec3(.10,.12,.16),vec3(.16,-.02,.24),vec3(.14,-.20,.24),vec3(.18,-.34,.22),.020),STRAW));
  // olhos rasgados com brasa no fundo
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.185*k,.96+.03*k,.40); vec3 r=p-e; r.xy*=rot(.35*k); s=dig(s,ell(r,vec3(.135,.075+.02*k,.24))+.035*(noise(p*22.)-.5),.015,DARK); eyeAt(p,e-vec3(0,.005,.16),.052,vec3(-.05,0,1),uE,3.); s=U(s,vec2(sph(p-e+vec3(0,.005,.16),.052),EYE)); }
  // boca cortada e costurada de orelha a orelha
  vec2 m=vec2(p.x,p.y-.52-1.05*p.x*p.x-.05*sin(p.x*11.)); if(p.z>0.){ float o=smoothstep(.36,.0,abs(p.x)); float c=smoothstep(.060*o+.014,.0,abs(m.y))*step(abs(p.x),.37); s.x+=c*.085; if(c>.5) s.y=GORE; float i=floor(p.x/.078+.5), x=p.x-i*.078+m.y*(.5*h11(i+9.)-.25); float th=max(abs(x)-.012,abs(m.y)-.085-.03*h11(i+4.)); if(abs(i)<5.&&th<.014){ float e=smoothstep(.014,-.004,th); s.x-=e*(.035+c*.095); if(e>.3) s.y=THREAD; } }
  s=sutured(s,p,vec2(-.02,1.42),vec2(-.30,1.12),.014,6.,.0);
  // palha vazando
  for(float i=0.;i<12.;i++){ float r=h11(i*3.1+2.), g=h11(i*5.3+1.), a=-1.5+i*.27; vec3 A=vec3(sin(a)*.16,.16,cos(a)*.16); s=U(s,vec2(cone(p,A,A+vec3(sin(a)*.24+.08*(g-.5),-.20-.22*r,cos(a)*.18),.013,.005),STRAW)); }
  // chapéu de feltro amassado, copa afundada
  vec3 h=p-vec3(0,1.27,-.04); h.xy*=rot(.12); h.yz*=rot(-.12); float br=max(length(h.xz)-.80-.05*sin(atan(h.x,h.z)*5.),abs(h.y+.22*dot(h.xz,h.xz)-.05*sin(h.x*6.+1.))-.012)*.65; br=max(br,-ell(p-vec3(.62,1.16,.38),vec3(.16,.4,.16))-.05*noise(p*14.));
  float cr=max(ell(h-vec3(0,.10,0),vec3(.40,.34,.40)),-h.y); cr=smax(cr,-ell(h-vec3(.02,.50,.08),vec3(.30,.17,.26)),.08)+.03*ridge(p*2.6); s=U(s,vec2(min(br,cr),COAT)); s=U(s,vec2(max(ell(h-vec3(0,.10,0),vec3(.425,.36,.425)),abs(h.y-.07)-.045),CLAW));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.28,-.02),vec3(.62,.72,.42)); d=smin(d,cone(q,vec3(.08,1.84,-.03),vec3(.78,1.76,-.02),.17,.17),.12); d=shoulder(d,q,.98,.140); d=smin(d,ell(p-vec3(0,.28,-.02),vec3(.50,.48,.36)),.20);
  d=smin(d,cone(p,vec3(0,1.84,-.06),vec3(0,2.04,-.05),.28,.20),.14);
  float f=ridge(vec3(p.x*2.4+p.y*1.1,p.y*2.8,p.z*2.)); d+=.045*f*f; vec2 s=vec2(d,CLOTH);
  // pescoço: um mourão com corda enrolada
  s=U(s,vec2((cone(p,vec3(0,1.70,-.08),vec3(0,CUT+.05,0),.175,.165)-.022*ridge(vec3(p.x*7.,p.y*1.2,p.z*7.)))*.85,WOOD)); for(float i=0.;i<3.;i++) s=U(s,vec2(length(vec2(length(p.xz-vec2(0,-.045))-.195,p.y-2.14-.062*i-.10*p.x))-.032-.006*sin(atan(p.x,p.z)*30.+p.y*80.),STRAW));
  // estaca atravessada nos ombros
  s=U(s,vec2(cyl(p,vec3(-1.12,1.86,-.24),vec3(1.12,1.80,-.24),.085)-.015*ridge(vec3(p.x*1.4,p.y*9.,p.z*9.)),WOOD)); 
  // rasgo no peito: palha, costela e carne
  float o=ell(p-vec3(-.14,1.16,.42),vec3(.23,.34,.26))+.07*(noise(p*9.)-.5); s=dig(s,o,.02,GORE);
  for(float i=0.;i<3.;i++){ vec3 r=p-vec3(0,1.02+.15*i,-.02); r.y-=.18*r.x; s=U(s,vec2(max(length(vec2(length(r.xz*vec2(.90,1.24))-.50,r.y))-.032,o-.02),BONE)); }
  for(float i=0.;i<15.;i++){ float r=h11(i*3.7+2.), g=h11(i*5.9+1.); vec3 A=vec3(-.32+.36*r,.86+.10*g,.32); s=U(s,vec2(cone(p,A,A+vec3((r-.5)*.40,-.18-.22*g,.14+.08*r),.012,.005),STRAW)); }
  // casaco aberto, remendo e corda na cintura
  float ct=d-.045; ct=max(ct,-(abs(p.x+.03)-.20-.16*smoothstep(.7,1.7,p.y)-.05*noise(p*6.))*step(0.,p.z)-9.*step(p.z,0.)); ct=max(ct,o*-1.); s=U(s,vec2(max(ct,p.y-1.82-.18*smoothstep(.34,.56,q.x)),COAT));
  s=sutured(s,p,vec2(.34,1.50),vec2(.50,1.02),.014,8.,.0);
  s=U(s,vec2(length(vec2(length(p.xz*vec2(1.,1.36))-.535,p.y-.42-.03*sin(p.x*5.)))-.034-.006*sin(atan(p.x,p.z)*46.+p.y*80.),STRAW)); s=U(s,vec2(cable(p,vec3(.10,.42,.42),vec3(.14,.22,.46),vec3(.11,.02,.44),vec3(.16,-.16,.42),.026),STRAW));
  float hm=ell(p-vec3(0,.02,-.02),vec3(.60,.66,.44))-.015*sin(atan(p.x,p.z)*16.); s=U(s,vec2(max(rag(hm,p,-.36,.30,.02),p.y-.40),COAT));
  for(float i=0.;i<9.;i++){ float r=h11(i*3.1+7.), a=-1.3+i*.32; vec3 A=vec3(sin(a)*.16,1.90,cos(a)*.14); s=U(s,vec2(cone(p,A,A+vec3(sin(a)*.26,-.10-.12*r,cos(a)*.20),.013,.005),STRAW)); }
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.20,-1.08,-.04), wr=vec3(.18,-1.84,.10);
  float d=cone(p,vec3(-.04,-.02,0),el,.195,.150); d=smin(d,sph(p-el,.150),.06); d=smin(d,cone(p,el,wr,.150,.190),.05); float f=ridge(vec3(p.x*3.,p.y*4.2+p.x*2.,p.z*2.)); d+=.040*f*f; 
  float sl=max(d,-(p.y-wr.y+.02-.10*noise(p*vec3(14.,2.,8.)))); vec2 s=vec2(sl,COAT);
  s=dig(s,ell(p-vec3(.14,-.98,.16),vec3(.11,.15,.12))+.04*(noise(p*14.)-.5),.02,STRAW);
  s=U(s,vec2(length(vec2(length((p-mix(el,wr,.72)).xz)-.180,p.y+1.62))-.030,STRAW));
  for(float i=0.;i<18.;i++){ float r=h11(i*3.1+2.), g=h11(i*5.3+6.), a=i*.72; vec3 A=wr+vec3(sin(a)*.13,.06,cos(a)*.13); s=U(s,vec2(cone(p,A,A+vec3(sin(a)*.10+.06*(g-.5),-.26-.26*r,cos(a)*.08),.014,.005),STRAW)); }
  // dedos de galho
  vec2 h=hand(p-wr-vec3(0,-.10,.02),1.55,.038,.16,WOOD,4.); h.x+=.012*noise(p*vec3(30,8,30)); h.y=WOOD; s=U(s,h);
  s=sutured(s,p,vec2(.0,-.48),vec2(.12,-.76),.014,5.,.0);
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.09,-1.10,.06), an=vec3(.08,-1.98,-.02);
  float d=cone(p,vec3(0,.05,0),kn,.255,.190); d=smin(d,cone(p,kn,an,.190,.205),.06); float f=ridge(vec3(p.x*2.6,p.y*3.8-p.x*2.,p.z*2.)); d+=.045*f*f; d=max(d,-(p.y-an.y-.14*noise(p*vec3(13.,2.,8.))+.05)); vec2 s=vec2(d,CLOTH);
  s=dig(s,ell(p-vec3(.14,-.62,.22),vec3(.07,.17,.12))+.04*(noise(p*14.)-.5),.02,GORE);
  s=U(s,vec2(length(vec2(length((p-vec3(.08,0,-.01)).xz)-.195,p.y+1.80))-.030,STRAW));
  for(float i=0.;i<18.;i++){ float r=h11(i*3.1+4.), g=h11(i*5.3+8.), a=i*.72; vec3 A=an+vec3(sin(a)*.15,.04,cos(a)*.15); s=U(s,vec2(cone(p,A,A+vec3(sin(a)*.12+.06*(g-.5),-.22-.22*r,cos(a)*.10),.014,.005),STRAW)); }
  // pé de estaca com pregos
  float w=cone(p,an+vec3(0,.10,0),vec3(.09,-2.50,.02),.105,.075)-.02*ridge(vec3(p.x*9.,p.y*1.4,p.z*9.)); w=min(w,cone(p,vec3(.08,-2.30,.02),vec3(.32,-2.47,.30),.055,.022)); w=min(w,cone(p,vec3(.08,-2.30,.02),vec3(-.16,-2.47,.24),.050,.020)); w=min(w,cone(p,vec3(.08,-2.28,.02),vec3(.10,-2.47,.38),.050,.020)); s=U(s,vec2(max(w,-(p.y+2.50)),WOOD));
  s=U(s,vec2(min(cone(p,vec3(.0,-2.18,.08),vec3(-.14,-2.14,.20),.014,.012),cone(p,vec3(.14,-2.24,.08),vec3(.26,-2.20,.18),.014,.012)),RUST));
  return s;
}`,
};

/** Embalsamado: três mil anos e a boca ainda aberta. */
export const mumia = {
  nape: [.12, 'BAND'], cap: 'BAND',
  colors: { A: '#857758', B: '#4e3a2a', C: '#4a3d2a', E: '#e0b040' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.30); p.xy*=rot(.07); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.06,-.10),vec3(.41,.47,.50)); d=smin(d,ell(p-vec3(0,.62,.10),vec3(.28,.42,.34)),.14); d=smin(d,cone(q,vec3(.25,.80,.20),vec3(.12,.82,.38),.07,.05),.06); d=smax(d,-ell(q-vec3(.36,.52,.32),vec3(.12,.20,.18)),.12); d=smin(d,cone(p,vec3(0,.95,.40),vec3(.0,.78,.49),.04,.045),.05); d=smax(d,-ell(q-vec3(.17,.93,.46),vec3(.12,.10,.16)),.05); d=smax(d,-ell(q-vec3(.03,.74,.52),vec3(.025,.045,.07)),.02);
  d-=.010*ridge(p*vec3(13,5,13)); vec2 s=vec2(d,FLESH2);
  s=dig(s,ell(p-vec3(0,.42,.46),vec3(.155,.20,.32)),.04,DARK); s=dig(s,ell(q-vec3(.17,.93,.42),vec3(.095,.080,.22)),.02,DARK);
  s=U(s,vec2(teeth(p,vec3(0,.60,.42),.15,.056,1.4,.10,.029,-1.,6.),BONE)); s=U(s,vec2(teeth(p,vec3(0,.255,.40),.13,.054,1.4,.09,.027,1.,1.),BONE));
  vec3 e=vec3(.17,.93,.30); eyeAt(p,e,.050,vec3(-.1,0,1),uE,3.); s=U(s,vec2(sph(p-e,.05),EYE));
  // faixas: cobrem o crânio e um olho, soltas no queixo
  float w=d-.020-wraps(p*vec3(1,1,1)+vec3(0,.12*p.x,0),7.5); float open=ell(p-vec3(.09,.72,.52),vec3(.34,.50,.42))+.10*(noise(p*vec3(3,11,3))-.5); w=max(w,-open);
  s=U(s,vec2(w,BAND));
  vec3 r=p; r.xy*=rot(.50); float di=max(d-.045,abs(r.y-.92-.02*sin(r.x*9.))-.075); di=max(di,-.02-p.z); if(p.x<.06) s=U(s,vec2(di,BAND)); r=p; r.xy*=rot(-.30); s=U(s,vec2(max(max(d-.052,abs(r.y-1.30)-.07),-.1-p.z),BAND));
  for(float i=0.;i<5.;i++){ float t=h11(i*3.1+2.); vec3 A=vec3(-.34+.15*i,.44-.06*t,.24-.3*abs(-.34+.15*i)), B=A+vec3(.05*(t-.5),-.24-.18*t,.05), C=B+vec3(.06*(t-.4),-.22,-.02); if(abs(i-2.)<.5) continue; vec3 z=p; float k=min(cone(z,A,B,.040,.034),cone(z,B,C,.034,.014)); k=max(k,abs(p.z-mix(A.z,B.z,clamp((A.y-p.y)/.3,0.,1.)))-.014); s=U(s,vec2(k*.8,BAND)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.32,-.03),vec3(.60,.66,.37)); d=smin(d,cone(q,vec3(.10,1.96,-.10),vec3(.70,1.78,-.05),.15,.13),.14); d=shoulder(d,q,.94,.145); d=smin(d,ell(p-vec3(0,.54,-.05),vec3(.32,.54,.22)),.18); d=smin(d,ell(p-vec3(0,.05,-.02),vec3(.47,.27,.30)),.16); d=smin(d,cone(q,vec3(.38,.34,.10),vec3(.18,.10,.26),.07,.055),.08);
  d=smin(d,throat(p,CUT,.92),.14);
  float ry=p.y+.42*q.x*q.x, rm=smoothstep(.76,.92,p.y)*smoothstep(1.60,1.40,p.y)*smoothstep(.04,.14,q.x)*smoothstep(-.25,.05,p.z); float sk=d-.036*rm*pow(.5+.5*cos(ry*41.),1.6)-.010*ridge(p*vec3(11,4,11)); vec2 s=vec2(sk,FLESH2);
  // incisão do embalsamador, vazia
  s=dig(s,ell(p-vec3(-.20,.74,.30),vec3(.085,.23,.20))+.03*(noise(p*12.)-.5),.02,DARK);
  float w=d-.030-wraps(p+vec3(0,.16*p.x,0),6.); float open=ell(p-vec3(-.10,1.02,.42),vec3(.42,.52,.40))+.16*(noise(p*vec3(2.5,10,2.5))-.5); w=max(w,-open); s=U(s,vec2(w,BAND));
  vec3 r=p; r.xy*=rot(.62); s=U(s,vec2(max(max(d-.062,abs(r.y-1.30-.03*sin(r.x*5.))-.085),-.05-p.z),BAND)); r=p; r.xy*=rot(-.50); s=U(s,vec2(max(max(d-.050,abs(r.y-1.62)-.08),-.05-p.z),BAND));
  // peitoral de escaravelho
  vec3 a=p-vec3(.02,1.50,.40); float am=ell(a,vec3(.105,.135,.05)); am=smin(am,ell(a-vec3(0,.13,0),vec3(.06,.05,.04)),.03); am=min(am,min(cone(ab(a),vec3(.08,.02,0),vec3(.20,.10,-.02),.016,.010),min(cone(ab(a),vec3(.09,-.03,0),vec3(.20,-.04,-.02),.016,.010),cone(ab(a),vec3(.07,-.08,0),vec3(.17,-.17,-.02),.016,.010)))); if(p.z>0.) am+=carve(a.xy,vec2(0,.08),vec2(0,-.13),.008,.012); s=U(s,vec2(am,BRASS));
  s=U(s,vec2(min(cone(q,vec3(.10,1.60,.40),vec3(.30,1.92,.12),.014,.014),cone(q,vec3(.30,1.92,.12),vec3(.20,2.02,-.10),.014,.014)),BRASS));
  for(float i=0.;i<6.;i++){ float t=h11(i*3.1+5.), x=-.40+.16*i; vec3 A=vec3(x,.10,.30-.5*x*x), B=A+vec3(.05*(t-.5),-.24-.10*t,.04), C=B+vec3(.05*(t-.4),-.18,-.02); float k=min(cone(p,A,B,.055,.046),cone(p,B,C,.046,.018)); k=max(k,abs(p.z-A.z-.02)-.022); s=U(s,vec2(k*.8,BAND)); }
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.12,-.06), wr=vec3(.18,-2.10,.14); float d=armBase(p,el,wr,.125,.105); vec2 s=vec2(d-.008*ridge(p*vec3(13,5,13)),FLESH2);
  s=SU(s,hand(p-wr-vec3(0,-.03,.02),1.15,.046,.15,FLESH2,7.),.04); 
  float w=d-.026-wraps(p+vec3(0,.25*p.x,0),7.5); float open=min(ell(p-vec3(.10,-.72,.16),vec3(.13,.24,.20)),ell(p-vec3(.24,-1.66,.12),vec3(.15,.17,.18)))+.10*(noise(p*vec3(3,11,3))-.5); w=max(w,-open); w=max(w,-(p.y-wr.y+.10+.10*noise(p*vec3(6,2,6)))); s=U(s,vec2(w,BAND));
  vec2 h=hand(p-wr-vec3(0,-.03,.02),1.15,.046,.0,BAND,7.); s=U(s,vec2(max(h.x-.014-.014*step(.5,fract(p.y*13.+p.x*5.)),abs(p.y-wr.y+.22)-.12),BAND));
  for(float i=0.;i<4.;i++){ float t=h11(i*3.1+4.); vec3 A=vec3(.12+.06*i,i<2.?-1.02:-2.0,.12), B=A+vec3(.06*(t-.5),-.26-.16*t,.05), C=B+vec3(.08*(t-.4),-.22,-.03); float k=min(cone(p,A,B,.036,.030),cone(p,B,C,.030,.010)); k=max(k,abs(p.z-A.z-.02)-.018); s=U(s,vec2(k*.8,BAND)); }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.09,-1.14,.08), an=vec3(.10,-2.20,-.04); float d=legBase(p,kn,an,.200,.135); vec2 s=vec2(d-.008*ridge(p*vec3(12,5,12)),FLESH2);
  s=SU(s,foot(p-an,.080,.06,FLESH2,4.),.05);
  s=dig(s,ell(p-vec3(.06,-1.66,.14),vec3(.05,.22,.10)),.02,DARK); s=U(s,vec2(cone(p,vec3(.075,-1.40,.07),vec3(.08,-1.95,.05),.042,.038),BONE));
  float w=d-.028-wraps(p+vec3(0,.22*p.x,0),7.); float open=min(ell(p-vec3(.06,-1.64,.20),vec3(.17,.30,.22)),ell(p-vec3(.12,-.74,.24),vec3(.14,.20,.18)))+.10*(noise(p*vec3(3,11,3))-.5); w=max(w,-open); s=U(s,vec2(w,BAND));
  vec2 f=foot(p-an,.080,.06,BAND,4.); s=U(s,vec2(max(f.x-.020-.014*step(.5,fract(p.y*12.+p.z*7.)),max(p.z-.26,-(p.y+2.50))),BAND));
  for(float i=0.;i<4.;i++){ float t=h11(i*3.1+8.); vec3 A=vec3(-.04+.09*i,i<2.?-.98:-1.92,.18), B=A+vec3(.06*(t-.5),-.24-.14*t,.05), C=B+vec3(.08*(t-.4),-.20,-.02); float k=min(cone(p,A,B,.040,.034),cone(p,B,C,.034,.012)); k=max(k,abs(p.z-A.z-.02)-.018); s=U(s,vec2(k*.8,BAND)); }
  return s;
}`,
};

/** Bode: veio quando chamaram. */
export const diabrete = {
  nape: [.42, 'FUR'], cap: 'FUR',
  colors: { A: '#66493f', B: '#54302a', C: '#2b1d1a', E: '#ff2a08' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.26); p.yz*=rot(.10); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.20,-.10),vec3(.33,.32,.38)); d=smin(d,cone(p,vec3(0,1.12,.10),vec3(0,.56,.50),.25,.125),.10); d=smin(d,cone(q,vec3(.10,1.22,.18),vec3(.29,1.12,.14),.10,.085),.06); d=smin(d,cone(q,vec3(.24,1.02,.12),vec3(.10,.74,.34),.05,.05),.06);
  d=smax(d,-ell(q-vec3(.225,1.06,.26),vec3(.112,.105,.15)),.03); d=smax(d,-ell(q-vec3(.050,.66,.56),vec3(.030,.105,.10)),.025); if(p.z>0.) d+=carve(p.xy,vec2(0,1.34),vec2(0,.80),.010,.018)+carve(q.xy,vec2(.0,.98),vec2(.10,.80),.010,.012);
  vec2 s=vec2(d,BONE);
  float jw=cone(q,vec3(.17,.84,.02),vec3(.07,.46,.40),.060,.055); jw=smin(jw,ell(p-vec3(0,.44,.44),vec3(.095,.075,.10)),.05); if(p.z>0.) jw=max(jw,-ell(p-vec3(0,.55,.42),vec3(.045,.10,.14))); s=U(s,vec2(jw,BONE)); s=U(s,vec2(teeth(p,vec3(0,.505,.54),.09,.050,1.,.085,.024,-1.,3.),BONE)); for(float i=0.;i<5.;i++){ float t=i/5.; s=U(s,vec2(cone(q,vec3(mix(.085,.17,t),mix(.56,.76,t),mix(.48,.24,t)),vec3(mix(.085,.17,t),mix(.49,.69,t),mix(.47,.22,t)),.026,.018),BONE)); }
  s=dig(s,ell(q-vec3(.225,1.06,.22),vec3(.098,.092,.18)),.02,DARK); for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.215*k,1.07,.16); eyeAt(p,e,.048,vec3(.15*k,0,1),uE,3.); s=U(s,vec2(sph(p-e,.048),EYE)); }
  // chifres anelados
  float hn=9.; vec3 A=vec3(.17,1.42,-.10); float an=.0; for(float i=0.;i<7.;i++){ float a=.55+i*.50; vec3 B=A+vec3(sin(a)*.23,cos(a)*.27,-.045+.035*i); float r1=.105-.013*i, r2=.105-.013*(i+1.); hn=min(hn,cone(q,A,B,r1,r2)); A=B; }
  hn-=.014*sin(length(q.xy-vec2(.46,1.42))*8.+atan(q.y-1.42,q.x-.50)*17.); s=U(s,vec2(hn*.85,CLAW));
  // nuca de pelo, orelhas
  float n=cone(p,vec3(0,1.0,-.22),vec3(0,.64,-.13),.24,.23); n+=.05*noise(p*vec3(24,3.5,24)); s=SU(s,vec2(n*.85,FUR),.03); float er=cone(q,vec3(.30,1.18,-.10),vec3(.62,.98,-.02),.085,.02); er=max(er,abs(p.z+.06)-.05); s=SU(s,vec2(er,FUR),.03); s=U(s,vec2(strands(p,vec3(-.07,.36,.38),vec3(.07,.36,.38),6.,.42,.020,3.),THREAD));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.36,-.03),vec3(.68,.66,.43)); d=smin(d,cone(q,vec3(.10,1.98,-.12),vec3(.70,1.82,-.05),.20,.15),.14); d=shoulder(d,q,1.06,.183); d=smin(d,ell(q-vec3(.27,1.56,.26),vec3(.26,.15,.13)),.09); d=smin(d,ell(p-vec3(0,.56,-.04),vec3(.38,.54,.26)),.18); d=smin(d,ell(p-vec3(0,.04,-.02),vec3(.50,.32,.34)),.16);
  d=smin(d,throat(p,CUT,1.05),.14);
  float ry=p.y+.42*q.x*q.x, rm=smoothstep(.76,.92,p.y)*smoothstep(1.46,1.32,p.y)*smoothstep(.05,.14,q.x)*smoothstep(-.25,.05,p.z); d-=.034*rm*pow(.5+.5*cos(ry*41.),1.6); if(p.z>0.){ d+=carve(p.xy,vec2(0,1.62),vec2(0,1.1),.03,.03)+carve(p.xy,vec2(0,.92),vec2(0,.35),.02,.02); for(float i=0.;i<3.;i++) d+=carve(q.xy,vec2(.03,.86-.15*i),vec2(.20,.83-.15*i),.016,.014); }
  vec2 s=vec2(d,FLESH); if(noise(p*1.8+vec3(3,2,1))>.58) s.y=FLESH2;
  // sinal da pedra filosofal aberto a faca no peito
  vec2 c=p.xy-vec2(0,1.42); if(p.z>0.){ float l=length(c), m=abs(l-.265)-.004; m=min(m,seg2(c,vec2(0,.265),vec2(.229,-.132))); m=min(m,seg2(c,vec2(.229,-.132),vec2(-.229,-.132))); m=min(m,seg2(c,vec2(-.229,-.132),vec2(0,.265))); m=min(m,abs(length(c+vec2(0,.045))-.085)-.004); m=min(m,seg2(c,vec2(0,.265),vec2(.02,-.46))); m+=.010*noise(vec3(c*30.,1.)); float e=smoothstep(.026,.006,m); s.x+=e*.032; if(e>.5) s.y=GORE; }
  // argolas e correntes
  s=U(s,vec2(min(torus(p-vec3(.34,.80,.36),.062,.014),torus(p-vec3(-.34,.80,.36),.062,.014)),RUST)); s=U(s,vec2(chain(p,vec3(-.34,.75,.37),vec3(.02,.50,.34),7.,.030),RUST)); s=U(s,vec2(chain(p,vec3(.34,.75,.37),vec3(.0,.50,.34),7.,.030),RUST));
  // pelo nos ombros e no quadril
  float fu=ell(q-vec3(.60,1.88,-.10),vec3(.38,.20,.30))+.07*noise(p*vec3(22,4,22)); fu=min(fu,ell(p-vec3(0,1.86,-.24),vec3(.50,.26,.26))+.06*noise(p*vec3(22,4,22))); fu=smin(fu,cone(p,vec3(0,1.86,-.17),vec3(0,CUT-.34,-.09),.30,.17)+.05*noise(p*vec3(24,3.5,24))-.02,.10); float hp=ell(p-vec3(0,-.02,-.02),vec3(.60,.42,.42))+.09*noise(p*vec3(22,3,22)); hp=max(hp,p.y-.20-.16*q.x+.12*noise(p*vec3(20,2,20))); s=SU(s,vec2(min(fu,hp)*.8,FUR),.04);
  for(float i=0.;i<5.;i++){ vec3 A=vec3(.0,2.02-.02*i,-.30); s=U(s,vec2(cone(q,vec3(.10+.13*i,2.0-.05*i,-.22),vec3(.13+.17*i,2.26-.09*i,-.30),.045,.004),CLAW)); }
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.20,-1.10,-.06), wr=vec3(.20,-2.06,.14); vec2 s=vec2(armBase(p,el,wr,.180,.150),FLESH); if(noise(p*2.1+vec3(2,7,1))>.58) s.y=FLESH2;
  float fu=min(cone(p,vec3(-.06,.02,-.02),mix(vec3(0),el,.55),.235,.165),cone(p,mix(el,wr,.05)+vec3(.05,0,-.03),mix(el,wr,.70)+vec3(.04,0,-.02),.185,.115)); fu+=.095*noise(p*vec3(22,3.5,22)); s=SU(s,vec2(fu*.8,FUR),.03);
  s=SU(s,hand(p-wr-vec3(0,-.03,.02),1.15,.064,.26,FLESH2,2.),.05);
  s=U(s,vec2(cone(p,el+vec3(.04,.02,-.06),el+vec3(.30,.20,-.14),.055,.005),CLAW)); s=U(s,vec2(min(torusY(p-wr-vec3(0,.10,-.02),.145,.030),torusY(p-wr-vec3(0,.17,-.03),.150,.022)),RUST)); s=U(s,vec2(chain(p,wr+vec3(.13,.08,.08),wr+vec3(.22,-.46,.06),6.,.036),RUST));
  s=sutured(s,p,vec2(.02,-1.70),vec2(.22,-1.92),.010,5.,.0);
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  // jarrete para trás, como nos bodes
  vec3 kn=vec3(.13,-.92,.24), hk=vec3(.06,-1.66,-.26), an=vec3(.10,-2.28,.02);
  float d=cone(p,vec3(0,.02,0),kn,.300,.185); d=smin(d,ell(p-vec3(.06,-.42,.10),vec3(.27,.46,.29)),.12); d=smin(d,cone(p,kn,hk,.175,.095),.08); d=smin(d,cone(p,hk,an,.090,.075),.05); d+=.075*noise(p*vec3(20,3.,20))*smoothstep(-2.2,-1.5,p.y); d=smin(d,cone(p,hk+vec3(0,.02,-.02),hk+vec3(0,.14,-.14),.06,.02),.05); vec2 s=vec2(d*.85,FUR);
  float tf=cone(p,vec3(.09,-1.96,-.10),an+vec3(.02,-.04,.04),.12,.155)+.10*noise(p*vec3(24,3,24)); s=SU(s,vec2(tf*.8,FUR),.03);
  // casco fendido
  for(float k=-1.;k<=1.;k+=2.){ vec3 c=vec3(.13+.095*k,-2.38,.12); float h=cone(p,c+vec3(-.02*k,.12,-.06),c+vec3(.015*k,-.06,.14),.080,.100); h=max(h,-(p.y+2.50)); h=max(h,-k*(p.x-.13)+.012); s=U(s,vec2(h-.004*sin(p.y*90.),CLAW)); }
  s=U(s,vec2(length(vec2(length((p-vec3(.09,0,-.10)).xz)-.115,p.y+1.96))-.026,RUST));
  return s;
}`,
};
