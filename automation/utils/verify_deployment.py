import os
import re
import sys
import json
from urllib.parse import urljoin
import requests
from automation.config.settings import Settings
from automation.utils.logger import get_logger

logger = get_logger("deployment_verifier")


def verify_live_deployment() -> dict:
    base_url = Settings.BASE_URL
    diagnostics = {
        "base_url": base_url,
        "http_status": None,
        "root_present": False,
        "css_assets": [],
        "js_assets": [],
        "passed": False,
        "errors": [],
    }

    try:
        resp = requests.get(base_url, timeout=20, allow_redirects=True)
        diagnostics["http_status"] = resp.status_code
        if resp.status_code != 200:
            diagnostics["errors"].append(f"Expected HTTP 200 from {base_url}, got {resp.status_code}")
            return diagnostics

        html = resp.text
        if "There isn't a GitHub Pages site here" in html:
            diagnostics["errors"].append("GitHub Pages returned 404 site-not-found page.")
            return diagnostics

        diagnostics["root_present"] = 'id="root"' in html or "id='root'" in html
        if not diagnostics["root_present"]:
            diagnostics["errors"].append("Missing <div id='root'> mount container in HTML.")

        css_links = re.findall(r'<link[^>]+href=["\']([^"\']+\.css[^"\']*)["\']', html, flags=re.I)
        js_srcs = re.findall(r'<script[^>]+src=["\']([^"\']+\.js[^"\']*)["\']', html, flags=re.I)

        if not css_links:
            diagnostics["errors"].append("No CSS bundle <link> found in deployed index.html.")
        if not js_srcs:
            diagnostics["errors"].append("No JS module <script> found in deployed index.html.")

        for href in css_links:
            asset_url = urljoin(base_url, href)
            r = requests.get(asset_url, timeout=15)
            diagnostics["css_assets"].append({"url": asset_url, "status": r.status_code, "bytes": len(r.content)})
            if r.status_code != 200 or len(r.content) == 0:
                diagnostics["errors"].append(f"CSS asset failed: {asset_url} (status={r.status_code})")

        for src in js_srcs:
            asset_url = urljoin(base_url, src)
            r = requests.get(asset_url, timeout=15)
            diagnostics["js_assets"].append({"url": asset_url, "status": r.status_code, "bytes": len(r.content)})
            if r.status_code != 200 or len(r.content) == 0:
                diagnostics["errors"].append(f"JS asset failed: {asset_url} (status={r.status_code})")

        diagnostics["passed"] = len(diagnostics["errors"]) == 0
    except Exception as exc:
        diagnostics["errors"].append(f"Deployment check exception: {exc}")

    return diagnostics


if __name__ == "__main__":
    result = verify_live_deployment()
    os.makedirs(Settings.JSON_DIR, exist_ok=True)
    diag_path = os.path.join(Settings.JSON_DIR, "deployment-verification.json")
    with open(diag_path, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)

    if result["passed"]:
        logger.info(f"Deployment verification PASSED for {result['base_url']} (CSS={len(result['css_assets'])}, JS={len(result['js_assets'])})")
        sys.exit(0)
    else:
        logger.error(f"Deployment verification FAILED: {result['errors']}")
        sys.exit(1)
