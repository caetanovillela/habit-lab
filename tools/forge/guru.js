// Mestre Sutura, quem conversa com a pessoa: busto em duas camadas, corpo e cabeça com barba.
// uBend abre a boca: 0 fechada, 1 aberta.
export const guru = {
  colors: { A: '#8f8262', B: '#b08a3c', C: '#6e3420', E: '#ffb347' },
  head: `
vec2 body(vec3 p){
  vec3 q=ab(p); float mo=uBend;
  // crânio comprido, têmporas fundas e maçãs altas
  float d=ell(p-vec3(0,1.12,-.10),vec3(.50,.66,.56));
  d=smin(d,ell(p-vec3(0,.66,.10),vec3(.37,.46,.40)),.16);
  d=smin(d,ell(q-vec3(.31,.80,.26),vec3(.14,.09,.17)),.08);
  d=smax(d,-ell(q-vec3(.47,.55,.28),vec3(.13,.22,.20)),.12);
  d=smin(d,cone(q,vec3(.08,1.075,.46),vec3(.35,1.13,.30),.075,.06),.07);
  d=smax(d,-ell(q-vec3(.205,.93,.52),vec3(.165,.135,.17)),.06);
  // nariz adunco
  d=smin(d,cone(p,vec3(0,1.03,.47),vec3(.015,.76,.70),.055,.085),.06); d=smin(d,ell(q-vec3(.065,.715,.60),vec3(.06,.05,.08)),.04); d=smin(d,cone(p,vec3(.015,.76,.70),vec3(.01,.67,.66),.06,.045),.03);
  d=smax(d,-ell(q-vec3(.045,.675,.63),vec3(.026,.03,.05)),.02);
  d=smin(d,cone(p,vec3(0,.5,-.14),vec3(0,-.6,-.12),.23,.28),.14);
  d=smin(d,ell(q-vec3(.53,.90,-.06),vec3(.06,.20,.12)),.04); d=smin(d,ell(q-vec3(.545,.70,-.03),vec3(.045,.12,.06)),.05);
  if(p.z>0.){ d+=carve(q.xy,vec2(.08,1.24),vec2(.36,1.29),.022,.020)+carve(q.xy,vec2(.06,1.34),vec2(.34,1.39),.020,.016)+carve(q.xy,vec2(.10,.775),vec2(.33,.76),.024,.024)+carve(q.xy,vec2(.12,.72),vec2(.32,.68),.020,.018)+carve(q.xy,vec2(.36,.95),vec2(.47,1.02),.014,.014)+carve(q.xy,vec2(.36,.90),vec2(.48,.89),.014,.014); }
  vec2 s=vec2(d,FLESH);
  // olhos grandes, de pálpebra pesada
  for(float i=-1.;i<=1.;i+=2.){ vec3 e=vec3(.205*i,.925,.415); s=SU(s,vec2(smax(sph(p-e,.176),-(abs(p.y-.905+.12*abs(p.x-e.x))-.075),.02),FLESH2),.02); eyeAt(p,e,.155,vec3(-.02*i,-.03,1),vec3(.62,.40,.08),0.); s=U(s,vec2(sph(p-e,.155),EYE)); }
  // terceiro olho, costurado aberto na testa
  vec3 t=p-vec3(0,1.30,.415); float lid=ell(t,vec3(.115,.165,.13)); s=dig(s,ell(t-vec3(0,0,.07),vec3(.075,.135,.12)),.03,GORE); s=SU(s,vec2(smax(lid,-ell(t-vec3(0,0,.06),vec3(.070,.128,.16)),.02),FLESH2),.03);
  eyeAt(p,vec3(0,1.30,.415),.098,vec3(.04,-.10,1),vec3(.62,.10,.03),2.); s=U(s,vec2(sph(t,.098),EYE));
  for(float i=0.;i<6.;i++){ float a=i*1.0472+.52; vec2 u=vec2(cos(a)*.80,sin(a)); s=U(s,vec2(cone(t,vec3(u*.115,.085),vec3(u*.215,.055),.013,.011),THREAD)); }
  // boca escura no meio da barba
  s=U(s,vec2(ell(p-vec3(0,.485-.05*mo,.47),vec3(.17,.045+.085*mo,.10)),DARK)); s=U(s,vec2(teeth(p,vec3(0,.53,.555),.14,.062,1.2,.07+.02*mo,.030,-1.,4.),BONE)); if(mo>.2) s=U(s,vec2(teeth(p,vec3(.01,.44-.13*mo,.55),.12,.060,1.2,.07,.028,1.,9.),BONE));
  // cabelo escorrido e barba até a barriga
  float w=.05*sin(p.y*5.2+p.x*3.)+.03*sin(p.y*11.+1.);
  float h=cone(q-vec3(w*.6,0,0),vec3(.46,1.30,-.12),vec3(.70,.10,-.12),.16,.23); h=smin(h,cone(q-vec3(w,0,0),vec3(.70,.12,-.10),vec3(.83,-1.10,.10),.22,.03),.10); h=smin(h,cone(q-vec3(w,0,0),vec3(.60,.20,.02),vec3(.60,-.80,.26),.15,.02),.08); h+=.050*ridge(vec3(p.x*7.+w*9.,p.y*.9,p.z*7.)); s=U(s,vec2(h*.8,HAIR));
  float y=p.y+.085*mo*smoothstep(.62,.38,p.y); vec3 b=vec3(p.x-w*smoothstep(.5,-1.2,y)*1.7,y,p.z);
  float g=ell(b-vec3(0,.10,.34),vec3(.50,.58,.28)); g=smin(g,cone(ab(b),vec3(.40,.66,.18),vec3(.30,.05,.36),.11,.20),.12); g=smin(g,cone(b,vec3(0,-.15,.36),vec3(.03,-1.62,.42),.40,.07),.20); g=smin(g,cone(b,vec3(-.16,-.3,.36),vec3(-.20,-1.30,.44),.20,.03),.08); g=smin(g,cone(b,vec3(.18,-.3,.36),vec3(.22,-1.12,.44),.20,.02),.08);
  g=smax(g,-ell(p-vec3(0,.47-.05*mo,.62),vec3(.185,.055+.09*mo,.22)),.04); g+=.060*ridge(vec3(b.x*8.,b.y*.8,b.z*8.))+.018*sin(b.x*46.+b.y*3.);
  s=U(s,vec2(g*.75,HAIR));
  vec3 m=ab(p); float mu=cone(m,vec3(.05,.60,.63),vec3(.27,.50,.52),.075,.075); mu=smin(mu,cone(m,vec3(.27,.50,.52),vec3(.40,.06,.52),.075,.018),.05); mu+=.022*ridge(vec3(m.x*13.,m.y*4.,m.z*9.)); s=U(s,vec2(mu*.8,HAIR));
  float br=cone(m,vec3(.07,1.085,.545),vec3(.30,1.175,.43),.050,.055); br=smin(br,cone(m,vec3(.30,1.175,.43),vec3(.47,1.00,.36),.05,.012),.04); br+=.030*ridge(vec3(m.x*17.,m.y*9.,m.z*9.)); s=U(s,vec2(br*.8,HAIR));
  // anéis e um ossinho presos na barba
  for(float i=0.;i<3.;i++){ vec3 r=b-vec3(.012+.006*i,-.86-.13*i,.40); s=U(s,vec2(torusY(r,.225-.035*i,.030),i==1.?STRAW:BRASS)); }
  vec3 k=b-vec3(.17,-.42,.67); k.xy*=rot(.5); float bo=cone(k,vec3(-.15,0,0),vec3(.15,0,0),.022,.022); bo=min(bo,min(sph(vec3(abs(k.x)-.16,abs(k.y)-.025,k.z),.032),9.)); s=U(s,vec2(bo,BONE));
  // gorro de tricô, com costura e botão de osso
  vec3 c=p-vec3(0,1.50,-.10); c.yz*=rot(.10); float a=atan(c.x,c.z), cap=ell(c,vec3(.575,.52,.62)); cap=max(cap,-c.y-.03); cap-=.016*abs(sin(c.y*34.))+.012*abs(sin(a*22.)); float rim=torusY(c*vec3(1.,1.,.93)-vec3(0,-.02,0),.545,.085)-.014*abs(sin(a*30.+c.y*20.)); s=U(s,vec2(min(cap,rim)*.75,CLOTH));
  float st=max(abs(c.x-.24-.05*sin(c.y*9.))-.05,abs(fract(c.y*7.5)-.5)/7.5-.013); if(c.z>0.&&c.y>.06) s=U(s,vec2(max(st,cap-.022),STRAW)); s=U(s,vec2(ell(c-vec3(0,.53,0),vec3(.10,.05,.10)),BONE));
  return s;
}`,
  body: `
vec2 body(vec3 p){
  vec3 q=ab(p);
  // manto de ombros largos, aberto como um sino
  float d=ell(p-vec3(0,-.62,-.05),vec3(1.02,.62,.50)); d=smin(d,cone(p,vec3(0,-.8,-.05),vec3(0,-4.4,-.05),.72,1.25),.35);
  d=smin(d,ell(q-vec3(.86,-.34,-.05),vec3(.50,.26,.42)),.30);
  float f=.050*sin(p.x*13.+1.6*noise(vec3(p.x*2.,p.y*.7,1.))*6.)*smoothstep(-.5,-1.6,p.y)+.05*ridge(vec3(p.x*2.2,p.y*.6,2.))*smoothstep(-.3,-1.2,p.y); d+=f*.7;
  vec2 s=vec2(d*.8,CLOTH);
  // gola e barra com fio grosso
  float col=torusY((p-vec3(0,-.10,-.10))*vec3(1.,.9,1.05),.44,.12); s=SU(s,vec2(col,CLOTH),.08); s=U(s,vec2(torusY((p-vec3(0,.005,-.10))*vec3(1.,1.,1.05),.42,.035)-.01*sin(atan(p.x,p.z)*40.),BRASS));
  for(float i=-1.;i<=1.;i+=2.){ float e=max(abs(p.x-i*(.36+.10*(-p.y)))-.030,abs(fract(p.y*5.5)-.5)/5.5-.050); s=U(s,vec2(max(e,d-.035),STRAW)); }
  // braço direito dele erguido, ensinando
  float sl=cone(p,vec3(1.05,-.45,.05),vec3(1.32,-1.55,.45),.34,.38); sl=smin(sl,cone(p,vec3(1.32,-1.55,.45),vec3(1.12,-.92,.92),.36,.33),.16); sl+=.05*ridge(vec3(p.x*1.6+p.y*1.9,p.y*2.6-p.x,p.z*1.8))+.018*sin(p.y*13.+6.*noise(p*1.7)); s=SU(s,vec2(sl*.8,CLOTH),.05); s=dig(s,cone(p,vec3(1.14,-1.0,.90),vec3(1.09,-.70,.96),.24,.27),.04,DARK);
  s=U(s,vec2(cone(p,vec3(1.16,-1.12,.86),vec3(1.05,-.44,.98),.125,.072),FLESH));
  vec3 h=p-vec3(1.05,-.46,.98); h.y=-h.y; h.x=-h.x; h.xy*=rot(.10); { vec2 k=hand(h/.77,.95,.085,.16,FLESH,3.); k.x*=.77; s=U(s,k); } // a mão dele é um pouco maior que a dos monstros: ele aparece de perto
  // o outro braço cruza a barriga e segura o terço de dentes
  float s2=cone(p,vec3(-1.05,-.45,.05),vec3(-1.30,-1.75,.42),.34,.38); s2=smin(s2,cone(p,vec3(-1.30,-1.75,.42),vec3(-.68,-1.98,.92),.37,.32),.16); s2+=.05*ridge(vec3(p.x*1.6-p.y*1.9,p.y*2.6+p.x,p.z*1.8+4.))+.018*sin(p.y*13.-p.x*4.+6.*noise(p*1.7)); s=SU(s,vec2(s2*.8,CLOTH),.05); s=dig(s,cone(p,vec3(-.66,-1.99,.94),vec3(-.44,-2.05,1.02),.23,.27),.04,DARK);
  s=U(s,vec2(cone(p,vec3(-.80,-1.95,.88),vec3(-.31,-2.08,1.02),.125,.072),FLESH));
  vec3 g=p-vec3(-.30,-2.08,1.02); g.xy=vec2(g.y,-g.x); g.xy*=rot(-.18); g.x=-g.x; { vec2 k=hand(g/.77,.85,.085,.14,FLESH,8.); k.x*=.77; s=U(s,k); }
  // terço: contas de dente e um relógio de bolso no fim
  for(float i=0.;i<13.;i++){ float t=i/12.; vec3 c=vec3(mix(.52,.10,t*t),mix(-.18,-2.42,t),mix(.38,.82,sqrt(t))); s=U(s,vec2(ell(q-c,vec3(.062,.085,.060)),mod(i,4.)==3.?BRASS:BONE)); }
  vec3 k=p-vec3(0,-2.72,.92); s=U(s,vec2(max(length(k.xy)-.27,abs(k.z)-.06)-.025,BRASS)); s=U(s,vec2(max(length(k.xy)-.215,abs(k.z-.04)-.05)-.005,BONE)); s=U(s,vec2(torus(k-vec3(0,.33,0),.055,.018),BRASS));
  s=U(s,vec2(min(cone(k,vec3(0,0,.10),vec3(0,.15,.10),.016,.010),cone(k,vec3(0,0,.10),vec3(.10,.04,.10),.018,.012)),DARK)); for(float i=0.;i<12.;i++){ float a=i*.5236; s=U(s,vec2(sph(k-vec3(sin(a)*.175,cos(a)*.175,.095),.014),DARK)); }
  return s;
}`,
};
