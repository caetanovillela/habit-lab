const RIVETS = `
float rivets(vec3 p, vec2 a, vec2 b, float n, float z, float r){ float d=9.; vec2 ba=b-a; float i=clamp(floor(dot(p.xy-a,ba)/dot(ba,ba)*(n-1.)+.5),0.,n-1.); vec2 c=a+ba*i/(n-1.); return length(vec3(p.xy-c,(p.z-z)*.45))-r; }`;

/** Fornalha: caldeira de porão que aprendeu a andar. */
export const lata = {
  nape: [.22, 'RUST'], cap: 'RUST',
  colors: { A: '#6d6a62', B: '#8a6a34', C: '#2e2a26', E: '#ff5a12' },
  head: `${RIVETS}
vec2 body(vec3 p){
  p.xz*=rot(.30); vec3 q=ab(p);
  float d=box(p-vec3(0,1.02,0),vec3(.40,.44,.40),.17);
  d=smax(d,-(length(p.xz-vec2(0,-.05))-.0)-9.,.1);
  d=smin(d,ell(p-vec3(0,1.44,0),vec3(.40,.20,.40)),.04);
  d=min(d,box(p-vec3(0,1.12,.02),vec3(.435,.035,.435),.03)); d=min(d,box(p-vec3(0,1.40,.0),vec3(.425,.03,.425),.03));
  d+=.03*smoothstep(.55,.8,noise(p*3.+5.));
  vec2 s=vec2(d,RUST);
  // mandíbula pendurada
  vec3 j=p-vec3(0,.46,.08); j.yz*=rot(-.20); float jw=box(j,vec3(.33,.13,.36),.06); jw=smax(jw,-box(j-vec3(0,.10,.03),vec3(.25,.12,.28),.04),.02); s=U(s,vec2(jw,RUST));
  s=U(s,vec2(cyl(p,vec3(-.42,.60,-.06),vec3(.42,.60,-.06),.075),BRASS));
  // fogo atrás das fendas
  s=dig(s,box(q-vec3(.185,1.0,.42),vec3(.115,.045,.24),.02),.015,GLOW); s=dig(s,box(p-vec3(0,.66,.40),vec3(.27,.075,.26),.03),.02,GLOW);
  for(float i=0.;i<7.;i++){ float x=-.24+.08*i, r=h11(i+2.); s=U(s,vec2(cone(p,vec3(x,.75,.38),vec3(x+.02*(r-.5),.60-.05*r,.40),.034,.006),RUST)); s=U(s,vec2(cone(p,vec3(x+.03,.52,.43),vec3(x+.03,.66-.04*r,.42),.032,.006),RUST)); }
  s=U(s,vec2(min(rivets(p,vec2(-.36,1.12),vec2(.36,1.12),7.,.45,.026),rivets(p,vec2(-.34,1.40),vec2(.34,1.40),6.,.44,.024)),BRASS));
  // chaminé torta e canos
  float ch=cyl(p,vec3(-.18,1.45,-.10),vec3(-.24,1.92,-.12),.10); ch=max(ch,-cyl(p,vec3(-.23,1.80,-.12),vec3(-.25,2.1,-.12),.075)); ch=min(ch,cyl(p,vec3(-.232,1.86,-.12),vec3(-.24,1.93,-.12),.125)); s=U(s,vec2(ch,RUST));
  s=U(s,vec2(cable(p,vec3(.36,1.30,-.02),vec3(.60,1.34,-.02),vec3(.60,.70,-.02),vec3(.38,.60,-.04),.045),BRASS));
  return s;
}`,
  torso: `${RIVETS}
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.10,-.04),vec3(.72,.92,.52)); d=smax(d,p.y-1.84,.10); d=smax(d,-(p.y-.28),.10);
  d=min(d,length(vec2(length(p.xz*vec2(1.,1.36))-.70,p.y-1.52))-.045); d=min(d,length(vec2(length(p.xz*vec2(1.,1.36))-.665,p.y-.55))-.045);
  d+=.045*smoothstep(.55,.85,noise(p*2.3+8.));
  d=smin(d,cyl(q,vec3(.45,1.70,-.02),vec3(.80,1.70,-.02),.17),.05); if(!hideArm()){ d=min(d,max(cyl(q,vec3(.80,1.70,-.02),vec3(.834,1.30,-.01),.178),hem(q)-q.y)); float om=ell(q-vec3(.79,1.70,-.02),vec3(.275,.27,.28)); om=smax(om,1.60-q.y,.02); d=min(d,om); d=min(d,length(vec2(length(q.xz-vec2(.80,-.02))-.262,q.y-1.615))-.028); }
  d=min(d,box(p-vec3(0,.10,-.02),vec3(.44,.18,.27),.08));
  vec2 s=vec2(d,RUST);
  // pescoço de mangueira, preso por um flange
  s=U(s,vec2((cone(p,vec3(0,1.78,-.04),vec3(0,CUT+.05,0),.178,.178)-.022*sin(p.y*64.))*.8,DARK)); s=U(s,vec2(cyl(p,vec3(0,1.80,-.04),vec3(0,1.94,-.03),.30),RUST));
  for(float i=0.;i<9.;i++){ float a=i*.698; s=U(s,vec2(sph(p-vec3(sin(a)*.30,1.87,cos(a)*.30-.035),.030),BRASS)); }
  // porta da fornalha
  vec3 o=p-vec3(0,1.04,.40); s=U(s,vec2(max(length(o.xy)-.37,abs(o.z)-.09)-.02,RUST)); s=dig(s,max(length(o.xy)-.285,-.02-o.z-.10),.02,GLOW);
  for(float i=0.;i<5.;i++){ float x=-.20+.10*i; s=U(s,vec2(cone(p,vec3(x,.78,.47),vec3(x+.02*sin(i*4.),1.30,.47),.026,.026),RUST)); }
  s=U(s,vec2(cone(p,vec3(-.28,1.10,.49),vec3(.28,1.02,.49),.024,.024),RUST));
  // algo queimado preso nas grades
  s=U(s,vec2(smin(cone(p,vec3(.06,.78,.42),vec3(.03,.98,.52),.045,.03),cone(p,vec3(.03,.98,.52),vec3(.10,1.10,.55),.028,.014),.02),BONE)); s=U(s,vec2(min(cone(p,vec3(.03,.98,.52),vec3(.03,1.12,.555),.018,.010),cone(p,vec3(.03,.98,.52),vec3(-.05,1.10,.555),.018,.010)),BONE));
  s=U(s,vec2(min(rivets(q,vec2(.12,1.52),vec2(.56,1.52),5.,.34,.028),rivets(q,vec2(.12,.55),vec2(.50,.55),5.,.32,.026)),BRASS));
  // manômetro
  vec3 g=p-vec3(.36,1.56,.40); s=U(s,vec2(max(length(g.xy)-.115,abs(g.z)-.05)-.01,BRASS)); s=U(s,vec2(max(length(g.xy)-.088,abs(g.z-.03)-.045),BONE)); s=U(s,vec2(cone(g,vec3(0,0,.08),vec3(-.05,.045,.08),.010,.006),DARK));
  s=U(s,vec2(cable(p,vec3(-.44,1.62,.28),vec3(-.66,1.36,.34),vec3(-.62,.70,.36),vec3(-.40,.42,.30),.05),BRASS));
  s=U(s,vec2(cable(p,vec3(-.30,1.66,.32),vec3(-.52,1.30,.44),vec3(-.50,.78,.44),vec3(-.30,.36,.30),.035),DARK));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.20,-1.05,-.04), wr=vec3(.20,-1.96,.10);
  float d=ell(p-vec3(.0,.0,0),vec3(.27,.24,.26)); d=max(d,-(p.y+.16)); d=min(d,cyl(p,vec3(.02,-.18,0),vec3(.02,-.13,0),.24));
  d=min(d,cyl(p,vec3(.03,-.1,0),mix(vec3(0),el,.62),.125)); d=min(d,cyl(p,vec3(.16,-.66,-.03),el,.075));
  d=min(d,cyl(p,el+vec3(0,0,-.16),el+vec3(0,0,.17),.15));
  float f=cone(p,el+vec3(0,-.14,.02),wr+vec3(0,.10,0),.19,.145); f=max(f,-(p.y-wr.y-.02)); d=min(d,f); d=min(d,abs(p.y+1.30)<.2?length(vec2(length(p.xz-vec2(.20,-.0))-.19,p.y+1.32))-.03:9.);
  d+=.02*smoothstep(.55,.8,noise(p*4.+2.));
  vec2 s=vec2(d,RUST);
  s=U(s,vec2(cyl(p,vec3(.24,-.18,.13),vec3(.33,-1.0,.10),.035),BRASS)); s=U(s,vec2(cable(p,vec3(-.10,-.20,.12),vec3(-.12,-.80,.14),vec3(.0,-1.2,.20),vec3(.12,-1.55,.17),.035),DARK));
  s=U(s,vec2(sph(p-el-vec3(0,0,.18),.06),BRASS));
  // garra de três dentes
  float c=cyl(p,wr+vec3(0,-.02,0),wr+vec3(0,-.14,0),.13); s=U(s,vec2(c,BRASS));
  for(float i=0.;i<3.;i++){ float a=-1.15+i*1.15; vec3 A=wr+vec3(sin(a)*.09,-.12,cos(a)*.08), B=A+vec3(sin(a)*.26,-.26,cos(a)*.12), C=B+vec3(-sin(a)*.05,-.28,.03), D=C+vec3(-sin(a)*.20,-.20,-.05); float k=min(cone(p,A,B,.062,.055),min(cone(p,B,C,.055,.045),cone(p,C,D,.045,.008))); k=min(k,sph(p-B,.075)); s=U(s,vec2(k,RUST)); }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.10,-1.10,.06), an=vec3(.10,-2.14,-.04);
  float d=cyl(p,vec3(0,.10,0),vec3(.05,-.62,.03),.20); d=min(d,cyl(p,vec3(.04,-.50,.03),vec3(.05,-.60,.03),.235)); d=min(d,cyl(p,vec3(.05,-.6,.03),kn,.095));
  d=min(d,cyl(p,kn+vec3(-.19,0,0),kn+vec3(.19,0,0),.155));
  d=min(d,cone(p,kn+vec3(0,-.12,0),an+vec3(0,.24,0),.21,.165)); d=min(d,cyl(p,an+vec3(0,.30,0),an-vec3(0,.16,0),.10));
  d=min(d,length(vec2(length(p.xz-vec2(.10,.02))-.195,p.y+1.42))-.028);
  vec3 f=p-vec3(.13,-2.36,.10); float ft=box(f,vec3(.24,.14,.34),.06); ft=smax(ft,dot(f,normalize(vec3(0,.72,.55)))-.17,.04); d=min(d,ft);
  d+=.02*smoothstep(.55,.8,noise(p*3.6+6.));
  vec2 s=vec2(max(d,-(p.y+2.50)),RUST);
  s=U(s,vec2(min(sph(p-kn-vec3(.20,0,.0),.075),box(p-vec3(.13,-2.45,.12),vec3(.27,.05,.39),.02)),BRASS));
  s=U(s,vec2(cyl(p,vec3(-.08,-.55,.17),vec3(-.02,-1.75,.16),.030),BRASS)); s=U(s,vec2(cable(p,vec3(.20,-.5,.14),vec3(.36,-.95,.16),vec3(.33,-1.4,.14),vec3(.20,-1.8,.12),.032),DARK));
  vec3 g=p-vec3(.11,-1.62,.17); s=dig(s,box(g,vec3(.085,.16,.10),.02),.01,GLOW); for(float i=0.;i<4.;i++) s=U(s,vec2(cone(p,vec3(.01,-1.75+.085*i,.19),vec3(.21,-1.75+.085*i,.19),.014,.014),RUST));
  return s;
}`,
};

