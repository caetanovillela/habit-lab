"""Carimba a versão no sw.js. Rode depois de mudar o código e antes de publicar:  python tools/versao.py

O celular só troca de versão quando os arquivos que baixou batem com este carimbo."""
import hashlib, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
sw = ROOT / "sw.js"
text = sw.read_text("utf8")
files = re.findall(r"'([^']+)'", re.search(r"const FILES = \[(.*?)\];", text, re.S)[1])
sums = "".join(f"{f} {hashlib.sha256((ROOT / f).read_bytes()).hexdigest()}\n" for f in files)
stamp = hashlib.sha256(sums.encode()).hexdigest()[:12]
sw.write_text(re.sub(r"const CARIMBO = '\w*'", f"const CARIMBO = '{stamp}'", text, count=1), "utf8", newline="\n")
print(f"{len(files)} arquivos, versão {stamp}")
