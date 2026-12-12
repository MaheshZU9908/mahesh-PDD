from selenium.webdriver.common.by import By
from automation.pages.base_page import BasePage


class RegisterPage(BasePage):
    BACK_TO_SIGNIN = (By.XPATH, "//a[contains(., 'Sign In') and @href='#/login']")
    NAME_INPUT = (By.CSS_SELECTOR, "input[name='name']")
    EMAIL_INPUT = (By.CSS_SELECTOR, "input[name='email']")
    SPEC_INPUT = (By.CSS_SELECTOR, "input[name='specialization']")
    QUAL_INPUT = (By.CSS_SELECTOR, "input[name='qualification']")
    HOSPITAL_INPUT = (By.CSS_SELECTOR, "input[name='hospital']")
    PHONE_INPUT = (By.CSS_SELECTOR, "input[name='phone']")
    LICENSE_INPUT = (By.CSS_SELECTOR, "input[name='professionalId']")
    PASSWORD_INPUT = (By.CSS_SELECTOR, "input[name='password']")
    CONFIRM_PASSWORD_INPUT = (By.CSS_SELECTOR, "input[name='confirmPassword']")
    SUBMIT_BTN = (By.XPATH, "//button[@type='submit' and contains(., 'Sign Up')]")
    THEME_BTN = (By.CSS_SELECTOR, "button[aria-label='Toggle theme']")
    HEADING = (By.XPATH, "//h2[contains(., 'Create Account')]")

    def open_register(self) -> None:
        self.open("register")
        self.find_visible(self.HEADING)

    def fill_registration(
        self,
        name: str,
        email: str,
        password: str,
        confirm_password: str,
        specialization: str = "Histopathology",
        qualification: str = "MD, FRCPath",
        hospital: str = "Metro Medical Center",
        phone: str = "+1 555-0199",
        license_id: str = "MD-10023",
    ) -> None:
        self.type_text(self.NAME_INPUT, name)
        self.type_text(self.EMAIL_INPUT, email)
        self.type_text(self.SPEC_INPUT, specialization)
        self.type_text(self.QUAL_INPUT, qualification)
        self.type_text(self.HOSPITAL_INPUT, hospital)
        self.type_text(self.PHONE_INPUT, phone)
        self.type_text(self.LICENSE_INPUT, license_id)
        self.type_text(self.PASSWORD_INPUT, password)
        self.type_text(self.CONFIRM_PASSWORD_INPUT, confirm_password)

    def submit(self) -> None:
        btn = self.find_visible(self.SUBMIT_BTN)
        self.driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", btn)
        try:
            btn.click()
        except Exception:
            btn.submit()
