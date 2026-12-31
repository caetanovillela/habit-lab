// Os velhos conhecidos: vampiro, criatura, visitante do espaço, lobo e outras figuras de cinema mudo e feira.

/** O vampiro careca do cinema mudo. */
export const nosferatu = {
  nape: [.12, 'FLESH'], cap: 'WOOL',
  colors: { A: '#bdb7a4', B: '#8d7f74', C: '#1b1a20' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(-.12); p.xy*=rot(.04); vec3 q=ab(p);
  // crânio alto e pelado, têmporas fundas
  float d=ell(p-vec3(0,1.20,-.10),vec3(.40,.60,.50)); d=smin(d,ell(p-vec3(0,.66,.12),vec3(.225,.42,.28)),.16); d=smax(d,-ell(q-vec3(.41,1.10,.20),vec3(.10,.20,.16)),.10); d=smin(d,ell(q-vec3(.21,.80,.25),vec3(.10,.050,.11)),.06); d=smin(d,ell(p-vec3(0,.36,.24),vec3(.085,.085,.09)),.06);
  d=smax(d,-ell(q-vec3(.235,.58,.32),vec3(.080,.17,.13)),.07); d=smin(d,cone(q,vec3(.045,1.055,.405),vec3(.285,1.145,.29),.058,.050),.045); d=smax(d,-ell(q-vec3(.155,.950,.455),vec3(.115,.090,.15)),.04);
  // nariz adunco
  d=smin(d,cone(p,vec3(0,1.03,.38),vec3(0,.84,.545),.042,.052),.045); d=smin(d,cone(p,vec3(0,.84,.545),vec3(0,.745,.500),.050,.034),.03); d=smin(d,ell(q-vec3(.052,.775,.44),vec3(.036,.034,.050)),.025);
  // orelhas de morcego
  float er=ell(q-vec3(.445,1.03,-.09),vec3(.050,.19,.130)); er=smin(er,cone(q,vec3(.45,1.10,-.10),vec3(.60,1.52,-.20),.090,.010),.07); er=smax(er,-ell(q-vec3(.475,1.05,.00),vec3(.050,.15,.085)),.03); d=smin(d,er,.05);
  if(p.z>0.){ d+=carve(q.xy,vec2(.06,1.28),vec2(.27,1.32),.016,.018)+carve(q.xy,vec2(.05,1.38),vec2(.25,1.42),.016,.015)+carve(q.xy,vec2(.045,1.13),vec2(.055,1.24),.013,.018)+carve(q.xy,vec2(.085,.765),vec2(.185,.53),.018,.024)+carve(q.xy,vec2(.10,.855),vec2(.23,.865),.012,.014); for(float i=0.;i<4.;i++) d+=carve(q.xy,vec2(.025+.035*i,.625),vec2(.020+.040*i,.685),.009,.010); }
  vec2 s=vec2(d,FLESH); if(noise(p*2.3+vec3(5,1,2))>.62) s.y=FLESH2;
  if(p.z>.05&&length((q.xy-vec2(.155,.945))*vec2(1.,1.12))+.045*(noise(p*15.)-.5)<.128) s.y=DARK;
  // boca entreaberta com os dois dentes de rato
  s=dig(s,ell(p-vec3(0,.560,.42),vec3(.100,.045,.17)),.012,GORE); for(float k=-1.;k<=1.;k+=2.) s=U(s,vec2(cone(p,vec3(.021*k,.610,.375),vec3(.014*k,.440,.400),.025,.005),BONE)); s=U(s,vec2(teeth(p,vec3(0,.518,.350),.075,.026,1.,.032,.012,1.,5.),BONE));
  // olhos arregalados
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.155*k,.950,.325); eyeAt(p,e,.092,vec3(.03*k,.02,1),vec3(.17,.12,.09),0.); s=U(s,vec2(sph(p-e,.092),EYE)); s=SU(s,vec2(cone(p,vec3(.075*k,1.115,.415),vec3(.285*k,1.185,.31),.018,.012),RAVEN),.01); }
  // tufos atrás das orelhas
  for(float i=0.;i<6.;i++){ float r=h11(i*3.1+2.); vec3 A=vec3(.33+.02*r,1.00-.05*i,-.24-.03*i), B=A+vec3(.10+.05*r,-.20-.10*r,-.06); s=U(s,vec2(cone(q,A,B,.030,.004)*.85,HAIR)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.38,-.05),vec3(.54,.62,.35)); d=smin(d,cone(q,vec3(.10,1.98,-.13),vec3(.70,1.86,-.06),.16,.15),.13); d=shoulder(d,q,1.02,.150); d=smin(d,ell(p-vec3(0,.62,-.04),vec3(.35,.60,.26)),.18); d=smin(d,throat(p,CUT,.88),.12); vec2 s=vec2(d,FLESH);
  // sobrecasaca preta, abotoada até o pescoço, ombros altos
  float an=atan(p.x,p.z), c=d-.030; c=smin(c,cone(p*vec3(1.,1.,1.14),vec3(0,.60,-.03),vec3(0,-.62,-.03),.36,.52),.12); c=smin(c,ell(q-vec3(.68,1.90,-.05),vec3(.17,.10,.17)),.10); c-=.024*pow(.5+.5*sin(an*7.+1.7*noise(p*1.6)),2.)*smoothstep(.60,.10,p.y); c+=.010*ridge(vec3(p.x*2.6,p.y*3.4,p.z*2.6)); if(p.z>0.) c+=carve(p.xy,vec2(.055,1.95),vec2(.075,-.6),.012,.030)-carve(q.xy,vec2(.10,1.96),vec2(.33,1.62),.055,.016);
  c=max(c,p.y-2.24); c=max(c,-(p.y+.46+.05*noise(vec3(p.x*6.,1.,p.z*6.)))); vec2 k=vec2(c*.8,WOOL); s=U(s,k);
  // botões, gola em pé, lenço encardido
  for(float i=0.;i<9.;i++){ float y=1.80-.215*i; s=U(s,vec2(length(vec3(p.x+.030,p.y-y,max(c-.012,0.)))-.036+step(p.z,0.),LEATHER)); }
  float cr=length(p.xz-vec2(0,-.05)); s=U(s,vec2(max(abs(cr-.258-.10*(p.y-2.))-.024,max(abs(p.y-2.06)-.115+.05*cos(an)*.6,.07-q.x*step(0.,p.z)))*.8,WOOL)); s=U(s,vec2(max(ell(p-vec3(0,1.98,.10),vec3(.15,.12,.19)),-(p.y-1.90))-.012*sin(p.y*50.),BAND));
  // terra do caixão nos ombros e uma corrente de relógio
  s=U(s,vec2(chain(p,vec3(.05,.98,.345),vec3(.29,1.12,.30),7.,.020),BRASS));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.05), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.118,.100); vec2 s=vec2(d,FLESH); float a=atan(p.x-.16,p.z);
  // manga justa, punho curto
  float c=smin(d-.022,min(cone(p,vec3(-.02,.04,0),el,.170,.140),cone(p,el,mix(el,wr,.86),.140,.128)),.05); c-=.014*ridge(vec3(p.x*3.,p.y*4.+a,p.z*3.))+.012*sin(p.y*17.+a*2.)*exp(-pow((p.y+1.10)/.22,2.)); c=max(c,-(p.y+1.88+.03*sin(a*2.))); s=U(s,vec2(c*.82,WOOL)); s=U(s,vec2(max(abs(length((p-wr).xz-vec2(-.005,-.025))-.112)-.012,abs(p.y-wr.y-.17)-.055),BAND));
  for(float i=0.;i<3.;i++) s=U(s,vec2(sph(p-vec3(.312,-1.80+.10*i,.10),.026),LEATHER));
  // a mão que faz a sombra
  s=SU(s,hand(p-wr-vec3(0,-.03,.02),1.16,.042,.26,FLESH,2.),.04);
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.07), an=vec3(.08,-2.14,-.02); float a=atan(p.x-.07,p.z);
  // abas da casaca e calça estreita
  float c=cone(p,vec3(0,.05,0),kn,.235,.170); c=smin(c,cone(p,kn,an,.165,.140),.08); c-=.014*ridge(vec3(p.x*3.,p.y*3.4,p.z*3.))+.014*sin(p.y*15.+a)*exp(-pow((p.y+1.12)/.20,2.)); if(p.z>0.) c-=carve(p.xy,vec2(.06,-.3),vec2(.08,-2.1),.018,.018); c=max(c,-(p.y+2.10)); vec2 s=vec2(c*.85,WOOL);
  float k=skirt(p,-.98,.10,.345,.365,5.,.034); if(p.z>0.) k=max(k,.07-p.x-.05*p.y); s=U(s,vec2(k*.78,WOOL));
  s=U(s,vec2(shoe(p,an+vec3(0,.0,.01),.94)-.004*ridge(p*9.),LEATHER)); s=U(s,vec2(cone(p,an+vec3(.13,-.27,.36),an+vec3(.20,-.29,.52),.075,.030),LEATHER));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** A criatura do doutor: grande, costurada e dentro de um paletó que não é dela. */
