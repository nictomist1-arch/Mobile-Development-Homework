from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
root=Path(__file__).parent
kind=sys.argv[1]
port=int(sys.argv[2])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",headless=True,args=["--no-sandbox","--disable-gpu"])
 p=b.new_page(viewport={"width":430,"height":850},device_scale_factor=1)
 errors=[]
 p.on("pageerror",lambda e: errors.append(str(e)))
 p.goto(f"http://127.0.0.1:{port}",timeout=120000)
 if kind=="game":
  p.get_by_text("Panda Guard",exact=True).wait_for(timeout=120000)
  p.screenshot(path=str(root/"screenshots"/"panda-guard-menu.png"))
  p.get_by_text("Начать игру",exact=True).click()
  target=p.locator('[aria-label$=" животное"]')
  for i in range(10):
   if target.count(): break
   p.get_by_text("Начать заново",exact=True).click()
  assert target.count()==1,"no target"
  p.screenshot(path=str(root/"screenshots"/"panda-guard-target.png"))
  target.click()
  p.get_by_text("1",exact=True).wait_for(timeout=3000)
  p.screenshot(path=str(root/"screenshots"/"panda-guard-play.png"))
  for i in range(4): p.locator('[aria-label$=" пустая"]').first.click()
  p.get_by_text("Играть ещё",exact=True).wait_for(timeout=3000)
  p.screenshot(path=str(root/"screenshots"/"panda-guard-game-over.png"))
  print("PASS start, valid target, score, four mistakes, game over")
 elif kind=="starter":
  p.get_by_text("Привет, Expo!",exact=True).wait_for(timeout=120000)
  p.get_by_text("Нажать +1",exact=True).click()
  p.get_by_text("1",exact=True).wait_for()
  p.screenshot(path=str(root/"screenshots"/"expo-starter-web.png"))
  p.get_by_text("Сбросить",exact=True).click()
  p.get_by_text("0",exact=True).wait_for()
  print("PASS increment and reset")
 elif kind=="todo":
  p.get_by_text("CLARITY",exact=True).wait_for(timeout=120000)
  p.screenshot(path=str(root/"screenshots"/"clarity-todo-web.png"))
  print("PASS Clarity app rendered; previous native UI QA in 02-todo/qa-expo-result.txt")
 assert not errors, errors
 b.close()
