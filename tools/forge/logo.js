// Marca: letras de monstros diferentes costuradas umas nas outras, e o ícone: um olho cuja pupila é um visto.
const LETTERS = `
float bar(vec2 p, vec2 a, vec2 b, float wa, float wb){ vec2 ba=b-a; float L=length(ba); vec2 u=ba/L; p-=a; float t=dot(p,u), v=dot(p,vec2(-u.y,u.x)); return max(abs(v)-mix(wa,wb,clamp(t/L,0.,1.)),max(-t,t-L)); }
float bowl(vec2 p, vec2 c, vec2 r, float w){ p-=c; float d=abs(length(p/r)-1.)*min(r.x,r.y)-w; d=max(d,-p.x-.02); return min(d,max(abs(abs(p.y)-r.y)-w,max(p.x-.02,-p.x-.30))); }
float lH(vec2 p){ return min(min(bar(p,vec2(-.40,-.78),vec2(-.34,.80),.215,.185),bar(p,vec2(.36,-.80),vec2(.40,.74),.185,.215)),bar(p,vec2(-.35,-.04),vec2(.38,.06),.175,.14)); }
float lA(vec2 p){ return min(min(bar(p,vec2(-.50,-.80),vec2(-.07,.80),.20,.21),bar(p,vec2(.52,-.78),vec2(.07,.80),.215,.20)),bar(p,vec2(-.30,-.34),vec2(.32,-.28),.125,.15)); }
float lB(vec2 p){ float d=bar(p,vec2(-.32,-.80),vec2(-.34,.80),.205,.185); d=min(d,bowl(p,vec2(-.02,.38),vec2(.27,.245),.165)); return min(d,bowl(p,vec2(.02,-.36),vec2(.33,.27),.175)); }
float lI(vec2 p){ return bar(p,vec2(0,-.66),vec2(0,.80),.225,.225); }
float lT(vec2 p){ return min(bar(p,vec2(-.60,.60),vec2(.60,.66),.20,.175),bar(p,vec2(0,.62),vec2(.03,-.82),.185,.215)); }
float lL(vec2 p){ return min(bar(p,vec2(-.28,.80),vec2(-.30,-.80),.19,.21),bar(p,vec2(-.40,-.62),vec2(.52,-.58),.20,.165)); }
float puff(float d, float z){ return length(vec2(max(d+.10,0.),max(abs(z)-.12,0.)))-.10; }
vec2 at(vec2 p, vec2 c, float a, float s){ return (rot(a)*(p-c))/s; }
/** Pontos grossos ligando duas letras vizinhas. */
vec2 tie(vec2 s, vec3 p, vec2 c, float n){ for(float i=0.;i<n;i++){ float t=h11(i*3.+c.x*7.+2.)-.5; vec3 A=vec3(c+vec2(-.17,(i-(n-1.)*.5)*.30+.10*t),.21), B=vec3(c+vec2(.17,(i-(n-1.)*.5)*.30-.10*t),.21); vec3 M=mix(A,B,.5)+vec3(0,0,.07); s=U(s,vec2(min(cone(p,A,M,.036,.040),cone(p,M,B,.040,.036)),STRAW)); s=U(s,vec2(min(sph(p-A,.052),sph(p-B,.052)),DARK)); } return s; }
`;
export const wordmark = {
  colors: { A: '#b3a574', B: '#c2842f', C: '#a3401f', E: '#8dff5a' },
  box: [-345, -190, 690, 372],
  body: LETTERS + `
vec2 body(vec3 p){
  vec2 u=p.xy, a; vec2 s=vec2(9.,DARK); float d;
  // HABIT
  a=at(u,vec2(-2.52,.78),-.07,1.); d=puff(lH(a),p.z); if(p.y>-.6){ vec2 h=vec2(d,FLESH); h=sutured(h,vec3(a,p.z),vec2(-.56,-.30),vec2(-.18,-.36),.030,4.,0.); h=sutured(h,vec3(a,p.z),vec2(.42,.62),vec2(.36,.20),.026,4.,0.); if(a.x>.1&&a.y<-.1+.1*noise(p*7.)) h.y=h.y==FLESH?FLESH2:h.y; s=U(s,h); }
  a=at(u,vec2(-1.26,.84),.04,1.02); d=puff(lA(a),p.z); s=U(s,vec2(d,RUST)); { vec2 b=vec2(abs(a.x)-.44,a.y+.60); float r=min(length(vec3(b,p.z-.215)),length(vec3(a-vec2(0,.66),p.z-.215))); r=min(r,length(vec3(abs(a.x)-.235,a.y-.12,p.z-.215))); s=U(s,vec2(r-.062,BRASS)); }
  a=at(u,vec2(.02,.82),-.03,1.); d=puff(lB(a),p.z); s=U(s,vec2(d+.020*ridge(vec3(a*3.2,1.)),BONE));
  // o I é um tubo de ensaio
  a=at(u,vec2(1.08,.84),.05,1.); { vec3 q=vec3(a,p.z); float t=min(cyl(q,vec3(0,-.56,0),vec3(0,.56,0),.205),sph(q-vec3(0,-.56,0),.205)); s=U(s,vec2(t,a.y<.26+.03*sin(a.x*22.)?GLOW:GLASS)); s=U(s,vec2(min(torusY(q-vec3(0,.56,0),.215,.045),torusY(q-vec3(0,-.10,0),.212,.026)),BRASS)); s=U(s,vec2(cone(q,vec3(0,.60,0),vec3(0,.84,0),.155,.185),WOOD)); }
  a=at(u,vec2(2.12,.80),-.05,1.04); d=puff(lT(a),p.z); s=U(s,vec2((d-wraps(vec3(a.x*.6,a.y+a.x*.35,p.z),5.))*.8,BAND));
  s=tie(s,p,vec2(-1.93,.52),3.); s=tie(s,p,vec2(-.52,.52),3.); s=tie(s,p,vec2(.66,.72),3.); s=tie(s,p,vec2(1.40,1.38),1.);
  // LAB
  a=at(u,vec2(-1.02,-.98),.05,.82); d=puff(lL(a),p.z)*.82; s=U(s,vec2((d-.82*wraps(vec3(a.x*.6,a.y-a.x*.3,p.z),5.))*.8,BAND));
  a=at(u,vec2(-.02,-.98),-.03,.84); d=puff(lA(a),p.z)*.84; if(p.y<.2){ vec2 h=vec2(d,FLESH); h=sutured(h,vec3(a,p.z),vec2(-.36,.02),vec2(.0,.52),.026,5.,0.); s=U(s,h); }
  a=at(u,vec2(1.02,-1.0),.06,.84); d=puff(lB(a),p.z)*.84; s=U(s,vec2(d,RUST)); { float r=min(length(vec3(abs(a.y)-.60,a.x+.33,p.z-.20)),length(vec3(a-vec2(.33,-.36),p.z-.20))); s=U(s,vec2(r*.84-.052,BRASS)); }
  s=tie(s,p,vec2(-.52,-1.12),2.); s=tie(s,p,vec2(.56,-1.16),2.); s=tie(s,vec3(p.y+.10,-p.x,p.z),vec2(.10,1.24),2.);
  return s;
}`,
};
export const icon = {
  colors: { A: '#98915f', B: '#8a4f3e', C: '#4d4636' },
  box: [-119, -121, 238, 238],
  body: `
vec2 body(vec3 p){
  vec3 e=vec3(0,-.02,-.10); float d=ell(p-vec3(0,0,-2.3),vec3(2.9,2.9,2.4));
  // pele franzida em volta do olho
  float R=length(p.xy-e.xy), an=atan(p.y-e.y,p.x-e.x); d=smin(d,length(vec2(R-1.0,p.z-.04))-.20,.30); d+=.030*sin(an*15.+2.*noise(p*3.))*smoothstep(.95,1.25,R)*smoothstep(1.9,1.3,R);
  d=smax(d,-sph(p-e-vec3(0,0,.35),.90),.10);
  vec2 s=vec2(d,p.x+.35*p.y>.05+.12*(noise(p*4.)-.5)?FLESH2:FLESH);
  s=sutured(s,p,vec2(-.52,1.45),vec2(-.33,.92),.036,3.,-1.); s=sutured(s,p,vec2(.34,-.92),vec2(.52,-1.45),.036,3.,-1.);
  float lid=smax(sph(p-e,.93),-(abs(p.y-e.y+.10*p.x*p.x*sign(p.y-e.y))-.66),.05); s=SU(s,vec2(lid,FLESH2),.05);
  eyeAt(p,e,.86,vec3(0,-.02,1),vec3(.85,.42,.05),.4); s=U(s,vec2(sph(p-e,.86),EYE));
  // a pupila é um visto
  float v=min(seg2(p.xy,vec2(-.34,.02),vec2(-.09,-.27)),seg2(p.xy,vec2(-.09,-.27),vec2(.37,.30))); s=U(s,vec2(smax(sph(p-e,.885),v-.105,.02),DARK));
  // pontos claros nas pálpebras
  for(float i=0.;i<8.;i++){ float a=(i<4.?.62+.62*i:.62+.62*(i-4.)+3.14159)+.06*(h11(i+2.)-.5); vec2 u=vec2(cos(a),sin(a)); vec3 A=vec3(u*.80,.42), B=vec3(u*1.17,.17), M=vec3(u*1.0,.42); s=U(s,vec2(min(cone(p,A,M,.034,.042),cone(p,M,B,.042,.034)),BONE)); }
  return s;
}`,
};
