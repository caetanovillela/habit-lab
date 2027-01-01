// Ícone do app: um olho costurado cuja pupila é uma fenda em forma de visto (tick, em common.glsl.js). O logo escrito é vetor: wordmark.py.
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
