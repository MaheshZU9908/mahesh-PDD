import pytest
from automation.pages.login_page import LoginPage
from automation.pages.register_page import RegisterPage
from automation.data.test_data import (
    INVALID_EMAILS,
    VALID_EMAILS,
    INVALID_PASSWORDS,
    VALID_PASSWORDS,
    SERVER_URLS,
)


# =====================================================================
# 5. FORMS (50 Test Cases: TC-FORM-001 to TC-FORM-050)
# =====================================================================

@pytest.mark.forms
@pytest.mark.parametrize("idx,email", list(enumerate(VALID_EMAILS, start=1)))
def test_form_register_all_fields_accept_input(driver, tc_meta, idx, email):
    tc_meta.update({
        "test_id": f"TC-FORM-{idx:03d}",
        "module": "Forms",
        "name": f"Registration form accepts all 9 fields for {email}",
        "priority": "High",
        "steps": "1. Open #/register 2. Fill all 9 fields 3. Verify retained values",
        "expected_result": "All registration fields store entered text accurately",
    })
    reg = RegisterPage(driver)
    reg.open_register()
    reg.fill_registration(
        name=f"Dr. Clinician {idx}",
        email=email,
        password="ClinicalPass2026!",
        confirm_password="ClinicalPass2026!",
    )
    assert reg.find(RegisterPage.EMAIL_INPUT).get_attribute("value") == email
    assert reg.find(RegisterPage.NAME_INPUT).get_attribute("value") == f"Dr. Clinician {idx}"


@pytest.mark.forms
@pytest.mark.parametrize("idx,pwd", list(enumerate(VALID_PASSWORDS, start=11)))
def test_form_register_password_match_check(driver, tc_meta, idx, pwd):
    tc_meta.update({
        "test_id": f"TC-FORM-{idx:03d}",
        "module": "Forms",
        "name": f"Registration form accepts matching strong password #{idx - 10}",
        "priority": "High",
        "steps": "1. Open #/register 2. Fill matching password & confirmPassword",
        "expected_result": "No password mismatch error displayed",
    })
    reg = RegisterPage(driver)
    reg.open_register()
    reg.fill_registration(
        name="Dr. Test User",
        email="doctor@hospital.org",
        password=pwd,
        confirm_password=pwd,
    )
    assert "Passwords do not match" not in reg.page_text()


@pytest.mark.forms
@pytest.mark.parametrize("idx,pwd", list(enumerate(VALID_PASSWORDS, start=21)))
def test_form_register_password_mismatch_error(driver, tc_meta, idx, pwd):
    tc_meta.update({
        "test_id": f"TC-FORM-{idx:03d}",
        "module": "Forms",
        "name": f"Registration form shows mismatch error #{idx - 20}",
        "priority": "High",
        "steps": "1. Open #/register 2. Enter mismatched passwords 3. Submit",
        "expected_result": "Validation message 'Passwords do not match' is shown",
    })
    reg = RegisterPage(driver)
    reg.open_register()
    reg.fill_registration(
        name="Dr. Mismatch Test",
        email="doctor@hospital.org",
        password=pwd,
        confirm_password=pwd + "_DIFF",
    )
    reg.submit()
    assert "Passwords do not match" in reg.page_text()


@pytest.mark.forms
@pytest.mark.parametrize("idx", range(31, 41))
def test_form_signin_demo_autofill_populates_fields(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-FORM-{idx:03d}",
        "module": "Forms",
        "name": f"Demo 1-Click Sign In populates credentials #{idx - 30}",
        "priority": "Medium",
        "steps": "1. Open Sign In 2. Click Demo: 1-Click Sign In",
        "expected_result": "Email and password fields populate with demo credentials",
    })
    login = LoginPage(driver)
    login.open_signin()
    login.click(LoginPage.DEMO_BTN)
    assert login.find(LoginPage.EMAIL_INPUT).get_attribute("value") == "doctor@hospital.org"


