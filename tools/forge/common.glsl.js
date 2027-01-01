// Base da forja: ruído, formas, materiais e luz. 1 unidade = 100 px do palco; y para cima.
export const HEAD = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uRes;      // tamanho da imagem
uniform vec4 uBox;      // x, y (para cima), largura, altura em unidades
uniform float uFlip;
uniform float uYaw;     // giro da peça em torno da junta, em radianos
uniform float uAA;
uniform float uShut;     // 1: olhos fechados e brilhos apagados
uniform float uKind;     // 0 cabeça, 1 tronco, 2 braço, 3 perna
uniform float uSeam;     // costura de braços e pernas: 0 fio (Biologia), 1 cinta parafusada (Mecânica), 2 arame e lacre (Alquimia), -1 sem
uniform float uBend;     // 1: braço dobrado para a frente, segurando algo
uniform vec3 uElbow, uWrist, uGrip; // desse braço: cotovelo, punho e o pote (x e z do eixo, raio), a partir da junta do ombro
uniform vec3 uEnd, uEndN; // nas poses de três ossos (uBend 2 e 3): para onde a mão ou a sola aponta e a direção do dorso ou dos dedos do pé
uniform float uPitch;    // cabeça inclinada para a frente, em radianos
uniform float uMask;     // 1: só a máscara da área que recebe tinta; 2: onde a costura do braço de trás aparece, sem o que o peito esconde; na cabeça, o que o pescoço esconde
uniform vec2 uNeck;      // cabeça: 1 deixa de fora o que passa por trás do pescoço e dos ombros; o segundo número é o giro do tronco
uniform vec3 uA, uB, uC, uE; // cores: principal, segunda, tecido, brilho
out vec4 outColor;

const float FLESH=1., FLESH2=2., GORE=3., BONE=4., EYE=5., THREAD=6., RUST=7., BRASS=8., CLOTH=9., WOOD=10., CLAW=11., GLOW=12., BAND=13., GLASS=14., STRAW=15., SLIME=16., FUR=17., PORCE=18., DARK=19., FUNGUS=20., SCREEN=21., COAT=22., WAX=23., TOMATO=24., LEAF=25., HAIR=26., RING=27., LEATHER=28., PLUME=29., MARBLE=30., MANTLE=31., RAVEN=32., SLICK=33., WOOL=34., SEQUIN=35., SCALE=36., CARVE=37., ENAMEL=38., MUSCLE=39., TRESS=40., RUBBER=41., IRON=42.;

vec4 gEye[4];   // centro e raio de cada olho
vec3 gLook[4];  // para onde olha
vec4 gEyeC[4];  // cor da íris; w: 0 normal, 1 leitoso, 2 fenda, 3 brasa
int gN = 0;
vec3 gP;        // ponto no espaço da peça já girada, onde os olhos foram definidos
vec3 eyeP; int eyeN; // os dois no ponto que a luz tocou
float gSide=1.;       // lado do corpo em que o ponto está
float gFade=1.;       // o que deixa ver o tronco por baixo: a nuca, que some aos poucos, e o corte do braço dentro do anel da costura
const float SAG=.36;  // as costuras dos braços fazem a volta vistas um pouco de cima: a frente desce
/** Quanto um ponto está mais perto de quem olha, dado o quanto ele se afasta do eixo do membro (x, z do corpo). */
float nearer(vec2 e){ return cos(uYaw)*e.y-sin(uYaw)*e.x; }

mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float noise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); i+=57.;
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s/.94; }
float ridge(vec3 p){ return 1.-abs(2.*noise(p)-1.); }
float cells(vec3 p){ vec3 i=floor(p), f=fract(p); float d=9.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z); vec3 o=vec3(h31(i+g+57.),h31(i+g+91.),h31(i+g+13.)); d=min(d,length(g+o-f)); } return d; }

