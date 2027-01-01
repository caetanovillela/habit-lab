"""Escreve o logo, art/logo.svg:  python tools/forge/wordmark.py

Só letra, desenhada aqui: haste cheia, ligação finíssima, serifa em lâmina, alta e estreita como os monstros.
O LAB usa traços mais grossos porque aparece menor.
"""
import pathlib

BONE, CORAL = "#e6e0d2", "#d8492f"
def letras(T=980,s=92,h=18,w=46,d=20,c=1.0):
    """T altura, s haste, h ligação fina, w serifa, d espessura da cunha, c largura relativa"""
    yb=T-h*.35-d; yt=h*.35+d; q=lambda v:f'{v:.1f}'
    # serifa côncava: curva da haste até a ponta fina
    def st(x,l=1,r=1):
        a=f'M{q(x-w*l)} 0H{q(x+s+w*r)}V{q(h*.35)}'; 
        a+=f'C{q(x+s+w*r*.35)} {q(h*.6)} {q(x+s)} {q(yt*1.1)} {q(x+s)} {q(yt*2.6)}V{q(T-yt*2.6)}C{q(x+s)} {q(T-yt*1.1)} {q(x+s+w*r*.35)} {q(T-h*.6)} {q(x+s+w*r)} {q(T-h*.35)}V{T}H{q(x-w*l)}V{q(T-h*.35)}'
        return a+f'C{q(x-w*l*.35)} {q(T-h*.6)} {q(x)} {q(T-yt*1.1)} {q(x)} {q(T-yt*2.6)}V{q(yt*2.6)}C{q(x)} {q(yt*1.1)} {q(x-w*l*.35)} {q(h*.6)} {q(x-w*l)} {q(h*.35)}Z'
    Hw=w*2+s*2+150*c; m=.47*T
    g=h+4; tw=s+14; Aw=430*c; ap=Aw*.47
    o=lambda y:ap+6+(Aw-60-ap)*(y+26)/(T+26); l=lambda y:ap-4-(ap-44)*(y+26)/(T+26)
    yi=next(y for y in range(0,T) if o(y)-tw>=l(y)+g); yc=.66*T; f=T-h*.35
    A=(f'M{q(ap+6)} -26L{q(o(T-60))} {T-60}C{q(o(T-20))} {T-20} {q(Aw-30)} {q(f)} {q(Aw)} {q(f)}V{T}H{q(o(T)-tw-w-8)}V{q(f)}C{q(o(T)-tw-10)} {q(f)} {q(o(T-20)-tw)} {T-24} {q(o(T-60)-tw)} {T-60}'
       f'L{q(o(yc+h)-tw)} {q(yc+h)}H{q(l(yc+h)+g)}L{q(l(T-50)+g)} {T-50}C{q(l(T-16)+g-2)} {T-16} {q(l(T)+g+18)} {q(f)} {q(l(T)+g+w)} {q(f)}V{T}H0V{q(f)}C26 {q(f)} {q(l(T-20)-4)} {T-18} {q(l(T-50))} {T-50}L{q(ap-4)} -26ZM{q(o(yi)-tw)} {yi}L{q(o(yc)-tw)} {q(yc)}H{q(l(yc)+g)}Z')
    x0=w+s; r1=w+s+150*c; r2=r1+34
    def bowl(y0,y1,r,f):  # barriga: fina em cima e embaixo, cheia no lado
        hh=(y1-y0)/2; x=x0+ (r-x0)*.30; i0,i1=y0+h,y1-h; xi=r-s*f
        return (f'M{x0-4} {q(y0)}H{q(x)}C{q(x+(r-x)*.72)} {q(y0)} {q(r)} {q(y0+hh*.42)} {q(r)} {q(y0+hh)}C{q(r)} {q(y1-hh*.42)} {q(x+(r-x)*.72)} {q(y1)} {q(x)} {q(y1)}H{x0-4}V{q(i1)}H{q(x-6)}'
                f'C{q(x+(xi-x)*.78)} {q(i1)} {q(xi)} {q(y1-hh*.40)} {q(xi)} {q(y0+hh)}C{q(xi)} {q(y0+hh*.40)} {q(x+(xi-x)*.78)} {q(i0)} {q(x-6)} {q(i0)}H{x0-4}Z')
    B=st(w,1,.0)+bowl(0,m+h,r1+s*.5,1.0)+bowl(m,T,r2+s*.6,1.12)
    Tw=440*c; cx=Tw/2; 
    def stemT(): return st(cx-s/2,.0,.0).replace('Z','Z')
    arm=lambda sg:(f'M{q(cx)} 0H{q(cx+sg*Tw/2)}L{q(cx+sg*(Tw/2-4))} {q(T*.215)}C{q(cx+sg*(Tw/2-16))} {q(T*.10)} {q(cx+sg*(s/2+70*c))} {h} {q(cx)} {h}Z')
    foot=f'M{q(cx-s/2-w)} {T}V{q(T-h*.35)}C{q(cx-s/2-w*.35)} {q(T-h*.6)} {q(cx-s/2)} {q(T-yt*1.1)} {q(cx-s/2)} {q(T-yt*2.6)}H{q(cx+s/2)}C{q(cx+s/2)} {q(T-yt*1.1)} {q(cx+s/2+w*.35)} {q(T-h*.6)} {q(cx+s/2+w)} {q(T-h*.35)}V{T}Z'
    Tt=f'M{q(cx-s/2)} 2H{q(cx+s/2)}V{T-10}H{q(cx-s/2)}Z'+arm(1)+arm(-1)+foot
    Lw=w*2+s+190*c; L=st(w,1,.0)+f'M{q(x0-4)} {T}H{q(Lw)}L{q(Lw-6)} {q(T*.79)}C{q(Lw-26)} {q(T*.90)} {q(x0+90*c)} {T-h} {q(x0-4)} {T-h}Z'
    return {'H':(Hw,st(w)+st(Hw-w-s)+f'M{x0-4} {q(m)}H{q(Hw-w-s+4)}V{q(m+h)}H{x0-4}Z'),'A':(Aw,A),'B':(r2+s*.6,B),'I':(s+2*w,st(w)),'T':(Tw,Tt),'L':(Lw,L)}


