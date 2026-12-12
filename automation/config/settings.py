import os
from urllib.parse import urlparse


def _validate_live_url(url: str) -> str:
    cleaned = (url or "").strip()
    if not cleaned:
        raise ValueError(
            "BASE_URL is required and must point to the LIVE GitHub Pages deployment "
            "(e.g. BASE_URL=https://MaheshZU9908.github.io/mahesh-PDD/)."
        )
    parsed = urlparse(cleaned)
    host = (parsed.hostname or "").lower()
    forbidden = {"localhost", "127.0.0.1", "0.0.0.0", "::1"}
    if host in forbidden or host.endswith(".local"):
        raise ValueError(
            f"Forbidden BASE_URL '{cleaned}': Selenium must ONLY run against the LIVE "
            "GitHub Pages deployment, never localhost or local development servers."
        )
    if parsed.scheme not in {"http", "https"}:
        raise ValueError(f"Invalid BASE_URL scheme in '{cleaned}'. Expected https://...")
    return cleaned.rstrip("/") + "/"


class Settings:
    BASE_URL: str = _validate_live_url(os.getenv("BASE_URL", ""))
    HEADLESS: bool = os.getenv("HEADLESS", "true").lower() in {"1", "true", "yes"}
    EXPLICIT_WAIT_SEC: int = int(os.getenv("EXPLICIT_WAIT_SEC", "15"))
    PAGE_LOAD_TIMEOUT_SEC: int = int(os.getenv("PAGE_LOAD_TIMEOUT_SEC", "30"))
    RETRY_COUNT: int = int(os.getenv("RETRY_COUNT", "2"))
    MIN_PASS_RATE: float = float(os.getenv("MIN_PASS_RATE", "95.0"))
    MAX_CRITICAL_FAIL_PCT: float = float(os.getenv("MAX_CRITICAL_FAIL_PCT", "5.0"))

    AUTOMATION_DIR: str = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    REPO_ROOT: str = os.path.dirname(AUTOMATION_DIR)
    TEST_RESULTS_DIR: str = os.path.join(REPO_ROOT, "Test Results")
    SCREENSHOTS_DIR: str = os.path.join(TEST_RESULTS_DIR, "Screenshots")
    LOGS_DIR: str = os.path.join(TEST_RESULTS_DIR, "Logs")
    EXCEL_DIR: str = os.path.join(TEST_RESULTS_DIR, "Excel")
    HTML_DIR: str = os.path.join(TEST_RESULTS_DIR, "HTML")
    JSON_DIR: str = os.path.join(TEST_RESULTS_DIR, "JSON")
    SUMMARY_DIR: str = os.path.join(TEST_RESULTS_DIR, "Summary")
    HISTORY_FILE: str = os.path.join(AUTOMATION_DIR, "reports", "execution-history.json")