// ---- formas ----
float sph(vec3 p, float r){ return length(p)-r; }
float ell(vec3 p, vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float box(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float cone(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(r1,r2,h); }
float cyl(vec3 p, vec3 a, vec3 b, float r){ vec3 ba=b-a, pa=p-a; float l=length(ba), y=dot(pa,ba)/l; float x=length(pa-ba*y/l)-r; y=abs(y-l*.5)-l*.5; return min(max(x,y),0.)+length(max(vec2(x,y),0.)); }
float torus(vec3 p, float R, float r){ return length(vec2(length(p.xy)-R,p.z))-r; }
float torusY(vec3 p, float R, float r){ return length(vec2(length(p.xz)-R,p.y))-r; }
float smin(float a, float b, float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a, float b, float k){ return -smin(-a,-b,k); }
vec2 U(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 SU(vec2 a, vec2 b, float k){ return vec2(smin(a.x,b.x,k), a.x<b.x?a.y:b.y); }
/** Fenda de a até b, em ponta nas duas extremidades e com meia largura w no meio. */
float slit(vec2 p, vec2 a, vec2 b, float w){ vec2 u=b-a; float L=length(u); u/=L; p-=.5*(a+b); vec2 q=abs(vec2(dot(p,vec2(-u.y,u.x)),dot(p,u))); float h=.5*L, R=(h*h+w*w)/(2.*w); return q.y>h?length(q-vec2(0,h)):length(q+vec2(R-w,0))-R; }
/** O visto que serve de pupila: uma fenda de bicho inclinada, com uma farpa. */
float tick(vec2 p){ return smin(slit(p,vec2(-.115,-.275),vec2(.215,.290),.074),slit(p,vec2(-.275,.030),vec2(-.050,-.265),.052),.03); }
float seg2(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }
vec3 ab(vec3 p){ return vec3(abs(p.x),p.yz); }

// ---- detalhes gravados na superfície, desenhados de frente (só o lado z > z0) ----
float carve(vec2 p, vec2 a, vec2 b, float w, float depth){ float d=seg2(p,a,b); return depth*exp(-d*d/(w*w)); }
/** Corte costurado: abre a carne e cruza com fio grosso. */
vec2 sutured(vec2 s, vec3 p, vec2 a, vec2 b, float w, float n, float z0){
  if(p.z<z0) return s;
  vec2 ba=b-a; float L=length(ba); vec2 u=ba/L; vec2 q=p.xy-a; float t=dot(q,u)/L, v=dot(q,vec2(-u.y,u.x));
  v+=.03*(noise(vec3(t*9.,a*7.))-.5);
  if(t<-.05||t>1.05) return s;
  float open=w*(.35+.65*sin(3.14*clamp(t,0.,1.)))*(.6+.8*noise(vec3(t*13.,b*9.)));
  float c=smoothstep(open*1.6,open*.4,abs(v));
  s.x+=c*w*1.5-exp(-pow((abs(v)-open*1.9)/(w*.9),2.))*w*.7;
  if(c>.45&&s.x<w*2.) s.y=GORE;
  float i=floor(t*n), f=(fract(t*n)-.5)*L/n; f+=v*(.5*h11(i+n)-.25);
  float th=max(abs(v)-w*(3.+1.6*h11(i*3.+n)),abs(f)-.011);
  if(t>0.&&t<1.&&th<.012){ float e=smoothstep(.012,-.004,th); s.x-=e*(.03+c*w*1.7); if(e>.35) s.y=THREAD; }
  return s;
}

// ---- olho ----
void eyeAt(vec3 p, vec3 c, float r, vec3 look, vec3 col, float kind){ gP=p; gEye[gN]=vec4(c,r); gLook[gN]=normalize(look); gEyeC[gN]=vec4(col,kind); gN++; }

/** Fileira de dentes num arco. dir -1 desce, +1 sobe. */
float teeth(vec3 p, vec3 c, float half_, float sp, float curve, float len, float w, float dir, float seed){
  p-=c; float i=clamp(floor(p.x/sp+.5),-floor(half_/sp),floor(half_/sp)); float d=9.;
  for(float k=-1.;k<=1.;k++){ float j=clamp(i+k,-floor(half_/sp),floor(half_/sp)); float r=h11(j*7.3+seed), r2=h11(j*3.1+seed+5.);
    if(r2<.08) continue;
    vec3 a=vec3(j*sp+(r-.5)*sp*.3, 0., -curve*j*j*sp*sp); vec3 b=a+vec3((r2-.5)*sp*.7, dir*len*(.55+.7*r), .02*(r-.5));
    d=min(d,cone(p,a,b,w*(.8+.3*r2),w*.32)); }
  return d;
}

/** Mão comprida: pulso em (0,0,0), dedos para baixo. */
const float ARM=2.38; // do ombro ao punho; nos moldes o braço tem 2,00
const float PALM=.66; // tamanho da mão: tudo abaixo do punho encolhe junto (dedos, unhas, luvas, anéis)
vec2 hand(vec3 p, float len, float th, float claw, float mt, float seed){
  float d=ell(p-vec3(.02,-.24,.02),vec3(.19,.27,.10));
  d=smin(d,cone(p,vec3(0,.08,0),vec3(0,-.12,0),th*1.35,th*1.5),.1);
  float cl=9.;
  for(int i=0;i<4;i++){ float f=float(i), r=h11(f*5.7+seed);
    vec3 a=vec3(-.14+.105*f,-.40-.05*sin(f*1.05),.03);
    vec3 b=a+vec3((f-1.35)*.075,-.33*len*(1.-.12*abs(f-1.5)),.10+.05*r);
    vec3 c=b+vec3((f-1.5)*.03+.03*(r-.5),-.30*len*(1.-.12*abs(f-1.5)),-.02-.10*r);
    float k=cone(p,a,b,th*.62,th*.46); k=min(k,sph(p-b,th*.60)); k=smin(k,cone(p,b,c,th*.46,th*.34),.03); k=min(k,sph(p-c,th*.4));
    d=smin(d,k,.05);
    d+=.0; cl=min(cl,cone(p,c+vec3(0,-.01,.02),c+vec3((f-1.5)*.01,-claw,-.02-.05*claw),th*.33,.006));
  }
  vec3 a=vec3(-.16,-.14,.06), b=vec3(-.33,-.36,.17), c=vec3(-.36,-.36-.24*len,.20);
  float k=smin(cone(p,a,b,th*.75,th*.5),cone(p,b,c,th*.5,th*.36),.03); k=min(k,sph(p-b,th*.58));
  d=smin(d,k,.06); cl=min(cl,cone(p,c,c+vec3(.02,-claw*.8,-.02),th*.34,.006));
  // tendões no dorso
  if(p.z>0.) for(int i=0;i<4;i++){ float f=float(i); d-=carve(p.xy,vec2(-.02+.02*f,-.02),vec2(-.14+.105*f,-.40),.018,.016); }
  return U(vec2(d,mt),vec2(cl,CLAW));
}
/** Pé descalço: tornozelo em (0,0,0), sola em y = -.30, dedos para fora e para a frente. */
vec2 foot(vec3 p, float th, float claw, float mt, float seed){
  float d=cone(p,vec3(0,.1,0),vec3(-.02,-.14,-.04),th,th*1.15);
  d=smin(d,ell(p-vec3(-.02,-.21,-.10),vec3(.13,.10,.15)),.08);
  d=smin(d,cone(p,vec3(0,-.12,.02),vec3(.20,-.225,.34),.12,.10),.10);
  float cl=9.;
  for(int i=0;i<5;i++){ float f=float(i), r=h11(f*3.3+seed); vec3 a=vec3(.06+.085*f,-.235,.40-.05*f), b=a+vec3(.03+.012*f,-.015,.17-.02*f);
    d=smin(d,cone(p,a,b,.05-.004*f,.042-.004*f),.035); cl=min(cl,cone(p,b+vec3(0,.012,.01),b+vec3(.01,-.03,.05+claw),.027,.008)); }
  if(p.z>0.) for(int i=0;i<4;i++){ float f=float(i); d-=carve(p.xy,vec2(.0,-.06),vec2(.06+.085*f,-.22),.014,.012); }
  d=max(d,-(p.y+.30));
  return U(vec2(d,mt),vec2(max(cl,-(p.y+.30)),CLAW));
}
/** Braço magro: ombro na origem, cotovelo e punho dados. */
float armBase(vec3 p, vec3 el, vec3 wr, float ru, float rf){
  float d=ell(p-vec3(-.05,-.10,0),vec3(ru*1.30,ru*1.95,ru*1.35)); d=smin(d,cone(p,vec3(-.22,.06,-.04),vec3(-.02,-.02,0),ru*.7,ru*.9),.14);
  d=smin(d,cone(p,vec3(0,-.1,0),el,ru,ru*.62),.12);
  d=smin(d,ell(p-mix(vec3(0),el,.52)-vec3(-.02,0,.05),vec3(ru*.95,ru*2.3,ru*.95)),.10);
  d=smin(d,sph(p-el-vec3(.01,0,-.03),ru*.80),.05);
  d=smin(d,cone(p,el,wr,rf*.95,rf*.55),.06);
  d=smin(d,ell(p-mix(el,wr,.28)-vec3(.03,0,.02),vec3(rf*1.25,rf*3.1,rf*1.2)),.08);
  d=smin(d,sph(p-wr-vec3(.05,.02,-.03),rf*.50),.05);
  if(p.z>0.){ d+=carve(p.xy,mix(vec2(0),el.xy,.25)+vec2(ru*.55,0),mix(vec2(0),el.xy,.85)+vec2(ru*.2,0),.03,.022); d+=carve(p.xy,mix(el.xy,wr.xy,.12),mix(el.xy,wr.xy,.95),.022,.018); d-=carve(p.xy,mix(el.xy,wr.xy,.4)-vec2(rf*.4,0),wr.xy-vec2(.03,0),.016,.014); }
  return d;
}
/** Perna magra: quadril na origem, joelho e tornozelo dados. */
float legBase(vec3 p, vec3 kn, vec3 an, float rt, float rc){
  float d=cone(p,vec3(0,.05,0),kn,rt,rt*.58);
  d=smin(d,ell(p-mix(vec3(0),kn,.35)-vec3(.04,0,.03),vec3(rt*1.1,rt*2.2,rt*1.05)),.12);
  d=smin(d,ell(p-kn-vec3(0,.02,.06),vec3(rt*.66,rt*.74,rt*.60)),.05);
  d=smin(d,cone(p,kn,an,rc*.95,rc*.62),.07);
  d=smin(d,ell(p-mix(kn,an,.32)-vec3(.05,0,-.07),vec3(rc*1.25,rc*2.7,rc*1.3)),.09);
  if(p.z>0.){ d+=carve(p.xy,mix(vec2(0),kn.xy,.1)+vec2(rt*.45,0),mix(vec2(0),kn.xy,.8)+vec2(rt*.12,0),.04,.026); d+=carve(p.xy,kn.xy+vec2(-rt*.5,-.10),kn.xy+vec2(rt*.5,-.10),.035,.022); d-=carve(p.xy,mix(kn.xy,an.xy,.1),an.xy,.03,.020); }
  return d;
}
/** Pescoço de carne do tronco, dos ombros até top: trapézio, tendões e pomo. O topo tem sempre o mesmo diâmetro, para servir em qualquer cabeça. */
float throat(vec3 p, float top, float w){
  vec3 q=ab(p); float d=cone(p,vec3(0,1.84,-.09),vec3(0,top+.05,0),.215*w,.19);
  d=smin(d,cone(q,vec3(.07,top-.37,-.10),vec3(.46,1.90,-.08),.085*w,.10),.13); // o trapézio só começa abaixo da metade: acima dele o pescoço é um cilindro, também por trás
  d=smin(d,cone(q,vec3(.150,top-.02,-.01),vec3(.07,1.94,.15),.045,.052),.06);
  d=smin(d,ell(p-vec3(0,mix(1.95,top,.52),.17*w),vec3(.055,.085,.055)),.06);
  if(p.z>0.) for(float i=0.;i<3.;i++) d+=carve(q.xy,vec2(0,mix(2.05,top,.2+.3*i)),vec2(.13,mix(2.05,top,.26+.3*i)),.012,.010);
  return d;
}
/**
 * Ombro do tronco: o deltoide e o toco do braço, que termina logo abaixo da costura (SEW, em rig.js).
 * O toco é cortado antes de se fundir ao peito. No giro (uBend) ele acaba rente à costura, porque ali o braço de trás passa por baixo dele. r é o raio dele, menor quando ainda vem roupa por cima.
 */
bool hideArm(){ return uMask>1.5&&gSide*sin(uYaw)>0.; }
/** Altura em que o toco do ombro termina, acompanhando a curva da costura. */
float hem(vec3 q){ return 1.385+.075*uBend-SAG*.735*nearer(vec2((q.x-.834)*gSide,q.z+.01)); }
float shoulder(float d, vec3 q, float w, float r){
  if(hideArm()) return d;
  float k=ell(q-vec3(.79,1.74,-.02),vec3(.20*w,.19*w,.21*w)); k=smin(k,cone(q,vec3(.795,1.70,-.02),vec3(.834,1.30,-.01),r*1.12*w,r),.10); k=smax(k,hem(q)-q.y,.04);
  d=smin(d,k,.10); float g=length(vec2(q.x-.60-.10*(1.80-q.y),max(abs(q.y-1.66)-.16,0.))); return d+.020*exp(-g*g/.0016)*smoothstep(.02,.14,abs(q.z+.02));
}
/** Escava um buraco e pinta o fundo com outro material. */
vec2 dig(vec2 s, float hole, float k, float m){ float o=s.x; s.x=smax(s.x,-hole,k); if(-hole>o-.012) s.y=m; return s; }
/** Faixas enroladas: degraus sobrepostos em volta do membro. */
float wraps(vec3 p, float f){ float a=atan(p.x,p.z+.02); float t=p.y*f+.40*sin(a+p.y*1.7)+.5*noise(p*2.5); float k=fract(t); return .030*k*smoothstep(1.,.88,k)+.006*noise(vec3(a*3.,t*8.,1.)); }
/** Corrente de elos alternados. */
float chain(vec3 p, vec3 a, vec3 b, float n, float r){ vec3 ba=b-a; float L=length(ba); vec3 u=ba/L; vec3 w=normalize(cross(u,vec3(.01,.02,1.))), v=cross(w,u); vec3 q=p-a; float t=dot(q,u), i=clamp(floor(t/L*n),0.,n-1.); float d=9.; for(float k=-1.;k<=1.;k++){ float j=clamp(i+k,0.,n-1.); float y=t-(j+.5)*L/n; float x=dot(q,w), z=dot(q,v); if(mod(j,2.)>.5){ float s=x; x=z; z=s; } float hh=L/n*.34; y-=clamp(y,-hh,hh); d=min(d,length(vec2(length(vec2(x,y))-r,z))-r*.36); } return d; }
/** Fileiras de penas sobrepostas em volta de um eixo vertical: quanto a superfície sobe. n penas por volta (inteiro), h de altura cada fileira. */
float plumes(vec3 p, float n, float h, float amp){ float j=floor(p.y/h), t=fract(p.y/h), u=fract(atan(p.x,p.z)*n/6.28318+.5*mod(j,2.)+.3*h11(j+9.))-.5; return amp*smoothstep(0.,.14,t-2.4*u*u)*(1.12-t)*(1.-.4*smoothstep(.07,.0,abs(u))); }
/** Adaga cravada: t é a ponta, u a direção do cabo. */
vec2 dagger(vec3 p, vec3 t, vec3 u, float len){ vec3 g=t+u*len, w=normalize(cross(u,vec3(0,0,1))); vec2 s=vec2(cone(p,t,g,.010,.034),RUST); s=U(s,vec2(min(cone(p,g-w*.095,g+w*.095,.020,.020),sph(p-g-u*.21,.034)),BRASS)); return U(s,vec2(cone(p,g,g+u*.19,.022,.026)-.004*sin(dot(p-g,u)*150.),THREAD)); }
/** Marcas de goiva: fileiras de conchas rasas, como em madeira ainda por lixar. */
float gouge(vec3 p, float deep){ float u=atan(p.x,p.z)*1.75+.5*noise(p*1.7), k=floor(u), r=p.y*(1.9+.5*h11(k+2.))+4.*h11(k+7.)+.9*noise(p*2.1), a=fract(r), b=fract(u); return deep*(1.15-4.6*b*(1.-b))*-.9+deep*.62*smoothstep(.16,.0,min(a,1.-a)*.8)+deep*.25*noise(p*7.); }
/** Calça na altura da bacia: o começo das duas pernas, cortado reto onde a peça da perna assume. */
float slacks(vec3 p, vec3 q, float w){ float d=ell(p-vec3(0,.05,-.02),vec3(.46*w,.27,.33*w)); d=smin(d,cone(q,vec3(.235,.06,-.01),vec3(.285,-.62,.0),.262*w,.250*w),.07); return max(d,-(p.y+.47)); }
/** Fileiras de escamas em volta de um eixo vertical. */
float scales(vec3 p, float n, float h, float amp){ float j=floor(p.y/h), t=fract(p.y/h), u=fract(atan(p.x,p.z)*n/6.28318+.5*mod(j,2.))-.5; float e=t-2.6*u*u; return amp*smoothstep(-.06,.10,e)*(1.1-.75*t)*step(-.7,e); }
/** Rosto feminino: maçãs altas, nariz fino, queixo pequeno. As órbitas ficam em x .15, y .96. */
float visage(vec3 p, vec3 q){
  float d=ell(p-vec3(0,1.03,-.07),vec3(.36,.45,.42)); d=smin(d,ell(p-vec3(0,.72,.12),vec3(.235,.31,.24)),.16); d=smin(d,ell(q-vec3(.185,.845,.22),vec3(.085,.050,.10)),.06); d=smin(d,ell(p-vec3(0,.485,.23),vec3(.085,.065,.085)),.07); d=smin(d,cone(p,vec3(0,1.04,.325),vec3(0,.805,.425),.028,.040),.045); d=smin(d,ell(q-vec3(.030,.795,.405),vec3(.026,.022,.030)),.02);
  d=smax(d,-ell(q-vec3(.150,.965,.42),vec3(.100,.072,.12)),.05); d=smin(d,ell(q-vec3(.36,.92,-.05),vec3(.038,.105,.070)),.04); return d; }
/** Lábios sobre o rosto feminino. */
float lips(vec3 p, float open){ vec3 u=p-vec3(0,.668+open*.5,.350); u.z+=1.6*u.x*u.x; vec3 l=p-vec3(0,.622-open*.5,.345); l.z+=1.6*l.x*l.x; return min(ell(u,vec3(.082,.022,.030)),ell(l,vec3(.066,.025,.032))); }
/** Tronco feminino: cintura fina, busto e quadril; b é o volume do busto. */
float femme(vec3 p, vec3 q, float b){
  float d=ell(p-vec3(0,1.46,-.06),vec3(.51,.52,.33)); d=smin(d,cone(q,vec3(.10,1.95,-.11),vec3(.66,1.80,-.05),.145,.125),.13); d=shoulder(d,q,.97,.160);
  d=smin(d,ell(q-vec3(.205,1.40,.21),vec3(.200,.205,.205)*b),.07); d=smin(d,ell(p-vec3(0,.76,-.05),vec3(.280,.48,.210)),.15); d=smin(d,ell(p-vec3(0,.05,-.03),vec3(.51,.33,.36)),.18); d=smin(d,throat(p,CUT,.86),.13); return d; }
/** Saia que cobre as duas pernas: cada perna desenha a sua metade, larga para dentro. top e low são os raios em cima e na barra. */
float skirt(vec3 p, float hemY, float jag, float top, float low, float n, float deep){
  float a=atan(p.x-.05,p.z), r=cone(p,vec3(-.02,.05,0),vec3(-.01,-1.10,.03),top,mix(top,low,.40)); r=smin(r,cone(p,vec3(-.01,-1.10,.03),vec3(0,hemY-.12,0),mix(top,low,.40),low),.10);
  r-=deep*pow(.5+.5*sin(a*n+1.8*noise(p*1.5)+p.y*.5),1.5)*smoothstep(0.,-.5,p.y); r=max(r,-(p.y-hemY-jag*noise(vec3(p.x*5.+3.,2.,p.z*5.)))); return max(r,-(r+.075)); }
/** Sapato ou bota curta: tornozelo em a, bico para fora. */
float shoe(vec3 p, vec3 a, float w){ float b=cone(p,a+vec3(0,.05,0),a+vec3(-.01,-.14,-.03),.105*w,.120*w); b=smin(b,cone(p,a+vec3(.0,-.17,.02),a+vec3(.13,-.245,.36),.118*w,.090*w),.10); b=smin(b,ell(p-a-vec3(-.02,-.19,-.10),vec3(.115*w,.13,.14)),.06); return max(b,-(p.y-a.y+.36)); }
/** Engrenagem no plano XY. */
float gear(vec3 p, float R, float th, float n){ float a=atan(p.y,p.x), l=length(p.xy); float tooth=smoothstep(-.25,.25,cos(a*n)); float d=max(l-R*(.86+.16*tooth),abs(p.z)-th); d=max(d,-(l-R*.22)); float sp=abs(mod(a+.4,1.2566)-.6283)*l; return max(d,-max(max(l-R*.66,R*.34-l),.045*R/.2-sp)); }
/** Cabo curvo em três trechos. */
float cable(vec3 p, vec3 a, vec3 b, vec3 c, vec3 d, float r){ return min(cone(p,a,b,r,r),min(cone(p,b,c,r,r),cone(p,c,d,r,r))); }
/** Fiapos pendurados numa linha de a até b. */
float strands(vec3 p, vec3 a, vec3 b, float n, float len, float r, float seed){ float d=9.; for(float i=0.;i<n;i++){ float h=h11(i*3.1+seed), g=h11(i*7.7+seed+2.); vec3 A=mix(a,b,(i+.3+.4*h)/n), B=A+vec3((h-.5)*.12,-len*(.4+.6*g)*.5,.05*(g-.5)), C=B+vec3((g-.5)*.10,-len*(.4+.6*g)*.5,-.02); d=min(d,min(cone(p,A,B,r,r*.85),cone(p,B,C,r*.85,r*.3))); } return d; }
/** Trapo com barra rasgada: casca entre dois raios, cortada por ruído. */
float rag(float solid, vec3 p, float hem, float jag, float th){ float cut=hem+jag*(noise(vec3(p.x*7.,1.3,p.z*3.))-.5)+jag*.6*(noise(vec3(p.x*17.,4.,p.z*5.))-.5); float w=.018*sin(p.x*17.+noise(p*3.)*6.); return max(solid-th-w*.6, cut-p.y); }
`;

export const TAIL = `
/**
 * Postura comum a todas as peças, aplicada ao espaço antes da escultura:
 * giro do corpo (uYaw), membros e tronco mais longos e finos (pé e mão sem esticar),
 * cabeça um pouco menor, com a origem no corte da nuca, e antebraço girado até a palma olhar para a coxa.
 */
float grow(float y, float from, float to){ return y>0.?y:y>-to?y*from/to:y+to-from; }
// Braço que segura: a mão dá a volta num pote cilíndrico (uGrip) e o cotovelo sobra para fora e para trás. Quem calcula cotovelo e punho é grip(), em forge.js.
const vec3 SEAM=vec3(.03,-CUT,0), ELBOW=vec3(.15,-1.317,-.05), WRIST=vec3(.217,-2.38,.055); // no braço esticado (quem muda o comprimento: ARM)
float gPlane=9., gHand=1.; bool gMarch=false;
mat3 swing(vec3 a, vec3 b){ vec3 v=cross(a,b); float c=dot(a,b); mat3 k=mat3(0,v.z,-v.y,-v.z,0,v.x,v.y,-v.x,0); return mat3(1)+k+k*k/(1.+c); }
/** Base com o primeiro eixo em a e o segundo o mais perto possível de b. */
mat3 frame(vec3 a, vec3 b){ vec3 v=normalize(b-dot(a,b)*a); return mat3(a,v,cross(a,v)); }
void cutAt(float d){ if(abs(d)<abs(gPlane)) gPlane=d; }
vec3 bend(vec3 p){
  vec3 up=normalize(uElbow-SEAM), f=normalize(uWrist-uElbow), e=p-uElbow, w=p-uWrist; vec2 c=p.xz-uGrip.xy, o=uWrist.xz-uGrip.xy;
  vec3 t=normalize(vec3(-o.y,0,o.x)); // para onde a mão aponta ao sair do punho: rente ao vidro
  float a=dot(e,normalize(up+f)), b=dot(w,normalize(f+t)); cutAt(a); if(a>0.) cutAt(b);
  if(a<=0.) return (p-SEAM)*swing(normalize(ELBOW-SEAM),up)+SEAM;
  if(b<=0.) return frame(normalize(WRIST-ELBOW),vec3(0,0,1))*(e*frame(f,vec3(0,1,0)))+ELBOW;
  float r=length(c), th=atan(c.y,c.x)-atan(o.y,o.x); // a mão, desenrolada do cilindro: ângulo vira comprimento, altura vira largura
  return vec3(WRIST.x+r-length(o),WRIST.y-th*length(o),WRIST.z+w.y);
}
// Pose de três ossos (sentado, lendo): coxa ou braço, canela ou antebraço, pé ou mão. Cada trecho gira inteiro em volta da própria junta.
const vec3 KNEE=vec3(.07,-1.55,.065), ANKLE=vec3(.07,-3.01,-.02);
vec3 limb(vec3 p){
  bool leg=uKind==3.; vec3 s0=leg?vec3(0):SEAM, e0=leg?KNEE:ELBOW, w0=leg?ANKLE:WRIST;
  vec3 a=normalize(uElbow-s0), b=normalize(uWrist-uElbow), e=p-uElbow, w=p-uWrist, z=vec3(0,0,1);
  float i=dot(e,normalize(a+b)), j=dot(w,normalize(b+uEnd)); cutAt(i); if(i>0.) cutAt(j);
  if(i<=0.) return leg?frame(normalize(e0),z)*(p*frame(a,-b)):(p-s0)*swing(normalize(e0-s0),a)+s0;
  if(j<=0.) return frame(normalize(w0-e0),z)*(e*frame(b,leg?a:cross(uEnd,uEndN)))+e0;
  return frame(vec3(0,-1,0),leg?vec3(.45,0,.893):vec3(1,0,0))*(w*frame(uEnd,uEndN))+w0;
}
/** O livro aberto, visto de fora: duas capas em V com o topo inclinado para quem olha. */
float tome(vec3 p){ p-=vec3(uGrip.xy,uGrip.z); float c=cos(.55), s=sin(.55); p.yz=vec2(c*p.y+s*p.z,-s*p.y+c*p.z); p.x=abs(p.x); p.z+=.22*p.x; return box(p-vec3(.33,0,0),vec3(.33,.46,.03),.01); }
vec3 pose(vec3 p){
  float c=cos(uYaw), s=sin(uYaw); p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z);
  p.x*=uFlip;
  if(uKind==0.){ if(uPitch!=0.){ p.z+=.12; c=cos(uPitch); s=sin(uPitch); p.yz=vec2(c*p.y+s*p.z,c*p.z-s*p.y); p.z-=.12; } p/=.94; p.y+=CUT; p.z-=.08; }
  else if(uKind==1.){ p.xz/=.90; p.y=-grow(-p.y,1.96,2.40); }
  else if(uKind==2.){
    if(uBend>1.5) p=limb(p); else if(uBend>.5) p=bend(p);
    p.xz/=.88; p.y=grow(p.y,2.00,ARM);
    float a=1.25*smoothstep(-.95,-1.95,p.y); c=cos(a); s=sin(a); vec2 q=p.xz-vec2(.18,.05); q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);
    float y=p.y+2.06; gHand=mix(1.,PALM,smoothstep(.16,-.10,y)); q=(q-vec2(.02,.08))/gHand+vec2(.02,.08); if(y<0.) p.y=-2.06+y/PALM; p.xz=q+vec2(.18,.05); // o punho fica em (.20,-2.06,.13)
  } else if(uKind==3.){ if(uBend>1.5) p=limb(p); p.xz/=.88; p.y=grow(p.y,2.20,3.10); }
  return p;
}
// O fator devolve a distância ao tamanho real depois de afinar e torcer o espaço.
/**
 * Costura entre uma peça e o tronco. y é a altura acima do corte, an e R a volta em torno da junta.
 * A superfície original (s.x) serve de guia, então fio, cinta e lacre acompanham qualquer pescoço ou ombro.
 */
vec2 seam(vec2 s, float y, float an, float R, float n){
  float d=s.x, k=6.28318/n, i=floor(an/k+.5), f=(an-i*k)*R, j=h11(i+3.); vec3 c=vec3(cos(an),sin(an),0.)*2.2;
  y-=.05*(noise(c+4.)-.5); s.x=smax(d,-y,.02);
  if(uSeam<.5){ s.x-=.034*exp(-pow((y-.05)/.035,2.)); if(y<.032&&s.x<.04) s.y=GORE; }
  float own=s.x;
  if(uSeam<.5){
    float g=f+(y+.01)*(j-.5)*.9; float th=length(vec3(g,max(abs(y+.012)-(.105+.05*j),0.),d-.036+2.2*(y+.012)*(y+.012)))-.021;
    s=U(s,vec2(th*.75,THREAD)); s=U(s,vec2((length(vec3(g,abs(y+.012)-(.115+.05*j),d-.004))-.025)*.75,GORE));
  } else if(uSeam<1.5){
    float b=max(d-.045,abs(y-.03)-.085); b=min(b,max(d-.066,abs(abs(y-.03)-.072)-.017)); b=max(b,-d-.02); s=U(s,vec2(b*.8-.004,RUST));
    float tab=max(max(abs(f)-.052,abs(y+.10)-.10),abs(d-.030)-.022); if(mod(i,2.)<.5){ s=U(s,vec2(tab*.75-.006,RUST)); s=U(s,vec2((length(vec3(f,y+.145,d-.052))-.032)*.8,BRASS)); }
    s=U(s,vec2((length(vec3(f,y-.03,(d-.050)*1.3))-.042)*.7,BRASS));
  } else {
    float h=(y+.075)/.050-an/6.28318; h=(fract(h)-.5)*.050; float w=max(length(vec2(h,d-.016))-.019,abs(y+.01)-.085); s=U(s,vec2(w*.8,BRASS));
    float dr=noise(c*1.7+9.); dr=.02+.21*dr*dr; float wx=smax(d-.036-.014*noise(c*3.),abs(y-(.115-dr)*.5)-(.115+dr)*.5,.05); wx=max(wx,-d-.02); s=U(s,vec2(wx*.75,WAX));
  }
  if(uKind==2.) gFade=s.x<own-1e-4?1.:smoothstep(-.004,.022,y);
  return s;
}
vec2 joint(vec2 m, vec3 p, vec3 q){
  if(uSeam<0.) return m;
  if(uKind==0.){ // nuca: liga o crânio ao pescoço do tronco, sem costura; embaixo ela se dissolve e quem aparece é a pele do tronco
    float y=q.y-CUT, d=smax(cone(q,vec3(0,CUT-.12,-.08),vec3(0,CUT+.86,-.16),.180,.27),-y-.08,.02);
    gFade=mix(1.,smoothstep(-.02,.17,y),smoothstep(.05,-.03,d-m.x)); return SU(m,vec2(d,NAPE),.12); }
  if(uKind==2.){ // o braço começa abaixo do ombro, com o diâmetro do toco do tronco, e só depois toma o corpo dele
    vec3 a=vec3(.034,-2./ARM*CUT,0); float y=(a.y-q.y-SAG*1.756/ARM*nearer((q.xz-a.xz)*vec2(uFlip,1.)))*.569*ARM, t=max(y,0.); if(y<.9){ vec2 e=q.xz-a.xz-vec2(.10,-.03)*t;
      m.x=smax(m.x,(length(e)-.190-.55*t)*.85,.06); m=SU(m,vec2(cone(q,a+vec3(0,.3,0),a+vec3(.05,-.36,-.02),.190,.12),NAPE),.10);
      if(y<.4) m=seam(m,y*1.25,atan(e.x,e.y),.190,uSeam==1.?7.:9.); } }
  else if(uKind==3.&&q.y>-1.1){ // a coxa sobe em curva até a bacia, em vez de terminar num canto reto
    vec3 n=normalize(vec3(.74,.67,0)), e=q-vec3(.17,.06,0); m.x=smax(m.x,dot(e,n)-.10,.30); vec3 g=q-vec3(.02,-.10,0); float a=dot(g,vec3(.67,-.74,0)); m=seam(m,-dot(e,n),atan(a,g.z),length(vec2(a,g.z)),uSeam==1.?9.:12.); }
  return m;
}
/** O pescoço e os ombros que a cabeça vai encontrar, iguais para qualquer tronco. Só servem para saber o que passa por trás deles. */
float neckBlock(vec3 p){
  float c=cos(uNeck.y), s=sin(uNeck.y); p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z); p/=.94; p.y+=CUT;
  float d=max(cone(p,vec3(0,CUT,0),vec3(0,CUT-.45,0),.205,.25),p.y-CUT-.01);
  return min(d,cone(vec3(abs(p.x),p.yz),vec3(0,CUT-.42,0),vec3(.80,CUT-.86,.02),.17,.21));
}
vec2 map(vec3 p){ gN=0; gPlane=9.; gFade=1.; gHand=1.; vec3 q=pose(p); gSide=q.x<0.?-1.:1.; vec2 m=joint(body(q),p,q);
  if(uKind==0.&&uNeck.x>.5&&gMarch) m=U(m,vec2(neckBlock(p),RING));
  if(uKind==1.&&uMask>1.5&&gSide*sin(uYaw)>0.) m=U(m,vec2(max(length(vec2(abs(q.x)-.834,q.z+.01))-.30,abs(q.y-1.42)-.19),RING));
  if(uKind==2.&&uBend>2.5) m=U(m,vec2(tome(p*vec3(uFlip,1,1))*.8/.72,RING)); // o livro também
  else if(uKind==2.&&uBend>.5&&uBend<1.5) m=U(m,vec2(max(length(p.xz*vec2(uFlip,1.)-uGrip.xy)-uGrip.z,abs(p.y+1.44)-1.05)/.72,RING)); // o pote esconde o que passa por trás dele
  if(gMarch) m.x=min(m.x,abs(gPlane)+.05); m.x*=uKind==0.?.94:uKind==1.?.90:uKind==2.?.72*(uBend>.5||gHand<1.?PALM:1.):uKind==3.?.88:1.; return m; }