export const prometeu = {
  nape: [.08, 'FLESH'], cap: 'COAT',
  colors: { A: '#7f8768', B: '#6a5a4c', C: '#30353c' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.10); p.xy*=rot(-.03); vec3 q=ab(p);
  // testa alta e quadrada, sobrancelha pesada, queixo largo
  float d=ell(p-vec3(0,1.10,-.08),vec3(.45,.50,.52)); d=smin(d,box(p-vec3(0,1.30,-.05),vec3(.36,.25,.41),.17),.14); d=smin(d,ell(p-vec3(0,.68,.12),vec3(.31,.42,.34)),.15); d=smin(d,cone(q,vec3(.29,.50,.10),vec3(.09,.28,.31),.10,.105),.09); d=smin(d,ell(q-vec3(.26,.82,.27),vec3(.115,.060,.13)),.06);
  d=smin(d,cone(q,vec3(.03,1.085,.445),vec3(.35,1.075,.31),.082,.066),.05); d=smax(d,-ell(q-vec3(.175,.935,.49),vec3(.125,.092,.15)),.045); d=smin(d,cone(p,vec3(0,1.03,.43),vec3(.01,.79,.54),.052,.070),.05); d=smax(d,-ell(q-vec3(.035,.735,.55),vec3(.026,.026,.05)),.02); d=smax(d,-ell(q-vec3(.335,.62,.32),vec3(.10,.17,.15)),.08); d=smin(d,ell(q-vec3(.455,.90,-.05),vec3(.050,.145,.095)),.04);
  if(p.z>0.) d+=carve(q.xy,vec2(.10,.755),vec2(.225,.545),.018,.026)+carve(p.xy,vec2(-.17,.555),vec2(.17,.560),.015,.040)-carve(p.xy,vec2(-.13,.590),vec2(.13,.590),.026,.018)-carve(p.xy,vec2(-.11,.525),vec2(.11,.525),.028,.022)+carve(p.xy,vec2(-.02,1.10),vec2(-.02,1.19),.014,.02);
  vec2 s=vec2(d,FLESH); if(p.x>.05+.20*(noise(p*4.)-.5)&&p.y<.92) s.y=FLESH2;
  // calota reaberta: costura e grampos de ferro
  s=sutured(s,p,vec2(-.40,1.30),vec2(.40,1.26),.018,12.,.0); s=sutured(s,p,vec2(.24,1.24),vec2(.30,.62),.014,8.,.05); s=sutured(s,p,vec2(-.30,.70),vec2(-.10,.62),.012,4.,.1);
  for(float k=-1.;k<=1.;k+=2.){ vec3 c=vec3(.20*k,1.285,.0); float g=max(max(abs(p.x-c.x)-.022,abs(p.y-c.y)-.100),abs(d-.016)-.018)+step(p.z,0.); s=U(s,vec2(g*.85,RUST)); s=U(s,vec2(length(vec3(p.x-c.x,abs(p.y-c.y)-.082,max(d-.034,0.)))-.024+step(p.z,0.),BRASS)); }
  // eletrodo em cada têmpora
  s=U(s,vec2(min(cyl(q,vec3(.40,1.12,.04),vec3(.515,1.12,.04),.050),cyl(q,vec3(.505,1.12,.04),vec3(.540,1.12,.04),.074)),RUST));
  // olhos cansados, um deles leitoso
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.172*k,.930,.340); s=SU(s,vec2(smax(sph(p-e,.122),-(abs(p.y-.905)-.050),.02),FLESH2),.02); eyeAt(p,e,.102,vec3(-.02*k,-.06,1),vec3(.34,.30,.12),k>0.?1.:0.); s=U(s,vec2(sph(p-e,.102),EYE)); }
  // cabelo ralo, preto e chapado
  float hc=ell(p-vec3(0,1.16,-.12),vec3(.475,.500,.520)); hc=max(hc,dot(p-vec3(0,1.52,.16),vec3(0,-.50,.87))); hc=max(hc,.56+.20*noise(p*vec3(16.,1.,16.))-p.y); s=U(s,vec2(hc*.85,RAVEN));
  for(float i=0.;i<15.;i++){ float r=h11(i*2.9+3.), h=h11(i*4.7+1.), t=i/14.*2.-1.; vec3 A=vec3(.10*t-.06,1.63-.05*abs(t),.10-.12*abs(t)), B=vec3(.36*t,1.44-.18*abs(t),.33-.36*t*t), C=B+vec3(.10*t+.04*(r-.5),-.13-.34*abs(t)*(.5+.6*h)-.05*r,.03-.10*abs(t)); s=U(s,vec2(min(cone(p,A,B,.060,.044),cone(p,B,C,.044,.004))*.85,RAVEN)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.38,-.03),vec3(.68,.68,.42)); d=smin(d,cone(q,vec3(.12,1.97,-.12),vec3(.74,1.86,-.05),.20,.17),.13); d=shoulder(d,q,1.12,.190); d=smin(d,ell(q-vec3(.28,1.54,.24),vec3(.28,.17,.13)),.09); d=smin(d,ell(p-vec3(0,.56,-.03),vec3(.42,.58,.31)),.18); d=smin(d,ell(p-vec3(0,.04,-.02),vec3(.50,.32,.35)),.16); d=smin(d,throat(p,CUT,1.18),.13);
  if(p.z>0.) d+=carve(p.xy,vec2(0,1.66),vec2(0,.98),.030,.028); vec2 s=vec2(d,FLESH); if(p.x<.02+.2*(noise(p*3.)-.5)&&p.y<1.42) s.y=FLESH2;
  s=sutured(s,p,vec2(-.02,1.94),vec2(.01,.60),.022,17.,.0); s=sutured(s,p,vec2(-.34,1.44),vec2(.32,1.38),.018,10.,.0); s=sutured(s,p,vec2(-.22,1.02),vec2(-.05,.86),.014,4.,.0);
  // paletó curto, aberto no peito, com remendos
  float an=atan(p.x,p.z), c=d-.034-.012*ridge(vec3(p.x*2.4,p.y*3.,p.z*2.4)); c=smin(c,ell(q-vec3(.74,1.80,-.03),vec3(.22,.13,.22)),.10); float op=.13+.30*smoothstep(.55,2.0,p.y); if(p.z>0.) c=max(c,op-q.x+.02*noise(p*9.)); c=max(max(c,p.y-2.02),-(p.y+.02+.09*noise(vec3(p.x*7.,1.,p.z*7.)))); s=U(s,vec2(c*.85,COAT));
  if(p.z>0.){ float lp=max(max(abs(q.x-op-.085)-.085,abs(d-.058)-.018),max(p.y-1.96,.92-p.y)); lp=max(lp,-(abs(p.y-1.42-.3*(q.x-op))-.012)); s=U(s,vec2(lp*.85,COAT)); }
  s=U(s,vec2(max(max(abs(p.x+.44)-.095,abs(p.y-.62)-.105),abs(c-.008)-.013)+step(p.z,0.),CLOTH)); for(float i=0.;i<3.;i++) s=U(s,vec2(length(vec3(p.x-op-.05+.0,p.y-.86+.24*i,max(c-.012,0.)))-.034+step(p.z,0.),BONE));
  // corda no lugar do cinto e a calça por baixo
  float hp=max(smin(d-.026,slacks(p,q,1.10),.06),p.y-.16); s=U(s,vec2(hp-.012*ridge(vec3(p.x*3.,p.y*4.,p.z*3.)),WOOL)); float rp=length(vec2(d-.040,p.y-.155-.03*sin(an*2.)))-.034-.006*sin(an*44.+p.y*60.); s=U(s,vec2(rp*.8,STRAW)); s=U(s,vec2(cone(p,vec3(.06,.14,.38),vec3(.11,-.26,.42),.030,.020),STRAW));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.12,-.06), wr=vec3(.20,-2.12,.14); float d=armBase(p,el,wr,.160,.142); vec2 s=vec2(d,FLESH); float a=atan(p.x-.16,p.z); if(p.y<-1.72) s.y=FLESH2;
  // manga curta demais
  float c=smin(d-.024,min(cone(p,vec3(-.02,.04,0),el,.205,.180),cone(p,el,mix(el,wr,.62),.180,.172)),.05); c-=.016*ridge(vec3(p.x*2.6,p.y*3.6+a,p.z*2.6))+.014*sin(p.y*15.+a*2.)*exp(-pow((p.y+1.12)/.24,2.)); c=max(c,-(p.y+1.50+.06*noise(vec3(p.x*9.,1.,p.z*9.)))); c=max(c,-(c+.05)); s=U(s,vec2(c*.82,COAT));
  // o punho foi trocado: costura em volta, grampos
  float y=p.y+1.74-.03*sin(a*2.); s.x+=.030*exp(-y*y/.0005); if(abs(y)<.011&&s.x<.03) s.y=GORE; float f=fract(a*10./6.2832)-.5, th=length(vec3(f*.13,max(abs(y)-.055,0.),d-.010))-.014; s=U(s,vec2(th*.8,THREAD)); s=U(s,vec2(max(max(abs(p.x-.18)-.020,abs(y)-.085),abs(d-.016)-.016)+step(p.z,0.),RUST));
  s=SU(s,hand(p-wr-vec3(0,-.03,.02),1.02,.066,.05,FLESH2,7.),.05);
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.08,.08), an=vec3(.08,-2.02,-.02); float a=atan(p.x-.07,p.z); vec2 s;
  float c=cone(p,vec3(0,.05,0),kn,.272,.205); c=smin(c,cone(p,kn,vec3(.08,-1.82,-.02),.200,.190),.08); c-=.018*ridge(vec3(p.x*2.6,p.y*3.2,p.z*2.6))+.018*sin(p.y*13.+a)*exp(-pow((p.y+1.10)/.24,2.)); c=max(c,-(p.y+1.76+.10*noise(vec3(p.x*8.,1.,p.z*8.)))); s=vec2(c*.82,WOOL); s=U(s,vec2(max(max(abs(p.x-.12)-.090,abs(p.y+1.02)-.115),abs(c-.006)-.014)+step(p.z,0.),CLOTH));
  // botina de sola grossa, com chapa e cadarço de arame
  float b=cone(p,vec3(.08,-1.72,-.03),an,.165,.160); b=max(b,p.y+1.72); b=smin(b,cone(p,an+vec3(0,-.10,0),vec3(.19,-2.20,.30),.165,.150),.12); b=smin(b,ell(p-an-vec3(-.02,-.14,-.08),vec3(.145,.15,.17)),.06); b-=.008*ridge(vec3(p.x*4.,p.y*8.,p.z*4.)); s=U(s,vec2(b,LEATHER));
  vec3 u=p-vec3(.13,-2.385,.10); u.xz*=rot(.30); s=U(s,vec2(box(u,vec3(.175-.03*smoothstep(.1,.4,abs(u.z)),.115,.375),.030),LEATHER)); s=U(s,vec2(max(box(u,vec3(.182,.115,.382),.030),abs(u.y-.02)-.022),RUST)); for(float i=0.;i<5.;i++) s=U(s,vec2(sph(u-vec3(-.13+.065*i,-.045,.365-.02*abs(i-2.)),.020),BRASS));
  if(p.z>0.) for(float i=0.;i<4.;i++){ float h=abs(p.y+1.80+.085*i-.3*(p.x-.09)*(mod(i,2.)*2.-1.)); s=U(s,vec2(max(max(h-.011,abs(p.x-.09)-.075),abs(b-.012)-.012),BRASS)); }
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** O que caiu do céu, depois da autópsia. */
export const visitante = {
  nape: [.42, 'SLICK'], cap: 'SLICK',
  colors: { A: '#69746c', B: '#101416', C: '#3c4a4c', E: '#8dffc8' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.10); p.xy*=rot(.05); vec3 q=ab(p);
  // crânio enorme, queixo mínimo
  float d=ell(p-vec3(0,1.32,-.12),vec3(.60,.58,.62)); d=smin(d,ell(p-vec3(0,.86,.08),vec3(.30,.40,.34)),.22); d=smin(d,ell(p-vec3(0,.56,.20),vec3(.095,.095,.10)),.12); d=smax(d,-ell(q-vec3(.30,.70,.30),vec3(.12,.16,.16)),.12);
  d=smax(d,-ell(q-vec3(.225,1.02,.50),vec3(.200,.140,.18)),.06); if(p.z>0.){ d+=carve(p.xy,vec2(0,1.86),vec2(0,1.25),.045,.030)+carve(q.xy,vec2(.07,1.42),vec2(.30,1.54),.020,.016)+carve(q.xy,vec2(.022,.800),vec2(.026,.850),.011,.030)+carve(p.xy,vec2(-.060,.665),vec2(.060,.668),.009,.026); } else d+=carve(p.xy,vec2(0,1.90),vec2(0,.9),.05,.034);
  float v=smoothstep(.93,.99,ridge(p*vec3(3.1,2.6,3.1)+.6*noise(p*3.))); d-=.016*v*smoothstep(1.0,1.3,p.y); vec2 s=vec2(d,SLICK);
  // olhos negros, oblíquos e molhados; ao dormir, a pálpebra cobre
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=p-vec3(.222*k,1.020,.335); e.xy*=rot(.52*k); e.xz*=rot(.42*k); float o=ell(e,vec3(.205,.118,.110)); s=SU(s,vec2(smax(o-.024,-ell(e-vec3(0,0,.07),vec3(.188,.098,.15)),.02),SLICK),.02); s=U(s,vec2(o,uShut>.5?SLICK:RUBBER)); if(uShut>.5) s.x+=.020*smoothstep(.014,.004,abs(e.y+.02))*step(o,.02); }
  // corte da autópsia, fechado às pressas
  s=sutured(s,p,vec2(-.50,1.60),vec2(.18,1.74),.016,10.,.0); s=sutured(s,p,vec2(.18,1.74),vec2(.30,1.50),.013,5.,.0);
  // sonda de metal na testa
  vec3 a=vec3(.10,1.50,.42), u=normalize(vec3(.30,.30,.90)); s=U(s,vec2(cone(p,a,a+u*.26,.012,.012),RUST)); s=U(s,vec2(cyl(p,a+u*.20,a+u*.36,.034),BRASS)); s=U(s,vec2(cable(p,a+u*.36,a+vec3(.28,.16,.30),a+vec3(.46,-.20,.0),vec3(.50,1.16,-.30),.014),DARK));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.42,-.04),vec3(.47,.55,.32)); d=smin(d,cone(q,vec3(.08,1.94,-.10),vec3(.68,1.82,-.05),.105,.100),.12); d=shoulder(d,q,.86,.140); d=smin(d,ell(p-vec3(0,.70,-.04),vec3(.235,.56,.185)),.18); d=smin(d,ell(p-vec3(0,.10,-.02),vec3(.36,.24,.25)),.16); d=smin(d,cone(q,vec3(.30,.28,.05),vec3(.17,.02,.17),.060,.050),.08); d=smin(d,throat(p,CUT,.70),.12);
  // costelas demais, muito finas
  float ry=p.y+.50*q.x*q.x, rm=smoothstep(.60,.76,p.y)*smoothstep(1.70,1.54,p.y)*smoothstep(.04,.12,q.x)*smoothstep(-.30,.05,p.z); d-=.030*rm*pow(.5+.5*cos(ry*62.),1.5); if(p.z>0.) d+=carve(q.xy,vec2(.10,1.86),vec2(.52,1.90),.026,.022); else for(float i=0.;i<9.;i++) d-=.030*exp(-pow(length((p.xy-vec2(0,.40+.17*i))*vec2(1.,1.3))/.042,2.));
  vec2 s=vec2(d,SLICK);
  // o tórax foi aberto: uma luz que não é de lâmpada
  float ho=ell(p-vec3(0,1.30,.30),vec3(.085,.250,.18))+.03*(noise(p*12.)-.5); s=dig(s,ho,.02,GORE); s=U(s,vec2(ell(p-vec3(0,1.30,.155),vec3(.062,.185,.060))-.010*noise(p*18.),GLOW)); for(float i=0.;i<4.;i++){ float y=1.44-.095*i; s=U(s,vec2(cone(p,vec3(-.090,y,.300),vec3(.090,y-.018,.300),.0125,.0125),RUST)); }
  s=sutured(s,p,vec2(-.40,1.74),vec2(-.05,1.56),.015,8.,.0); s=sutured(s,p,vec2(.40,1.74),vec2(.05,1.56),.015,8.,.0); s=sutured(s,p,vec2(0,1.03),vec2(.0,.36),.017,11.,.0);
  // etiqueta do necrotério e fita de contenção
  float an=atan(p.x,p.z); s=U(s,vec2(max(abs(p.y-.17-.05*sin(an+1.))-.075,abs(d-.024)-.018)+.004*sin(p.y*70.),BAND)); s=U(s,vec2(max(max(abs(p.y-.17-.05*sin(an+1.))-.030,abs(d-.044)-.012),abs(p.x+.10)-.30),LEATHER)); s=U(s,vec2(max(max(abs(p.x-.12)-.055,abs(p.y-.16)-.048),abs(d-.060)-.014)+step(p.z,0.),BRASS));
  vec3 g=p-vec3(-.17,-.10,.34); g.xy*=rot(.2); s=U(s,vec2(box(g,vec3(.075,.115,.007),.004),BAND)); s=U(s,vec2(cone(p,vec3(-.15,.13,.27),vec3(-.17,.0,.34),.007,.007),STRAW)); if(g.z>0.&&abs(g.x)<.05&&s.y==BAND&&abs(fract(g.y*22.)-.5)<.14&&abs(g.y)<.075) s.y=DARK;
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.16,-1.10,-.05), wr=vec3(.20,-2.02,.14); float d=armBase(p,el,wr,.098,.084); vec2 s=vec2(d,SLICK);
  // quatro dedos muito longos, com ventosa na ponta
  vec3 w=p-wr-vec3(0,-.02,.02); vec2 h=hand(w,1.62,.036,.0,SLICK,8.); h.y=SLICK; s=SU(s,h,.05);
  for(int i=0;i<4;i++){ float f=float(i), r=h11(f*5.7+8.); vec3 a=vec3(-.14+.105*f,-.40-.05*sin(f*1.05),.03), b=a+vec3((f-1.35)*.075,-.33*1.62*(1.-.12*abs(f-1.5)),.10+.05*r), c=b+vec3((f-1.5)*.03+.03*(r-.5),-.30*1.62*(1.-.12*abs(f-1.5)),-.02-.10*r); s=SU(s,vec2(ell(w-c,vec3(.034,.040,.036)),SLICK),.02); }
  // pulseira de contenção e agulha
  s=U(s,vec2(max(abs(length((p-wr).xz-vec2(0,-.02))-.082)-.014,abs(p.y-wr.y-.16)-.060),LEATHER)); s=U(s,vec2(max(length(p.yz-vec2(wr.y+.16,wr.z+.02))-.030,abs(p.x-wr.x-.092)-.020),BRASS));
  s=U(s,vec2(cyl(p,vec3(.11,-1.36,.10),vec3(.13,-1.24,.24),.026),GLASS)); s=U(s,vec2(cone(p,vec3(.13,-1.24,.24),vec3(.135,-1.19,.30),.014,.014),BRASS)); s=U(s,vec2(cable(p,vec3(.135,-1.19,.30),vec3(.26,-1.02,.26),vec3(.27,-.72,.10),vec3(.10,-.55,-.10),.011),WAX));
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.12,.09), an=vec3(.07,-2.20,-.02); float d=legBase(p,kn,an,.150,.108); d=smin(d,ell(p-vec3(.01,-.05,.0),vec3(.20,.26,.20)),.14); vec2 s=vec2(d,SLICK);
  s=SU(s,foot(p-an-vec3(0,-.01,.02),.078,.0,SLICK,6.),.05); if(s.y==CLAW) s.y=SLICK;
  s=sutured(s,p,vec2(.10,-.46),vec2(.08,-.92),.013,8.,.0);
  // tala de metal na canela
  float r=9.; for(float k=-1.;k<=1.;k+=2.) r=min(r,cone(p,kn+vec3(.110*k,-.18,.02),an+vec3(.092*k,.20,.02),.014,.013)); for(float i=0.;i<2.;i++) r=min(r,length(vec2(length(p.xz-mix(kn,an,.28+.46*i).xz-vec2(.015,-.01))-.122+.022*i,p.y-mix(kn,an,.28+.46*i).y))-.016); s=U(s,vec2(r,RUST)); s=U(s,vec2(cone(p,kn+vec3(0,-.42,.09),kn+vec3(.0,-.42,.21),.012,.012),BRASS));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Lobisomem no meio da troca: a camisa não resistiu. */
