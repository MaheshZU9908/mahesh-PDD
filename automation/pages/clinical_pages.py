from selenium.webdriver.common.by import By
from automation.pages.base_page import BasePage


class ProtectedRoutesPage(BasePage):
    """Handles navigation verification for protected clinical routes."""

    PROTECTED_ROUTES = [
        "dashboard",
        "patients",
        "patients/sample-id",
        "predictions/new",
        "predictions",
        "predictions/sample-id",
        "reports",
        "reports/sample-id",
        "profile",
        "settings",
    ]

    def navigate_protected_expect_login(self, route: str) -> bool:
        self.open(route)
        return "#/login" in self.current_url() or len(
            self.find_all((By.XPATH, "//button[normalize-space()='Skip'] | //h2[contains(., 'Welcome Back')]"))
        ) > 0