float bump(vec3 p, float id){
  if(id==FLESH||id==FLESH2) return .016*fbm(p*9.)+.011*ridge(p*vec3(15,11,15))+.004*noise(p*60.);
  if(id==GORE) return .02*ridge(p*16.)+.01*noise(p*38.);
  if(id==BONE) return .006*ridge(p*vec3(26,9,26))+.004*noise(p*48.);
  if(id==RUST) return .012*fbm(p*6.)+.010*smoothstep(.5,.62,fbm(p*7.+3.))+.003*noise(p*70.);
  if(id==BRASS) return .006*fbm(p*8.)+.0025*noise(p*60.);
  if(id==COAT) return .016*fbm(p*vec3(6,2.5,6))+.006*noise(p*vec3(26,60,26))+.004*noise(p*70.);
  if(id==CLOTH) return .012*fbm(p*vec3(7,3,7))+.004*noise(p*vec3(80,24,80))+.004*noise(p*vec3(24,80,24));
  if(id==STRAW) return .012*noise(p*vec3(60,8,60));
  if(id==WOOD) return .022*noise(p*vec3(22,2.5,22))+.01*ridge(p*vec3(30,4,30));
  if(id==BAND) return .006*noise(p*vec3(20,60,20))+.003*noise(p*vec3(90,20,90));
  if(id==FUR) return .035*noise(p*vec3(46,6,46))+.012*noise(p*vec3(90,14,90));
  if(id==HAIR) return .034*noise(p*vec3(30,2.6,30))+.014*noise(p*vec3(76,8,76));
  if(id==FUNGUS) return .014*fbm(p*12.)+.006*noise(p*50.);
  if(id==SLIME) return .022*fbm(p*vec3(7,3.5,7))+.010*ridge(p*vec3(9,5,9));
  if(id==CLAW) return .004*noise(p*vec3(40,10,40));
  if(id==LEATHER) return .007*ridge(p*vec3(8,13,8))+.003*ridge(p*vec3(24,30,24))+.0015*noise(p*80.);
  if(id==PLUME) return .018*noise(p*vec3(44,6,44))+.007*noise(p*vec3(96,16,96));
  if(id==RAVEN) return .012*noise(p*vec3(34,2.6,34))+.005*noise(p*vec3(84,8,84));
  if(id==MARBLE||id==MANTLE) return .007*fbm(p*9.)-.010*smoothstep(.974,.996,ridge(p*2.3+5.+.3*noise(p*7.)))*smoothstep(.50,.62,noise(p*1.7+9.))+.0025*noise(p*52.);
  if(id==PORCE) return -.010*smoothstep(.972,.996,ridge(p*3.1+2.+.25*noise(p*9.)))+.002*noise(p*30.);
  if(id==SLICK||id==RUBBER) return .005*fbm(p*7.)+.0015*noise(p*60.);
  if(id==WOOL) return .012*fbm(p*vec3(6,2.5,6))+.004*noise(p*vec3(40,90,40));
  if(id==SEQUIN) return .009*noise(p*46.);
  if(id==SCALE) return .004*noise(p*34.)+.004*fbm(p*9.);
  if(id==CARVE) return .012*noise(p*vec3(34,3,34))+.004*noise(p*vec3(80,12,80));
  if(id==ENAMEL) return -.013*smoothstep(.52,.57,fbm(p*6.+21.))+.004*noise(p*vec3(40,6,40));
  if(id==IRON) return .010*fbm(p*5.)+.006*smoothstep(.5,.62,fbm(p*7.+3.))+.0025*noise(p*70.);
  if(id==MUSCLE) return .024*ridge(p*vec3(20,2.6,20))+.006*noise(p*44.);
  if(id==TRESS) return .026*noise(p*vec3(32,2.6,32))+.010*noise(p*vec3(80,8,80));
  return 0.;
}
vec3 rust(vec3 p, vec3 steel, inout float spec, float cav){
  float a=fbm(p*3.2+1.), b=fbm(p*11.), m=smoothstep(.42,.60,a*.75+b*.35+cav*.25);
  vec3 r=mix(vec3(.105,.045,.024),vec3(.265,.115,.048),b); r=mix(r,vec3(.09,.04,.025),smoothstep(.50,.72,noise(p*5.)));
  float drip=smoothstep(.56,.8,noise(vec3(p.x*13.,p.y*1.1,p.z*13.)));
  spec*=mix(1.,.12,m); return mix(steel*(.55+.7*b),r,clamp(m+drip*.45,0.,1.));
}

