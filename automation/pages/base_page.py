from typing import List, Tuple
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.remote.webdriver import WebDriver
from selenium.webdriver.remote.webelement import WebElement
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait
from automation.config.settings import Settings
from automation.utils.retry import retry_on_exception


class BasePage:
    def __init__(self, driver: WebDriver):
        self.driver = driver
        self.wait = WebDriverWait(driver, Settings.EXPLICIT_WAIT_SEC)

    def open(self, hash_route: str = "") -> None:
        target = Settings.BASE_URL
        if hash_route:
            clean = hash_route.lstrip("#").lstrip("/")
            target = f"{Settings.BASE_URL}#/{clean}"
        self.driver.get(target)
        self.wait_for_app_ready()

    def wait_for_app_ready(self) -> None:
        self.wait.until(
            lambda d: d.execute_script("return document.readyState") == "complete"
        )
        self.wait.until(
            lambda d: d.execute_script(
                "var r = document.getElementById('root'); return r && r.children.length > 0;"
            )
        )

    @retry_on_exception(retries=2, delay=0.3)
    def find(self, locator: Tuple[str, str]) -> WebElement:
        return self.wait.until(EC.presence_of_element_located(locator))

    @retry_on_exception(retries=2, delay=0.3)
    def find_visible(self, locator: Tuple[str, str]) -> WebElement:
        return self.wait.until(EC.visibility_of_element_located(locator))

    def find_all(self, locator: Tuple[str, str]) -> List[WebElement]:
        return self.driver.find_elements(*locator)

    @retry_on_exception(retries=2, delay=0.3)
    def click(self, locator: Tuple[str, str]) -> None:
        el = self.wait.until(EC.element_to_be_clickable(locator))
        self.driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", el)
        try:
            el.click()
        except Exception:
            self.driver.execute_script("arguments[0].click();", el)

    @retry_on_exception(retries=2, delay=0.3)
    def type_text(self, locator: Tuple[str, str], value: str, clear: bool = True) -> None:
        el = self.find_visible(locator)
        self.driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", el)
        if clear:
            el.send_keys(Keys.CONTROL, "a")
            el.send_keys(Keys.BACKSPACE)
        if value:
            el.send_keys(value)

    def current_url(self) -> str:
        return self.driver.current_url

    def page_text(self) -> str:
        return self.driver.find_element(By.TAG_NAME, "body").text

    def is_dark_mode(self) -> bool:
        return bool(
            self.driver.execute_script(
                "return document.documentElement.classList.contains('dark');"
            )
        )

    def reset_client_state(self) -> None:
        self.driver.execute_script(
            "localStorage.clear(); sessionStorage.clear(); document.documentElement.classList.remove('dark');"
        )