/** Autômata: boneca de porcelana, corda dada há cem anos. */
export const corda = {
  nape: [.28, 'PORCE'], cap: 'CLOTH',
  colors: { A: '#a39a86', B: '#7c6130', C: '#43312c', E: '#ffb060' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(-.26); p.xy*=rot(-.14); vec3 q=ab(p);
  float d=ell(p-vec3(0,1.0,-.05),vec3(.43,.50,.47)); d=smin(d,ell(p-vec3(0,.68,.10),vec3(.31,.34,.33)),.16); d=smin(d,ell(q-vec3(.17,.68,.28),vec3(.13,.12,.10)),.10);
  d=smin(d,ell(p-vec3(0,.80,.41),vec3(.045,.09,.06)),.06); d=smax(d,-ell(q-vec3(.165,.93,.50),vec3(.125,.09,.16)),.05);
  // boca de ventríloquo
  if(p.z>0.){ d+=carve(q.xy,vec2(.105,.62),vec2(.095,.34),.008,.05); } d=smin(d,ell(p-vec3(0,.605,.405),vec3(.07,.022,.03)),.02);
  vec2 s=vec2(d,PORCE);
  s=dig(s,ell(p-vec3(0,.555,.44),vec3(.088,.030,.14)),.01,DARK);
  s=U(s,vec2(teeth(p,vec3(0,.580,.375),.07,.030,.5,.032,.013,-1.,2.),BONE));
  // olho de vidro de um lado, buraco do outro
  vec3 e=vec3(.165,.925,.30); eyeAt(p,e,.108,vec3(-.10,.0,1),vec3(.22,.32,.36),0.); s=U(s,vec2(sph(p-e,.108),EYE));
  s=dig(s,ell(p-vec3(-.165,.925,.34),vec3(.115,.085,.30))+.02*(noise(p*18.)-.5),.012,DARK);
  // crânio quebrado com o mecanismo à mostra
  float br=ell(p-vec3(-.24,1.36,.22),vec3(.30,.26,.36))+.09*(noise(p*8.)-.5); float o=s.x; s.x=max(s.x,-br); float inn=ell(p-vec3(0,1.0,-.05),vec3(.385,.455,.425)); s=U(s,vec2(max(inn,br-.06),DARK));
  if(br<.12){ s=U(s,vec2(max(gear((p-vec3(-.24,1.27,.31))*1.,.135,.018,11.),br-.05),BRASS)); vec3 g=p-vec3(-.09,1.36,.31); s=U(s,vec2(max(gear(g,.10,.018,9.),br-.05),BRASS)); vec3 g2=p-vec3(-.30,1.10,.30); s=U(s,vec2(gear(g2,.075,.016,8.),BRASS)); }
  // tufos que sobraram do cabelo
  for(float i=0.;i<12.;i++){ float r=h11(i*2.3+3.), a=-.35+i*.19; vec3 A=vec3(sin(a)*.40,1.36-.10*a,cos(a)*.34-.12), B=vec3(sin(a)*.52+.05,.92-.15*r,cos(a)*.36-.12), C=B+vec3(.08*(r-.3),-.42-.40*r,.02); if(a<.5) C=mix(B,C,.4); s=U(s,vec2(min(cone(p,A,B,.030,.024),cone(p,B,C,.024,.004)),THREAD)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.44,-.04),vec3(.56,.52,.36)); d=smin(d,cone(q,vec3(.08,1.86,-.04),vec3(.70,1.76,-.02),.13,.12),.12); d=shoulder(d,q,.88,.135);
  d=smin(d,cone(p,vec3(0,1.2,-.03),vec3(0,.50,-.02),.40,.36),.14); d=smin(d,ell(p-vec3(0,.12,-.02),vec3(.46,.34,.33)),.18);
  vec2 s=vec2(d,PORCE);
  s=U(s,vec2(sph(q-vec3(.78,1.76,-.02),.145),BRASS));
  // pescoço de porcelana com anéis de latão
  s=U(s,vec2(min(cone(p,vec3(0,1.84,-.06),vec3(0,2.24,-.03),.21,.145),cone(p,vec3(0,2.24,-.03),vec3(0,CUT+.05,0),.145,.175)),PORCE)); for(float i=0.;i<3.;i++){ float y=2.10+.12*i; s=U(s,vec2(length(vec2(length(p.xz-vec2(0,-.06+.02*i))-.165,p.y-y))-.024,BRASS)); }
  // peito quebrado: engrenagens
  float br=ell(p-vec3(.14,1.44,.40),vec3(.30,.27,.30))+.08*(noise(p*8.+2.)-.5); s.x=max(s.x,-br); s=U(s,vec2(max(d+.06,br-.06),DARK));
  if(br<.2){ s=U(s,vec2(gear(p-vec3(.06,1.46,.24),.17,.02,13.),BRASS)); s=U(s,vec2(gear(p-vec3(.27,1.36,.23),.12,.02,10.),BRASS)); s=U(s,vec2(gear(p-vec3(.24,1.58,.20),.085,.02,8.),RUST)); s=U(s,vec2(cone(p,vec3(.06,1.46,.20),vec3(.06,1.46,.30),.03,.02),BRASS)); }
  // vestido velho, abotoado até o pescoço e rasgado no peito
  float dr=d-.035-.016*sin(atan(p.x,p.z)*22.+p.y*2.); dr=max(dr,-(br+.03-.05*noise(p*13.))); dr=max(dr,-ell(p-vec3(-.30,.98,.40),vec3(.13,.17,.20))+.05*noise(p*12.)); s=U(s,vec2(max(dr,p.y-1.93-.12*smoothstep(.30,.50,q.x)),CLOTH));
  for(float i=0.;i<5.;i++) s=U(s,vec2(sph(p-vec3(-.06,.62+.12*i,.345-.02*abs(i-2.)),.026),BONE));
  s=U(s,vec2(length(vec2(length(p.xz*vec2(1.,1.1)+vec2(0,.05))-.23,p.y-1.93))-.055-.02*sin(atan(p.x,p.z)*16.),BAND));
  float sk=cone(p,vec3(0,.60,-.02),vec3(0,-.60,-.02),.36,.72)-.030*sin(atan(p.x,p.z)*15.+noise(p*2.)*3.); sk=max(sk,abs(p.z)-.46); s=U(s,vec2(max(rag(sk,p,-.40,.36,.02),p.y-.46),CLOTH));
  // chave nas costas
  vec3 k=p-vec3(.60,1.12,-.34); s=U(s,vec2(min(torus(k-vec3(.17,.11,0),.10,.028),min(torus(k-vec3(.17,-.11,0),.10,.028),cone(k,vec3(-.3,0,0),vec3(.12,0,0),.03,.03))),BRASS));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.16,-1.04,-.05), wr=vec3(.18,-1.94,.12);
  float d=cone(p,vec3(.01,-.10,0),mix(vec3(0),el,.90),.135,.095); d=smin(d,ell(p-vec3(.0,-.04,0),vec3(.17,.18,.17)),.08);
  d=min(d,smin(cone(p,mix(el,wr,.12),mix(el,wr,.92),.095,.062),ell(p-mix(el,wr,.34),vec3(.115,.24,.115)),.06));
  vec2 s=vec2(d,PORCE); s=U(s,vec2(sph(p-el,.112),BRASS)); s=U(s,vec2(sph(p-wr,.075),BRASS));
  vec2 h=hand(p-wr-vec3(0,-.03,.02),.95,.046,.02,PORCE,2.); h.y=PORCE; float cut=ell(p-wr-vec3(.17,-.70,.05),vec3(.10,.22,.16)); h.x=max(h.x,-cut); s=U(s,h);
  s=U(s,vec2(cone(p,wr+vec3(.10,-.44,.05),wr+vec3(.13,-.62,.10),.012,.010),RUST));
  // antebraço lascado com o fuso à mostra
  float br=ell(p-mix(el,wr,.42)-vec3(-.05,0,.12),vec3(.09,.20,.13))+.05*(noise(p*12.)-.5); s.x=max(s.x,-br); s=U(s,vec2(cone(p,el,wr,.055,.045)-.008*sin(p.y*110.),BRASS)); 
  float sl=cone(p,vec3(-.02,.06,0),vec3(.08,-.55,-.02),.20,.19)-.012*sin(atan(p.x,p.z)*14.); s=U(s,vec2(max(rag(sl,p,-.50,.26,.02),p.y-.16),CLOTH));
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.08,-1.10,.06), an=vec3(.08,-2.16,-.02);
  float d=cone(p,vec3(0,.06,0),mix(vec3(0),kn,.90),.205,.125); d=min(d,smin(cone(p,mix(kn,an,.11),mix(kn,an,.93),.115,.075),ell(p-mix(kn,an,.33)-vec3(.02,0,-.05),vec3(.145,.30,.145)),.08));
  vec2 s=vec2(d,PORCE); s=U(s,vec2(sph(p-kn,.135),BRASS));
  float br=ell(p-mix(kn,an,.40)-vec3(.06,0,.15),vec3(.11,.26,.14))+.06*(noise(p*10.)-.5); s.x=max(s.x,-br); s=U(s,vec2(cone(p,kn,an,.055,.05)-.009*sin(p.y*100.),BRASS)); s=U(s,vec2(gear(p-mix(kn,an,.36)-vec3(.05,0,.075),.085,.014,9.),BRASS));
  // botina
  float b=cone(p,an+vec3(0,.22,0),an+vec3(0,-.10,-.02),.115,.125); b=smin(b,ell(p-vec3(.17,-2.40,.16),vec3(.15,.11,.27)),.10); b=min(b,box(p-vec3(.07,-2.44,-.06),vec3(.085,.07,.08),.02)); b=max(b,-(p.y+2.50)); if(p.z>0.) b-=.012*step(.5,fract(p.y*13.))*step(abs(p.x-.08),.05);
  s=U(s,vec2(b,CLAW));
  float st=cone(p,vec3(0,0,0),kn,.215,.145); s=U(s,vec2(max(rag(st,p,-1.0,.20,.012),p.y+.62),CLOTH));
  return s;
}`,
};

/** Escafandro: o mergulhador nunca voltou. O traje, sim. */
export const mergulho = {
  nape: [.30, 'BRASS'], cap: 'CLOTH',
  colors: { A: '#77705c', B: '#7d5a2c', C: '#5a5340', E: '#7fc6b0' },
  head: `