export const lobo = {
  nape: [.06, 'FUR'], cap: 'FUR',
  colors: { A: '#5a4a3e', B: '#7a5f4c', C: '#5c5648' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.16); p.yz*=rot(-.04); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.12,-.10),vec3(.42,.44,.50)); d=smin(d,cone(p,vec3(0,.93,.20),vec3(0,.84,.76),.235,.135),.16); d=smin(d,cone(p,vec3(0,.70,.12),vec3(0,.60,.58),.190,.100),.08); d=smin(d,cone(q,vec3(.05,1.10,.38),vec3(.28,1.20,.24),.070,.060),.07); d=smin(d,cone(q,vec3(.33,.80,.05),vec3(.42,.42,-.05),.19,.10),.12);
  // orelhas pontudas
  float er=cone(q,vec3(.27,1.42,-.14),vec3(.44,1.92,-.20),.145,.018); er=smax(er,-ell(q-vec3(.36,1.62,-.05),vec3(.070,.21,.085)),.03); d=smin(d,er,.06);
  float f=.055*noise(p*vec3(12.,5.,12.))+.030*noise(p*vec3(30.,9.,30.)); vec2 s=vec2(d-f*smoothstep(.62,.30,p.z)+.02,FUR);
  // tufos na nuca, no queixo e nas bochechas
  for(float i=0.;i<22.;i++){ float r=h11(i*2.7+1.), h=h11(i*4.1+3.), k=mod(i,2.)<.5?-1.:1., t=floor(i*.5)/10.; vec3 A=vec3(k*(.36+.05*r),1.28-.86*t,-.02-.26*r), n=normalize(vec3(k*.75,-.75+.3*h,.05-.3*r)); s=U(s,vec2(cone(p,A,A+n*(.22+.14*h),.080,.006)*.8,FUR)); }
  // boca aberta, com lábio preto e dentes
  s=dig(s,ell(p-vec3(0,.715,.50),vec3(.150,.058,.40)),.02,GORE); s=U(s,vec2(ell(p-vec3(0,.690,.46),vec3(.080,.026,.24)),WAX));
  for(float k=-1.;k<=1.;k+=2.){ s=U(s,vec2(cone(p,vec3(.085*k,.780,.745),vec3(.078*k,.610,.790),.030,.004),BONE)); s=U(s,vec2(cone(p,vec3(.072*k,.655,.655),vec3(.070*k,.800,.680),.026,.004),BONE)); for(float i=0.;i<4.;i++){ float z=.66-.085*i; s=U(s,vec2(cone(p,vec3((.115+.012*i)*k,.775,z),vec3((.110+.012*i)*k,.700,z+.01),.022,.004),BONE)); s=U(s,vec2(cone(p,vec3((.095+.012*i)*k,.665,z-.06),vec3((.095+.012*i)*k,.735,z-.05),.020,.004),BONE)); } }
  s=U(s,vec2(ell(p-vec3(0,.915,.865),vec3(.085,.062,.055)),DARK)); if(p.z>.55&&p.y>.80) s.x+=carve(q.xy,vec2(.05,.84),vec2(.12,.90),.010,.014);
  // olhos ainda de gente
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.175*k,1.055,.355); s=U(s,vec2(smax(sph(p-e,.108),-(abs(p.y-1.045-.10*(abs(p.x)-.17))-.046),.015),DARK)); eyeAt(p,e,.090,vec3(-.02*k,-.03,1),vec3(.62,.40,.05),0.); s=U(s,vec2(sph(p-e,.090),EYE)); }
  if(p.z>.1){ float c=min(seg2(p.xy,vec2(.10,1.36),vec2(.30,.90)),seg2(p.xy,vec2(.17,1.38),vec2(.36,.94))); s.x+=.020*smoothstep(.020,.006,c); if(c<.013) s.y=GORE; }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float an=atan(p.x,p.z); float d=ell(p-vec3(0,1.40,-.06),vec3(.68,.66,.44)); d=smin(d,cone(q,vec3(.10,1.98,-.14),vec3(.74,1.86,-.06),.22,.18),.13); d=shoulder(d,q,1.12,.190); d=smin(d,ell(q-vec3(.27,1.56,.22),vec3(.27,.18,.14)),.06); d=smin(d,ell(p-vec3(0,.60,-.05),vec3(.34,.56,.26)),.17); d=smin(d,ell(p-vec3(0,.05,-.02),vec3(.44,.30,.31)),.15); d=smin(d,throat(p,CUT,1.2),.13); if(p.z>0.) d+=carve(p.xy,vec2(0,1.7),vec2(0,.4),.026,.026)+carve(q.xy,vec2(.03,1.36),vec2(.42,1.40),.026,.026);
  vec2 s=vec2(d,FLESH2); float bare=ell(p-vec3(0,.98,.34),vec3(.27,.46,.30))+.11*(noise(p*7.)-.5); if(bare>0.){ s.x-=.050*noise(p*vec3(11.,4.5,11.))+.028*noise(p*vec3(28.,8.,28.))-.03; s.y=FUR; }
  for(float i=0.;i<20.;i++){ float r=h11(i*2.7+1.), h=h11(i*4.1+3.), k=mod(i,2.)<.5?-1.:1., t=floor(i*.5)/9.; vec3 A=vec3(k*(.06+.60*t),2.02-.14*t+.03*r,-.10+.14*h), n=normalize(vec3(k*(.4+.5*t),-.35+.8*h*(1.-t),.40*(h-.5))); s=U(s,vec2(cone(p,A,A+n*(.17+.12*r),.075,.006)*.8,FUR)); }
  // resto da camisa, rasgada em tiras
  float c=d-.050-.014*ridge(vec3(p.x*3.,p.y*3.,p.z*3.)); float te=.30+.26*noise(vec3(an*2.2+3.,p.y*1.7,1.)); if(p.z>0.) c=max(c,te-q.x+.10*sin(p.y*17.)*.4); c=max(max(c,p.y-1.70+.12*noise(vec3(an*6.,2.,1.))),.40+.42*noise(vec3(an*3.2,5.,2.))-p.y); c=max(c,-ell(p-vec3(-.35,1.05,-.30),vec3(.16,.24,.3))-.05*noise(p*9.)); s=U(s,vec2(c*.7,CLOTH));
  // arranhões e calça presa com cinto
  if(p.z>0.) for(float i=0.;i<3.;i++){ float w=seg2(p.xy,vec2(-.20+.09*i,1.30),vec2(.0+.09*i,.80))+.012*noise(p*14.); s.x+=.026*smoothstep(.024,.006,w)*step(bare,.1); if(w<.013&&s.y==FLESH2) s.y=GORE; }
  float hp=max(smin(d-.030,slacks(p,q,1.),.06),p.y-.20); s=U(s,vec2(hp-.012*ridge(vec3(p.x*3.,p.y*4.,p.z*3.)),COAT)); s=U(s,vec2(max(abs(p.y-.19+.03*cos(an))-.050,abs(d-.052)-.020),LEATHER)); s=U(s,vec2(max(abs(max(abs(p.x)-.055,abs(p.y-.165)-.040))-.014,abs(d-.080)-.016)+step(p.z,0.),BRASS));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.12,-.06), wr=vec3(.20,-2.12,.14); float d=armBase(p,el,wr,.162,.142); float a=atan(p.x-.15,p.z); d-=.055*noise(p*vec3(11.,4.5,11.))+.030*noise(p*vec3(28.,8.,28.))-.035; vec2 s=vec2(d,FUR);
  for(float i=0.;i<12.;i++){ float r=h11(i*2.7+1.), h=h11(i*4.1+3.); vec3 A=mix(el+vec3(0,.10,0),wr,.05+.075*i)+vec3(.05*(r-.3),0,-.08); s=U(s,vec2(cone(p,A,A+vec3(.13*(r-.35),-.17-.08*h,-.12-.05*h),.070,.006)*.8,FUR)); }
  // manga que arrebentou
  float c=cone(p,vec3(-.02,.04,0),el,.225,.215)-.016*ridge(vec3(p.x*3.,p.y*3.4,p.z*3.)); c=max(max(c,-(c+.045)),.0-.46-.44*noise(vec3(a*2.2+3.,1.,2.))-p.y); s=U(s,vec2(c*.7,CLOTH));
  vec2 h=hand(p-wr-vec3(0,-.03,.02),1.06,.070,.46,FUR,3.); if(p.y<wr.y-.46) h.y=h.y==FUR?FLESH2:h.y; s=SU(s,h,.05);
  s=U(s,vec2(max(abs(length((p-wr).xz-vec2(0,-.02))-.128)-.022,abs(p.y-wr.y-.16)-.055),RUST)); s=U(s,vec2(chain(p,wr+vec3(.13,.14,.02),wr+vec3(.20,-.40,.0),6.,.026),RUST)); // algema que não segurou
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  // joelho para a frente, calcanhar no alto: perna de bicho
  vec3 kn=vec3(.09,-1.02,.20), ho=vec3(.08,-1.72,-.16), an=vec3(.10,-2.20,.0); float d=cone(p,vec3(0,.05,0),kn,.265,.170); d=smin(d,ell(p-vec3(.05,-.40,.04),vec3(.25,.46,.26)),.10); d=smin(d,cone(p,kn,ho,.165,.090),.07); d=smin(d,cone(p,ho,an,.092,.090),.05); float f=.050*noise(p*vec3(11.,4.5,11.))+.028*noise(p*vec3(28.,8.,28.))-.03; vec2 s=vec2(d-f,FUR);
  for(float i=0.;i<9.;i++){ float r=h11(i*2.7+4.), h=h11(i*4.1+1.); vec3 A=mix(kn,ho,.12*i)+vec3(.08*(r-.5),0,-.07); s=U(s,vec2(cone(p,A,A+vec3(.08*(r-.5),-.16-.08*h,-.13),.062,.006)*.8,FUR)); }
  float a=atan(p.x-.06,p.z), c=cone(p,vec3(0,.05,0),kn,.290,.235)-.018*ridge(vec3(p.x*3.,p.y*3.,p.z*3.)); c=min(c,cone(p,kn,mix(kn,ho,.55),.235,.225)); c=max(max(c,-(c+.05)),-.88-.36*noise(vec3(a*2.2,1.,2.))-p.y); s=U(s,vec2(c*.72,COAT)); float b=ell(p-kn-vec3(.02,.12,.18),vec3(.12,.15,.14))+.05*noise(p*12.); if(b<0.&&s.y==COAT) s.y=GORE;
  vec2 ft=foot(p-an-vec3(0,.0,.0),.100,.20,FUR,4.); s=SU(s,ft,.06);
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Médico da peste: bico de couro, lentes embaçadas, casaco encerado. */
export const peste = {
  nape: [.12, 'LEATHER'], cap: 'LEATHER',
  colors: { A: '#8f8470', B: '#8f6a34', C: '#4d463b', E: '#c8ff9a' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.20); vec3 q=ab(p); float d=ell(p-vec3(0,1.08,-.08),vec3(.42,.48,.48)); d=smin(d,ell(p-vec3(0,.72,.10),vec3(.27,.32,.30)),.14); d=smax(d,-ell(q-vec3(.19,1.00,.50),vec3(.13,.13,.15)),.05); vec2 s=vec2(d,LEATHER);
  // bico comprido, curvo, com costura e furos de respirar
  vec3 b=p; b.y+=.30*max(b.z-.35,0.)*max(b.z-.35,0.); float k=cone(b*vec3(1.,1.,1.),vec3(0,.86,.30),vec3(0,.70,1.30),.205,.018); k=smax(k,b.y-.955+.14*(b.z-.3),.04); s=SU(s,vec2(k,CLOTH),.03); if(p.z>.42){ s.x+=.016*smoothstep(.016,.004,abs(b.y-.80+.12*(b.z-.3)))*step(k,.03); for(float i=0.;i<9.;i++){ float z=.44+.085*i; s=U(s,vec2(length(vec3(b.z-z,max(abs(b.y-.80+.12*(z-.3))-.026,0.),max(k-.004,0.)))-.010,STRAW)); } } for(float i=0.;i<3.;i++) for(float j=0.;j<2.;j++) if(length(vec2(b.z-.60-.06*i,b.y-.70+.05*j+.01*i))<.013&&s.y==CLOTH) s.y=DARK;
  s=U(s,vec2(length(vec2(length(b.xy-vec2(0,.825))-.205,b.z-.42))-.022,LEATHER)); s=U(s,vec2(length(vec3(abs(length(b.xy-vec2(0,.825))-.215)*1.,(fract(atan(b.x,b.y-.825)*1.6)-.5)*.13,b.z-.42))-.018,BRASS));
  // lentes redondas em aro de latão
  for(float i=-1.;i<=1.;i+=2.){ vec3 e=p-vec3(.185*i,1.015,.375); e.xz*=rot(.30*i); s=U(s,vec2(max(length(e.xy)-.145,abs(e.z-.02)-.060)-.006,BRASS)); s=U(s,vec2(length(vec2(length(e.xy)-.128,e.z-.084))-.020,BRASS)); s=U(s,vec2(max(length(e.xy)-.116,abs(e.z-.070)-.020),GLASS)); for(float j=0.;j<6.;j++){ float a=j*1.047; s=U(s,vec2(sph(e-vec3(cos(a)*.128,sin(a)*.128,.098),.013),RUST)); } }
  // capuz, tiras e chapéu de aba larga
  float h=ell(p-vec3(0,1.04,-.12),vec3(.475,.58,.52)); h=max(max(h,p.z-.14-.10*q.x),.24-p.y); s=U(s,vec2(h-.012*ridge(p*vec3(4.,3.,4.)),WOOL)); s=U(s,vec2(max(abs(p.y-1.02-.10*p.z)-.030,abs(h)-.020)+step(.20,p.z),LEATHER));
  vec3 c=p-vec3(0,1.42,-.09); c.yz*=rot(-.10); c.xy*=rot(.05); float r=length(c.xz); float br=max(abs(c.y-.03*sin(atan(c.x,c.z)*3.+1.)*smoothstep(.4,.9,r)-.05*(r-.4))-.022,r-.86-.02*noise(p*8.)); float cr=max(length(c.xz)-.425+.10*c.y,max(abs(c.y-.17)-.20,0.)-.02); cr=smax(cr,-ell(c-vec3(.0,.46,.05),vec3(.30,.14,.34)),.04); s=U(s,vec2(smin(br,cr,.05)*.8,WOOL)); s=U(s,vec2(max(abs(r-.425)-.020,abs(c.y-.075)-.045),LEATHER)); s=U(s,vec2(max(max(abs(c.x-.05)-.050,abs(c.y-.075)-.055),abs(c.z-.440)-.020),BRASS));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float an=atan(p.x,p.z); float d=ell(p-vec3(0,1.38,-.05),vec3(.56,.62,.37)); d=smin(d,cone(q,vec3(.10,1.98,-.13),vec3(.70,1.85,-.06),.17,.16),.13); d=shoulder(d,q,1.03,.160); d=smin(d,ell(p-vec3(0,.62,-.04),vec3(.38,.60,.28)),.18); d=smin(d,throat(p,CUT,1.02),.12); vec2 s=vec2(d,LEATHER);
  float c=d-.032; c=smin(c,cone(p*vec3(1.,1.,1.12),vec3(0,.60,-.03),vec3(0,-.62,-.03),.37,.57),.12); c-=.030*pow(.5+.5*sin(an*8.+1.7*noise(p*1.6)),2.)*smoothstep(.70,.10,p.y); c=max(c,-(p.y+.46)); c=max(c,p.y-2.02); s=U(s,vec2(c*.8,WOOL));
  // pelerine dos ombros, com borda descosida
  float m=smin(ell(p-vec3(0,1.72,-.05),vec3(.84,.44,.50)),d-.064,.10)-.016*pow(.5+.5*sin(an*9.+noise(p*2.)),2.); float hm=1.36+.05*sin(an*5.)+.05*noise(vec3(an*7.,1.,1.)); m=max(max(m,-(m+.055)),max(hm-p.y,p.y-2.10+.2*q.x)); s=U(s,vec2(m*.74,LEATHER)); s=U(s,vec2(max(abs(length(p.xz-vec2(0,-.05))-.27-.06*sin(p.y*20.)*.2)-.030,abs(p.y-2.05+.04*cos(an))-.085),WOOL));
  // cruz de osso, cinto, frascos e um incensório aceso
  if(p.z>0.) for(float i=0.;i<5.;i++) s=U(s,vec2(length(vec3(p.x-.02,p.y-1.24+.17*i,max(c-.010,0.)))-.032,BRASS)); s=U(s,vec2(max(abs(p.y-.56+.05*cos(an+1.))-.065,abs(d-.058)-.020),LEATHER)); s=U(s,vec2(max(max(abs(p.x-.02)-.075,abs(p.y-.535)-.080),abs(d-.080)-.018)+step(p.z,0.),BRASS));
  for(float i=0.;i<3.;i++){ vec3 g=p-vec3(.20+.12*i,.37-.02*i,.35-.07*i); s=U(s,vec2(max(length(g.xz)-.044,abs(g.y)-.085)-.008,GLASS)); s=U(s,vec2(max(length(g.xz)-.026,abs(g.y-.110)-.026),STRAW)); }
  s=U(s,vec2(chain(p,vec3(-.24,.52,.34),vec3(-.27,.10,.47),7.,.017),BRASS)); vec3 l=p-vec3(-.27,-.05,.48); float lb=ell(l,vec3(.098,.115,.098)); float lw=min(abs(fract(atan(l.x,l.z)*1.2732)-.5)/1.2732*.09-.011,abs(l.y)-.016); s=U(s,vec2(ell(l,vec3(.080,.096,.080)),GLOW)); s=U(s,vec2(max(lb,lw)*.8,BRASS)); s=U(s,vec2(cone(l,vec3(0,.09,0),vec3(0,.16,0),.05,.012),BRASS));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.124,.108); vec2 s=vec2(d,LEATHER); float a=atan(p.x-.15,p.z);
  float sl=smin(d-.026,cone(p,vec3(0,.04,0),el,.180,.170),.05); sl=smin(sl,cone(p,el,vec3(.19,-1.62,.04),.170,.215),.05); sl-=.018*pow(.5+.5*sin(a*6.+1.6*noise(p*1.7)+p.y),1.6)+.010*ridge(vec3(p.x*3.,p.y*3.6,p.z*3.)); sl=max(max(sl,-(p.y+1.58)),-(sl+.05)); s=U(s,vec2(sl*.8,WOOL)); s=U(s,vec2(max(abs(p.y+1.55)-.050,abs(sl-.004)-.018)*.8,LEATHER));
  // luva de cano alto, com fivela
  float g=cone(p,vec3(.18,-1.44,-.01),wr,.165,.112)-.006*ridge(vec3(p.x*4.,p.y*8.,p.z*4.)); g=max(g,p.y+1.46); s=U(s,vec2(g*.9,LEATHER)); s=U(s,vec2(max(abs(p.y+1.84)-.028,abs(g-.008)-.012),COAT)); s=U(s,vec2(max(max(abs(p.x-.20)-.040,abs(p.y+1.84)-.042),abs(g-.022)-.012)+step(p.z,0.),BRASS));
  vec2 h=hand(p-wr-vec3(0,-.03,.02),1.12,.054,.10,LEATHER,4.); h.y=LEATHER; s=SU(s,h,.04);
  // ramo de lavanda seca atado no punho
  for(float i=0.;i<5.;i++){ vec3 A=wr+vec3(.11,.10,.05), B=A+vec3(.05+.035*i,-.40-.05*mod(i,2.),.04*(i-2.)); s=U(s,vec2(cone(p,A,B,.008,.008),STRAW)); s=U(s,vec2(ell(p-B,vec3(.026,.075,.026))-.010*noise(p*40.),SCALE)); }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.07), an=vec3(.08,-2.12,-.02); float a=atan(p.x-.05,p.z); vec2 s=vec2(cone(p,vec3(0,.05,0),kn,.20,.15),WOOL);
  float b=cone(p,vec3(.08,-1.30,-.02),an,.180,.130)-.010*ridge(vec3(p.x*4.,p.y*7.,p.z*4.))-.014*sin(p.y*20.+a)*exp(-pow((p.y+2.0)/.16,2.)); b=min(b,shoe(p,an,1.08)); s=U(s,vec2(b*.9,LEATHER)); for(float i=0.;i<3.;i++) s=U(s,vec2(max(max(abs(p.x-.17)-.030,abs(p.y+1.62+.16*i)-.026),abs(b-.010)-.014)+step(p.z,0.),BRASS));
  float k=skirt(p,-1.86,.10,.370,.470,7.,.050); if(p.z>0.) k=max(k,.06-p.x-.04*p.y); s=U(s,vec2(k*.76,WOOL));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Pierrô: cetim encardido, pompons e um sorriso que não combina com a lágrima. */