def linha(G,txt,gap,kern={}):
    x=0; out=''
    for i,c in enumerate(txt):
        w,d=G[c]; x+=kern.get(txt[i-1:i+1],0) if i else 0
        # contorno a contorno, para as partes se somarem em vez de se anularem
        if c=='A': out+=f'<path transform="translate({x:.1f} 0)" d="{d}" fill-rule="evenodd"/>'
        else: out+=f'<g transform="translate({x:.1f} 0)">'+''.join(f'<path d="M{p}"/>' for p in d.split('M')[1:])+'</g>'
        x+=w+gap
    return x-gap,out


T, GAP, TRACK, SMALL, LEAD, PAD = 830, 16, 330, .50, 84, 12
w, habit = linha(letras(T=T, s=122, h=22, w=42, c=.94), "HABIT", GAP, {"HA": -36, "AB": -24, "IT": -34})
w2, lab = linha(letras(T=560, s=128, h=34, w=46, d=24, c=1.2), "LAB", TRACK)
W, H = round(w + 2 * PAD), round(T + LEAD + 560 * SMALL + 2 * PAD + 14)
out = pathlib.Path(__file__).resolve().parents[2] / "art/logo.svg"
out.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-PAD} {-PAD - 14} {W} {H}" width="{W}" height="{H}"><g fill="{BONE}">{habit}</g><g fill="{CORAL}" transform="translate({(w - w2 * SMALL) / 2:.0f} {T + LEAD}) scale({SMALL})">{lab}</g></svg>\n', "utf8")
print(f"art/logo.svg {W} x {H}, {out.stat().st_size} bytes")