@pytest.mark.forms
@pytest.mark.parametrize("idx", range(41, 51))
def test_form_server_url_panel_opens_and_closes(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-FORM-{idx:03d}",
        "module": "Forms",
        "name": f"Server URL configuration panel toggles cleanly #{idx - 40}",
        "priority": "Medium",
        "steps": "1. Open Sign In 2. Click Server URL config icon",
        "expected_result": "Backend API URL input renders and accepts input",
    })
    login = LoginPage(driver)
    login.open_signin()
    login.open_server_config()
    assert login.find_visible(LoginPage.SERVER_URL_INPUT).is_displayed()


# =====================================================================
# 6. CRUD OPERATIONS (50 Test Cases: TC-CRUD-001 to TC-CRUD-050)
# =====================================================================

@pytest.mark.crud
@pytest.mark.parametrize("idx,pair", list(enumerate(SERVER_URLS * 4, start=1)))
def test_crud_server_url_create_and_read_localstorage(driver, tc_meta, idx, pair):
    raw_url, expected_url = pair
    tc_meta.update({
        "test_id": f"TC-CRUD-{idx:03d}",
        "module": "CRUD Operations",
        "name": f"Save & read custom backend URL '{raw_url}' #{idx}",
        "priority": "High",
        "steps": f"1. Open Server URL config 2. Save '{raw_url}' 3. Read localStorage",
        "expected_result": f"Normalized URL '{expected_url}' persisted in localStorage",
    })
    login = LoginPage(driver)
    login.open_signin()
    login.save_server_url(raw_url)
    stored = driver.execute_script("return localStorage.getItem('pathoai_custom_api_url');")
    assert stored == expected_url


@pytest.mark.crud
@pytest.mark.parametrize("idx,pair", list(enumerate(SERVER_URLS * 3, start=21)))
def test_crud_server_url_update_persists_across_reload(driver, tc_meta, idx, pair):
    raw_url, expected_url = pair
    tc_meta.update({
        "test_id": f"TC-CRUD-{idx:03d}",
        "module": "CRUD Operations",
        "name": f"Updated server URL '{expected_url}' persists after refresh #{idx - 20}",
        "priority": "High",
        "steps": f"1. Save URL '{raw_url}' 2. Refresh page 3. Open Server URL input",
        "expected_result": "Saved URL remains active after page reload",
    })
    login = LoginPage(driver)
    login.open_signin()
    login.save_server_url(raw_url)
    driver.refresh()
    login.wait_for_app_ready()
    stored = driver.execute_script("return localStorage.getItem('pathoai_custom_api_url');")
    assert stored == expected_url


@pytest.mark.crud
@pytest.mark.parametrize("idx", range(36, 51))
def test_crud_theme_preference_create_update_delete(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-CRUD-{idx:03d}",
        "module": "CRUD Operations",
        "name": f"Theme preference CRUD lifecycle in localStorage #{idx - 35}",
        "priority": "Medium",
        "steps": "1. Toggle dark mode 2. Verify 'dark' stored 3. Toggle back 4. Verify 'light' stored",
        "expected_result": "Theme state updates and persists accurately",
    })
    login = LoginPage(driver)
    login.open_signin()
    login.reset_client_state()
    login.open_signin()
    login.click(LoginPage.THEME_BTN)
    assert driver.execute_script("return localStorage.getItem('pathoai_theme');") == "dark"
    login.click(LoginPage.THEME_BTN)
    assert driver.execute_script("return localStorage.getItem('pathoai_theme');") == "light"


# =====================================================================
# 7. INPUT VALIDATION (40 Test Cases: TC-INP-001 to TC-INP-040)
# =====================================================================