export const pierro = {
  nape: [.20, 'PORCE'], cap: 'WOOL',
  colors: { A: '#cfc9bd', B: '#8f7a3e', C: '#8b8577', E: '#8a1a1a' },
  head: `
vec2 body(vec3 p){
  p.xy*=rot(-.13); p.xz*=rot(.10); vec3 q=ab(p); float d=visage(p,q); d=smin(d,ell(p-vec3(0,1.02,-.06),vec3(.39,.46,.43)),.08); vec2 s=vec2(d,PORCE);
  // sorriso fendido até as orelhas, boca pintada pequena por cima
  float sm=length(vec2(p.x,p.y-1.02))-.405; if(p.z>.0){ float w=max(abs(sm)-.012,p.y-.80); s.x+=.030*smoothstep(.016,-.004,w); if(w<.006) s.y=DARK; for(float i=0.;i<9.;i++){ float t=(i-4.)*.155; vec2 c=vec2(sin(t),-cos(t))*.405+vec2(0,1.02); vec2 n=vec2(sin(t),-cos(t)); s=U(s,vec2(length(vec2(seg2(p.xy,c-n*.040,c+n*.040),max(d-.004,0.)))-.008+step(p.z,0.),THREAD)); } }
  s=SU(s,vec2(min(ell(p-vec3(0,.665,.352),vec3(.040,.026,.030)),ell(p-vec3(0,.625,.345),vec3(.032,.024,.030))),WAX),.006);
  // olhos pintados: um risco preto na vertical e a lágrima
  if(p.z>.05&&s.y==PORCE){ float m=min(seg2(p.xy,vec2(-.150,1.16),vec2(-.150,.80))-.020*(1.-abs(p.y-.98)*3.),length((q.xy-vec2(.150,.962))*vec2(1.,1.2))-.098+.02*noise(p*18.)); m=min(m,max(abs(length((q.xy-vec2(.155,1.06)))-.135)-.010,1.10-p.y)); if(m<.0) s.y=DARK; float t=min(length((p.xy-vec2(.158,.770))*vec2(1.25,1.))-.038,max(abs(p.x-.158)-.036*(.86-p.y)*7.+.02,abs(p.y-.815)-.045)); if(t<0.) s.y=DARK; float c=length((q.xy-vec2(.235,.79)))+.02*noise(p*12.); if(c<.060) s.y=WAX; float cr=seg2(p.xy,vec2(.10,1.40),vec2(.19,1.10))+.022*noise(p*19.); s.x+=.02*smoothstep(.018,.004,cr); if(cr<.013) s.y=DARK; }
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.150*k,.958,.282); eyeAt(p,e,.084,vec3(.03,.03,1),vec3(.10,.09,.09),0.); s=U(s,vec2(sph(p-e,.084),EYE)); }
  // touca preta justa e chapéu cônico caído
  float c=ell(p-vec3(0,1.10,-.09),vec3(.415,.475,.460)); c=max(c,dot(p-vec3(0,1.30,.20),vec3(0,-.46,.89))); c=max(c,.72-p.y-.3*max(-p.z,0.)*0.); s=U(s,vec2(c*.9,LEATHER)); vec3 A=vec3(.05,1.44,-.12); float h=cone(p,A,vec3(.16,2.02,-.18),.290,.150); h=smin(h,cone(p,vec3(.16,2.02,-.18),vec3(.44,2.10,-.10),.150,.050),.09); h-=.012*sin(p.y*22.+p.x*9.)*smoothstep(1.7,2.0,p.y); s=U(s,vec2(h*.85,CLOTH)); s=U(s,vec2(length(vec2(length((p-A).xz)-.300,p.y-1.46))-.050-.012*sin(atan(p.x-.05,p.z+.12)*18.),CLOTH)); s=U(s,vec2(sph(p-vec3(.47,2.05,-.07),.092)-.03*noise(p*26.),LEATHER)); for(float i=0.;i<2.;i++) s=U(s,vec2(sph(p-vec3(.07+.03*i,1.68+.20*i,.15-.06*i),.070)-.022*noise(p*28.),LEATHER));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float an=atan(p.x,p.z); float d=ell(p-vec3(0,1.40,-.05),vec3(.52,.58,.34)); d=smin(d,cone(q,vec3(.10,1.96,-.12),vec3(.68,1.83,-.05),.15,.14),.13); d=shoulder(d,q,.98,.155); d=smin(d,ell(p-vec3(0,.62,-.04),vec3(.34,.58,.26)),.18); d=smin(d,throat(p,CUT,.88),.12); vec2 s=vec2(d,PORCE);
  // blusão largo de cetim
  float c=smin(d-.040,cone(p*vec3(1.,1.,1.10),vec3(0,1.50,-.04),vec3(0,-.60,-.03),.46,.62),.12); c-=.040*pow(.5+.5*sin(an*7.+2.2*noise(p*1.3)+p.y*.6),1.7)*smoothstep(1.7,1.0,p.y); c+=.012*ridge(vec3(p.x*2.2,p.y*2.6,p.z*2.2)); c=max(max(c,p.y-2.0),-(p.y+.44+.04*sin(an*6.))); s=U(s,vec2(c*.76,CLOTH));
  // gola de tule em três camadas
  for(float i=0.;i<3.;i++){ float y=2.02-.075*i, R=.44+.07*i; vec3 g=p-vec3(0,y,-.05); float r=length(g.xz*vec2(1.,1.08)); float w=.050*sin(an*(13.+i*2.)+i*1.7)*smoothstep(.18,R,r); float f=max(abs(g.y+.16*(r-.2)-w)-.012,max(r-R-.02*sin(an*21.),.17-r)); s=U(s,vec2(f*.55,i==1.?LEATHER:BAND)); }
  // pompons gastos; um deles foi arrancado
  for(float i=0.;i<4.;i++){ float y=1.42-.40*i; float z=.0; vec3 g=vec3(p.x-.01,p.y-y,max(c+.03,0.)); if(i==2.){ s=U(s,vec2(length(vec3(g.x,g.y,max(c-.004,0.)))-.030+step(p.z,0.),DARK)); s=U(s,vec2(strands(p,vec3(-.04,y,.50),vec3(.05,y,.50),4.,.20,.006,3.)+step(p.z,0.),THREAD)); } else s=U(s,vec2((length(g)-.105-.030*noise(p*30.))*.8+step(p.z,0.),LEATHER)); }
  // mancha escura que desce do lado do coração
  if(s.y==CLOTH&&p.z>0.){ float b=min(length((p.xy-vec2(.27,1.30))*vec2(1.,.8))-.13,min(seg2(p.xy,vec2(.25,1.25),vec2(.23,.55))-.040,seg2(p.xy,vec2(.33,1.22),vec2(.36,.80))-.026))+.09*(noise(p*9.)-.5); if(b<0.) s.y=WAX; }
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.112,.094); vec2 s=vec2(d,PORCE); float a=atan(p.x-.15,p.z);
  float sl=cone(p,vec3(0,.02,0),el,.205,.220); sl=smin(sl,cone(p,el,vec3(.20,-1.98,.10),.220,.330),.07); sl-=.034*pow(.5+.5*sin(a*6.+2.*noise(p*1.4)+p.y),1.7)*smoothstep(-.1,-.7,p.y); sl+=.010*ridge(vec3(p.x*2.4,p.y*2.8,p.z*2.4)); sl=max(max(sl,-(p.y+1.92-.06*cos(a+.5))),-(sl+.045)); s=U(s,vec2(sl*.76,CLOTH)); s=U(s,vec2(max(abs(p.y+1.90-.06*cos(a+.5))-.030,abs(sl-.002)-.016)*.76,LEATHER));
  // luva branca de dedos compridos, com as pontas sujas
  vec2 h=hand(p-wr-vec3(0,-.03,.02),1.18,.050,.0,BAND,5.); h.y=BAND; if(p.y<wr.y-.72+.14*noise(p*8.)) h.y=WAX; s=SU(s,h,.04);
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.09,-1.10,.04), an=vec3(.08,-2.12,-.02); float a=atan(p.x-.08,p.z); vec2 s=vec2(cone(p,kn,an,.10,.080),PORCE);
  float c=cone(p,vec3(0,.05,0),kn,.300,.285); c=smin(c,cone(p,kn,vec3(.09,-2.02,.0),.285,.300),.08); c-=.036*pow(.5+.5*sin(a*6.+2.*noise(p*1.4)+p.y*.7),1.7); c+=.012*ridge(vec3(p.x*2.2,p.y*2.6,p.z*2.2)); c=max(max(c,-(p.y+2.10)),-(c+.05)); s=U(s,vec2(c*.76,CLOTH)); s=U(s,vec2((length(vec2(length(p.xz-vec2(.09,0.))-.285,p.y+2.09))-.040-.014*sin(a*16.))*.76,LEATHER));
  // sapatilha preta com pompom
  s=U(s,vec2(shoe(p,an,.98),LEATHER)); s=U(s,vec2(sph(p-an-vec3(.14,-.12,.36),.082)-.026*noise(p*30.),BAND));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Carranca de proa: madeira pintada, boca vermelha, dentes para assustar o rio. */
export const carranca = {
  nape: [.10, 'ENAMEL'], cap: 'ENAMEL',
  colors: { A: '#a08a68', B: '#7c2318', C: '#cfc4a8', E: '#d8d0b8' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(-.14); vec3 q=ab(p); float d=ell(p-vec3(0,1.06,-.10),vec3(.46,.54,.54)); d=smin(d,ell(p-vec3(0,.72,.22),vec3(.36,.36,.40)),.12); d=smin(d,cone(q,vec3(.06,1.20,.42),vec3(.42,1.34,.22),.110,.080),.05); d=smin(d,cone(p,vec3(0,1.14,.42),vec3(0,.90,.70),.075,.125),.05); d=smin(d,sph(q-vec3(.105,.880,.62),.075),.03); d+=gouge(p,.012); vec2 s=vec2(d,ENAMEL); if(length(q.xy-vec2(.052,.835))<.030&&p.z>.55) s.y=DARK;
  // bocarra aberta de orelha a orelha
  float mo=box(p-vec3(0,.555,.42),vec3(.270,.090,.36),.060); mo=ell(p-vec3(0,.555-.35*q.x*q.x*0.+.5*q.x*q.x,.44),vec3(.335,.125,.40)); s=dig(s,mo,.02,WAX); float li=max(abs(mo-.030)-.032,abs(d)-.050); s=U(s,vec2(li*.8,WAX)); for(float k=-1.;k<=1.;k+=2.) for(float i=0.;i<4.;i++){ float x=(.036+.070*i)*k, c=.5*x*x; s=U(s,vec2(box(p-vec3(x,.622+c-.02*i*.3,.560-1.6*x*x),vec3(.030,.044,.028),.008),TOOTH)); s=U(s,vec2(box(p-vec3(x,.480+c+.012*i*.5,.545-1.6*x*x),vec3(.030,.036,.028),.008),TOOTH)); } for(float k=-1.;k<=1.;k+=2.){ s=U(s,vec2(cone(p,vec3(.185*k,.660,.520),vec3(.190*k,.490,.570),.040,.006),TOOTH)); s=U(s,vec2(cone(p,vec3(.150*k,.460,.520),vec3(.150*k,.620,.575),.036,.006),TOOTH)); }
  // língua de fora
  s=U(s,vec2(smin(ell(p-vec3(0,.500,.56),vec3(.105,.030,.22)),ell(p-vec3(0,.400,.755),vec3(.092,.115,.030)),.04),WAX));
  // olhos esbugalhados pintados, sobrancelhas grossas
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.215*k,1.085,.375); s=U(s,vec2(length(vec2(length((p-e).xy)-.158,p.z-e.z-.050))-.030,DARK)); s=U(s,vec2(sph(p-e,.150),TOOTH)); if(length((p-e).xy-vec2(-.015*k,-.01))<.066&&p.z>e.z&&sph(p-e,.150)<.004) s.y=DARK; if(uShut>.5) s=U(s,vec2(max(sph(p-e,.158),-(p.y-e.y+.10)),ENAMEL)); s=U(s,vec2(cone(p,vec3(.05*k,1.255,.455),vec3(.42*k,1.420,.25),.046,.030),DARK)); }
  // bigode, barbas entalhadas e juba preta
  for(float i=0.;i<4.;i++) s=U(s,vec2(cone(q,vec3(.13,.735-.01*i,.60),vec3(.48-.03*i,.80-.11*i,.36),.034,.012),DARK)); float h=ell(p-vec3(0,1.12,-.24),vec3(.60,.70,.52)); h=max(h,p.z-.10+.35*q.x); h=max(h,.16+.10*sin(p.x*17.)-p.y); h+=.050*pow(abs(sin(atan(p.x,p.y-1.0)*9.+1.2*noise(p*2.))),.6)-.02; s=U(s,vec2(h*.75,RAVEN));
  // orelhas e chifre de proa
  s=SU(s,vec2(ell(q-vec3(.55,1.12,.02),vec3(.065,.18,.12)),ENAMEL),.03); float ho=smin(cone(p,vec3(0,1.52,.16),vec3(0,1.86,.30),.150,.100),cone(p,vec3(0,1.86,.30),vec3(0,2.02,.54),.100,.030),.06); s=U(s,vec2(ho+gouge(p,.012),ENAMEL)); s=U(s,vec2(min(length(vec2(length((p-vec3(0,1.62,.20)).xz)-.140,p.y-1.62-.30*(p.z-.2)*-1.))-.022,9.),TOOTH));
  return s;
}`.replaceAll('TOOTH', 'BONE'),
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float an=atan(p.x,p.z); float d=ell(p-vec3(0,1.40,-.04),vec3(.60,.62,.40)); d=smin(d,cone(q,vec3(.10,1.96,-.12),vec3(.72,1.84,-.05),.18,.16),.12); d=shoulder(d,q,1.06,.180); d=smin(d,ell(p-vec3(0,.62,-.03),vec3(.40,.60,.30)),.16); d=smin(d,ell(p-vec3(0,.05,-.02),vec3(.46,.32,.33)),.14); d=smin(d,throat(p,CUT,1.12),.12); d+=gouge(p,.014); vec2 s=vec2(d,ENAMEL);
  // proa do barco: quilha no peito e tábuas trincadas
  if(p.z>0.){ float ke=cone(p,vec3(0,1.70,.30),vec3(0,.34,.36),.060,.090); s=SU(s,vec2(ke,ENAMEL),.05); for(float i=0.;i<5.;i++){ float y=1.52-.25*i-.42*q.x; s.x+=.022*smoothstep(.018,.004,abs(p.y-y)); if(abs(p.y-y)<.010) s.y=DARK; s=U(s,vec2(length(vec3(q.x-.30,p.y-y-.11,max(d-.010,0.)))-.022,RUST)); } }
  // faixas de tinta branca e preta, olho pintado na proa de cada lado
  if(s.y==ENAMEL){ float b=abs(p.y-1.72+.10*cos(an)); if(b<.055+.012*noise(p*20.)) s.y=DARK; if(abs(b-.085)<.018) s.y=BONE; if(p.z>0.){ vec2 e=(q.xy-vec2(.27,1.40))*vec2(1.,1.35); float r=length(e); if(r<.125) s.y=BONE; if(r<.056||abs(r-.130)<.016) s.y=DARK; } }
  // cordame e argola de ferro
  for(float i=0.;i<3.;i++) s=U(s,vec2((length(vec2(max(d,-.02)-.024,p.y-.50+.075*i-.035*sin(an*2.+i)))-.036-.008*sin(an*40.+p.y*60.))*.8,STRAW)); s=U(s,vec2(length(vec2(length((p-vec3(0,.30,.46)).xy)-.090,p.z-.46))-.022,RUST)); s=U(s,vec2(min(cone(p,vec3(-.10,.36,.38),vec3(-.16,-.24,.40),.036,.028),cone(p,vec3(-.05,.34,.38),vec3(-.05,-.32,.40),.034,.026))-.005*sin(p.y*90.),STRAW));
  // fitas do Bonfim desbotadas
  for(float i=0.;i<4.;i++){ float x=.12+.075*i; vec3 g=p-vec3(x,.40,.40-.05*i); g.x+=.03*sin(g.y*12.+i*2.); s=U(s,vec2(max(max(abs(g.x)-.018,abs(g.z)-.006),max(g.y,-g.y-.40-.07*mod(i,2.)))*.7,mod(i,2.)<.5?WAX:CLOTH)); }
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.144,.126)+gouge(p,.012)*smoothstep(-.35,-.6,p.y); vec2 s=vec2(d,ENAMEL); float a=atan(p.x-.15,p.z);
  float b=abs(p.y+1.52); if(b<.070+.012*noise(p*20.)) s.y=DARK; if(abs(b-.105)<.020) s.y=BONE; if(abs(p.y+.66+.05*sin(a*4.))<.030) s.y=BONE;
  for(float i=0.;i<3.;i++) s=U(s,vec2((length(vec2(max(d,-.02)-.018,p.y+1.03+.062*i-.02*sin(a+i)))-.030-.007*sin(a*22.+p.y*60.))*.8,STRAW)); vec2 h=hand(p-wr-vec3(0,-.03,.02),1.0,.066,.16,ENAMEL,3.); s=SU(s,h,.04); if(p.y<wr.y-.50&&s.y==ENAMEL) s.y=CARVE;
  { float c=seg2(p.xy,vec2(.12,-1.66),vec2(.21,-1.98))+.03*(noise(p*vec3(9.,3.,9.))-.5); if(p.z>0.){ s.x+=.035*smoothstep(.022,.003,c); if(c<.009) s.y=DARK; } }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.08), an=vec3(.08,-2.14,-.02); float d=legBase(p,kn,an,.248,.165)+gouge(p,.014)*smoothstep(-.3,-.6,p.y); vec2 s=vec2(d,ENAMEL); float a=atan(p.x-.08,p.z);
  if(p.y<-1.36+.05*abs(fract(a*1.6)-.5)*2.) s.y=CARVE; float b=abs(p.y+1.42-.05*abs(fract(a*1.6)-.5)*2.); if(b<.026) s.y=BONE; if(p.z>0.){ float r=length((p.xy-kn.xy)*vec2(1.,.9)); if(r<.135) s.y=BONE; if(r<.060||abs(r-.140)<.017) s.y=DARK; }
  if(p.z>0.){ float c=seg2(p.xy,vec2(.16,-.36),vec2(.12,-.86))+.045*(noise(p*vec3(9.,3.,9.))-.5); s.x+=.05*smoothstep(.030,.004,c); if(c<.013) s.y=DARK; }
  s=SU(s,foot(p-an-vec3(0,-.02,.02),.100,.06,CARVE,4.),.05); for(float i=0.;i<2.;i++) s=U(s,vec2((length(vec2(d-.018,p.y+1.94+.060*i))-.029-.007*sin(a*20.+p.y*60.))*.8,STRAW));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Careta: um sorriso que precisa de duas mãos para ficar aberto. */