void surface(vec3 q, float id, float cav, out vec3 a, out float sp, out float gl, out vec3 em){
  a=vec3(.3); sp=.15; gl=18.; em=vec3(0);
  float n1=fbm(q*2.6+3.), n2=fbm(q*8.), n3=noise(q*34.);
  if(id==FLESH||id==FLESH2){
    vec3 b=id==FLESH?uA:uB;
    a=b*(.62+.65*n2);
    a=mix(a,b*vec3(.62,.34,.42),smoothstep(.50,.72,n1)*.8);                // hematoma
    a=mix(a,b*vec3(1.05,1.0,.55)+.03,smoothstep(.55,.75,fbm(q*3.7+11.))*.45); // icterícia
    float v=smoothstep(.90,.985,ridge(q*vec3(5.2,3.4,5.2)+n2*.8)); a=mix(a,b*vec3(.34,.24,.46),v*.6);
    a=mix(a,vec3(.13,.035,.03),smoothstep(.60,.80,fbm(q*5.3+20.))*.6);
    a*=.82+.3*n3; a=mix(vec3(dot(a,vec3(.33))),a,.86); sp=.34; gl=24.;
  } else if(id==GORE){ a=mix(vec3(.20,.015,.015),vec3(.42,.06,.045),n2); a=mix(a,vec3(.50,.36,.20),smoothstep(.72,.85,noise(q*19.))*.4); sp=1.1; gl=46.; }
  else if(id==BONE){ a=mix(vec3(.56,.47,.30),vec3(.30,.20,.10),n2); a=mix(a,vec3(.13,.07,.04),smoothstep(.52,.75,n1)*.85); sp=.35; gl=30.; }
  else if(id==THREAD){ a=vec3(.025,.02,.018); sp=.25; }
  else if(id==CLAW){ a=mix(vec3(.05,.035,.03),vec3(.20,.13,.08),n2*.7); sp=.75; gl=40.; }
  else if(id==RUST){ sp=.7; gl=26.; a=rust(q,vec3(.27,.27,.26),sp,cav); }
  else if(id==BRASS){ sp=.9; gl=30.; a=mix(uB*(.45+.6*n2),vec3(.10,.19,.15),smoothstep(.48,.66,n1+cav*.2)); a=mix(a,vec3(.05,.035,.02),smoothstep(.55,.8,fbm(q*5.))*.8); }
  else if(id==CLOTH){ a=uC*(.45+.8*n2); a=mix(a,vec3(.07,.045,.03),smoothstep(.45,.70,n1)*.85); a=mix(a,vec3(.16,.03,.02),smoothstep(.62,.76,fbm(q*2.1+40.))*.8); a*=.75+.4*n3; sp=.04; }
  else if(id==COAT){ a=mix(vec3(.050,.040,.032),vec3(.115,.088,.066),n2); a=mix(a,vec3(.030,.034,.026),smoothstep(.45,.7,n1)*.8); a=mix(a,vec3(.16,.13,.10),smoothstep(.70,.86,noise(q*vec3(30,60,30)))*.35); a*=.7+.5*n3; sp=.07; gl=10.; }
  else if(id==WOOD){ a=mix(vec3(.135,.092,.060),vec3(.040,.027,.020),noise(q*vec3(24,2.5,24))); a*=.6+.7*n2; sp=.08; }
  else if(id==STRAW){ a=mix(vec3(.38,.28,.12),vec3(.13,.09,.04),noise(q*vec3(50,5,50))); sp=.08; }
  else if(id==BAND){ a=mix(vec3(.36,.30,.205),vec3(.155,.112,.070),n2); a=mix(a,vec3(.22,.05,.03),smoothstep(.55,.72,n1)*.85); a=mix(a,vec3(.10,.07,.045),smoothstep(.5,.8,fbm(q*4.+9.))*.7); a*=.75+.4*n3; sp=.04; }
  else if(id==FUR){ a=mix(vec3(.075,.055,.045),vec3(.19,.14,.10),noise(q*vec3(50,6,50))); a*=.6+.6*n2; sp=.14; gl=12.; }
  else if(id==FUNGUS){ a=mix(uB*(.6+.6*n2),vec3(.20,.09,.07),smoothstep(.45,.7,n1)); a=mix(a,vec3(.60,.50,.34),smoothstep(.70,.82,noise(q*15.))*.6); sp=.18; }
  else if(id==SLIME){ a=mix(uA*.75,uA*vec3(.42,.30,.24),n1); a=mix(a,uB*.8,smoothstep(.50,.72,fbm(q*3.3+6.))*.75); a=mix(a,vec3(.035,.022,.018),smoothstep(.58,.8,fbm(q*5.+30.))*.8); a=mix(a,uA*1.5,smoothstep(.66,.84,noise(q*13.))*.4); sp=.85; gl=34.; }
  else if(id==PORCE){ a=mix(uA*1.55,uA*vec3(.70,.60,.50),n2); float c=smoothstep(.972,.996,ridge(q*3.1+2.+.25*noise(q*9.))); a=mix(a,vec3(.05,.03,.02),c); a=mix(a,vec3(.12,.070,.042),smoothstep(.44,.66,n1)*.85); a=mix(a,vec3(.05,.03,.022),smoothstep(.60,.80,noise(vec3(q.x*11.,q.y*1.2,q.z*11.)))*.7); sp=.8; gl=60.; }
  else if(id==WAX){ a=mix(vec3(.150,.017,.013),vec3(.060,.008,.008),n2); a=mix(a,vec3(.26,.07,.04),smoothstep(.62,.8,n3)*.3); sp=1.1; gl=40.; }
  else if(id==TOMATO){ a=mix(vec3(.56,.050,.022),vec3(.36,.018,.012),n1); a=mix(a,vec3(.50,.20,.05),smoothstep(.55,.75,fbm(q*2.3+17.))*.55); a=mix(a,vec3(.07,.05,.03),smoothstep(.66,.80,fbm(q*4.+31.))*.8); sp=1.5; gl=60.; }
  else if(id==HAIR){ a=mix(vec3(.52,.48,.40),vec3(.13,.11,.09),noise(q*vec3(34,2.8,34))); a*=.50+.75*n2; a=mix(a,vec3(.20,.15,.08),smoothstep(.55,.8,n1)*.6); sp=.12; gl=14.; }
  else if(id==LEATHER){ a=mix(vec3(.034,.030,.031),vec3(.012,.011,.012),n2); a=mix(a,vec3(.115,.085,.062),smoothstep(.66,.84,n3*.55+n2*.55)*.55); sp=1.35; gl=44.; }
  else if(id==PLUME){ a=mix(vec3(.040,.043,.052),vec3(.150,.138,.124),noise(q*vec3(46,5,46))); a*=.50+.85*n2; a=mix(a,vec3(.10,.055,.035),smoothstep(.55,.75,n1)*.5); sp=.34; gl=16.; }
  else if(id==RAVEN){ a=mix(vec3(.007,.006,.008),vec3(.044,.037,.036),noise(q*vec3(38,2.6,38))); a*=.6+.7*n2; sp=.42; gl=24.; }
  else if(id==MARBLE||id==MANTLE){ // mármore de cemitério; no manto sobra um resto de tinta
    a=mix(uA*1.55,uA*1.05,n2); if(id==MANTLE) a=mix(uC*(1.05+.95*n2),uA*.95,.16+.34*smoothstep(.56,.76,fbm(q*11.+50.)));
    a=mix(a,vec3(.17,.18,.19),smoothstep(.90,.985,ridge(q*vec3(1.7,1.1,1.7)+n1*1.3))*.55); a=mix(a,vec3(.045,.035,.028),smoothstep(.974,.996,ridge(q*2.3+5.+.3*noise(q*7.)))*smoothstep(.50,.62,noise(q*1.7+9.)));
    a=mix(a,vec3(.085,.070,.048),smoothstep(.46,.72,n1+cav*.35)*.72); a=mix(a,vec3(.040,.040,.032),smoothstep(.58,.82,noise(vec3(q.x*12.,q.y*1.1,q.z*12.)))*.62); a=mix(a,vec3(.13,.14,.07),smoothstep(.70,.82,noise(q*7.+20.))*.35); sp=.38; gl=38.; }
  else if(id==SLICK){ a=uA*(.74+.44*n2); a=mix(a,uB,smoothstep(.50,.76,n1)*.55); a=mix(a,uA*vec3(.50,.46,.60),smoothstep(.90,.985,ridge(q*vec3(3.4,2.4,3.4)+n2*.7))*.42); a=mix(a,vec3(.06,.045,.04),smoothstep(.62,.82,fbm(q*4.7+31.))*.45); sp=.85; gl=36.; }
  else if(id==RUBBER){ a=uB*(.72+.45*n2); a=mix(a,vec3(.08,.055,.035),smoothstep(.54,.78,n1)*.62); a=mix(a,vec3(.05,.035,.025),smoothstep(.62,.80,noise(vec3(q.x*12.,q.y*1.3,q.z*12.)))*.45); sp=1.15; gl=42.; }
  else if(id==WOOL){ a=uC*(.55+.80*n2)*(.74+.46*noise(q*vec3(40,90,40))); a=mix(a,vec3(.095,.080,.064),smoothstep(.50,.76,n1)*.42); a=mix(a,vec3(.018,.015,.014),smoothstep(.58,.80,fbm(q*2.3+50.))*.55); sp=.07; gl=10.; }
  else if(id==SEQUIN){ float r=h31(floor(q*24.)+57.); a=mix(uC*.30,uC*.95,r); a=mix(a,uC.zxy*.75,.40*step(.72,h31(floor(q*24.)+91.))); a=mix(a,vec3(.022,.018,.018),smoothstep(.48,.72,n1)*.72); sp=.55+3.6*step(.87,r); gl=22.; }
  else if(id==SCALE){ a=mix(uC*.50,uC*1.40,noise(q*15.)); a=mix(a,uC.zyx*.9,smoothstep(.50,.74,n1)*.45); a=mix(a,vec3(.035,.030,.022),smoothstep(.56,.78,fbm(q*4.1+12.))*.6+cav*.3); sp=.95; gl=34.; }
  else if(id==CARVE){ float g=noise(q*vec3(30,2.4,30)); a=mix(uA*1.05,uA*.40,g); a=mix(a,uB,smoothstep(.84,.98,ridge(q*vec3(9,.8,9)))*.60); a*=.52+.62*n2; a=mix(a,uA*.13,clamp(cav*.95,0.,1.)); a=mix(a,vec3(.045,.034,.026),smoothstep(.48,.74,n1)*.72); a=mix(a,vec3(.030,.020,.014),smoothstep(.62,.82,noise(vec3(q.x*9.,q.y*1.0,q.z*9.)))*.55); sp=.12; gl=14.; }
  else if(id==ENAMEL){ float c=smoothstep(.52,.57,fbm(q*6.+21.)); a=mix(uB*(.70+.55*n2),mix(vec3(.21,.135,.080),vec3(.060,.040,.028),noise(q*vec3(28,3,28))),c); a=mix(a,vec3(.045,.032,.026),smoothstep(.52,.76,n1)*.62); a*=.8+.3*n3; sp=mix(.50,.08,c); gl=24.; }
  else if(id==IRON){ a=mix(vec3(.075,.074,.078),vec3(.150,.146,.142),n2)*(.75+.4*n3); a=mix(a,vec3(.200,.072,.030),smoothstep(.56,.76,n1)*.72); a=mix(a,vec3(.020,.017,.016),cav*.6+smoothstep(.60,.80,fbm(q*2.3+50.))*.5); sp=1.15; gl=36.; }
  else if(id==MUSCLE){ a=mix(vec3(.095,.012,.012),vec3(.31,.052,.036),noise(q*vec3(36,3.6,36))); a=mix(a,vec3(.46,.35,.25),smoothstep(.60,.78,fbm(q*vec3(4.4,1.5,4.4)+8.))*.66); a=mix(a,vec3(.075,.010,.014),smoothstep(.52,.74,n1)*.70+cav*.25); a=mix(a,vec3(.52,.33,.10),smoothstep(.72,.86,noise(q*8.+3.))*.45); sp=.95; gl=32.; }
  else if(id==TRESS){ a=mix(uE*1.10,uE*.22,noise(q*vec3(34,2.6,34))); a*=.55+.70*n2; a=mix(a,uE*.16,smoothstep(.55,.8,n1)*.5); sp=.42; gl=20.; }
  else if(id==LEAF){ a=mix(vec3(.10,.15,.045),vec3(.055,.06,.03),n2); sp=.2; }
  else if(id==GLASS){ a=vec3(.02,.035,.035); sp=2.2; gl=90.; }
  else if(id==DARK){ a=vec3(.018,.013,.012); sp=.05; }
  else if(id==GLOW){ float f=fbm(q*6.); a=vec3(.02); em=uE*(.55+1.5*f*f)*1.7; }
  else if(id==SCREEN){ a=vec3(.015); sp=1.6; gl=70.; vec2 r=(eyeP.xy-gEye[0].xy)/gEye[0].w; r.x+=.10*sin(r.y*9.)*step(.62,noise(vec3(1.,r.y*5.,4.)))+.02*sin(r.y*40.);
    r.x+=.16*r.y*r.y-.06; float hd=smoothstep(1.05,.50,length(r*vec2(1.75-.35*r.y,.80))); hd*=.55+.45*smoothstep(-.7,.5,r.y);
    float ey=smoothstep(.16,.05,length((r-vec2(-.21,.24))*vec2(.9,1.25)))+smoothstep(.20,.07,length((r-vec2(.22,.17))*vec2(1.,.95))); ey=min(ey+.6*smoothstep(.30,.1,length((vec2(abs(r.x),r.y)-vec2(.21,.20))*vec2(1.,1.1))),1.);
    float mo=smoothstep(.17,.07,length((r-vec2(.06,-.44))*vec2(1.15,.42)));
    float l=(.10+.62*hd*(1.-ey)*(1.-mo))*(.55+.7*noise(vec3(r*26.,2.))); l*=.62+.38*sin(q.y*190.); l*=1.-.6*smoothstep(.75,1.15,max(abs(r.x),abs(r.y))); em=uE*l*1.5; }
  else if(id==EYE){
    int k=0; float bd=9.; for(int i=min(int(uAA),0);i<eyeN;i++){ float d=abs(length(eyeP-gEye[i].xyz)-gEye[i].w); if(d<bd){ bd=d; k=i; } }
    vec3 r=normalize(eyeP-gEye[k].xyz); float c=acos(clamp(dot(r,gLook[k]),-1.,1.)); float kind=gEyeC[k].w; bool open_=kind>.3&&kind<.5; if(open_) c*=.74; // íris grande, com a pupila em forma de visto
    a=mix(vec3(.60,.52,.38),vec3(.42,.22,.15),smoothstep(.5,1.3,c)); 
    float v=smoothstep(.80,.97,ridge(r*5.5+float(k)))*smoothstep(.45,1.0,c); a=mix(a,vec3(.36,.03,.02),v*.85); if(open_) a=mix(a*.74,vec3(.24,.075,.05),smoothstep(.66,1.02,c));
    if(kind<.5||(kind>1.5&&kind<2.5)){ float ir=smoothstep(.50,.46,c); a=mix(a,gEyeC[k].rgb*(.5+.8*(open_?(.65*noise(vec3(normalize(r.xy)*6.3+vec2(3.4,8.7),c*3.))+.45*noise(vec3(normalize(r.xy)*15.6+vec2(21.3,5.2),c*5.))):noise(vec3(atan(r.y,r.x)*9.,c*4.,1.)))),ir); a*=1.-.75*smoothstep(.10,.0,abs(c-.49));
      float pu=kind>1.5&&kind<2.5?smoothstep(.06,.03,abs(r.x-gLook[k].x)-.02+.12*abs(r.y-gLook[k].y))*ir:smoothstep(.21,.18,c); if(!open_) a=mix(a,vec3(.008),pu);
      else { vec2 k2=r.xy-gLook[k].xy; float ch=tick(k2); a*=mix(.22,1.12,smoothstep(.0,.24,ch)); a=mix(a,vec3(.005),smoothstep(.012,-.006,ch)); } }
    else { a=mix(a,vec3(.50,.52,.47),smoothstep(.62,.40,c)*.85); a=mix(a,vec3(.33,.36,.34),smoothstep(.24,.16,c)*.6); }
    if(kind>2.5){ a=vec3(.02); em=gEyeC[k].rgb*(smoothstep(1.25,.1,c)*1.4+smoothstep(.55,.0,c)*2.6); }
    sp=1.8; gl=110.;
  }
}