float boltRing(vec3 p, float R, float n, float r){ float a=atan(p.y,p.x); float k=6.28318/n; a=mod(a+k*.5,k)-k*.5; vec2 q=length(p.xy)*vec2(cos(a),sin(a))-vec2(R,0); return length(vec3(q,p.z*.6))-r; }
vec2 body(vec3 p){
  p.xz*=rot(.28); vec3 q=ab(p);
  float d=ell(p-vec3(0,.98,-.02),vec3(.60,.62,.58)); d+=.05*smoothstep(.55,.85,noise(p*2.4+3.)); d=min(d,length(vec2(length(p.xz)-.0,p.y-1.60))-.05);
  vec2 s=vec2(d,BRASS);
  s=U(s,vec2(cyl(p,vec3(0,.40,-.03),vec3(0,.52,-.03),.42),BRASS));
  // vigia da frente com grade e o que restou lá dentro
  vec3 f=p-vec3(0,1.0,.50); s=U(s,vec2(max(abs(length(f.xy)-.33)-.055,abs(f.z)-.10)-.015,BRASS)); s=dig(s,max(length(f.xy)-.285,-(f.z+.30)),.01,DARK);
  s=U(s,vec2(boltRing(f-vec3(0,0,.10),.335,10.,.030),BRASS));
  if(length(f.xy)<.42){ vec3 m=p-vec3(.02,.96,.26); vec3 mq=ab(m); float fc=ell(m,vec3(.21,.30,.20)); fc=smax(fc,-ell(mq-vec3(.085,.07,.18),vec3(.062,.055,.10)),.03); fc=smax(fc,-ell(m-vec3(0,-.14,.18),vec3(.055,.080,.14)),.03); s=U(s,vec2(fc,FLESH2)); vec3 e=vec3(.105,1.03,.355); eyeAt(p,e,.060,vec3(-.05,.0,1),uE,3.); eyeAt(p,vec3(-.065,1.03,.355),.060,vec3(.05,.0,1),uE,3.); s=U(s,vec2(min(sph(p-e,.06),sph(p-vec3(-.065,1.03,.355),.06)),EYE)); s=U(s,vec2(strands(p,vec3(-.18,1.24,.42),vec3(.16,1.24,.42),6.,.55,.012,3.),THREAD)); }
  for(float k=-1.;k<=1.;k+=2.){ float x=.185*k; s=U(s,vec2(cone(p,vec3(x,.76,.625),vec3(x,1.24,.625),.017,.017),RUST)); } s=U(s,vec2(cone(p,vec3(-.30,.86,.63),vec3(.30,.90,.63),.017,.017),RUST));
  // vigias laterais
  vec3 l=p-vec3(-.52,1.02,.26); l.xz*=rot(-1.10); s=U(s,vec2(max(abs(length(l.xy)-.165)-.035,abs(l.z)-.07)-.01,BRASS)); s=U(s,vec2(max(length(l.xy)-.15,abs(l.z)-.02),GLASS));
  l=p-vec3(.52,1.02,.26); l.xz*=rot(1.10); s=U(s,vec2(max(abs(length(l.xy)-.165)-.035,abs(l.z)-.07)-.01,BRASS)); s=U(s,vec2(max(length(l.xy)-.15,abs(l.z)-.02),GLASS));
  // mangueira de ar cortada
  float hs=cable(p,vec3(.20,1.50,-.20),vec3(.42,1.92,-.24),vec3(.82,1.80,-.20),vec3(.96,1.20,-.10),.060)-.010*sin((p.y+p.x)*90.); s=U(s,vec2(hs,DARK)); s=U(s,vec2(strands(p,vec3(.92,1.18,-.10),vec3(1.0,1.18,-.10),4.,.25,.012,5.),STRAW));
  s=U(s,vec2(strands(p,vec3(-.40,.44,.30),vec3(.36,.44,.34),7.,.70,.022,4.),SLIME));
  for(float i=0.;i<8.;i++){ float r=h11(i*5.+2.), g=h11(i*2.3+7.); vec3 c=vec3(-.46+.30*r,1.46-.30*g,.12+.20*r), n=normalize(c-vec3(0,.98,-.02)); c=vec3(0,.98,-.02)+n*.585; float k=cone(p,c,c+n*.09,.065,.034); k=max(k,-cone(p,c+n*.05,c+n*.16,.012,.04)); s=U(s,vec2(k,BONE)); }
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.24,-.02),vec3(.70,.78,.46)); d=smin(d,cone(q,vec3(.10,1.78,-.04),vec3(.78,1.74,-.02),.22,.19),.12); d=shoulder(d,q,1.06,.160); d=smin(d,ell(p-vec3(0,.12,-.02),vec3(.58,.42,.40)),.18);
  float fold=ridge(vec3(p.x*2.2+p.y*1.4,p.y*3.4,p.z*2.)); d+=.035*fold*fold;
  vec2 s=vec2(d,CLOTH);
  // rasgo com carne inchada
  s=dig(s,ell(p-vec3(.30,.76,.42),vec3(.13,.24,.22))+.05*(noise(p*12.)-.5),.03,FLESH2); s=SU(s,vec2(ell(p-vec3(.30,.76,.30),vec3(.12,.22,.13)),FLESH2),.02);
  // peitoral de latão
  float pl=ell(p-vec3(0,1.72,.0),vec3(.60,.40,.52)); pl=max(pl,-(p.y-1.42-.06*cos(p.x*5.))); s=U(s,vec2(pl,BRASS)); s=U(s,vec2(length(vec2(length(p.xz*vec2(1.,1.18))-.56,p.y-1.47-.05*cos(p.x*5.)))-.034,BRASS));
  for(float i=0.;i<5.;i++){ float a=-1.0+i*.5; s=U(s,vec2(sph(p-vec3(sin(a)*.56,1.52+.05*cos(sin(a)*2.8),cos(a)*.475+.01),.040),RUST)); }
  // gola de latão parafusada e pescoço de borracha
  s=U(s,vec2(cone(p,vec3(0,1.96,-.05),vec3(0,2.16,-.04),.36,.27),BRASS)); s=U(s,vec2(cyl(p,vec3(0,2.17,-.03),vec3(0,2.25,-.03),.35),BRASS)); for(float i=0.;i<9.;i++){ float a=i*.698; s=U(s,vec2(sph(p-vec3(sin(a)*.35,2.21,cos(a)*.35-.03),.032),RUST)); }
  s=U(s,vec2((cone(p,vec3(0,2.1,-.03),vec3(0,CUT+.05,0),.185,.180)-.014*sin(p.y*80.))*.85,DARK));
  // pesos de chumbo, cinto e corda
  s=U(s,vec2(box(p-vec3(-.22,1.10,.47),vec3(.13,.17,.055),.03),RUST)); s=U(s,vec2(box(p-vec3(.24,1.16,.46),vec3(.12,.10,.05),.03),RUST)); s=U(s,vec2(cable(p,vec3(-.22,1.26,.47),vec3(-.24,1.42,.45),vec3(.24,1.42,.45),vec3(.24,1.24,.46),.022),STRAW));
  float bl=length(vec2(length(p.xz*vec2(1.,1.36))-.61,(p.y-.36)*.45))-.040; s=U(s,vec2(bl,CLAW)); for(float i=0.;i<4.;i++){ float x=-.39+.26*i; s=U(s,vec2(box(p-vec3(x,.36,.43-.42*x*x),vec3(.085,.10,.06),.025),RUST)); }
  s=U(s,vec2(strands(p,vec3(-.52,.28,.34),vec3(.50,.28,.34),9.,.70,.022,2.),SLIME));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.19,-1.06,-.05), wr=vec3(.20,-1.92,.12);
  float d=cone(p,vec3(-.02,-.02,0),el,.235,.175); d=smin(d,sph(p-el,.18),.06); d=smin(d,cone(p,el,wr,.185,.150),.05);
  float f=ridge(vec3(p.x*2.6,p.y*4.4+p.x*2.,p.z*2.)); d+=.035*f*f; vec2 s=vec2(d,CLOTH);
  s=U(s,vec2(length(vec2(length((p-wr).xz)-.150,p.y-wr.y-.03))-.045,BRASS)); s=U(s,vec2(length(vec2(length((p-mix(vec3(0),el,.50)).xz)-.215,p.y+.53))-.026,STRAW));
  s=dig(s,ell(p-vec3(.10,-1.44,.20),vec3(.065,.20,.12))+.03*(noise(p*14.)-.5),.02,FLESH2);
  // mão inchada saindo do punho
  vec2 h=hand(p-wr-vec3(0,-.06,.02),1.0,.066,.08,FLESH2,5.); s=U(s,h);
  s=U(s,vec2(strands(p,vec3(.06,-1.90,.20),vec3(.32,-1.90,.18),4.,.60,.018,7.),SLIME));
  for(float i=0.;i<4.;i++){ float r=h11(i*5.+3.); vec3 c=vec3(.10+.14*r,-.64-.10*i,.18); float k=cone(p,c,c+vec3(.04,.01,.08),.062,.032); k=max(k,-cone(p,c+vec3(.02,0,.05),c+vec3(.07,.01,.14),.012,.04)); s=U(s,vec2(k,BONE)); }
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.10,-1.10,.06), an=vec3(.10,-2.08,-.02);
  float d=cone(p,vec3(0,.05,0),kn,.300,.215); d=smin(d,cone(p,kn,an,.215,.185),.06); float f=ridge(vec3(p.x*2.2,p.y*4.0-p.x*2.,p.z*2.)); d+=.040*f*f;
  vec2 s=vec2(d,CLOTH); s=U(s,vec2(min(length(vec2(length((p-vec3(.10,0,.03)).xz)-.215,p.y+1.24))-.026,length(vec2(length((p-vec3(.10,0,-.01)).xz)-.205,p.y+1.86))-.030),STRAW));
  // bota de chumbo
  float b=cone(p,an+vec3(0,.10,0),an+vec3(0,-.16,0),.200,.215); b=smin(b,ell(p-vec3(.17,-2.33,.14),vec3(.24,.17,.36)),.08); s=U(s,vec2(max(b,-(p.y+2.42)),CLAW));
  s=U(s,vec2(max(ell(p-vec3(.19,-2.36,.26),vec3(.235,.17,.27)),-(p.y+2.42)),BRASS)); s=U(s,vec2(box(p-vec3(.16,-2.455,.12),vec3(.26,.045,.40),.02),RUST));
  s=U(s,vec2(box(p-vec3(.12,-2.02,.17),vec3(.11,.025,.05),.01),BRASS));
  s=dig(s,ell(p-vec3(.02,-.70,.26),vec3(.08,.20,.14))+.03*(noise(p*14.)-.5),.02,FLESH2);
  s=U(s,vec2(strands(p,vec3(-.06,-1.20,.22),vec3(.28,-1.22,.22),5.,.65,.020,5.),SLIME));
  return s;
}`,
};

/** Transmissor: ainda recebe um canal que saiu do ar. */
export const volt = {
  nape: [.30, 'FLESH2'], cap: 'FLESH',
  colors: { A: '#77705f', B: '#80603a', C: '#2a2826', E: '#9fd0c0' },
  head: `
