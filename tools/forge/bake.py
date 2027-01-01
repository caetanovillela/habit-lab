"""Renderiza as peças dos monstros num navegador sem janela e grava em art/.

  python tools/serve.py 5180                      (deixe rodando em outro terminal)
  python tools/forge/bake.py                      todas as peças, versão final
  python tools/forge/bake.py lata bode-head       só algumas
  python tools/forge/bake.py lata-arm-hold        só os braços segurando o objeto do foco
  python tools/forge/bake.py lata-leg-lotus       uma pose do foco (também lata-arm-lotus, lata-arm-read e lata-head-read)
  python tools/forge/bake.py --draft lata         rascunho rápido em art/zz-*.png (--f=0,6 escolhe as vistas)
  python tools/forge/bake.py --world              sala do monstro e granulado
  python tools/forge/bake.py --extra              guru, câmaras de foco, o que ele segura nelas e marca

Usa o Vulkan porque o compilador do Direct3D leva minutos em cada peça, e desliga o
vigia da GPU porque ele derruba o navegador quando uma compilação passa de 10 s.
"""
import pathlib, re, shutil, subprocess, sys, tempfile, time

EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
ART = pathlib.Path(__file__).resolve().parents[2] / "art"
KINDS = ["head", "torso", "arm", "leg"]
MONSTER_JS = pathlib.Path(__file__).resolve().parents[2] / "js" / "art" / "monster.js"
ALL = re.findall(r"^  \[(?:'(\w+)'|BASE), '(?:bio|mec|alq)'", MONSTER_JS.read_text("utf8"), re.M)
ALL = [m or "esboco" for m in ALL]
draft = "--draft" in sys.argv and "--world" not in sys.argv  # o cenário só tem versão final
views = next((a[4:] for a in sys.argv if a.startswith("--f=")), "0,3,6,12")  # rascunho: quais vistas do giro
WINDOWS, LIMIT = 4, 55 if draft else 400  # janelas em paralelo; segundos por peça até reabrir a janela
names = [a for a in sys.argv[1:] if not a.startswith("--")] or ALL
WORLD = "room-on room-off grain aura".split()
EXTRA = "guru-head guru-body jar book bell honey hourglass flask icon chamber-1 chamber-2 chamber-3 chamber-4".split()
if "--world" in sys.argv:
    names = [a for a in sys.argv[1:] if not a.startswith("--")] or WORLD
if "--extra" in sys.argv:
    names = [a for a in sys.argv[1:] if not a.startswith("--")] or EXTRA
mode = "world" if "--world" in sys.argv else "extra" if "--extra" in sys.argv else "bake"
ids = names if mode != "bake" else [i for n in names for i in ([n] if "-" in n else [f"{n}-{k}" for k in KINDS])]
out = {i: ART / (f"zz-{i}.png" if draft else f"{i}.png" if i == "grain" else f"{i}.webp") for i in ids}
err = {i: ART / f"zz-erro-{i}.png" for i in ids}
before = {i: out[i].stat().st_mtime_ns if out[i].exists() else 0 for i in ids}
for e in err.values():
    e.unlink(missing_ok=True)

home, start, runs = pathlib.Path(tempfile.mkdtemp(prefix="habitlab-forja-")), time.time(), 0


def launch(queue):
    global runs
    runs += 1
    url = f"http://localhost:5180/tools/forge/index.html?{mode}={','.join(queue)}" + (f"&draft=1&f={views}" if draft else "")
    proc = subprocess.Popen(
        [EDGE, "--headless=new", f"--user-data-dir={home / str(runs)}", "--no-first-run", "--disable-sync", "--allow-browser-signin=false", "--use-angle=vulkan", "--ignore-gpu-blocklist",
         "--disable-gpu-watchdog", "--remote-debugging-port=0", url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return {"queue": queue, "proc": proc, "since": time.time()}


def close(win):
    for _ in range(4):  # com a máquina ocupada, a primeira tentativa às vezes deixa a janela aberta
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(win["proc"].pid)], capture_output=True)
        try:
            return win["proc"].wait(3)
        except subprocess.TimeoutExpired:
            pass


def ready(i):
    return out[i].exists() and out[i].stat().st_size and out[i].stat().st_mtime_ns != before[i]


# O driver às vezes trava uma janela quando várias compilam juntas: quem passa do prazo é reaberto.
tries, failed = dict.fromkeys(ids, 0), []
wins = [launch(ids[w::WINDOWS]) for w in range(min(WINDOWS, len(ids)))]
while wins:
    time.sleep(.2)
    for win in list(wins):
        i = win["queue"][0]
        if err[i].exists():
            time.sleep(.1)
            print(f"{i}: ERRO {err[i].read_text('utf8')}", flush=True)
            err[i].unlink()
            failed.append(i)
        elif ready(i):
            print(f"{i}: {time.time() - start:.0f}s", flush=True)
        elif time.time() - win["since"] > LIMIT:
            close(win)
            wins.remove(win)
            tries[i] += 1
            if tries[i] > 3:
                failed.append(i)
                win["queue"].pop(0)
            if win["queue"]:
                wins.append(launch(win["queue"]))
            continue
        else:
            continue
        win["queue"].pop(0)
        win["since"] = time.time()
        if not win["queue"]:
            close(win)
            wins.remove(win)
time.sleep(.5)
shutil.rmtree(home, ignore_errors=True)
if failed:
    sys.exit(f"sem resultado: {', '.join(sorted(failed))}")
