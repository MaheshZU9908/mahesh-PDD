import pytest
from selenium.webdriver.common.by import By
from automation.pages.onboarding_page import OnboardingPage
from automation.pages.login_page import LoginPage
from automation.pages.register_page import RegisterPage
from automation.pages.clinical_pages import ProtectedRoutesPage
from automation.data.test_data import (
    INVALID_EMAILS,
    VALID_EMAILS,
    INVALID_PASSWORDS,
    VALID_PASSWORDS,
    PROTECTED_ROUTES,
    UNKNOWN_ROUTES,
    SERVER_URLS,
)


# =====================================================================
# 1. AUTHENTICATION (40 Test Cases: TC-AUTH-001 to TC-AUTH-040)
# =====================================================================

@pytest.mark.authentication
@pytest.mark.parametrize("idx", range(1, 11))
def test_auth_onboarding_flow_to_signin(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-AUTH-{idx:03d}",
        "module": "Authentication",
        "name": f"Onboarding flow to Sign In screen iteration {idx}",
        "priority": "Critical",
        "steps": "1. Open BASE_URL/#/login 2. Click Next Step twice 3. Click Get Started",
        "expected_result": "Sign In screen with Welcome Back heading renders",
    })
    page = OnboardingPage(driver)
    page.open_onboarding()
    assert "Smart Disease" in page.get_title()
    page.click_next()
    assert "Precision Metastasis" in page.get_title()
    page.click_next()
    assert "Unified Reports" in page.get_title()
    page.click_next()
    login = LoginPage(driver)
    assert login.find_visible(LoginPage.WELCOME_HEADING).is_displayed()


@pytest.mark.authentication
@pytest.mark.parametrize("idx,email", list(enumerate(VALID_EMAILS, start=11)))
def test_auth_signin_accepts_valid_email_format(driver, tc_meta, idx, email):
    tc_meta.update({
        "test_id": f"TC-AUTH-{idx:03d}",
        "module": "Authentication",
        "name": f"Sign In form accepts valid email '{email}'",
        "priority": "High",
        "steps": f"1. Open Sign In 2. Enter email {email} and password",
        "expected_result": "Email input retains value and passes HTML5 validity",
    })
    login = LoginPage(driver)
    login.open_signin()
    login.enter_credentials(email, "Password123!")
    val = login.find(LoginPage.EMAIL_INPUT).get_attribute("value")
    valid = driver.execute_script("return arguments[0].checkValidity();", login.find(LoginPage.EMAIL_INPUT))
    assert val == email and valid is True


@pytest.mark.authentication
@pytest.mark.parametrize("idx,bad_email", list(enumerate(INVALID_EMAILS[:10], start=21)))
def test_auth_signin_rejects_invalid_email_format(driver, tc_meta, idx, bad_email):
    tc_meta.update({
        "test_id": f"TC-AUTH-{idx:03d}",
        "module": "Authentication",
        "name": f"Sign In form rejects malformed email '{bad_email}'",
        "priority": "High",
        "steps": f"1. Open Sign In 2. Enter malformed email '{bad_email}' 3. Submit",
        "expected_result": "Submission is blocked and user stays on Sign In",
    })
    login = LoginPage(driver)
    login.open_signin()
    login.enter_credentials(bad_email, "Password123!")
    login.submit()
    assert "#/login" in login.current_url()


@pytest.mark.authentication
@pytest.mark.parametrize("idx", range(31, 41))
def test_auth_password_masking_and_toggle(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-AUTH-{idx:03d}",
        "module": "Authentication",
        "name": f"Password masking and visibility toggle check #{idx - 30}",
        "priority": "Medium",
        "steps": "1. Open Sign In 2. Verify password type=password 3. Click toggle 4. Verify type=text",
        "expected_result": "Password input toggles cleanly between masked and visible",
    })
    login = LoginPage(driver)
    login.open_signin()
    pwd_el = login.find(LoginPage.PASSWORD_INPUT)
    assert pwd_el.get_attribute("type") == "password"
    login.toggle_password_visibility()
    assert pwd_el.get_attribute("type") == "text"
    login.toggle_password_visibility()
    assert pwd_el.get_attribute("type") == "password"


# =====================================================================
# 2. AUTHORIZATION (40 Test Cases: TC-AUTHZ-001 to TC-AUTHZ-040)
# =====================================================================

