import json
import os
import sys
from automation.config.settings import Settings
from automation.utils.logger import get_logger

logger = get_logger("gate_check")


def main() -> int:
    results_path = os.path.join(Settings.JSON_DIR, "execution-results.json")
    if not os.path.exists(results_path):
        logger.error("execution-results.json missing; failing gate.")
        return 1

    with open(results_path, "r", encoding="utf-8") as f:
        payload = json.load(f)

    summary = payload.get("summary", {})
    dep_status = summary.get("deployment_status", "FAIL")
    pass_pct = float(summary.get("pass_percentage", 0.0))
    crit_fail_pct = float(summary.get("critical_fail_percentage", 100.0))

    if dep_status != "PASS":
        logger.error(f"GATE FAILED: deployment_status={dep_status}")
        return 1

    if pass_pct < Settings.MIN_PASS_RATE or crit_fail_pct > Settings.MAX_CRITICAL_FAIL_PCT:
        logger.error(
            f"GATE FAILED: pass_percentage={pass_pct}% (min {Settings.MIN_PASS_RATE}%), "
            f"critical_fail_percentage={crit_fail_pct}% (max {Settings.MAX_CRITICAL_FAIL_PCT}%)"
        )
        return 1

    logger.info(
        f"GATE PASSED: pass_percentage={pass_pct}%, critical_fail_percentage={crit_fail_pct}%"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
