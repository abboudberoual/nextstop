"""Uses the real app on an Android emulator: finish a session, close the app, check it remembers."""
import pathlib
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

APP = "app.nextstop.study.rn"
SHOTS = pathlib.Path("screenshots")


def adb(*args):
    return subprocess.run(["adb", *args], check=True, capture_output=True).stdout


def screen():
    """Everything on screen, as (text, clickable, middle point)."""
    for _ in range(10):
        dump = adb("exec-out", "uiautomator", "dump", "/dev/tty").decode(errors="ignore")
        if "</hierarchy>" in dump:
            break
        time.sleep(1)
    root = ET.fromstring(dump[dump.index("<?xml"):dump.index("</hierarchy>") + len("</hierarchy>")])
    items = []
    for node in root.iter("node"):
        x1, y1, x2, y2 = map(int, re.findall(r"\d+", node.get("bounds")))
        items.append((node.get("text") or node.get("content-desc"), node.get("clickable") == "true", ((x1 + x2) // 2, (y1 + y2) // 2)))
    return items


def find(pattern):
    return next((item for item in screen() if re.search(pattern, item[0] or "")), None)


def wait_for(pattern, seconds=60):
    end = time.time() + seconds
    while time.time() < end:
        if item := find(pattern):
            return item
        time.sleep(1)
    shot("failed")
    sys.exit(f"Never saw {pattern!r}. On screen: {[text for text, _, _ in screen() if text]}")


def tap(point):
    adb("shell", "input", "tap", *map(str, point))
    time.sleep(0.7)


def tap_below(pattern):
    """Taps a button, scrolling down to it first."""
    for _ in range(6):
        if item := find(pattern):
            return tap(item[2])
        width, height = map(int, re.findall(r"(\d+)x(\d+)", adb("shell", "wm", "size").decode())[-1])
        adb("shell", "input", "swipe", *map(str, (width // 2, height * 3 // 4, width // 2, height // 4, 300)))
        time.sleep(0.7)
    wait_for(pattern, 1)


def shot(name):
    SHOTS.mkdir(exist_ok=True)
    (SHOTS / f"{name}.png").write_bytes(adb("exec-out", "screencap", "-p"))


def open_app():
    adb("shell", "monkey", "-p", APP, "-c", "android.intent.category.LAUNCHER", "1")


# Android's own "isn't responding" messages would cover the app on a slow machine.
# If our app froze or crashed, its text would be missing and the test would still fail.
adb("shell", "settings", "put", "global", "hide_error_dialogs", "1")
adb("install", "-r", sys.argv[1])
open_app()
wait_for("150 not seen yet", 180)
shot("home")
tap(wait_for("Start 10 questions")[2])

for card in range(1, 21):  # 10 cards, plus one retry for each miss
    wait_for(rf"{card} / \d+|\d+/10 correct")
    if done := find(r"\d+/10 correct"):
        break
    if show := find("^Show answer$"):
        tap(show[2])
        shot(f"card-{card}")
        tap_below("^Got it$")
    else:
        # The first thing to tap is "End", the second is the first answer.
        tap([point for _, clickable, point in screen() if clickable][1])
        shot(f"card-{card}")
        tap_below("^Next$")
else:
    done = wait_for(r"\d+/10 correct")
print("Finished a session:", done[0])
shot("result")

adb("shell", "am", "force-stop", APP)
open_app()
print("After closing and reopening:", wait_for("140 not seen yet", 180)[0])