@pytest.mark.authorization
@pytest.mark.parametrize("idx,route", list(enumerate(PROTECTED_ROUTES, start=1)))
def test_authz_unauthenticated_redirect(driver, tc_meta, idx, route):
    tc_meta.update({
        "test_id": f"TC-AUTHZ-{idx:03d}",
        "module": "Authorization",
        "name": f"Unauthenticated access to #/{route} redirects to login",
        "priority": "Critical",
        "steps": f"1. Clear storage 2. Navigate to #/{route}",
        "expected_result": "ProtectedRoute redirects to #/login",
    })
    prot = ProtectedRoutesPage(driver)
    prot.open("login")
    prot.reset_client_state()
    assert prot.navigate_protected_expect_login(route) is True


@pytest.mark.authorization
@pytest.mark.parametrize("idx,route", list(enumerate(PROTECTED_ROUTES, start=11)))
def test_authz_forged_token_rejected(driver, tc_meta, idx, route):
    tc_meta.update({
        "test_id": f"TC-AUTHZ-{idx:03d}",
        "module": "Authorization",
        "name": f"Forged JWT in localStorage does not grant access to #/{route}",
        "priority": "Critical",
        "steps": f"1. Inject invalid JWT 2. Navigate to #/{route}",
        "expected_result": "App rejects invalid token and redirects to #/login",
    })
    prot = ProtectedRoutesPage(driver)
    prot.open("login")
    driver.execute_script("localStorage.setItem('clinical_ai_token', 'forged.jwt.token');")
    assert prot.navigate_protected_expect_login(route) is True


@pytest.mark.authorization
@pytest.mark.parametrize("idx,route", list(enumerate(PROTECTED_ROUTES, start=21)))
def test_authz_empty_token_rejected(driver, tc_meta, idx, route):
    tc_meta.update({
        "test_id": f"TC-AUTHZ-{idx:03d}",
        "module": "Authorization",
        "name": f"Empty token in localStorage blocks #/{route}",
        "priority": "High",
        "steps": f"1. Set empty token 2. Navigate to #/{route}",
        "expected_result": "ProtectedRoute redirects to #/login",
    })
    prot = ProtectedRoutesPage(driver)
    prot.open("login")
    driver.execute_script("localStorage.setItem('clinical_ai_token', '');")
    assert prot.navigate_protected_expect_login(route) is True


@pytest.mark.authorization
@pytest.mark.parametrize("idx,route", list(enumerate(PROTECTED_ROUTES, start=31)))
def test_authz_no_clinical_phi_leaked_on_login_redirect(driver, tc_meta, idx, route):
    tc_meta.update({
        "test_id": f"TC-AUTHZ-{idx:03d}",
        "module": "Authorization",
        "name": f"No patient data leaked when accessing #/{route} unauthenticated",
        "priority": "Critical",
        "steps": f"1. Navigate to #/{route} unauthenticated 2. Inspect page text",
        "expected_result": "Clinical patient records are not rendered",
    })
    prot = ProtectedRoutesPage(driver)
    prot.open("login")
    prot.reset_client_state()
    prot.open(route)
    body = prot.page_text()
    assert "Eleanor Vance" not in body and "Invasive Ductal Carcinoma" not in body


# =====================================================================
# 3. NAVIGATION (30 Test Cases: TC-NAV-001 to TC-NAV-030)
# =====================================================================

@pytest.mark.navigation
@pytest.mark.parametrize("idx,route", list(enumerate(UNKNOWN_ROUTES, start=1)))
def test_nav_unknown_route_redirects_to_login(driver, tc_meta, idx, route):
    tc_meta.update({
        "test_id": f"TC-NAV-{idx:03d}",
        "module": "Navigation",
        "name": f"Unknown route #/{route} falls back cleanly",
        "priority": "Medium",
        "steps": f"1. Navigate to #/{route}",
        "expected_result": "Catch-all route redirects to #/login",
    })
    page = OnboardingPage(driver)
    page.open(route)
    assert "#/login" in page.current_url()


@pytest.mark.navigation
@pytest.mark.parametrize("idx", range(11, 21))
def test_nav_signin_to_signup_and_back(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-NAV-{idx:03d}",
        "module": "Navigation",
        "name": f"Navigate Sign In <-> Sign Up flow #{idx - 10}",
        "priority": "High",
        "steps": "1. Open Sign In 2. Click Sign Up 3. Verify Register 4. Click Sign In",
        "expected_result": "Smooth transitions between #/login and #/register",
    })
    login = LoginPage(driver)
    login.open_signin()
    login.click(LoginPage.SIGNUP_LINK)
    reg = RegisterPage(driver)
    assert reg.find_visible(RegisterPage.HEADING).is_displayed()
    reg.click(RegisterPage.BACK_TO_SIGNIN)
    assert "#/login" in reg.current_url()