vec2 body(vec3 p){
  p.xz*=rot(.24); p.xy*=rot(.05); vec3 q=ab(p);
  float d=box(p-vec3(0,1.0,.02),vec3(.56,.46,.30),.07); d=smin(d,box(p-vec3(0,1.0,-.24),vec3(.40,.34,.22),.08),.06); d+=.02*smoothstep(.55,.8,noise(p*3.+1.));
  vec2 s=vec2(d,RUST);
  vec3 c=p-vec3(-.09,1.02,.30); s=dig(s,box(c,vec3(.385,.335,.10),.09),.02,DARK); float sc=ell(c-vec3(0,0,-.10),vec3(.47,.42,.17)); sc=max(sc,box(c,vec3(.37,.32,.3),.09)); eyeAt(p,vec3(-.09,1.02,.0),.33,vec3(0,0,1),vec3(0),0.); s=U(s,vec2(sc,SCREEN));
  s=U(s,vec2(min(cyl(p,vec3(.42,1.26,.30),vec3(.42,1.26,.38),.055),cyl(p,vec3(.42,1.08,.30),vec3(.42,1.08,.37),.045)),BRASS)); for(float i=0.;i<4.;i++) s=dig(s,box(p-vec3(.42,.72+.055*i,.32),vec3(.065,.012,.06),.005),.004,DARK);
  // antenas tortas
  s=U(s,vec2(min(cone(p,vec3(-.05,1.44,-.05),vec3(-.42,2.16,-.10),.018,.010),min(cone(p,vec3(.05,1.44,-.05),vec3(.26,1.80,-.05),.018,.013),cone(p,vec3(.26,1.80,-.05),vec3(.58,1.90,-.02),.013,.008))),RUST)); s=U(s,vec2(ell(p-vec3(0,1.46,-.05),vec3(.14,.06,.12)),CLAW));
  // carne que cresceu em volta do aparelho
  float m=ell(p-vec3(0,.50,.02),vec3(.46,.12,.30)); m=smin(m,cone(p,vec3(-.38,.52,.14),vec3(-.57,.92,.22),.09,.035),.10); m=smin(m,cone(p,vec3(-.57,.92,.22),vec3(-.50,1.22,.33),.045,.018),.05); m=smin(m,cone(p,vec3(.34,.52,.16),vec3(.52,.70,.30),.08,.022),.09); m=smin(m,cone(p,vec3(-.10,.50,.26),vec3(-.02,.68,.38),.07,.018),.07); if(p.z>0.) for(float i=0.;i<4.;i++) m-=carve(p.xy,vec2(-.14+.09*i,.45),vec2(-.10+.065*i,-.2),.02,.018);
  s=SU(s,vec2(m,FLESH2),.02);
  s=U(s,vec2(cable(p,vec3(.36,.66,-.30),vec3(.60,.46,-.18),vec3(.46,.24,.04),vec3(.17,.36,.10),.034),DARK)); s=U(s,vec2(cable(p,vec3(-.40,.62,-.30),vec3(-.58,.36,-.10),vec3(-.40,.22,.08),vec3(-.15,.38,.10),.028),DARK));
  return s;
}`,
  torso: `
