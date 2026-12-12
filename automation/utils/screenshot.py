import os
import re
from datetime import datetime
from selenium.webdriver.remote.webdriver import WebDriver
from automation.config.settings import Settings


def capture_screenshot(driver: WebDriver, name: str) -> str:
    os.makedirs(Settings.SCREENSHOTS_DIR, exist_ok=True)
    os.makedirs(os.path.join(Settings.AUTOMATION_DIR, "screenshots"), exist_ok=True)

    safe_name = re.sub(r"[^a-zA-Z0-9_-]+", "_", name)[:80]
    ts = datetime.utcnow().strftime("%Y%m%d_%H%M%S_%f")
    filename = f"{safe_name}_{ts}.png"

    primary_path = os.path.join(Settings.SCREENSHOTS_DIR, filename)
    mirror_path = os.path.join(Settings.AUTOMATION_DIR, "screenshots", filename)
    try:
        driver.save_screenshot(primary_path)
        try:
            with open(primary_path, "rb") as src, open(mirror_path, "wb") as dst:
                dst.write(src.read())
        except OSError:
            pass
        return primary_path
    except Exception:
        return ""
