#!/usr/bin/env python3
"""Run every ```python or ```bash block that is followed by a ```text block, and write or check its output.

python3 tools/run_snippets.py            fills in the outputs
python3 tools/run_snippets.py --check    fails if a printed output is stale

Every block starts in a new empty folder with a clean home folder and fixed dates and names for Git, so hashes repeat.
Python and the tools it calls come from the interpreter that runs this script (see tools/requirements.txt).
"""
import os, pathlib, re, subprocess, sys, tempfile
check, bad, n = "--check" in sys.argv, 0, 0
only = [a for a in sys.argv[1:] if not a.startswith("-")]
D = "2026-12-01T09:00:00+0000"
for f in sorted(pathlib.Path(__file__).resolve().parent.parent.glob("*.md")):
    if only and f.stem not in only: continue
    t = f.read_text()
    def go(m):
        global bad, n
        n += 1
        with tempfile.TemporaryDirectory() as home:
            work = pathlib.Path(home, "pattern"); work.mkdir()
            pathlib.Path(home, ".gitconfig").write_text("[init]\ndefaultBranch=main\n[user]\nname=You\nemail=you@example.com\n[advice]\ndetachedHead=false\n")
            env = {**os.environ, "HOME": home, "PATH": str(pathlib.Path(sys.executable).parent) + ":" + os.environ["PATH"], "GIT_AUTHOR_DATE": D, "GIT_COMMITTER_DATE": D,
                   "NO_COLOR": "1", "TERM": "dumb", "COLUMNS": "100", "PYTHONWARNINGS": "ignore", "PYTHONDONTWRITEBYTECODE": "1", "PYTHONHASHSEED": "0", "GIT_PAGER": "cat", "UV_NO_PROGRESS": "1", "UV_PYTHON": sys.executable}
            for k in ("VIRTUAL_ENV", "PYTHONPATH"): env.pop(k, None)
            cmd = [sys.executable, "-c", m[2]] if m[1] == "python" else ["bash", "-c", m[2]]
            r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT if m[1] == "bash" else subprocess.PIPE, text=True, cwd=work, env=env, timeout=240)
            raw = r.stdout
            out = "\n".join(l.rstrip() for l in raw.replace(str(work), "~/pattern").replace(home, "~").rstrip().splitlines()) + "\n"
        if m[1] == "python" and r.returncode: bad += 1; print(f.name, r.stderr[-600:]); return m[0]
        if check and out != m[3]: bad += 1; print(f"{f.name}: stale output\n{out}--- page says\n{m[3]}")
        return f"```{m[1]}\n{m[2]}```\n```text\n{out}```"
    new = re.sub(r"```(python|bash)\n((?:(?!```).)*?)```\n```text\n(.*?)```", go, t, flags=re.S)
    if not check and new != t: f.write_text(new)
print(f"{n} snippets, {bad} problems"); sys.exit(bool(bad))