vec2 body(vec3 p){
  vec3 q=ab(p); float d=ell(p-vec3(0,1.34,-.03),vec3(.64,.68,.40)); d=smin(d,cone(q,vec3(.10,1.98,-.10),vec3(.70,1.80,-.05),.18,.13),.14); d=smin(d,throat(p,CUT,1.),.14); d=shoulder(d,q,1.,.183); d=smin(d,ell(q-vec3(.27,1.52,.26),vec3(.24,.15,.12)),.10);
  d=smin(d,ell(p-vec3(0,.56,-.03),vec3(.40,.54,.27)),.18); d=smin(d,ell(p-vec3(0,.05,-.02),vec3(.49,.27,.31)),.16);
  float ry=p.y+.42*q.x*q.x, rm=smoothstep(.76,.92,p.y)*smoothstep(1.50,1.34,p.y)*smoothstep(.05,.14,q.x)*smoothstep(-.25,.05,p.z); d-=.024*rm*pow(.5+.5*cos(ry*41.),1.6); if(p.z>0.) d+=carve(p.xy,vec2(0,.90),vec2(0,.30),.022,.02);
  vec2 s=vec2(d,FLESH); if(noise(p*1.8+vec3(3,8,1))>.60) s.y=FLESH2;
  // caixa de força cravada no peito, pele grampeada em volta
  vec3 b=p-vec3(-.02,1.24,.36); s.x-=.05*exp(-pow(box(b,vec3(.27,.31,.3),.05)/.06,2.)); s=U(s,vec2(box(b,vec3(.25,.29,.13),.03),RUST)); s=dig(s,box(b-vec3(0,.03,.12),vec3(.19,.19,.09),.02),.01,DARK);
  for(float i=0.;i<3.;i++){ float x=-.12+.12*i; vec3 t=b-vec3(x,.03,.06); s=U(s,vec2(min(cyl(t,vec3(0,-.12,0),vec3(0,-.07,0),.034),cyl(t,vec3(0,.07,0),vec3(0,.12,0),.034)),BRASS)); s=U(s,vec2(ell(t,vec3(.036,.085,.036)),i==1.?GLOW:GLASS)); }
  for(float i=0.;i<4.;i++){ float y=.98+.17*i; s=U(s,vec2(min(cone(p,vec3(-.33,y,.33),vec3(-.23,y+.01,.46),.014,.014),cone(p,vec3(.19,y,.46),vec3(.30,y+.02,.33),.014,.014)),BRASS)); }
  // eletrodos e cabos
  for(float k=-1.;k<=1.;k+=2.){ vec3 e=vec3(.44*k,1.86,.12); s=U(s,vec2(cyl(p,e,e+vec3(.05*k,.24,.05),.050),BRASS)); s=U(s,vec2(sph(p-e-vec3(.055*k,.28,.055),.068),RUST)); s.x-=.03*exp(-pow((length(p-e)-.09)/.04,2.)); }
  s=U(s,vec2(cable(p,vec3(.20,1.02,.44),vec3(.42,.80,.44),vec3(.38,.48,.34),vec3(.12,.44,.26),.036),DARK)); s=U(s,vec2(cable(p,vec3(-.22,1.04,.44),vec3(-.52,.92,.36),vec3(-.60,1.40,.22),vec3(-.47,1.84,.14),.032),DARK)); s=U(s,vec2(cable(p,vec3(-.10,.95,.44),vec3(-.22,.66,.44),vec3(-.34,.30,.36),vec3(-.24,-.02,.34),.028),DARK));
  s=U(s,vec2(cable(p,vec3(.43,1.90,.14),vec3(.42,2.20,.17),vec3(.26,2.28,.18),vec3(.16,CUT-.12,.10),.026),DARK));
  float hip=ell(p-vec3(0,.02,-.02),vec3(.52,.33,.34)); s=U(s,vec2(max(rag(hip,p,-.34,.24,.02),p.y-.15),CLOTH));
  return s;
}`,
  arm: `