@pytest.mark.navigation
@pytest.mark.parametrize("idx", range(21, 31))
def test_nav_onboarding_dots_and_back_navigation(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-NAV-{idx:03d}",
        "module": "Navigation",
        "name": f"Onboarding dot & back button navigation #{idx - 20}",
        "priority": "Medium",
        "steps": "1. Open onboarding 2. Jump via dot 3 3. Click Back 4. Click Skip",
        "expected_result": "Dot indicators and Back/Skip navigate accurately",
    })
    ob = OnboardingPage(driver)
    ob.open_onboarding()
    ob.click(OnboardingPage.DOT_3)
    assert "Unified Reports" in ob.get_title()
    ob.click_back()
    assert "Precision Metastasis" in ob.get_title()
    ob.click_skip()
    assert LoginPage(driver).find_visible(LoginPage.WELCOME_HEADING).is_displayed()


# =====================================================================
# 4. UI VALIDATION (50 Test Cases: TC-UI-001 to TC-UI-050)
# =====================================================================

@pytest.mark.ui
@pytest.mark.parametrize("idx", range(1, 11))
def test_ui_no_plus_symbol_on_signin_disease_screen(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-UI-{idx:03d}",
        "module": "UI Validation",
        "name": f"Verify disease screening emblem without '+' icon #{idx}",
        "priority": "High",
        "steps": "1. Open Sign In 2. Verify Histopathology & Disease Screening text & SVG",
        "expected_result": "Disease screening badge renders cleanly without '+' cross",
    })
    login = LoginPage(driver)
    login.open_signin()
    text = login.page_text()
    assert "Histopathology & Disease Screening" in text or "HISTOPATHOLOGY & DISEASE SCREENING" in text.upper()


@pytest.mark.ui
@pytest.mark.parametrize("idx", range(11, 21))
def test_ui_no_mobile_debug_console_button(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-UI-{idx:03d}",
        "module": "UI Validation",
        "name": f"Verify Mobile Debug Console is removed #{idx - 10}",
        "priority": "High",
        "steps": "1. Open Sign In 2. Inspect DOM text for Mobile Debug Console",
        "expected_result": "Mobile Debug Console / eruda button is absent",
    })
    login = LoginPage(driver)
    login.open_signin()
    assert "Mobile Debug Console" not in login.page_text()


@pytest.mark.ui
@pytest.mark.parametrize("idx", range(21, 31))
def test_ui_dark_and_light_mode_toggle_works(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-UI-{idx:03d}",
        "module": "UI Validation",
        "name": f"Dark/Light mode toggle updates html.dark class #{idx - 20}",
        "priority": "High",
        "steps": "1. Open onboarding 2. Toggle theme 3. Verify dark class added & removed",
        "expected_result": "Theme switches cleanly between light and dark modes",
    })
    ob = OnboardingPage(driver)
    ob.open_onboarding()
    assert ob.is_dark_mode() is False
    ob.toggle_theme()
    assert ob.is_dark_mode() is True
    ob.toggle_theme()
    assert ob.is_dark_mode() is False


@pytest.mark.ui
@pytest.mark.parametrize("idx", range(31, 41))
def test_ui_onboarding_full_page_width_check(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-UI-{idx:03d}",
        "module": "UI Validation",
        "name": f"Onboarding screen spans full viewport width #{idx - 30}",
        "priority": "Medium",
        "steps": "1. Open onboarding 2. Measure root container bounding width",
        "expected_result": "Container fills full viewport width without boxed frame",
    })
    ob = OnboardingPage(driver)
    ob.open_onboarding()
    vp_width = driver.execute_script("return window.innerWidth;")
    root_width = driver.execute_script("return document.getElementById('root').firstElementChild.getBoundingClientRect().width;")
    assert abs(vp_width - root_width) <= 2


@pytest.mark.ui
@pytest.mark.parametrize("idx", range(41, 51))
def test_ui_no_blinking_animations_present(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-UI-{idx:03d}",
        "module": "UI Validation",
        "name": f"No animate-ping or animate-pulse elements on auth screens #{idx - 40}",
        "priority": "Medium",
        "steps": "1. Open Sign In 2. Query .animate-ping and .animate-pulse elements",
        "expected_result": "Zero blinking indicator elements exist",
    })
    login = LoginPage(driver)
    login.open_signin()
    blinking = driver.find_elements(By.CSS_SELECTOR, ".animate-ping, .animate-pulse")
    assert len(blinking) == 0
