from selenium.webdriver.common.by import By
from automation.pages.base_page import BasePage


class OnboardingPage(BasePage):
    SKIP_BTN = (By.XPATH, "//button[normalize-space()='Skip']")
    BACK_BTN = (By.CSS_SELECTOR, "button[aria-label='Previous onboarding screen']")
    THEME_BTN = (By.CSS_SELECTOR, "button[aria-label='Toggle dark or light mode']")
    NEXT_BTN = (By.XPATH, "//button[normalize-space()='Next Step' or normalize-space()='Get Started']")
    DOT_1 = (By.CSS_SELECTOR, "button[aria-label='Screen 1']")
    DOT_2 = (By.CSS_SELECTOR, "button[aria-label='Screen 2']")
    DOT_3 = (By.CSS_SELECTOR, "button[aria-label='Screen 3']")
    HEADING = (By.TAG_NAME, "h1")

    def open_onboarding(self) -> None:
        self.open("login")
        self.reset_client_state()
        self.driver.refresh()
        self.wait_for_app_ready()
        if "#/login" not in self.current_url():
            self.open("login")

    def click_next(self) -> None:
        self.click(self.NEXT_BTN)

    def click_skip(self) -> None:
        self.click(self.SKIP_BTN)

    def click_back(self) -> None:
        self.click(self.BACK_BTN)

    def toggle_theme(self) -> None:
        self.click(self.THEME_BTN)

    def get_title(self) -> str:
        return self.find_visible(self.HEADING).text