export const careta = {
  nape: [.10, 'FLESH'], cap: 'FLESH',
  colors: { A: '#b3a08e', B: '#8a5e50', C: '#33363c' },
  head: `
vec2 body(vec3 p){
  p.xy*=rot(.07); vec3 q=ab(p); float d=ell(p-vec3(0,1.12,-.08),vec3(.42,.47,.49)); d=smin(d,ell(p-vec3(0,.66,.10),vec3(.36,.36,.36)),.14); d=smin(d,ell(q-vec3(.27,.86,.27),vec3(.13,.080,.13)),.06); d=smin(d,cone(q,vec3(.05,1.09,.42),vec3(.28,1.16,.29),.050,.044),.045); d=smax(d,-ell(q-vec3(.160,.985,.47),vec3(.115,.080,.15)),.04); d=smin(d,cone(p,vec3(0,1.03,.40),vec3(0,.86,.52),.045,.066),.045); d=smin(d,ell(q-vec3(.43,.94,-.06),vec3(.050,.14,.09)),.04); if(p.z>0.) d+=carve(q.xy,vec2(.10,.86),vec2(.30,.80),.018,.022)+carve(q.xy,vec2(.24,1.02),vec2(.36,1.08),.012,.014)+carve(q.xy,vec2(.24,.99),vec2(.37,.98),.012,.014); vec2 s=vec2(d,FLESH);
  // o sorriso
  float my=p.y-.500-1.55*q.x*q.x; float mo=ell(vec3(p.x,my,p.z-.36),vec3(.370,.120,.34)); s=dig(s,mo,.02,GORE); s=SU(s,vec2(max(abs(mo-.012)-.030,abs(d)-.045)*.7,FLESH2),.012); for(float i=0.;i<15.;i++){ float u=(i-7.)/7., x=.315*u, y=.500+1.55*x*x, z=.395-1.65*x*x, r=h11(i*3.7+1.); s=U(s,vec2(box(p-vec3(x,y+.052,z),vec3(.0185,.058-.012*u*u,.024),.008),BONE)); s=U(s,vec2(box(p-vec3(x+.006*(r-.5),y-.052,z-.012),vec3(.0180,.048-.010*u*u,.024),.008),BONE)); }
  // duas mãos pequenas, vindas de trás, esticam os cantos
  { vec3 w=vec3(.60,.62,-.02); float a=smin(cone(q,vec3(.40,.34,-.34),vec3(.64,.42,-.20),.060,.052),cone(q,vec3(.64,.42,-.20),w,.052,.050),.03); a=smin(a,ell(q-vec3(.57,.70,.05),vec3(.070,.100,.080)),.04); for(float i=0.;i<4.;i++){ vec3 A=vec3(.555,.760-.045*i,.10), B=vec3(.475-.01*i,.775-.048*i,.235), C=vec3(.345,.735-.036*i,.275); a=smin(a,min(cone(q,A,B,.027,.024),cone(q,B,C,.024,.018)),.012); } s=U(s,vec2(a,FLESH2)); for(float i=0.;i<4.;i++) s=U(s,vec2(ell(q-vec3(.395,.752-.040*i,.290),vec3(.024,.013,.012)),CLAW)); }
  // olhos apertados, tatuagens no rosto e cabeça raspada
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.160*k,.985,.335); s=SU(s,vec2(smax(sph(p-e,.112),-(abs(p.y-.980+.06*abs(p.x-e.x))-.052),.02),FLESH2),.02); eyeAt(p,e,.096,vec3(-.03*k,.0,1),vec3(.20,.24,.18),0.); s=U(s,vec2(sph(p-e,.096),EYE)); }
  if(s.y==FLESH&&p.z>0.){ float t=min(abs(length(p.xy-vec2(.0,1.33))-.070),seg2(p.xy,vec2(0,1.25),vec2(0,1.12))); for(float i=0.;i<8.;i++){ float a=i*.785; t=min(t,seg2(p.xy,vec2(0,1.33)+.095*vec2(cos(a),sin(a)),vec2(0,1.33)+.140*vec2(cos(a),sin(a)))); } t=min(t,min(seg2(q.xy,vec2(.31,.93),vec2(.39,.70)),seg2(q.xy,vec2(.345,.94),vec2(.42,.74)))); t=min(t,length(p.xy-vec2(-.235,.885))-.006); t=min(t,length(p.xy-vec2(-.205,.862))-.006); if(t<.0085+.004*noise(p*30.)) s.y=DARK; }
  if(p.y>1.18&&s.y==FLESH&&p.z<.30-.3*abs(p.x)){ s.x-=.006*noise(p*70.); if(noise(p*46.)>.52) s.y=HAIR; }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float an=atan(p.x,p.z); float d=ell(p-vec3(0,1.38,-.03),vec3(.58,.62,.39)); d=smin(d,cone(q,vec3(.10,1.96,-.12),vec3(.70,1.84,-.05),.17,.16),.13); d=shoulder(d,q,1.02,.175); d=smin(d,ell(q-vec3(.25,1.54,.22),vec3(.24,.15,.12)),.07); d=smin(d,ell(p-vec3(0,.66,.02),vec3(.38,.50,.32)),.18); d=smin(d,ell(p-vec3(0,.05,-.02),vec3(.45,.30,.32)),.14); d=smin(d,throat(p,CUT,1.05),.12); if(p.z>0.) d+=carve(p.xy,vec2(0,1.70),vec2(0,1.10),.026,.022)+carve(q.xy,vec2(.04,1.38),vec2(.38,1.42),.022,.018); s_: ; vec2 s=vec2(d,FLESH); if(noise(p*2.1+3.)>.64) s.y=FLESH2;
  // tatuagens de cadeia: olho no peito, dentes na barriga, listras nas costelas
  if(p.z>0.){ vec2 e=p.xy-vec2(0,1.44); float t=abs(length(e*vec2(.62,1.25))-.150); t=min(t,abs(length(e)-.066)); if(length(e)<.030) t=0.; for(float i=0.;i<9.;i++){ float a=(i-4.)*.34; vec2 n=vec2(sin(a),cos(a)); t=min(t,seg2(e,n*vec2(.27,.15),n*vec2(.38,.25))); } float my=p.y-.70-.75*p.x*p.x; t=min(t,max(abs(length(vec2(p.x*.40,my))-.105),abs(p.x)-.30)); t=min(t,max(abs(my),abs(p.x)-.25)); t=min(t,max(abs(fract(p.x*15.)-.5)/15.,max(abs(my)-.095+.9*p.x*p.x,abs(p.x)-.25))); for(float i=0.;i<4.;i++) t=min(t,seg2(q.xy,vec2(.34,1.18-.075*i),vec2(.50,1.24-.075*i))); if(t<.0105+.004*noise(p*30.)&&s.y!=DARK) s.y=DARK; } else { float t=min(abs(p.x)-.02,abs(length((p.xy-vec2(0,1.45)))-.20)); for(float i=0.;i<6.;i++) t=min(t,seg2(q.xy,vec2(.05,1.10-.11*i),vec2(.24,1.17-.11*i))); if(t<.012&&p.y>.42&&p.y<1.75) s.y=DARK; }
  // suspensórios e calça de cintura alta
  float hp=max(smin(d-.030,slacks(p,q,1.02),.06),p.y-.36); s=U(s,vec2(hp-.012*ridge(vec3(p.x*3.,p.y*4.,p.z*3.)),WOOL)); s=U(s,vec2(max(abs(p.y-.34)-.030,abs(d-.046)-.016),LEATHER)); float su=max(abs(q.x-.215-.10*(p.y-1.)*step(0.,p.z)-(p.z<0.?-.20+.16*(p.y-.4):0.))-.034,abs(d-.016)-.012); su=max(su,.34-p.y); s=U(s,vec2(su,LEATHER)); s=U(s,vec2(max(max(abs(q.x-.200)-.046,abs(p.y-.80)-.040),abs(d-.034)-.012)+step(p.z,0.),BRASS)); for(float k=-1.;k<=1.;k+=2.) s=U(s,vec2(length(vec3(p.x-(.150+.0)*k-.0,p.y-.27,max(hp-.010,0.)))-.026+step(p.z,0.),BONE));
  return s;
}`.replace(' s_: ;', ''),
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.138,.120); vec2 s=vec2(d,FLESH); float a=atan(p.x-.15,p.z);
  // tatuagens até o punho
  float t=abs(p.y+1.30-.03*sin(a*6.)); t=min(t,abs(p.y+1.38-.03*sin(a*6.))); t=min(t,max(abs(fract(p.y*5.5+.16*a)-.5)/5.5*1.4,abs(p.y+1.62)-.17)); if(p.z>0.){ vec2 g=p.xy-vec2(.10,-.78); t=min(t,abs(length(g*vec2(1.,.8))-.070)); t=min(t,min(length(g-vec2(-.026,.02))-.012,length(g-vec2(.026,.02))-.012)); t=min(t,max(abs(g.y+.050),abs(g.x)-.030)); for(float i=0.;i<4.;i++) t=min(t,seg2(p.xy,vec2(.05+.035*i,-.94),vec2(.06+.035*i,-1.02))); } if(t<.0125+.004*noise(p*30.)&&p.y<-.45) s.y=DARK;
  vec2 h=hand(p-wr-vec3(0,-.03,.02),1.08,.056,.12,FLESH,5.); if(h.y==FLESH&&p.y<wr.y-.44){ float r=abs(fract((p.y-wr.y)*4.2)-.5)/4.2; if(r<.020) h.y=DARK; } s=SU(s,h,.04);
  s=U(s,vec2(max(abs(length((p-wr).xz-vec2(0,-.02))-.106)-.016,abs(p.y-wr.y-.10)-.050),LEATHER)); for(float i=0.;i<6.;i++){ float b=i*1.047; vec3 c=wr+vec3(sin(b)*.122,.10,cos(b)*.122-.02); s=U(s,vec2(cone(p,c,c+vec3(sin(b),0,cos(b))*.070,.024,.003),BRASS)); }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.08,.08), an=vec3(.08,-2.12,-.02); float a=atan(p.x-.07,p.z); float d=legBase(p,kn,an,.20,.130); vec2 s=vec2(d,FLESH);
  float c=cone(p,vec3(0,.05,0),kn,.262,.200); c=smin(c,cone(p,kn,vec3(.08,-1.60,.0),.200,.195),.08); c=smin(c,d-.034,.05); c-=.018*ridge(vec3(p.x*2.6,p.y*3.2,p.z*2.6))+.016*sin(p.y*13.+a)*exp(-pow((p.y+1.10)/.24,2.)); c=max(max(c,-(p.y+1.56+.02*sin(a*3.))),-(c+.05)); s=U(s,vec2(c*.82,WOOL)); s=U(s,vec2(max(abs(p.y+1.545)-.040,abs(c-.008)-.016)*.82,WOOL));
  // meia listrada e botina
  float m=max(d-.012,p.y+1.66); s=U(s,vec2(m,fract(p.y*8.)<.5?BAND:LEATHER)); float b=shoe(p,an,1.10); b=min(b,max(cone(p,an+vec3(0,.16,0),an,.125,.122),p.y-an.y-.12)); s=U(s,vec2(b,LEATHER)); vec3 u=p-vec3(.13,-2.455,.10); u.xz*=rot(.30); s=U(s,vec2(box(u,vec3(.150-.03*smoothstep(.1,.4,abs(u.z)),.045,.350),.020),LEATHER)); if(p.z>0.) for(float i=0.;i<4.;i++) s=U(s,vec2(max(max(abs(p.y+2.05+.055*i)-.010,abs(p.x-.10-.02*i)-.060),abs(b-.010)-.012),BAND));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Cosmonauta que ficou na órbita. O traje voltou com alguém dentro. */
