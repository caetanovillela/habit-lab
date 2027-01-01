"""Faz as imagens pequenas da loja: o retrato de cada monstro (art/<id>-card.webp) e a miniatura de cada peça (art/<id>-<peça>-mini.webp).

  python tools/forge/cards.py             todos
  python tools/forge/cards.py sutura      só alguns

Rode depois do bake.py. As medidas são as de js/art/rig.js.
"""
import pathlib, re, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
ART, RIG = ROOT / "art", (ROOT / "js/art/rig.js").read_text("utf8")
ALL = [m or "esboco" for m in re.findall(r"^  \[(?:'(\w+)'|BASE), '(?:bio|mec|alq)'", (ROOT / "js/art/monster.js").read_text("utf8"), re.M)]
BOX = {k: tuple(map(int, v.split(","))) for k, v in re.findall(r"(\w+): \[(-?\d+, -?\d+, \d+, \d+)\]", RIG.split("\n")[1])}
NECK = {k: int(v) for k, v in re.findall(r"(\w+): (\d{3})", RIG[RIG.index("NECK ="):RIG.index("neckY =")])}
SIDE = dict(armL=-72, armR=72, legL=-26, legR=26)
W, H, HIP, SEW = 640, 896, 520, (3, 36)
VIEW = {k: tuple(map(int, v.split(","))) for k, v in re.findall(r"(\w+): \[(-?\d+, -?\d+, \d+, \d+)\]", re.search(r"const VIEW = .*", (ROOT / "js/art/monster.js").read_text("utf8"))[0])}
MINI = 220  # altura da miniatura
CROP, SIZE = (105, 8, 535, 888), (270, 552)  # só o corpo, sem as sobras dos lados


def back(m):
    """O cabelo que passa por trás do pescoço, quando a cabeça tem (ver BEHIND em rig.js)."""
    return ART / f"{m}-head-b.webp" if f"'{m}'" in re.search(r"BEHIND = \[(.*?)\]", RIG)[1] else None


def card(m):
    out = Image.new("RGBA", (W, H))
    for slot in ("legL", "legR", *(["nape"] if back(m) else []), "torso", "armL", "armR", "head"):
        kind, left = slot.rstrip("LR") if slot[:3] in ("arm", "leg") else "head" if slot == "nape" else slot, slot.endswith("L")
        x, y, w, h = BOX[kind]
        im = Image.open(ART / f"{m}-{kind}{'-l' if left else '-b' if slot == 'nape' else ''}.webp").convert("RGBA").resize((w, h), Image.LANCZOS)
        jx, jy = W // 2 + SIDE.get(slot, 0), HIP - (216 if kind == "arm" else NECK[m] if kind == "head" else 0)
        px = jx - (x + w) if left else jx + x
        layer = Image.new("RGBA", (W, H))
        layer.paste(im, (px, jy + y))
        if kind == "arm":  # os braços caem um pouco para fora, como no app
            layer = layer.rotate(-2 if left else 2, Image.BICUBIC, center=(jx - SEW[0] if left else jx + SEW[0], jy + SEW[1]))
        out.alpha_composite(layer)
    out.crop(CROP).resize(SIZE, Image.LANCZOS).save(ART / f"{m}-card.webp", quality=82)


def mini(m, kind):
    im = Image.open(ART / f"{m}-{kind}.webp").convert("RGBA")
    if kind == "head" and back(m):
        under = Image.open(back(m)).convert("RGBA").resize(im.size, Image.LANCZOS)
        under.alpha_composite(im)
        im = under
    (x, y, w, h), (vx, vy, vw, vh), k = BOX[kind], VIEW[kind], im.width / BOX[kind][2]
    im.crop([round(n * k) for n in (vx - x, vy - y, vx - x + vw, vy - y + vh)]).resize((round(MINI * vw / vh), MINI), Image.LANCZOS).save(ART / f"{m}-{kind}-mini.webp", quality=80)


def run(m):
    if all((ART / f"{m}-{p}.webp").exists() for p in ("head", "torso", "arm", "arm-l", "leg", "leg-l")):
        card(m)
        for kind in BOX:
            mini(m, kind)
    else:
        print("faltam peças:", m, flush=True)


if __name__ == "__main__":
    with ProcessPoolExecutor(3) as pool:
        list(pool.map(run, sys.argv[1:] or ALL))