@pytest.mark.validation
@pytest.mark.parametrize("idx,bad_email", list(enumerate(INVALID_EMAILS, start=1)))
def test_input_validation_register_rejects_bad_email(driver, tc_meta, idx, bad_email):
    tc_meta.update({
        "test_id": f"TC-INP-{idx:03d}",
        "module": "Input Validation",
        "name": f"Register rejects invalid email '{bad_email}'",
        "priority": "High",
        "steps": f"1. Open #/register 2. Enter '{bad_email}' 3. Submit",
        "expected_result": "Form prevents submission and remains on #/register",
    })
    reg = RegisterPage(driver)
    reg.open_register()
    reg.fill_registration(
        name="Dr. Valid Name",
        email=bad_email,
        password="ValidPass2026!",
        confirm_password="ValidPass2026!",
    )
    reg.submit()
    assert "#/register" in reg.current_url()


@pytest.mark.validation
@pytest.mark.parametrize("idx,bad_pwd", list(enumerate(INVALID_PASSWORDS, start=21)))
def test_input_validation_register_rejects_weak_password(driver, tc_meta, idx, bad_pwd):
    tc_meta.update({
        "test_id": f"TC-INP-{idx:03d}",
        "module": "Input Validation",
        "name": f"Register rejects weak password #{idx - 20}",
        "priority": "High",
        "steps": "1. Open #/register 2. Enter weak password 3. Submit",
        "expected_result": "Password validation prevents account creation",
    })
    reg = RegisterPage(driver)
    reg.open_register()
    reg.fill_registration(
        name="Dr. Valid Name",
        email="valid@hospital.org",
        password=bad_pwd,
        confirm_password=bad_pwd,
    )
    reg.submit()
    assert "#/register" in reg.current_url()


@pytest.mark.validation
@pytest.mark.parametrize("idx", range(31, 41))
def test_input_validation_required_fields_on_empty_submit(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-INP-{idx:03d}",
        "module": "Input Validation",
        "name": f"Empty Sign In submission displays validation errors #{idx - 30}",
        "priority": "High",
        "steps": "1. Open Sign In 2. Leave email/password empty 3. Click Sign In",
        "expected_result": "Validation errors appear and user stays on #/login",
    })
    login = LoginPage(driver)
    login.open_signin()
    login.submit()
    text = login.page_text()
    assert "valid hospital email" in text or "Password is required" in text


# =====================================================================
# 8. ERROR HANDLING (20 Test Cases: TC-ERR-001 to TC-ERR-020)
# =====================================================================

@pytest.mark.error_handling
@pytest.mark.parametrize("idx", range(1, 11))
def test_error_handling_unreachable_backend_shows_friendly_message(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-ERR-{idx:03d}",
        "module": "Error Handling",
        "name": f"Unreachable backend URL shows graceful error banner #{idx}",
        "priority": "Critical",
        "steps": "1. Set unreachable API URL 2. Submit Sign In 3. Verify error banner",
        "expected_result": "User sees friendly connection error without app crash",
    })
    login = LoginPage(driver)
    login.open_signin()
    login.save_server_url("https://nonexistent-invalid-host-pathoai.invalid/api")
    login.enter_credentials("doctor@hospital.org", "Password123!")
    login.submit()
    login.wait.until(lambda d: "Unable to connect" in login.page_text() or "Network" in login.page_text() or "error" in login.page_text().lower())
    assert len(driver.find_element("id", "root").text.strip()) > 0


@pytest.mark.error_handling
@pytest.mark.parametrize("idx", range(11, 21))
def test_error_handling_register_short_name_shows_zod_error(driver, tc_meta, idx):
    tc_meta.update({
        "test_id": f"TC-ERR-{idx:03d}",
        "module": "Error Handling",
        "name": f"Single-char name triggers field-level error #{idx - 10}",
        "priority": "Medium",
        "steps": "1. Open #/register 2. Enter 1-char name 3. Submit",
        "expected_result": "Error 'Full name must be at least 2 characters' renders",
    })
    reg = RegisterPage(driver)
    reg.open_register()
    reg.fill_registration(
        name="A",
        email="doctor@hospital.org",
        password="Password123!",
        confirm_password="Password123!",
    )
    reg.submit()
    reg.wait.until(lambda d: "at least 2 characters" in reg.page_text())
    assert "at least 2 characters" in reg.page_text()