export const cosmonauta = {
  nape: [.16, 'RUST'], cap: 'CLOTH',
  colors: { A: '#9a8f7a', B: '#8d8a80', C: '#86472c', E: '#9fd8ff' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.12); vec3 q=ab(p);
  // caveira seca dentro do vidro
  float d=ell(p-vec3(0,1.12,-.02),vec3(.29,.33,.34)); d=smin(d,ell(p-vec3(0,.84,.12),vec3(.17,.18,.18)),.08); d=smax(d,-ell(q-vec3(.115,1.06,.30),vec3(.080,.078,.13)),.03); d=smax(d,-cone(p,vec3(0,.98,.30),vec3(0,.92,.36),.018,.040),.02); vec2 s=vec2(d,BONE); s=dig(s,ell(p-vec3(0,.795,.29),vec3(.125,.030,.10)),.01,DARK); s=U(s,vec2(teeth(p,vec3(0,.845,.275),.11,.030,1.8,.045,.017,-1.,3.),BONE)); s=U(s,vec2(teeth(p,vec3(0,.750,.265),.10,.030,1.8,.045,.016,1.,6.),BONE)); for(float k=-1.;k<=1.;k+=2.) s=U(s,vec2(sph(p-vec3(.115*k,1.055,.215),.028),uShut>.5?DARK:GLOW));
  // casca do capacete aberta na frente, com aro e trava
  vec3 c=p-vec3(0,1.05,-.05); float R=length(c*vec3(1.,1.,.98)); float sh=max(abs(R-.555)-.030,-(ell(p-vec3(0,1.07,.52),vec3(.400,.360,.42)))); s=U(s,vec2(sh,ENAMEL)); float ri=ell(p-vec3(0,1.07,.52),vec3(.400,.360,.42)); s=U(s,vec2(length(vec2(ri*.8,R-.585))-.030,RUST)); s=U(s,vec2(max(max(R-.530,.500-R),p.z-.05),DARK));
  // vidro trincado: só sobraram os cacos da borda
  for(float i=0.;i<9.;i++){ float a=i*.698+.3, r=h11(i*3.1+2.), l=.10+.13*r; vec2 n=vec2(cos(a),sin(a)); vec2 g=p.xy-vec2(0,1.07); float al=dot(g,n), ac=abs(dot(g,vec2(-n.y,n.x))); float e=max(max(ac-.085*(al-(.345-l))/l,.345-l-al),al-.36); s=U(s,vec2(max(e*.8,abs(R-.560)-.008)+step(p.z,.0),GLASS)); }
  // viseira levantada, lanterna, antena torta e letras apagadas
  float vi=max(max(abs(length((p-vec3(0,1.05,-.05))*vec3(1.,1.,.98))-.615)-.014,abs(p.y-1.52+.2*(p.z-.2))-.085),-p.z-.0); s=U(s,vec2(vi,BRASS)); s=U(s,vec2(cyl(q,vec3(.585,1.05,.02),vec3(.655,1.05,.02),.115),RUST)); s=U(s,vec2(cyl(q,vec3(.65,1.05,.02),vec3(.685,1.05,.02),.060),BRASS)); { vec3 l=vec3(.44,1.46,.18); s=U(s,vec2(cyl(p,l-vec3(0,0,.08),l+vec3(0,0,.12),.085),RUST)); s=U(s,vec2(cyl(p,l+vec3(0,0,.10),l+vec3(0,0,.135),.064),GLOW)); } s=U(s,vec2(min(cone(p,vec3(-.36,1.48,-.10),vec3(-.44,1.86,-.12),.012,.009),cone(p,vec3(-.44,1.86,-.12),vec3(-.32,2.06,-.10),.009,.006)),RUST)); s=U(s,vec2(sph(p-vec3(-.32,2.07,-.10),.026),WAX));
  // colar de metal
  s=U(s,vec2(max(abs(length(p.xz-vec2(0,-.06))-.335)-.045,abs(p.y-.52)-.060)-.008,RUST)); for(float i=0.;i<10.;i++){ float a=i*.628; s=U(s,vec2(sph(p-vec3(sin(a)*.385,.52,cos(a)*.385-.06),.026),BRASS)); } float nk=cone(p,vec3(0,.54,-.08),vec3(0,.18,-.10),.300,.215)-.022*abs(sin(p.y*30.)); s=U(s,vec2(max(nk,p.y-.54)*.8,RUBBER));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float an=atan(p.x,p.z); float d=ell(p-vec3(0,1.38,-.05),vec3(.64,.64,.44)); d=smin(d,cone(q,vec3(.10,1.98,-.12),vec3(.74,1.85,-.05),.20,.19),.13); d=shoulder(d,q,1.10,.190); d=smin(d,ell(p-vec3(0,.62,-.04),vec3(.44,.60,.34)),.18); d=smin(d,ell(p-vec3(0,.05,-.02),vec3(.50,.34,.37)),.14); d=smin(d,throat(p,CUT,1.15),.12);
  float f=.018*sin(p.y*21.+2.*sin(an*2.))*smoothstep(1.15,.90,p.y)*smoothstep(.20,.40,p.y)+.014*ridge(vec3(p.x*2.6,p.y*3.,p.z*2.6)); vec2 s=vec2(d-.03-f,CLOTH); s=U(s,vec2(max(slacks(p,q,1.12),p.y-.24)-.012*ridge(p*3.),CLOTH));
  // costura e zíper, painel de vida no peito
  s=U(s,vec2(length(vec2(q.x-.44+.10*(p.y-1.)*(p.y-1.),max(d-.045,0.)))-.016+step(p.y,.45),BAND)); vec3 g=p-vec3(0,1.30,.445); g.yz*=rot(-.06); s=U(s,vec2(box(g,vec3(.235,.185,.085),.022),ENAMEL)); s=U(s,vec2(max(box(g,vec3(.245,.195,.060),.020),-(box(g,vec3(.215,.165,.2),.010))),RUST)); s=U(s,vec2(cyl(g,vec3(-.11,.045,.07),vec3(-.11,.045,.100),.075),BRASS)); s=U(s,vec2(cyl(g,vec3(-.11,.045,.08),vec3(-.11,.045,.106),.058),BONE)); s=U(s,vec2(cone(g,vec3(-.11,.045,.112),vec3(-.075,.085,.112),.007,.004),DARK)); for(float i=0.;i<3.;i++) for(float j=0.;j<2.;j++) s=U(s,vec2(sph(g-vec3(.04+.065*i,.075-.075*j,.088),.020),i+j==1.?GLOW:j<.5?WAX:RUST)); for(float i=0.;i<3.;i++) s=U(s,vec2(cone(g,vec3(-.16+.11*i,-.10,.08),vec3(-.15+.11*i,-.09,.14),.014,.018),RUST));
  // mangueiras até as costas e mochila de oxigênio
  s=U(s,vec2(cable(p,vec3(.18,1.16,.48),vec3(.42,.86,.52),vec3(.60,1.02,.18),vec3(.46,1.24,-.36),.048)-.010*abs(sin((p.x+p.y+p.z)*46.)),RUBBER)); s=U(s,vec2(cable(p,vec3(-.18,1.16,.48),vec3(-.36,.70,.50),vec3(-.60,.90,.16),vec3(-.46,1.20,-.36),.048)-.010*abs(sin((p.x-p.y+p.z)*46.)),RUBBER)); vec3 b=p-vec3(0,1.20,-.56); s=U(s,vec2(box(b,vec3(.36,.46,.15),.050),ENAMEL)); s=U(s,vec2(min(cyl(ab(b),vec3(.17,-.36,-.17),vec3(.17,.40,-.17),.115),9.)-.02,RUST)); s=U(s,vec2(sph(ab(b)-vec3(.17,.46,-.17),.080),BRASS));
  // cinto de mosquetões e o cabo cortado
  s=U(s,vec2(max(abs(p.y-.34+.03*cos(an))-.060,abs(d-.066)-.022),LEATHER)); s=U(s,vec2(max(max(abs(p.x)-.080,abs(p.y-.31)-.070),abs(d-.090)-.018)+step(p.z,0.),BRASS)); s=U(s,vec2(cable(p,vec3(-.26,.32,.42),vec3(-.34,.02,.50),vec3(-.22,-.20,.50),vec3(-.26,-.42,.46),.026)-.005*sin(p.y*120.),STRAW));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.06,.14); float d=armBase(p,el,wr,.150,.136); float a=atan(p.x-.15,p.z); vec2 s;
  float c=smin(d-.030,min(cone(p,vec3(-.01,.02,0),el,.200,.185),cone(p,el,mix(el,wr,.90),.185,.150)),.05); c-=.030*pow(.5+.5*sin(p.y*30.),1.)*exp(-pow((p.y+1.10)/.22,2.))+.014*ridge(vec3(p.x*2.6,p.y*3.4,p.z*2.6)); s=vec2(c*.8,CLOTH);
  // faixa de braço, aro do punho e luva de borracha grossa
  s=U(s,vec2(max(abs(p.y+.70)-.050,abs(c-.006)-.012),BAND)); s=U(s,vec2(max(max(abs(p.x-.12)-.070,abs(p.y+1.50)-.095),abs(c-.004)-.018)+step(p.z,0.),LEATHER)); s=U(s,vec2(max(abs(length((p-wr).xz-vec2(0,-.02))-.150)-.030,abs(p.y-wr.y-.12)-.046)-.006,RUST)); for(float i=0.;i<6.;i++){ float b=i*1.047+.3; s=U(s,vec2(sph(p-wr-vec3(sin(b)*.186,.12,cos(b)*.186-.02),.022),BRASS)); }
  vec2 h=hand(p-wr-vec3(0,-.02,.02),.94,.078,.0,RUBBER,3.); h.y=RUBBER; h.x-=.010; s=SU(s,h,.05); s=U(s,vec2(cone(p,wr+vec3(0,.12,0),wr+vec3(0,-.08,.02),.140,.120)-.012*abs(sin(p.y*44.)),RUBBER));
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.08), an=vec3(.08,-2.06,-.02); float a=atan(p.x-.07,p.z); float c=cone(p,vec3(0,.05,0),kn,.290,.230); c=smin(c,cone(p,kn,vec3(.08,-1.80,-.01),.230,.200),.08); c-=.030*pow(.5+.5*sin(p.y*28.),1.)*exp(-pow((p.y+1.10)/.24,2.))+.016*ridge(vec3(p.x*2.4,p.y*3.,p.z*2.4)); vec2 s=vec2(c*.8,CLOTH);
  // bolso, joelheira, bota magnética
  s=U(s,vec2(max(max(abs(p.x-.12)-.110,abs(p.y+.62)-.140),abs(c-.006)-.022)+step(p.z,0.),CLOTH)); s=U(s,vec2(max(max(abs(p.x-.12)-.115,abs(p.y+.52)-.040),abs(c-.022)-.022)+step(p.z,0.),LEATHER));
  float b=cone(p,vec3(.08,-1.70,-.02),an,.220,.180); b=max(b,p.y+1.70); b=smin(b,cone(p,an+vec3(0,-.10,0),vec3(.19,-2.24,.30),.175,.150),.12); s=U(s,vec2(b-.006*ridge(p*8.),ENAMEL)); s=U(s,vec2(max(abs(p.y+1.72)-.040,abs(length(p.xz-vec2(.08,-.02))-.225)-.030),RUST)); vec3 u=p-vec3(.13,-2.405,.10); u.xz*=rot(.30); s=U(s,vec2(box(u,vec3(.190-.03*smoothstep(.1,.4,abs(u.z)),.095,.390),.030),RUBBER)); for(float i=0.;i<2.;i++){ s=U(s,vec2(max(abs(p.y+1.90+.17*i)-.030,abs(b-.012)-.016),LEATHER)); s=U(s,vec2(max(max(abs(p.x-.12)-.050,abs(p.y+1.90+.17*i)-.044),abs(b-.030)-.014)+step(p.z,0.),BRASS)); }
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};

