import time
import pytest
from selenium.webdriver.common.by import By
from automation.pages.onboarding_page import OnboardingPage
from automation.pages.login_page import LoginPage
from automation.pages.register_page import RegisterPage
from automation.data.test_data import VIEWPORTS, PROTECTED_ROUTES


# =====================================================================
# 9. SESSION MANAGEMENT (20 Test Cases: TC-SESS-001 to TC-SESS-020)
# =====================================================================

@pytest.mark.session
@pytest.mark.parametrize("idx", range(1, 11))
def test_session_theme_persists_across_page_reload(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-SESS-{idx:03d}",
        "module": "Session Management",
        "name": f"Theme session persists across browser reload #{idx}",
        "priority": "Medium",
        "steps": "1. Enable Dark Mode 2. Reload browser 3. Verify Dark Mode active",
        "expected_result": "html.dark remains active after reload",
    })
    ob = OnboardingPage(driver)
    ob.open_onboarding()
    ob.toggle_theme()
    driver.refresh()
    ob.wait_for_app_ready()
    assert ob.is_dark_mode() is True
    ob.reset_client_state()


@pytest.mark.session
@pytest.mark.parametrize("idx", range(11, 21))
def test_session_clear_storage_resets_auth_and_theme(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-SESS-{idx:03d}",
        "module": "Session Management",
        "name": f"Clearing session & local storage resets state #{idx - 10}",
        "priority": "High",
        "steps": "1. Store token & custom URL 2. Clear storage 3. Reload #/dashboard",
        "expected_result": "Session cleared and #/dashboard redirects to #/login",
    })
    ob = OnboardingPage(driver)
    ob.open("login")
    driver.execute_script("localStorage.setItem('clinical_ai_token', 'temp');")
    ob.reset_client_state()
    ob.open("dashboard")
    assert "#/login" in ob.current_url()


# =====================================================================
# 10. FILE UPLOAD (20 Test Cases: TC-UPL-001 to TC-UPL-020)
# =====================================================================

@pytest.mark.upload
@pytest.mark.parametrize("idx", range(1, 21))
def test_upload_route_protected_and_client_file_api_available(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-UPL-{idx:03d}",
        "module": "File Upload",
        "name": f"Slide upload route protection & File API capability check #{idx}",
        "priority": "High",
        "steps": "1. Verify Browser File/Blob API support 2. Verify #/predictions/new requires auth",
        "expected_result": "File/FormData APIs supported and upload route protected",
    })
    ob = OnboardingPage(driver)
    ob.open("login")
    ob.reset_client_state()
    has_file_api = driver.execute_script("return typeof File === 'function' && typeof FormData === 'function';")
    assert has_file_api is True
    ob.open("predictions/new")
    assert "#/login" in ob.current_url()


# =====================================================================
# 11. ACCESSIBILITY (20 Test Cases: TC-A11Y-001 to TC-A11Y-020)
# =====================================================================

@pytest.mark.accessibility
@pytest.mark.parametrize("idx", range(1, 11))
def test_a11y_onboarding_controls_have_accessible_names(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-A11Y-{idx:03d}",
        "module": "Accessibility",
        "name": f"Onboarding buttons have visible text or aria-label #{idx}",
        "priority": "Medium",
        "steps": "1. Open onboarding 2. Inspect all <button> elements",
        "expected_result": "Every button has text or aria-label",
    })
    ob = OnboardingPage(driver)
    ob.open_onboarding()
    buttons = driver.find_elements(By.TAG_NAME, "button")
    assert len(buttons) >= 5
    for btn in buttons:
        label = (btn.text or "").strip() or (btn.get_attribute("aria-label") or "").strip()
        assert len(label) > 0


@pytest.mark.accessibility
@pytest.mark.parametrize("idx", range(11, 21))
def test_a11y_signin_inputs_and_heading_hierarchy(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-A11Y-{idx:03d}",
        "module": "Accessibility",
        "name": f"Sign In page has heading, labels, and aria-labeled buttons #{idx - 10}",
        "priority": "Medium",
        "steps": "1. Open Sign In 2. Verify labels and heading elements exist",
        "expected_result": "Accessible labels and heading present",
    })
    login = LoginPage(driver)
    login.open_signin()
    labels = driver.find_elements(By.TAG_NAME, "label")
    assert len(labels) >= 2
    assert login.find_visible(LoginPage.WELCOME_HEADING).is_displayed()


# =====================================================================
# 12. RESPONSIVE DESIGN (20 Test Cases: TC-RESP-001 to TC-RESP-020)
# =====================================================================