vec2 body(vec3 p){
  vec3 el=vec3(.18,-1.08,-.05), wr=vec3(.20,-1.98,.12);
  float up=armBase(p,el,wr,.150,.12); vec2 s=vec2(max(up,-(p.y+1.24)),FLESH); if(noise(p*2.2+vec3(2,2,2))>.60) s.y=FLESH2;
  // prótese de bobina
  vec3 ax=mix(el,wr,clamp((p.y-el.y)/(wr.y-el.y),0.,1.)); float co=length(p.xz-ax.xz)-.135-.022*sin(p.y*88.); co=max(co,abs(p.y+1.52)-.24); s=U(s,vec2(co*.8,BRASS));
  s=U(s,vec2(min(cyl(p,vec3(.182,-1.27,-.02),vec3(.182,-1.16,-.04),.175),cyl(p,wr+vec3(0,.20,-.03),wr+vec3(0,.10,-.02),.175)),RUST)); s=U(s,vec2(cone(p,el,wr,.07,.07),DARK));
  for(float i=0.;i<4.;i++){ float x=.05+.085*i; s=U(s,vec2(cone(p,vec3(x,-1.06,.10-.2*abs(x-.18)),vec3(x,-1.20,.155-.2*abs(x-.18)),.012,.012),BRASS)); }
  // dois eletrodos em forquilha
  for(float k=-1.;k<=1.;k+=2.){ vec3 A=wr+vec3(.07*k,.10,0), B=wr+vec3(.17*k,-.16,.04), C=wr+vec3(.13*k,-.66,.08); s=U(s,vec2(min(cone(p,A,B,.045,.036),cone(p,B,C,.034,.026)),RUST)); s=U(s,vec2(cyl(p,mix(B,C,.30),mix(B,C,.46),.062)-.008*sin(p.y*120.),PORCE)); s=U(s,vec2(sph(p-C,.066),BRASS)); }
  vec3 C=wr+vec3(0,-.66,.08); float z=C.y+.05*sin(p.x*52.)+.035*(noise(vec3(p.x*28.,2.,1.))-.5); s=U(s,vec2(max(length(vec2(p.y-z,p.z-C.z))-.011,abs(p.x-C.x)-.10)*.5,GLOW));
  s=U(s,vec2(cable(p,vec3(-.02,-.10,.16),vec3(-.12,-.60,.18),vec3(-.06,-1.10,.18),vec3(.10,-1.40,.12),.030),DARK)); s=U(s,vec2(cyl(p,vec3(.05,-.52,.10),vec3(.09,-.54,.22),.045),BRASS));
  return s;
}`,
  leg: `