/** Vulto de chapéu e sobretudo. Não há rosto, só dois pontos acesos. */
export const vulto = {
  nape: [.10, 'WOOL'], cap: 'COAT',
  colors: { A: '#4a443c', B: '#8f6a34', C: '#3a3d48', E: '#ffd9a0' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.14); p.yz*=rot(.06); vec3 q=ab(p); float d=ell(p-vec3(0,1.06,-.08),vec3(.36,.46,.42)); d=smin(d,ell(p-vec3(0,.72,.06),vec3(.24,.30,.26)),.14); d+=.020*noise(p*5.); vec2 s=vec2(d,DARK); for(float k=-1.;k<=1.;k+=2.) s=U(s,vec2(sph(p-vec3(.125*k,.985,.345),.027),uShut>.5?DARK:GLOW));
  // cachecol enrolado até onde seria a boca
  for(float i=0.;i<4.;i++){ float y=.72-.13*i; vec3 g=p-vec3(0,y,-.02); g.y+=.10*g.z*sin(i*2.+1.)+.05*g.x*cos(i*3.); float r=length(vec2(length(g.xz*vec2(1.,.94))-.285-.018*i,g.y*.80))-.088; r-=.016*sin(atan(g.x,g.z)*3.+g.y*46.)+.012*ridge(p*vec3(5.,9.,5.)); s=U(s,vec2(r*.75,WOOL)); }
  // chapéu de feltro com aba caída, fita e um rasgo
  vec3 c=p-vec3(0,1.30,-.08); c.yz*=rot(-.12); c.xy*=rot(-.05); float r=length(c.xz*vec2(1.,.94)), a=atan(c.x,c.z); float br=max(abs(c.y-.055*cos(a*2.)*smoothstep(.35,.75,r)+.05*smoothstep(.45,.75,r)*step(0.,c.z)-.02)-.020,r-.75-.014*noise(p*9.)); float cr=max(r-.418+.16*c.y,max(c.y-.46,-c.y)); cr=smax(cr,-ell(c-vec3(0,.52,.0),vec3(.090,.17,.40)),.06); cr=smax(cr,-ell(ab(c)-vec3(.30,.40,.30),vec3(.12,.17,.14)),.06); s=U(s,vec2(smin(cr,br,.05)*.8,COAT)); s=U(s,vec2(max(abs(r-.418+.16*c.y)-.020,abs(c.y-.085)-.060),LEATHER));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float an=atan(p.x,p.z); float d=ell(p-vec3(0,1.38,-.05),vec3(.60,.62,.38)); d=smin(d,cone(q,vec3(.10,1.98,-.13),vec3(.73,1.87,-.06),.18,.17),.13); d=shoulder(d,q,1.06,.165); d=smin(d,ell(p-vec3(0,.62,-.04),vec3(.40,.60,.29)),.18); d=smin(d,throat(p,CUT,1.0),.12); vec2 s=vec2(d,WOOL);
  // sobretudo cruzado, lapelas largas, cinto amarrado
  float c=d-.036; c=smin(c,cone(p*vec3(1.,1.,1.12),vec3(0,.62,-.03),vec3(0,-.62,-.03),.38,.59),.12); c-=.026*pow(.5+.5*sin(an*7.+1.7*noise(p*1.5)),2.)*smoothstep(.62,.10,p.y)+.014*ridge(vec3(p.x*2.4,p.y*3.,p.z*2.4)); float op=.02+.24*smoothstep(1.30,2.0,p.y); if(p.z>0.&&p.y>1.30) c=max(c,op-q.x); c=max(max(c,-(p.y+.46)),p.y-2.06); s=U(s,vec2(c*.8,COAT)); if(p.z>0.){ float lp=max(max(q.x-op-.20*smoothstep(1.28,1.62,p.y)*smoothstep(2.05,1.7,p.y)-.03,op-q.x),abs(d-.064)-.016); lp=max(lp,max(p.y-1.98,1.28-p.y)); lp=max(lp,-(abs(p.y-1.66-.35*(q.x-op))-.012)); s=U(s,vec2(lp*.8,COAT)); s.x+=.018*smoothstep(.014,.004,abs(p.x-.115))*step(p.y,1.28)*step(c,.02); }
  // gola levantada
  vec3 g=p-vec3(0,1.90,-.06); float r=length(g.xz*vec2(1.,1.06)), R=.27+.34*max(g.y,0.); float gl=max(max(abs(r-R)-.024,-g.y-.06),g.y-.36-.05*cos(an*2.)); gl=max(gl,.10+.30*g.y-q.x*step(0.,p.z)-9.*step(p.z,0.)); s=U(s,vec2(gl*.75,COAT));
  for(float i=0.;i<3.;i++) for(float k=-1.;k<=1.;k+=2.){ vec2 b=vec2(.02+.155*k,1.14-.34*i); if(!(i==2.&&k>0.)) s=U(s,vec2(max(length(p.xy-b)-.040,abs(c-.012)-.016)+step(p.z,0.),LEATHER)); }
  float by=p.y-.68+.04*cos(an+.5); s=U(s,vec2(max(abs(by)-.066,abs(d-.070)-.022),COAT)); s=U(s,vec2(ell(p-vec3(-.08,.68,.42),vec3(.080,.062,.060)),COAT)); s=U(s,vec2(max(abs(p.x+.10+.10*(p.y-.4))-.046,max(abs(p.z-.47+.05*(p.y-.4))-.012,max(p.y-.68,.16-p.y)))*.8,COAT));
  // bolso com um jornal molhado, corrente de relógio
  s=U(s,vec2(max(max(abs(p.x-.31)-.110,abs(p.y-.30)-.050),abs(c-.010)-.018)+step(p.z,0.),COAT)); { vec3 n=p-vec3(.32,.42,.43); n.xy*=rot(-.12); float w=box(n,vec3(.070,.150,.028),.014); s=U(s,vec2(w,BAND)); if(w<.004&&abs(fract(n.y*26.)-.5)<.16&&abs(n.x)<.055) s.y=DARK; }
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.17,-1.10,-.06), wr=vec3(.20,-2.08,.14); float d=armBase(p,el,wr,.126,.108); vec2 s=vec2(d,LEATHER); float a=atan(p.x-.15,p.z);
  float sl=smin(d-.028,min(cone(p,vec3(-.01,.02,0),el,.195,.170),cone(p,el,mix(el,wr,.86),.170,.172)),.05); sl-=.016*ridge(vec3(p.x*2.6,p.y*3.4+a,p.z*2.6))+.014*sin(p.y*16.+a*2.)*exp(-pow((p.y+1.10)/.24,2.)); sl=max(max(sl,-(p.y+1.90)),-(sl+.05)); s=U(s,vec2(sl*.8,COAT)); s=U(s,vec2(max(abs(p.y+1.66)-.036,abs(sl-.008)-.014),COAT)); s=U(s,vec2(max(max(abs(p.x-.20)-.044,abs(p.y+1.66)-.050),abs(sl-.026)-.012)+step(p.z,0.),BRASS));
  vec2 h=hand(p-wr-vec3(0,-.03,.02),1.20,.052,.0,LEATHER,4.); h.y=LEATHER; s=SU(s,h,.04);
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.07), an=vec3(.08,-2.14,-.02); float a=atan(p.x-.07,p.z); float c=cone(p,kn,an,.175,.155)-.014*ridge(vec3(p.x*3.,p.y*3.4,p.z*3.)); if(p.z>0.) c-=carve(p.xy,vec2(.06,-1.),vec2(.08,-2.1),.018,.018); c=max(c,-(p.y+2.13)); vec2 s=vec2(c*.85,WOOL);
  float k=skirt(p,-1.62,.05,.375,.460,6.,.046); if(p.z>0.) k=max(k,.045-p.x-.05*p.y); s=U(s,vec2(k*.76,COAT)); s=U(s,vec2(shoe(p,an,1.08),LEATHER)); vec3 u=p-vec3(.13,-2.468,.10); u.xz*=rot(.32); s=U(s,vec2(box(u,vec3(.135-.03*smoothstep(.1,.4,abs(u.z)),.032,.345),.016),LEATHER));
  s.x=max(s.x,-(p.y+2.50)); return s;
}`,
};
