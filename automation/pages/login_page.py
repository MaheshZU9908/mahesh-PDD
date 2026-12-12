from selenium.webdriver.common.by import By
from automation.pages.base_page import BasePage


class LoginPage(BasePage):
    EMAIL_INPUT = (By.CSS_SELECTOR, "input[type='email']")
    PASSWORD_INPUT = (By.CSS_SELECTOR, "input[autocomplete='current-password']")
    EYE_TOGGLE = (By.CSS_SELECTOR, "button[aria-label='Show password'], button[aria-label='Hide password']")
    SUBMIT_BTN = (By.XPATH, "//button[@type='submit' and contains(., 'Sign In')]")
    DEMO_BTN = (By.XPATH, "//button[contains(., 'Demo: 1-Click Sign In')]")
    FORGOT_LINK = (By.XPATH, "//a[contains(., 'Forgot Password?')]")
    SIGNUP_LINK = (By.XPATH, "//a[contains(., 'Sign Up')]")
    BACK_TO_ONBOARDING = (By.CSS_SELECTOR, "button[aria-label='Back to onboarding']")
    SERVER_CFG_BTN = (By.CSS_SELECTOR, "button[aria-label='Configure Server URL']")
    SERVER_URL_INPUT = (By.CSS_SELECTOR, "input[type='url']")
    SERVER_SAVE_BTN = (By.XPATH, "//button[normalize-space()='Save']")
    THEME_BTN = (By.CSS_SELECTOR, "button[aria-label='Toggle dark or light mode']")
    WELCOME_HEADING = (By.XPATH, "//h2[contains(., 'Welcome Back')]")

    def open_signin(self) -> None:
        self.open("login")
        skip_btns = self.find_all((By.XPATH, "//button[normalize-space()='Skip']"))
        if skip_btns:
            self.click((By.XPATH, "//button[normalize-space()='Skip']"))
        self.find_visible(self.WELCOME_HEADING)

    def enter_credentials(self, email: str, password: str) -> None:
        self.type_text(self.EMAIL_INPUT, email)
        self.type_text(self.PASSWORD_INPUT, password)

    def submit(self) -> None:
        self.click(self.SUBMIT_BTN)

    def toggle_password_visibility(self) -> None:
        self.click(self.EYE_TOGGLE)

    def open_server_config(self) -> None:
        if not self.find_all(self.SERVER_URL_INPUT):
            self.click(self.SERVER_CFG_BTN)

    def save_server_url(self, url: str) -> None:
        if not self.find_all(self.SERVER_URL_INPUT):
            self.open_server_config()
        self.type_text(self.SERVER_URL_INPUT, url)
        self.click(self.SERVER_SAVE_BTN)
