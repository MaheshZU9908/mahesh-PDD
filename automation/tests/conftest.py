import json
import os
import time
import pytest
from automation.config.settings import Settings
from automation.drivers.chrome_driver import create_chrome_driver, get_browser_console_logs
from automation.utils.logger import get_logger
from automation.utils.screenshot import capture_screenshot

logger = get_logger("pytest_conftest")


@pytest.fixture(scope="session")
def driver():
    os.makedirs(Settings.JSON_DIR, exist_ok=True)
    os.makedirs(Settings.SCREENSHOTS_DIR, exist_ok=True)
    os.makedirs(Settings.LOGS_DIR, exist_ok=True)
    logger.info(f"Launching Headless Chrome against LIVE BASE_URL={Settings.BASE_URL}")
    drv = create_chrome_driver()
    yield drv
    try:
        drv.quit()
    except Exception:
        pass


@pytest.fixture
def tc_meta():
    """Mutable metadata dict populated by each test case for full reporting."""
    return {
        "test_id": "",
        "module": "General",
        "name": "",
        "priority": "Medium",
        "preconditions": "Live GitHub Pages deployment is reachable",
        "steps": "",
        "expected_result": "",
    }


def _append_worker_result(record: dict) -> None:
    os.makedirs(Settings.JSON_DIR, exist_ok=True)
    worker_id = os.getenv("PYTEST_XDIST_WORKER", f"pid_{os.getpid()}")
    path = os.path.join(Settings.JSON_DIR, f"worker_{worker_id}.jsonl")
    with open(path, "a", encoding="utf-8") as f:
        f.write(json.dumps(record) + "\n")


@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    rep = outcome.get_result()

    if rep.when != "call":
        return

    meta = item.funcargs.get("tc_meta", {}) if hasattr(item, "funcargs") else {}
    drv = item.funcargs.get("driver") if hasattr(item, "funcargs") else None

    status = "PASSED" if rep.passed else ("SKIPPED" if rep.skipped else "FAILED")
    screenshot_path = ""
    console_logs = []
    failure_reason = ""
    stack_trace = ""

    if rep.failed:
        failure_reason = str(rep.longrepr).splitlines()[-1] if rep.longrepr else "Assertion failed"
        stack_trace = str(rep.longrepr) if rep.longrepr else ""
        if drv is not None:
            test_id = meta.get("test_id") or item.name
            screenshot_path = capture_screenshot(drv, f"FAIL_{test_id}")
            console_logs = get_browser_console_logs(drv)
            logger.error(f"FAILED {test_id}: {failure_reason} | screenshot={screenshot_path}")

    record = {
        "test_id": meta.get("test_id") or item.name,
        "module": meta.get("module", "General"),
        "name": meta.get("name") or item.name,
        "priority": meta.get("priority", "Medium"),
        "preconditions": meta.get("preconditions", "Live deployment accessible"),
        "steps": meta.get("steps", "Execute browser assertion against BASE_URL"),
        "expected_result": meta.get("expected_result", "Expected UI/functional behavior holds"),
        "actual_result": "Passed as expected" if status == "PASSED" else failure_reason,
        "status": status,
        "duration_ms": round(rep.duration * 1000, 2),
        "failure_reason": failure_reason,
        "screenshot_path": screenshot_path,
        "console_logs": console_logs[-15:],
        "stack_trace": stack_trace[:2000],
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }
    _append_worker_result(record)
