#!/usr/bin/env python3
"""글 검토 편집기 — _posts의 글을 브라우저에서 읽고 고친다.

    python scripts/review.py             # 브라우저가 열린다
    python scripts/review.py --no-open   # 서버만 띄운다

이 컴퓨터에서만 열린다(127.0.0.1). 고친 글은 _posts 파일에 바로 저장되고 커밋은 하지 않는다.
확인 표시와 메모는 저장소 루트의 .review/notes.json에 남는다(git과 Jekyll 모두 무시한다).
"""
import hashlib
import importlib.util
import json
import mimetypes
import os
import re
import subprocess
import sys
import threading
import time
import webbrowser
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

PORT = 4100
sys.dont_write_bytecode = True  # 검사기를 불러올 때 __pycache__를 남기지 않는다
HERE = Path(__file__).resolve().parent
LOCK = threading.Lock()

_spec = importlib.util.spec_from_file_location("post_lint", HERE / "post-lint.py")
post_lint = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(post_lint)


def git(cwd, *args):
    r = subprocess.run(["git", "-c", "core.quotepath=off", *args], cwd=cwd,
                       capture_output=True, text=True, encoding="utf-8")
    return r.stdout.strip() if r.returncode == 0 else ""


@lru_cache(maxsize=1)
def _folders(_tick):
    found = {}
    for part in git(HERE, "worktree", "list", "--porcelain").split("\n\n"):
        path = re.search(r"^worktree (.+)$", part, re.M)
        branch = re.search(r"^branch refs/heads/(.+)$", part, re.M)
        if path and (Path(path[1]) / "_posts").is_dir():
            # 번호 대신 폴더 이름으로 가리킨다. 워크트리가 지워져도 다른 폴더로 바뀌지 않는다
            found[Path(path[1]).name if found else "_"] = (Path(path[1]), branch[1] if branch else "브랜치 없음")
    return found


