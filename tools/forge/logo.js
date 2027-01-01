// Marca: o nome em instrumental de cirurgia. O I é uma agulha de sutura com um olho no lugar do furo; o H e o T descem em ponta e emolduram o LAB.
// O ícone é esse olho de perto: a pupila é uma fenda em forma de visto (tick, em common.glsl.js).
const LETTERS = `
/** Haste de lâmina entre a e b, com um leve alargamento nas pontas (fa, fb). */
float stem(vec2 p, vec2 a, vec2 b, float wa, float wb, float fa, float fb){ vec2 ba=b-a; float L=length(ba); vec2 u=ba/L; p-=a; float t=dot(p,u), v=abs(dot(p,vec2(-u.y,u.x)));
  float w=mix(wa,wb,clamp(t/L,0.,1.))+fa*exp(-max(t,0.)*max(t,0.)/.018)+fb*exp(-max(L-t,0.)*max(L-t,0.)/.018); return max(v-w,max(-t,t-L)*.9); }
/** Barriga do B: fina em cima e embaixo, cheia no lado. */
float belly(vec2 p, vec2 c, vec2 r, float thin, float fat){ p-=c; float l=length(p/r), x=clamp(p.x/r.x/max(l,.001),0.,1.); float d=abs(l-1.)*mix(r.y,r.x,x*x)-mix(thin,fat,x*x); d=p.x<0.?1e3:d; return min(d,max(max(abs(abs(p.y)-r.y)-thin,p.x-.01),-p.x-.42)); }
float gH(vec2 p, float dn){ return min(stem(p,vec2(-.36,2.),vec2(-.36,dn),.125,dn<-.1?.004:.120,.055,dn<-.1?0.:.055),stem(p,vec2(.36,2.),vec2(.36,0.),.120,.125,.055,.055)); }
float gA(vec2 p){ return min(stem(p,vec2(.03,2.10),vec2(-.50,0.),.030,.052,0.,.07),stem(p,vec2(-.03,2.14),vec2(.46,0.),.060,.145,0.,.055)); }
float gB(vec2 p){ float d=stem(p,vec2(-.30,2.),vec2(-.30,0.),.120,.125,.03,.03); d=min(d,belly(p,vec2(.02,1.50),vec2(.27,.455),.040,.120)); return min(d,belly(p,vec2(.02,.545),vec2(.35,.505),.040,.140)); }
float gT(vec2 p, float dn){ return min(stem(p,vec2(0,1.98),vec2(0,dn),.115,dn<-.1?.004:.125,.03,dn<-.1?0.:.055),min(stem(p,vec2(0,1.95),vec2(-.62,1.90),.060,.030,0.,.055),stem(p,vec2(0,1.95),vec2(.62,1.90),.060,.030,0.,.055))); }
float gL(vec2 p){ return min(stem(p,vec2(-.26,2.),vec2(-.26,0.),.120,.125,.055,.0),stem(p,vec2(-.30,.05),vec2(.42,.04),.055,.030,0.,.085)); }
/** Corte em cunha: a face sobe até uma aresta no meio do traço, com o gume mordido pelo uso. */
float blade(float d, vec3 p, float k){ d+=.022*smoothstep(.70,.86,noise(vec3(p.xy*7.,3.)))+.004*(noise(vec3(p.xy*22.,7.))-.5); return max((d+abs(p.z)*k)/sqrt(1.+k*k),abs(p.z)-.16); }
/** Agulha: corpo, furo em amêndoa e ponta. */
float needle(vec2 p, float top, float dn){ float w=mix(.005,.105,smoothstep(dn,dn+1.15,p.y)); w=mix(w,.255,exp(-pow((p.y-1.16)/.44,2.))); w*=smoothstep(top+.02,top-.32,p.y); return max((abs(p.x)-w)*.86,max(p.y-top,dn-p.y)); }
float almond(vec2 p, float w, float h){ return (abs(p.x)-w*(1.-pow(min(abs(p.y)/h,1.),2.)))*.8+max(abs(p.y)-h,0.); }
`;
export const logo = {
  colors: { A: '#a09b8d' },
  box: [-296, -222, 584, 374],
  body: LETTERS + `
vec2 body(vec3 p){
  vec2 u=p.xy; float k=.95;
  float d=blade(gH(u-vec2(-2.38,0),-1.46),p,k); d=min(d,blade(gA(u-vec2(-1.20,0)),p,k)); d=min(d,blade(gB(u-vec2(.02,0)),p,k)); d=min(d,blade(gT(u-vec2(2.10,0),-1.46),p,k));
  d=min(d,min(blade(stem(u,vec2(-2.68,1.),vec2(-2.08,1.),.040,.040,0.,0.),p,k),blade(stem(u,vec2(-1.52,.66),vec2(-.92,.66),.038,.038,0.,0.),p,k)));
  // LAB, entre as duas agulhas
  vec2 q=(u-vec2(-1.62,-1.42))/.47; d=min(d,blade(gL(q)*.47,p,k)); q=(u-vec2(-.30,-1.42))/.47; d=min(d,blade(min(gA(q),stem(q,vec2(-.32,.62),vec2(.28,.62),.045,.045,0.,0.))*.47,p,k)); q=(u-vec2(1.04,-1.42))/.47; d=min(d,blade(gB(q)*.47,p,k));
  // a agulha do I e o olho no furo dela
  q=u-vec2(1.05,0); float h=almond(q-vec2(0,1.16),.165,.47); d=min(d,smax(max((needle(q,2.16,-.30)+abs(p.z)*.8)/1.28,abs(p.z)-.17),-h,.03));
  // ferrugem que sobe das pontas e mancha o resto
  float tip=(u.x<-2.2||u.x>1.7)?u.y:q.x*q.x<.2?u.y+.35:9.; bool worn=tip<-.15+.9*(fbm(p*3.)-.5)||fbm(p*vec3(2.1,1.3,2.1)+4.)>.665;
  vec2 s=vec2(d,worn?RUST:MARBLE);
  vec3 e=vec3(1.05,1.16,-.16); eyeAt(p,e,.31,vec3(0,0,1),vec3(.80,.36,.04),2.); return U(s,vec2(max(sph(p-e,.31),h-.02),EYE));
}`,
};
export const icon = {
  colors: { A: '#98915f', B: '#8a4f3e', C: '#4d4636' },
  box: [-149, -151, 298, 298], // com sobra: icon.py corta o miolo, e a versão "maskable" usa tudo
  body: `
vec2 body(vec3 p){
  vec3 e=vec3(0,-.02,-.10); float d=ell(p-vec3(0,0,-2.3),vec3(2.9,2.9,2.4));
  // pele franzida em volta do olho
  float R=length(p.xy-e.xy), an=atan(p.y-e.y,p.x-e.x); d=smin(d,length(vec2(R-1.0,p.z-.04))-.20,.30); d+=.030*sin(an*15.+2.*noise(p*3.))*smoothstep(.95,1.25,R)*smoothstep(1.9,1.3,R);
  d=smax(d,-sph(p-e-vec3(0,0,.35),.90),.10);
  vec2 s=vec2(d,p.x+.35*p.y>.05+.12*(noise(p*4.)-.5)?FLESH2:FLESH);
  s=sutured(s,p,vec2(-.52,1.45),vec2(-.33,.92),.036,3.,-1.); s=sutured(s,p,vec2(.34,-.92),vec2(.52,-1.45),.036,3.,-1.);
  // pálpebras quase fechadas, repuxadas pelos pontos
  vec2 o=p.xy-e.xy; float x2=o.x*o.x, up=smoothstep(-.14,.14,o.y), gap=mix(.47-.42*x2,.56-.58*x2,up)-.12*o.x*(2.*up-1.)+.012*sin(o.x*9.+1.);
  float lid=smax(sph(p-e,.95),-(abs(o.y)-gap)*.8,.07); s=SU(s,vec2(lid,FLESH2),.06);
  // pontos de fio escuro que acompanham a pele: quatro em cima, três embaixo
  float skin=s.x, th=9.; for(float i=0.;i<7.;i++){ bool top=i<4.; float g=h11(i*3.+4.)-.5, x=top?-.60+.38*i+.10*g:-.42+.40*(i-4.)+.10*g, y=top?1.:-1.;
    float at=(top?.56-.58*x*x:.47-.42*x*x)-.12*x*y; vec2 A=vec2(x,e.y+y*(at+.085)), B=vec2(x*1.30+.12*g,e.y+y*(at+.44+.16*g)); float hole=min(length(p.xy-A),length(p.xy-B)); if(p.z<0.) hole=9.;
    s.x+=.035*exp(-hole*hole/.0022); if(hole<.055) s.y=GORE;
    if(p.z>0.) th=min(th,min(length(vec2(seg2(p.xy,A,B),skin-.012))-.019,length(vec3(p.xy-B,(skin-.018)*1.3))-.036)); }
  s=U(s,vec2(th*.85,THREAD));
  eyeAt(p,e,.86,vec3(0,-.02,1),vec3(.66,.31,.035),.4); s=U(s,vec2(sph(p-e,.86),EYE));
  return s;
}`,
};
