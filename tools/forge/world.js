// Cenário, tanque, texturas da interface e logotipo.
import { HEAD, TAIL } from './common.glsl.js';

const SURFACE = TAIL.slice(0, TAIL.indexOf('vec4 render(vec2 uv){')); // map, relevo e materiais
const RUST_FN = TAIL.slice(TAIL.indexOf('vec3 rust('), TAIL.indexOf('void surface('));

/** Sala de cirurgia abandonada. O monstro fica em z = 0, na escala de 100 px por unidade. */
export const room = {
  size: [1400, 780],
  src: HEAD.replace('uniform float uAA;', 'uniform float uAA;\nuniform float uOn;') + `
const float TILE=30., CONC=31., FLOOR=32.;
float hole(vec2 c){ return step(.80,h31(vec3(c,3.))); }
vec2 body(vec3 p){
  vec2 s=vec2(p.y+.12,FLOOR);
  // paredes com azulejo até certa altura e reboco caindo acima
  float wz=p.z+4.6, wx=8.1-abs(p.x); float w=min(wz,wx); vec2 uv=wz<wx?p.xy:vec2(p.z,p.y); float id=CONC;
  float edge=4.7+.5*(noise(vec3(uv*1.1,2.))-.5); if(uv.y<edge){ vec2 g=uv/.52; vec2 c=floor(g), f=abs(fract(g)-.5); if(hole(c+floor(uv.x*.3))<.5||noise(vec3(uv*.7,9.))<.56){ id=TILE; w-=.05*smoothstep(.485,.455,max(f.x,f.y)); } }
  s=U(s,vec2(w,id)); s=U(s,vec2(8.4-p.y,CONC));
  // exaustor
  vec3 f=p-vec3(0,5.55,-4.6); float r=length(f.xy); s.x=max(s.x,-max(r-1.62,-f.z-3.)*1.); if(r<1.62&&p.z<-4.5) s.x=min(s.x,9.);
  s=U(s,vec2(max(abs(r-1.70)-.13,abs(f.z)-.28)-.02,RUST));
  float an=atan(f.y,f.x)+.35, k=6.28318/5.; float a=mod(an+k*.5,k)-k*.5; vec2 b=r*vec2(cos(a),sin(a)); float bl=max(abs(b.y)-.10-.24*b.x,abs(f.z+.5+b.y*.55)-.03); bl=max(bl,r-1.5); s=U(s,vec2(bl*.55,RUST)); s=U(s,vec2(max(r-.28,abs(f.z+.45)-.2),RUST));
  for(float i=-1.;i<=1.;i++){ s=U(s,vec2(cone(p,vec3(i*.78,3.8,-4.38),vec3(i*.78,7.3,-4.38),.035,.035),RUST)); }
  // plataforma de ferro
  float pl=max(length(p.xz-vec2(0,-.1))-2.55,abs(p.y+.06)-.06)-.015; s=U(s,vec2(pl,RUST)); vec2 g=abs(fract(p.xz/.26)-.5); if(length(p.xz-vec2(0,-.1))<2.2) s.x+=.02*smoothstep(.36,.30,max(g.x,g.y));
  // foco cirúrgico
  vec3 l=p-vec3(.15,7.02,-.4); l.xy*=rot(.10); float sh=ell(l,vec3(1.35,.42,1.35)); sh=max(sh,-l.y-.02); s=U(s,vec2(max(sh,-ell(l+vec3(0,.10,0),vec3(1.26,.38,1.26))),BRASS));
  for(float i=0.;i<7.;i++){ float t=i*1.0472; vec3 c=i<6.?vec3(cos(t)*.78,.04,sin(t)*.78):vec3(0,.08,0); s=U(s,vec2(ell(l-c,vec3(.27,.12,.27)),GLOW)); }
  s=U(s,vec2(min(cone(p,vec3(.12,7.4,-.4),vec3(.10,8.5,-.4),.09,.09),cone(p,vec3(.12,7.5,-.4),vec3(1.7,8.3,-.8),.06,.06)),RUST));
  // canos
  float pp=min(cyl(p,vec3(-9.,4.98,-4.36),vec3(-2.3,4.98,-4.36),.13),cyl(p,vec3(-2.3,4.98,-4.36),vec3(-2.3,8.6,-4.36),.13)); pp=min(pp,cyl(p,vec3(2.45,-1.,-4.34),vec3(2.45,8.6,-4.34),.17)); pp=min(pp,cyl(p,vec3(2.8,-1.,-4.38),vec3(2.8,8.6,-4.38),.09)); pp=min(pp,cyl(p,vec3(2.45,3.2,-4.34),vec3(2.45,3.42,-4.34),.25)); pp=min(pp,cyl(p,vec3(-2.3,5.9,-4.36),vec3(-2.3,6.1,-4.36),.20)); s=U(s,vec2(pp,RUST));
  // o que está pendurado à esquerda
  vec3 h=p-vec3(-3.55,0,-2.3); h.xz*=rot(.4); float bg=ell(h-vec3(0,3.55,0),vec3(.62,1.25,.52)); bg=smin(bg,ell(h-vec3(.05,2.25,.06),vec3(.44,.72,.42)),.3); bg=smin(bg,cone(h,vec3(0,4.6,0),vec3(0,5.35,0),.30,.12),.2); bg+=.07*ridge(vec3(h.x*2.+h.y,h.y*1.6,h.z*2.)); s=U(s,vec2(bg*.8,CLOTH));
  for(float i=0.;i<4.;i++){ float y=2.25+.72*i; s=U(s,vec2(max(bg-.035,abs(h.y-y-.12*h.x)-.035),STRAW)); }
  s=U(s,vec2(chain(p,vec3(-3.55,5.30,-2.3),vec3(-3.55,8.4,-2.3),18.,.075),RUST));
  // ganchos
  for(float i=0.;i<3.;i++){ vec3 c=vec3(-5.7+i*.0+(i==0.?0.:i==1.?3.85:7.95),8.4,-2.9+.4*i); float L=3.1+.9*h11(i+3.); s=U(s,vec2(chain(p,c,c-vec3(0,L,0),floor(L*5.),.055),RUST)); vec3 q=p-c+vec3(0,L+.22,0); float hk=max(torus(q,.20,.038),-min(q.x+.02,q.y-.0)); hk=min(hk,cone(q,vec3(-.20,0,0),vec3(-.02,.24,0),.036,.036)); hk=min(hk,cone(q,vec3(.20,0,0),vec3(.17,.14,0),.036,.004)); s=U(s,vec2(hk,RUST)); }
  // maca com correias, à direita
  vec3 m=p-vec3(4.35,0,-2.2); m.xz*=rot(-.38); float bd=box(m-vec3(0,1.62,0),vec3(1.75,.06,.62),.03); bd=min(bd,min(box(vec3(abs(m.x)-1.62,m.y-.75,abs(m.z)-.52),vec3(.045,.86,.045),.02),box(m-vec3(0,.52,0),vec3(1.62,.03,.50),.02))); bd=min(bd,cyl(vec3(m.x,m.y,abs(m.z)),vec3(-1.75,1.98,.62),vec3(1.75,1.98,.62),.035)); s=U(s,vec2(bd,RUST));
  float mt=box(m-vec3(0,1.80,0),vec3(1.68,.13,.56),.10)+.03*noise(m*4.); s=U(s,vec2(mt,CLOTH)); s=U(s,vec2(min(max(mt-.03,abs(m.x-.6)-.07),max(mt-.03,abs(m.x+.55)-.07)),CLAW)); float sheet=max(box(m-vec3(-.9,1.45,.60),vec3(.55,.52,.025),.02)+.05*sin(m.x*11.)*(1.9-m.y)*.4,-(m.y-.95-.3*noise(m*5.))); s=U(s,vec2(sheet*.7,BAND));
  s=U(s,vec2(min(sph(vec3(abs(m.x)-1.62,m.y+.02,abs(m.z)-.52),.11),9.),DARK));
  // armário de vidros, no fundo à esquerda
  vec3 c=p-vec3(-5.55,0,-4.1); float ar=box(c-vec3(0,2.0,0),vec3(.95,2.1,.42),.03); ar=max(ar,-box(c-vec3(0,2.15,.30),vec3(.84,1.72,.42),.02)); for(float i=0.;i<4.;i++) ar=min(ar,box(c-vec3(0,.55+.92*i,.02),vec3(.88,.03,.38),.01)); s=U(s,vec2(ar,RUST));
  for(float i=0.;i<8.;i++){ float t=h11(i*3.+1.); vec3 j=c-vec3(-.58+.38*mod(i,4.),.58+.92*floor(i/4.)+.92*step(7.5,i+.6*t),.05); s=U(s,vec2(cyl(j,vec3(0,.02,0),vec3(0,.40+.18*t,0),.15)-.01,GLASS)); }
  // pia encardida
  vec3 v=p-vec3(1.55,0,-4.2); float pi=box(v-vec3(0,2.35,.1),vec3(.62,.22,.42),.10); pi=smax(pi,-box(v-vec3(0,2.52,.14),vec3(.48,.22,.30),.10),.03); pi=min(pi,cone(v,vec3(0,2.2,0),vec3(0,-.2,-.1),.10,.10)); s=U(s,vec2(pi,PORCE)); s=U(s,vec2(min(cable(v,vec3(0,2.7,-.2),vec3(0,3.05,-.15),vec3(0,3.05,.18),vec3(0,2.88,.20),.035),box(v-vec3(0,3.95,-.34),vec3(.55,.70,.04),.02)),RUST));
  // fios soltos do teto
  s=U(s,vec2(min(cable(p,vec3(3.4,8.4,-1.5),vec3(3.2,6.9,-1.4),vec3(3.5,6.1,-1.3),vec3(3.35,5.5,-1.3),.035),cable(p,vec3(-1.9,8.4,-1.),vec3(-2.05,7.5,-1.),vec3(-1.85,7.0,-1.),vec3(-1.95,6.4,-1.),.03)),DARK));
  return s;
}` + SURFACE + `
void surf2(vec3 q, float id, float cav, out vec3 a, out float sp, out float gl, out vec3 em){
  if(id==TILE||id==CONC||id==FLOOR){
    bool fl=id==FLOOR; vec2 uv=fl?q.xz:(q.z<-4.4?q.xy:vec2(q.z,q.y)); vec3 w=vec3(uv,fl?7.:2.); em=vec3(0);
    float n1=fbm(w*.9), n2=fbm(w*3.1), n3=noise(w*21.);
    if(id==CONC){ a=mix(vec3(.17,.155,.125),vec3(.075,.066,.052),n2); a=mix(a,vec3(.20,.20,.15),smoothstep(.55,.75,n1)*.5); sp=.05; gl=8.; }
    else { float S=fl?.80:.52; vec2 g=uv/S, c=floor(g), f=abs(fract(g)-.5); float t=h31(vec3(c,5.)); a=mix(vec3(.30,.31,.25),vec3(.20,.21,.165),t); if(fl) a*=mod(c.x+c.y,2.)>.5?.30:.75; a*=.6+.6*n2; float gr=smoothstep(.455,.48,max(f.x,f.y)); a=mix(a,vec3(.028,.022,.016),gr); a=mix(a,vec3(.03,.024,.018),smoothstep(.965,.992,ridge(vec3(uv*1.4+t*3.,t*9.)))*.9); sp=mix(fl?1.1:.55,.03,gr); gl=fl?38.:34.; }
    float drip=fl?0.:smoothstep(.50,.80,noise(vec3(uv.x*3.3,uv.y*.35,1.)))*smoothstep(.2,.7,noise(vec3(uv.x*9.,uv.y*.7,4.))); a=mix(a,vec3(.075,.042,.022),drip*.85);
    a=mix(a,vec3(.035,.030,.022),smoothstep(.45,.72,n1)*.75); if(!fl) a=mix(a,vec3(.030,.034,.020),smoothstep(2.2,-.3,uv.y+1.4*n1-.6)*.85);
    if(fl){ float bl=smoothstep(.50,.62,fbm(vec3(uv*.75+vec2(2.3,.4),3.))); a=mix(a,vec3(.070,.012,.008),bl*.85); sp+=bl*.8; }
    a*=.85+.3*n3;
  } else surface(q,id,cav,a,sp,gl,em);
}
vec4 render(vec2 uv){
  vec3 ro=vec3(0,3.3,11.), rd=normalize(vec3(uv,0)-ro), p=ro, n=vec3(0), nn=vec3(0);
  float t=6., id=0., cav=0., o=0., aw=1., s=1., s2=1., st=.06; int ph=0, j=0;
  vec3 lamp=vec3(.15,6.6,-.35), fan=vec3(0,6.2,-7.5), red=vec3(-7.0,6.6,-1.5), L=vec3(0);
  for(int i=0;i<330;i++){
    vec3 x=p, k=vec3(0); float hh=0.;
    if(ph==0) x=ro+rd*t; else if(ph==1){ k=.5773*(2.*vec3((((j+3)>>1)&1),((j>>1)&1),(j&1))-1.); x=p+k*.005; }
    else if(ph==2){ hh=.05+.22*float(j); x=p+n*hh; } else if(ph==3) x=p+n*.05+normalize(lamp-p)*st; else x=p+n*.05+normalize(fan-p)*st;
    vec2 m=map(x);
    if(ph==0){ if(m.x<.003){ p=x; id=m.y; ph=1; } else { t+=m.x*.7; if(t>30.||i>210){ ph=9; break; } } }
    else if(ph==1){ nn+=k*(m.x-(id<30.?bump(x,id):.012*fbm(x*6.))); if(++j>3){ n=normalize(nn); ph=2; j=0; } }
    else if(ph==2){ o+=(hh-m.x)*aw; aw*=.68; if(++j>4){ o=clamp(1.-.62*o,0.,1.); ph=3; j=0; st=.08; } }
    else if(ph==3){ s=min(s,7.*m.x/st); st+=clamp(m.x,.05,.6); if(++j>34||s<.01||st>length(lamp-p)-.5){ ph=4; j=0; st=.08; } }
    else { s2=min(s2,6.*m.x/st); st+=clamp(m.x,.05,.8); if(++j>34||s2<.01||p.z+normalize(fan-p).z*st<-4.7){ ph=5; break; } }
  }
  vec3 c; vec3 fog=mix(vec3(.030,.038,.034),vec3(.060,.062,.048),uOn);
  if(ph==9||ph==0){ c=vec3(.42,.50,.44)*(.55+.45*uOn); t=20.; }
  else {
    vec3 al, em; float sp, gl; surf2(p,id,cav,al,sp,gl,em); cav=0.; s=smoothstep(0.,1.,s); s2=smoothstep(0.,1.,s2);
    if(id==GLOW) em=mix(vec3(.02),vec3(2.6,2.2,1.45)*(.10+.90*pow(smoothstep(.75,1.,abs(n.y)),2.))*(.35+.65*h11(length(p.xz-vec2(.15,-.35))<.42?9.:3.+floor(atan(p.z+.35,p.x-.15)/1.0472+.5)))*(.55+.45*fbm(p*6.)),uOn); if(id==GLASS) em=vec3(.050,.075,.032)*(.6+uOn)*(.4+noise(p*9.));
    vec3 v=-rd, a=lamp-p, b=fan-p, e=red-p; float da=length(a), db=length(b), de=length(e); a/=da; b/=db; e/=de;
    float cone_=smoothstep(.15,.75,a.y); al*=mix(vec3(.4,.3,.25),vec3(1),smoothstep(0.,.7,o));
    c=al*o*mix(vec3(.050,.062,.058),vec3(.125,.120,.095),uOn);
    c+=al*max(dot(n,a),0.)*s*cone_*uOn*vec3(30.,25.,16.5)/(4.+da*da);
    c+=al*max(dot(n,b),0.)*s2*vec3(16.,20.,17.5)*(.75+.25*uOn)/(6.+db*db);
    c+=al*max(dot(n,e),0.)*o*vec3(7.0,.85,.35)*mix(1.,.45,uOn)/(3.+de*de);
    c+=sp*o*(pow(max(dot(n,normalize(a+v)),0.),gl)*s*uOn*cone_*vec3(1.,.85,.6)*.8+pow(max(dot(n,normalize(b+v)),0.),gl*.6)*s2*vec3(.42,.54,.48)*.55+pow(max(dot(n,normalize(e+v)),0.),gl)*vec3(.5,.06,.03)*.35);
    c+=em;
  }
  float fg=1.-exp(-max(t-8.,0.)*.055); c=mix(c,fog,fg);
  // poeira iluminada: feixe do foco e luz do exaustor
  float dl=0., df=0.; float jit=h31(vec3(uv*913.,1.)); for(int i=0;i<34;i++){ float z=7.+(float(i)+jit)*.33; if(z>t) break; vec3 x=ro+rd*z; vec3 y=lamp-x; float r=length(y.xz)/(1.15+max(y.y,0.)*.42); float dust=.35+.9*fbm(x*.8+vec3(0,0,3)); dl+=smoothstep(1.,.15,r)*step(0.,y.y)*dust/(1.+.10*y.y*y.y); vec3 w=x-vec3(0,5.55,-4.6); float q=length(w.xy+vec2(0,w.z*.22))/(1.5+.12*w.z); float br=.45+.55*smoothstep(-.2,.6,cos((atan(w.y+w.z*.22,w.x)+.35)*5.)); df+=smoothstep(1.,.45,q)*step(0.,w.z)*exp(-w.z*.42)*dust*br; }
  c+=dl*.0125*uOn*vec3(1.,.86,.60)+df*.020*vec3(.72,.92,.80);
  c*=1.-.55*smoothstep(4.,8.2,length((uv-vec2(0,3.6))*vec2(.78,1.)));
  c=c*1.0; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,.80); c=c*vec3(1.03,1.,.90)+vec3(.004,.008,.006)*(1.-g);
  return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);
}
void main(){ vec4 acc=vec4(0); for(float i=0.;i<uAA;i++) for(float j=0.;j<uAA;j++){ vec2 f=(gl_FragCoord.xy-.5+(vec2(i,j)+.5)/uAA)/uRes; acc+=render(uBox.xy+f*uBox.zw); } acc/=uAA*uAA; outColor=vec4(clamp(acc.rgb+(h31(vec3(gl_FragCoord.xy,3.))-.5)*.05,0.,1.),1.); }`,
};