vec2 body(vec3 p){
  vec3 kn=vec3(.09,-1.12,.07), an=vec3(.10,-2.20,-.04);
  float up=legBase(p,kn,an,.230,.15); vec2 s=vec2(max(up,-(p.y+1.02+.03*sin(p.x*30.))),FLESH); if(noise(p*2.+vec3(8,1,5))>.60) s.y=FLESH2; s=SU(s,vec2(ell(p-vec3(.08,-.98,.05),vec3(.15,.12,.15)),GORE),.03);
  // canela de ferro
  s=U(s,vec2(cyl(p,kn+vec3(-.14,0,0),kn+vec3(.14,0,0),.115),RUST)); s=U(s,vec2(min(cone(p,kn+vec3(-.07,0,0),an+vec3(-.05,0,0),.040,.036),cone(p,kn+vec3(.07,0,0),an+vec3(.05,0,0),.040,.036)),RUST)); s=U(s,vec2(cyl(p,vec3(.095,-1.30,.0),vec3(.10,-1.78,-.02),.062),BRASS)); s=U(s,vec2(cyl(p,vec3(.10,-1.7,-.02),an,.034),RUST));
  for(float i=0.;i<4.;i++){ float y=-1.36-.10*i; s=U(s,vec2(torusY(p-vec3(.097,y,-.005),.085,.016),BRASS)); }
  s=U(s,vec2(cyl(p,an+vec3(-.10,0,0),an+vec3(.10,0,0),.075),BRASS)); float f=box(p-vec3(.16,-2.42,.12),vec3(.17,.05,.36),.03); f=min(f,cone(p,an,vec3(.12,-2.40,-.02),.07,.09)); for(float i=0.;i<3.;i++) f=min(f,cone(p,vec3(.06+.11*i,-2.42,.44),vec3(.06+.125*i,-2.46,.62),.045,.012)); s=U(s,vec2(max(f,-(p.y+2.50)),RUST));
  s=U(s,vec2(cable(p,vec3(-.08,-.74,.20),vec3(-.16,-1.10,.22),vec3(-.10,-1.6,.16),vec3(.02,-2.05,.06),.026),DARK)); s=U(s,vec2(cyl(p,vec3(-.05,-.70,.16),vec3(-.10,-.74,.25),.042),BRASS));
  float th=cone(p,vec3(0,.10,0),kn,.285,.21); s=U(s,vec2(max(rag(th,p,-.52,.34,.02),p.y-.12),CLOTH));
  return s;
}`,
};