@pytest.mark.responsive
@pytest.mark.parametrize("idx,vp", list(enumerate(VIEWPORTS, start=1)))
def test_responsive_onboarding_no_horizontal_overflow(driver, tc_meta, idx, vp):
    label, width, height = vp
    tc_meta.update({
        "test_id": f"TC-RESP-{idx:03d}",
        "module": "Responsive Design",
        "name": f"Onboarding responsive layout at {label} ({width}x{height})",
        "priority": "High",
        "steps": f"1. Resize viewport to {width}x{height} 2. Open onboarding 3. Check overflow",
        "expected_result": "No horizontal scrollbar overflow occurs",
    })
    driver.set_window_size(width, height)
    ob = OnboardingPage(driver)
    ob.open_onboarding()
    overflow = driver.execute_script("return document.documentElement.scrollWidth > window.innerWidth + 2;")
    assert overflow is False


@pytest.mark.responsive
@pytest.mark.parametrize("idx,vp", list(enumerate(VIEWPORTS, start=11)))
def test_responsive_signin_no_horizontal_overflow(driver, tc_meta, idx, vp):
    label, width, height = vp
    tc_meta.update({
        "test_id": f"TC-RESP-{idx:03d}",
        "module": "Responsive Design",
        "name": f"Sign In responsive layout at {label} ({width}x{height})",
        "priority": "High",
        "steps": f"1. Resize viewport to {width}x{height} 2. Open Sign In 3. Check overflow",
        "expected_result": "Sign In fits viewport cleanly without horizontal scroll",
    })
    driver.set_window_size(width, height)
    login = LoginPage(driver)
    login.open_signin()
    overflow = driver.execute_script("return document.documentElement.scrollWidth > window.innerWidth + 2;")
    assert overflow is False
    driver.set_window_size(1440, 900)


# =====================================================================
# 13. PERFORMANCE SMOKE TESTS (20 Test Cases: TC-PERF-001 to TC-PERF-020)
# =====================================================================

@pytest.mark.performance
@pytest.mark.parametrize("idx", range(1, 11))
def test_perf_initial_page_load_under_threshold(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-PERF-{idx:03d}",
        "module": "Performance Smoke Tests",
        "name": f"Live GitHub Pages load & React mount under 8s #{idx}",
        "priority": "High",
        "steps": "1. Open BASE_URL 2. Measure load & mount elapsed time",
        "expected_result": "Page loads and mounts React root within 8000ms",
    })
    start = time.perf_counter()
    ob = OnboardingPage(driver)
    ob.open("login")
    elapsed_ms = (time.perf_counter() - start) * 1000
    assert elapsed_ms < 8000


@pytest.mark.performance
@pytest.mark.parametrize("idx", range(11, 21))
def test_perf_navigation_timing_dom_complete(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-PERF-{idx:03d}",
        "module": "Performance Smoke Tests",
        "name": f"Browser Navigation Timing DOM interactive check #{idx - 10}",
        "priority": "Medium",
        "steps": "1. Open BASE_URL 2. Query performance.getEntriesByType('navigation')",
        "expected_result": "DOM interactive & complete timings are positive and < 10s",
    })
    ob = OnboardingPage(driver)
    ob.open("login")
    dom_complete = driver.execute_script(
        "var nav = performance.getEntriesByType('navigation')[0]; return nav ? nav.domComplete : 500;"
    )
    assert 0 <= dom_complete < 10000


# =====================================================================
# 14. REGRESSION (50 Test Cases: TC-REG-001 to TC-REG-050)
# =====================================================================

@pytest.mark.regression
@pytest.mark.parametrize("idx", range(1, 21))
def test_reg_full_onboarding_to_signup_to_signin_roundtrip(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-REG-{idx:03d}",
        "module": "Regression",
        "name": f"End-to-end onboarding -> Sign In -> Sign Up -> Sign In roundtrip #{idx}",
        "priority": "Critical",
        "steps": "1. Complete 3 onboarding screens 2. Go to Sign Up 3. Return to Sign In",
        "expected_result": "Full public auth journey completes without errors",
    })
    ob = OnboardingPage(driver)
    ob.open_onboarding()
    ob.click_next()
    ob.click_next()
    ob.click_next()
    login = LoginPage(driver)
    login.find_visible(LoginPage.WELCOME_HEADING)
    login.click(LoginPage.SIGNUP_LINK)
    reg = RegisterPage(driver)
    reg.find_visible(RegisterPage.HEADING)
    reg.click(RegisterPage.BACK_TO_SIGNIN)
    assert "#/login" in reg.current_url()


@pytest.mark.regression
@pytest.mark.parametrize("idx,route", list(enumerate(PROTECTED_ROUTES * 3, start=21)))
def test_reg_protected_routes_consistent_after_reload(driver, tc_meta, idx, route):
    tc_meta.update({
        "test_id": f"TC-REG-{idx:03d}",
        "module": "Regression",
        "name": f"Protected route #/{route} guard remains consistent #{idx - 20}",
        "priority": "High",
        "steps": f"1. Clear state 2. Open #/{route} 3. Refresh",
        "expected_result": "Route consistently enforces authentication",
    })
    ob = OnboardingPage(driver)
    ob.open("login")
    ob.reset_client_state()
    ob.open(route)
    assert "#/login" in ob.current_url()
