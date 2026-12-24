from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
import subprocess
ROOT=Path(__file__).resolve().parents[1]
def main():
    with TemporaryDirectory() as tmp:
        srv=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=ROOT))
        Thread(target=srv.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as p:
                chrome=Path("C:/Program Files/Google/Chrome/Application/chrome.exe")
                b=p.chromium.launch(executable_path=str(chrome) if chrome.exists() else None)
                page=b.new_page(viewport={"width":1440,"height":1000},accept_downloads=True,reduced_motion="reduce")
                errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(f"http://127.0.0.1:{srv.server_port}")
                frames=Path(tmp);counter=0
                def hold(n=8):
                    nonlocal counter
                    for _ in range(n):
                        page.screenshot(path=str(frames/f"{counter:04}.png"),animations="disabled");counter+=1
                expect(page.locator("#staff tr")).to_have_count(8)
                hold();page.click("#solve");expect(page.locator("#export")).to_be_enabled()
                expect(page.locator("#score-detail")).to_contain_text("35")
                page.screenshot(path=str(ROOT/"docs/workspace.png"),full_page=True);hold()
                page.locator("#staff input[type=checkbox]").nth(1).uncheck()
                expect(page.locator("#export")).to_be_disabled()
                page.click("#solve");hold()
                with page.expect_download() as dl:page.click("#export")
                assert "Worker" in Path(dl.value.path()).read_text(encoding="utf-8-sig")
                page.click("#add");expect(page.locator("#staff tr")).to_have_count(9)
                page.reload();expect(page.locator("#staff tr")).to_have_count(9)
                page.click("#solve")
                page.set_viewport_size({"width":390,"height":844})
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.screenshot(path=str(ROOT/"docs/mobile.png"),full_page=True)
                assert not errors,errors
                b.close()
            base=["ffmpeg","-hide_banner","-loglevel","error","-y","-framerate","8","-i",str(frames/"%04d.png")]
            subprocess.run(base+["-vf","scale=1200:-2","-c:v","libx264","-pix_fmt","yuv420p",str(ROOT/"docs/demo.mp4")],check=True)
            subprocess.run(base+["-filter_complex","scale=1000:-2,split[a][b];[a]palettegen[p];[b][p]paletteuse","-loop","0",str(ROOT/"docs/demo.gif")],check=True)
            print("Browser checks passed, recorded",counter,"frames")
        finally:srv.shutdown();srv.server_close()
if __name__=="__main__":main()