float dyed(float id){ return id==FLESH||id==IRON||id==BRASS||id==SLIME||id==FUR||id==CLOTH||id==BAND||id==FUNGUS||id==PORCE||id==WOOD||id==COAT||id==PLUME||id==MARBLE||id==MANTLE||id==SLICK||id==WOOL||id==SEQUIN||id==SCALE||id==CARVE||id==ENAMEL||id==RUBBER?1.:id==RUST||id==LEATHER||id==TRESS?.8:id==MUSCLE?.6:id==FLESH2||id==STRAW?.7:0.; }

vec4 render(vec2 uv){
  // Marcha, normal, cavidade, oclusão e sombra dividem um laço e uma única chamada de map():
  // com várias chamadas, o compilador copia a peça inteira em cada uma e leva minutos.
  vec3 ro=vec3(uv,3.6), rd=vec3(0,0,-1), v=-rd, p=ro, n=vec3(0), nn=vec3(0);
  vec3 L1=normalize(vec3(-.50,.80,.62)), L2=normalize(vec3(.85,.28,-.42)), L3=normalize(vec3(-.9,-.15,-.30));
  float t=0., fade=1., id=0., raw=0., cav=0., o=0., aw=1., s=1., st=.04; int ph=0, j=0;
  for(int i=0;i<255;i++){
    vec3 x=p, k=vec3(0); float hh=0.;
    if(ph==0) x=ro+rd*t;
    else if(ph==1){ k=.5773*(2.*vec3((((j+3)>>1)&1),((j>>1)&1),(j&1))-1.); x=p+k*.0035; }
    else if(ph==2) x=p+n*.07;
    else if(ph==3){ hh=.02+.085*float(j); x=p+n*hh; }
    else x=p+n*.02+L1*st;
    gMarch=ph==0; vec2 m=map(x);
    if(ph==0){
      if(m.x<.0016){ eyeP=gP; eyeN=gN; p=x; raw=id=m.y; fade=gFade; if(uMask>1.5) return vec4(id==RING?1.:0.); if(id==RING) return vec4(0); if(uMask>.5) return vec4(dyed(id)*fade*fade); if(uShut>.5&&id==EYE) id=FLESH2; ph=1; }
      else { t+=m.x*.62; if(t>6.6||i>190) return vec4(0); }
    } else if(ph==1){ nn+=k*(m.x-bump(pose(x),id)); if(++j>3){ n=normalize(nn); ph=2; j=0; } }
    else if(ph==2){ cav=clamp(1.-m.x/.07,0.,1.); ph=3; }
    else if(ph==3){ o+=(hh-m.x)*aw; aw*=.72; if(++j>4){ o=clamp(1.-1.35*o,0.,1.); ph=4; j=0; } }
    else { s=min(s,9.*m.x/st); st+=clamp(m.x,.025,.16); if(++j>25||s<.01||st>2.4){ ph=5; break; } }
  }
  if(ph==0) return vec4(0);
  s=smoothstep(0.,1.,s);
  vec3 q=pose(p), al, em; float sp, gl; surface(q,id,cav,al,sp,gl,em);
  if(uShut>.5){ em*=.05; if(raw==EYE){ float bd=9.; vec4 e=gEye[0]; for(int i=min(int(uAA),0);i<eyeN;i++){ float d=abs(length(eyeP-gEye[i].xyz)-gEye[i].w); if(d<bd){ bd=d; e=gEye[i]; } } vec2 r=(eyeP.xy-e.xy)/e.w; float l=abs(r.y+.22-.25*r.x*r.x); al*=mix(.12,1.,smoothstep(.03,.12,l)); al*=.8+.2*smoothstep(.0,.1,abs(r.y-.35+.2*r.x*r.x)); sp=.4; } }
  float d1=max(dot(n,L1),0.)*s, d2=max(dot(n,L2),0.), d3=max(dot(n,L3),0.);
  al*=mix(vec3(.30,.16,.12),vec3(1),smoothstep(.0,.75,o)); al*=1.-.45*cav;
  float fr=pow(1.-max(dot(n,v),0.),2.6);
  vec3 c=al*(d1*vec3(2.25,1.93,1.42)+(.5+.5*n.y)*o*vec3(.155,.19,.18)*1.5+(.5-.5*n.y)*o*vec3(.13,.05,.03)+max(n.z,0.)*o*vec3(.10,.092,.078));
  float wrapSS=(id==FLESH||id==FLESH2||id==FUNGUS)?max(0.,dot(n,L1)*.6+.4)*(1.-d1)*.32*s:0.; c+=al*vec3(1.5,.30,.16)*wrapSS;
  c+=al*d2*vec3(.75,1.35,1.30)*1.25*o+fr*d2*vec3(.30,.62,.60)*(.55+sp*.5)*smoothstep(.1,.6,o);
  c+=al*d3*vec3(1.0,.24,.13)*.8*o+fr*d3*vec3(.32,.07,.04)*o;
  float h1=pow(max(dot(n,normalize(L1+v)),0.),gl), h2=pow(max(dot(n,normalize(L2+v)),0.),gl*.6);
  c+=sp*(h1*s*vec3(1.0,.86,.62)*.62+h2*vec3(.35,.7,.68)*.3)*o;
  if(id==GLASS||id==SCREEN||id==EYE||id==SLIME) c+=fr*vec3(.10,.15,.15)*o;
  float con=1.;
  if(uKind==1.) con=(1.-.34*smoothstep(-.42,.02,q.y-CUT)*step(length(q.xz),.42)*smoothstep(-.08,.16,cos(uYaw)*q.z-sin(uYaw)*q.x)*smoothstep(-.12,.10,q.z))*(1.-.22*exp(-dot(q.xy-vec2(0,2.0),q.xy-vec2(0,2.0))/.10)*smoothstep(-.1,.2,q.z))*(1.-.50*exp(-pow((q.y-1.45)/.09,2.))*smoothstep(.62,.70,abs(q.x)));
  if(uKind==2.) con=mix(.62,1.,smoothstep(.0,.26,-q.y-2./ARM*CUT));
  if(uKind==3.) con=mix(1.,.50,smoothstep(-.50,.0,q.y+q.x*.9-.1));
  c=c*con+em;
  // cor de jogo da época: pouca saturação, sombra esverdeada, realce amarelado
  c=c*.92; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,.84); c=mix(c,c*vec3(1.05,1.0,.88),.6); c+=vec3(.004,.010,.008)*(1.-g);
  return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.)*fade;
}

void main(){
  vec4 acc=vec4(0); 
  for(float i=0.;i<uAA;i++) for(float j=0.;j<uAA;j++){
    vec2 f=(gl_FragCoord.xy-.5+(vec2(i,j)+.5)/uAA)/uRes; vec2 uv=vec2(uBox.x+f.x*uBox.z,uBox.y+f.y*uBox.w); acc+=render(uv); }
  acc/=uAA*uAA;
  if(uMask>.5){ outColor=acc; return; }
  if(acc.a>0.){ vec3 c=acc.rgb/acc.a; float g=h31(vec3(gl_FragCoord.xy,3.))-.5; c+=g*.045; outColor=vec4(clamp(c,0.,1.)*acc.a,acc.a); } else outColor=vec4(0);
}`;
