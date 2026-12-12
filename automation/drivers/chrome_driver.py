import os
import shutil
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from automation.config.settings import Settings


def create_chrome_driver(width: int = 1440, height: int = 900) -> webdriver.Chrome:
    options = Options()
    if Settings.HEADLESS:
        options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-gpu")
    options.add_argument(f"--window-size={width},{height}")
    options.add_argument("--disable-extensions")
    options.add_argument("--ignore-certificate-errors")
    options.set_capability("goog:loggingPrefs", {"browser": "ALL"})

    chromedriver_bin = os.getenv("CHROMEDRIVER_PATH") or shutil.which("chromedriver")
    if chromedriver_bin:
        service = Service(executable_path=chromedriver_bin)
        driver = webdriver.Chrome(service=service, options=options)
    else:
        try:
            from webdriver_manager.chrome import ChromeDriverManager

            service = Service(ChromeDriverManager().install())
            driver = webdriver.Chrome(service=service, options=options)
        except Exception:
            driver = webdriver.Chrome(options=options)

    driver.set_page_load_timeout(Settings.PAGE_LOAD_TIMEOUT_SEC)
    return driver


def get_browser_console_logs(driver: webdriver.Chrome) -> list[str]:
    try:
        entries = driver.get_log("browser")
        return [f"[{e.get('level', 'INFO')}] {e.get('message', '')}" for e in entries]
    except Exception:
        return []