def folders():
    """{이름: (폴더, 브랜치)}. 원래 폴더는 "_", 나머지는 워크트리다. git 실행을 줄이려고 10초 동안 기억한다."""
    return _folders(int(time.time() // 10))


def unpublished(folder):
    """배포 브랜치에서 갈라진 뒤 바뀐 글. 커밋 전이거나 푸시 전인 것도 들어간다."""
    live = git(folder, "symbolic-ref", "--short", "refs/remotes/origin/HEAD") or "HEAD"
    base = git(folder, "merge-base", "HEAD", live) or "HEAD"
    names = git(folder, "diff", "--name-only", base, "--", "_posts").split("\n")
    names += git(folder, "ls-files", "-o", "--exclude-standard", "--", "_posts").split("\n")
    return {os.path.basename(n) for n in names if n.endswith(".md")}


def front_matter(text):
    fm, _, _ = post_lint.split_front_matter(text, lambda *_: None)
    return {k: v.strip("\"'") if isinstance(v, str) else v for k, v in fm.items()}


def notes_path():
    return folders()["_"][0] / ".review" / "notes.json"


def load_notes():
    try:
        return json.loads(notes_path().read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}


def list_posts():
    notes, out = load_notes(), []
    for w, (folder, branch) in folders().items():
        draft = unpublished(folder)
        for p in (folder / "_posts").glob("*.md"):
            if w != "_" and p.name not in draft:
                continue
            fm = front_matter(p.read_text(encoding="utf-8"))
            note = notes.get(p.name, {})
            out.append({"w": w, "branch": branch, "name": p.name, "draft": p.name in draft,
                        "title": fm.get("title") or p.stem, "subtitle": fm.get("subtitle") or "",
                        "category": fm.get("categories") or "분류 없음", "date": p.name[:10],
                        "ok": len(note.get("ok", [])), "memos": len(note.get("memos", []))})
    return sorted(out, key=lambda x: x["name"], reverse=True)


def locate(w, name):
    """요청이 가리키는 글. 목록에 실제로 있는 파일만 허용해 _posts 밖을 건드리지 않는다."""
    folder, branch = folders()[w]
    if name not in os.listdir(folder / "_posts"):
        raise FileNotFoundError(name)
    return folder, branch, folder / "_posts" / name


def digest(raw):
    return hashlib.sha1(raw).hexdigest()


def read_post(w, name):
    folder, branch, path = locate(w, name)
    raw = path.read_bytes()
    lint = [{"level": lv, "line": n, "msg": m} for lv, n, m in post_lint.lint(str(path), str(folder))]
    return {"text": raw.decode("utf-8"), "hash": digest(raw), "lint": lint, "branch": branch,
            "folder": str(folder),
            "notes": load_notes().get(name, {"ok": [], "memos": []})}


def save_post(w, name, text, base):
    _, _, path = locate(w, name)
    with LOCK:
        if digest(path.read_bytes()) != base:
            return None  # 연 뒤에 다른 곳(VS Code, 클로드)에서 바뀌었다
        tmp = path.with_name(path.name + ".tmp")
        tmp.write_bytes(text.encode("utf-8"))
        os.replace(tmp, path)
    return read_post(w, name)


def save_notes(w, name, note):
    locate(w, name)
    with LOCK:
        notes = load_notes()
        notes[name] = {"ok": note["ok"], "memos": note["memos"]}
        if not note["ok"] and not note["memos"]:
            del notes[name]
        path = notes_path()
        path.parent.mkdir(exist_ok=True)
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps(notes, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, path)
    return {"saved": True}


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, body, kind="application/json; charset=utf-8"):
        if not isinstance(body, bytes):
            body = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(body)

    def handle_request(self, work):
        # 다른 웹사이트가 이 서버를 거쳐 글을 읽거나 고치지 못하게 주소를 확인한다
        if self.headers.get("Host") not in (f"localhost:{PORT}", f"127.0.0.1:{PORT}"):
            return self.reply(403, {"error": "이 컴퓨터의 localhost 주소로만 열 수 있습니다"})
        try:
            work(urlparse(self.path))
        except (FileNotFoundError, ValueError, KeyError) as e:
            self.reply(404, {"error": f"찾을 수 없습니다: {e}"})
        except ConnectionError:
            pass  # 브라우저가 그림을 받다가 다른 글로 넘어갔다

    def do_GET(self):
        def work(url):
            q = {k: v[0] for k, v in parse_qs(url.query).items()}
            if url.path == "/":
                return self.reply(200, (HERE / "review.html").read_bytes(), "text/html; charset=utf-8")
            if url.path == "/api/posts":
                return self.reply(200, list_posts())
            if url.path == "/api/post":
                return self.reply(200, read_post(q["w"], q["name"]))
            m = re.match(r"/w/([^/]+)/(assets/.+)$", unquote(url.path))
            if not m:
                raise FileNotFoundError(url.path)
            folder = folders()[m[1]][0]
            target = (folder / m[2]).resolve()
            if not target.is_relative_to((folder / "assets").resolve()) or not target.is_file():
                raise FileNotFoundError(m[2])
            self.reply(200, target.read_bytes(), mimetypes.guess_type(target.name)[0] or "application/octet-stream")
        self.handle_request(work)

    def do_POST(self):
        def work(url):
            # 이 헤더는 다른 사이트의 폼이나 스크립트가 허락 없이 붙일 수 없다
            if self.headers.get("X-Review") != "1":
                return self.reply(403, {"error": "검토 화면에서 보낸 요청이 아닙니다"})
            d = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            if url.path == "/api/post":
                saved = save_post(d["w"], d["name"], d["text"], d["hash"])
                return self.reply(200 if saved else 409, saved or {"error": "conflict"})
            if url.path == "/api/notes":
                return self.reply(200, save_notes(d["w"], d["name"], d["notes"]))
            raise FileNotFoundError(url.path)
        self.handle_request(work)

    def log_message(self, *_):
        pass


class Server(ThreadingHTTPServer):
    allow_reuse_address = False  # Windows에서는 True면 같은 포트에 두 번 떠서 어느 쪽이 답할지 모른다


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    url = f"http://localhost:{PORT}/"
    try:
        server = Server(("127.0.0.1", PORT), Handler)
    except OSError:
        server = None
    print(f"글 검토 편집기: {url}" + ("  (끄려면 Ctrl+C)" if server else "  (이미 켜져 있습니다)"), flush=True)
    if "--no-open" not in sys.argv:
        webbrowser.open(url)
    if server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
