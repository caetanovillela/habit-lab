"""Prepara as imagens que saem de outras imagens:  python tools/forge/icon.py  (precisa do Pillow)

  icons/              ícones do app, a partir de art/icon.webp
  art/guru-face.webp  rosto do Mestre Sutura para as falas
  art/chamber-N-mini  miniaturas das fases da câmara de foco
"""
import math, pathlib
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[2]
ART = ROOT / "art"

icon = Image.open(ART / "icon.webp").convert("RGBA")
safe = Image.new("RGB", icon.size, (58, 34, 26))
safe.paste(icon, (0, 0), icon)
# O recorte "maskable" some com até 10% de cada borda: ele leva a pele inteira, e o ícone comum só o miolo.
s = safe.width
flat = safe.crop((s // 10, s // 10, s - s // 10, s - s // 10))
for name, img, size in [("eye-512", flat, 512), ("eye-192", flat, 192), ("eye-180", flat, 180), ("eye-maskable-512", safe, 512)]:
    img = img.resize((size, size), Image.LANCZOS)
    if size < 512:  # os pequenos vão em 255 cores; nos grandes a perda aparece no branco do olho
        img = img.quantize(255, dither=Image.Dither.FLOYDSTEINBERG)
    img.save(ROOT / f"icons/{name}.png", optimize=True)

head = Image.open(ART / "guru-head.webp").convert("RGBA")
k = head.height / 440  # a tira tem um quadro de 300 x 440 por pose
face = head.crop((int(62 * k), int(8 * k), int(238 * k), int(184 * k))).resize((176, 176), Image.LANCZOS)
bg = Image.new("RGB", face.size, (48, 33, 27))
bg.paste(face, (0, 0), face)
bg.save(ART / "guru-face.webp", quality=86, method=6)

for n in range(1, 5):
    room = Image.open(ART / f"chamber-{n}.webp").convert("RGB")
    if n == 3:  # no app os ponteiros são desenhados por cima da parede
        for turn, size, wide in [(310, 100, 13), (60, 148, 9)]:
            a = math.radians(turn)
            ImageDraw.Draw(room).line([(700 - 26 * math.sin(a), 392 + 26 * math.cos(a)), (700 + size * math.sin(a), 392 - size * math.cos(a))], (27, 21, 17), wide)
    room.crop((410, 100, 990, 680)).resize((200, 200), Image.LANCZOS).save(ART / f"chamber-{n}-mini.webp", quality=80, method=6)