/** Moldura do tanque de foco: tampas, colunas e mangueiras; o vidro fica vazio. */
export const tank = {
  colors: { B: '#6a5a34', E: '#ff7a20' },
  body: `
float rv(vec3 p, float y, float R, float n){ float a=atan(p.x,p.z), k=6.28318/n; a=mod(a+k*.5,k)-k*.5; vec2 q=length(p.xz)*vec2(cos(a),sin(a)); return length(vec3(q.x-R,q.y,p.y-y))-.075; }
vec2 body(vec3 p){
  p.z=p.z*1.7+1.2; p.y+=9.;
  float d=cyl(p,vec3(0,.05,0),vec3(0,.78,0),3.30)-.05; d=min(d,cyl(p,vec3(0,.70,0),vec3(0,.98,0),3.05)-.03); d=min(d,cyl(p,vec3(0,8.12,0),vec3(0,8.80,0),3.15)-.05); d=min(d,cyl(p,vec3(0,7.98,0),vec3(0,8.2,0),2.98)-.03);
  d+=.05*smoothstep(.55,.8,noise(p*1.6+3.)); vec2 s=vec2(d,RUST); s=U(s,vec2(min(rv(p,.42,3.36,26.),rv(p,8.46,3.21,26.)),BRASS));
  vec3 q=ab(p); s=U(s,vec2(min(cyl(q,vec3(2.92,.6,1.1),vec3(2.92,8.3,1.1),.13),cyl(q,vec3(2.92,4.3,1.1),vec3(2.92,4.7,1.1),.20)),RUST));
  s=U(s,vec2(cable(p,vec3(-1.1,8.7,1.4),vec3(-2.3,9.3,1.6),vec3(-3.2,8.2,1.9),vec3(-3.15,5.2,1.6),.13)-.018*sin(p.y*34.),DARK)); s=U(s,vec2(cable(p,vec3(-3.15,5.2,1.6),vec3(-3.25,3.2,1.7),vec3(-3.0,1.6,1.9),vec3(-2.5,.8,2.6),.13)-.018*sin(p.y*34.),DARK));
  vec3 g=p-vec3(2.0,.48,2.75); s=U(s,vec2(max(length(g.xy)-.36,abs(g.z)-.16)-.03,BRASS)); s=U(s,vec2(max(length(g.xy)-.29,abs(g.z-.08)-.14),BONE)); s=U(s,vec2(cone(g,vec3(0,0,.26),vec3(-.13,.15,.26),.028,.014),DARK));
  s=U(s,vec2(min(torus((p-vec3(-1.5,.46,3.1)),.30,.06),min(cone(p,vec3(-1.8,.46,3.1),vec3(-1.2,.46,3.1),.04,.04),cone(p,vec3(-1.5,.16,3.1),vec3(-1.5,.76,3.1),.04,.04))),RUST));
  s.x/=1.7; return s;
}`,
};

// ---------- texturas planas ----------
const FLAT = `
float pn(vec2 p, float per, float s){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec2 a=mod(i,per), b=mod(i+1.,per); return mix(mix(h31(vec3(a,s)),h31(vec3(b.x,a.y,s)),f.x),mix(h31(vec3(a.x,b.y,s)),h31(vec3(b,s)),f.x),f.y); }
float pf(vec2 u, float per, float s){ float a=.5,r=0.; for(int i=0;i<5;i++){ r+=a*pn(u*per,per,s+float(i)); per*=2.; a*=.5; } return r/.97; }
`;
const flat = (code) => HEAD + RUST_FN + FLAT + code;

/** Granulado que cobre a tela toda. */
export const grain = { size: [180, 180], type: 'png', src: flat(`void main(){ float g=h31(vec3(gl_FragCoord.xy,3.)), l=step(1.,mod(gl_FragCoord.y,3.)); float a=mix(.13,.0,l)+.16*abs(g-.5); vec3 c=vec3(step(.5,g))*l; outColor=vec4(c*a,a); }`) };
