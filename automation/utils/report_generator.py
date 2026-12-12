import glob
import html
import json
import os
from collections import defaultdict
from datetime import datetime, timezone
from automation.config.settings import Settings
from automation.utils.excel_generator import generate_excel_reports
from automation.utils.logger import get_logger

logger = get_logger("report_generator")


def load_worker_results() -> list[dict]:
    results = []
    pattern = os.path.join(Settings.JSON_DIR, "worker_*.jsonl")
    for path in sorted(glob.glob(pattern)):
        with open(path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line:
                    results.append(json.loads(line))
    results.sort(key=lambda r: r.get("test_id", ""))
    return results


def compute_summary(results: list[dict]) -> dict:
    total = len(results)
    passed = sum(1 for r in results if r["status"] == "PASSED")
    failed = sum(1 for r in results if r["status"] == "FAILED")
    skipped = sum(1 for r in results if r["status"] == "SKIPPED")
    executed = passed + failed
    pass_pct = round((passed / total) * 100, 2) if total > 0 else 0.0
    total_duration_s = round(sum(r.get("duration_ms", 0) for r in results) / 1000.0, 2)

    modules = defaultdict(lambda: {"total": 0, "passed": 0, "failed": 0, "skipped": 0, "duration_ms": 0.0})
    for r in results:
        m = modules[r["module"]]
        m["total"] += 1
        m["duration_ms"] += r.get("duration_ms", 0)
        if r["status"] == "PASSED":
            m["passed"] += 1
        elif r["status"] == "FAILED":
            m["failed"] += 1
        else:
            m["skipped"] += 1

    module_metrics = {}
    for mod, m in modules.items():
        rate = round((m["passed"] / m["total"]) * 100, 2) if m["total"] > 0 else 0.0
        avg_ms = round(m["duration_ms"] / m["total"], 2) if m["total"] > 0 else 0.0
        module_metrics[mod] = {
            "total": m["total"],
            "passed": m["passed"],
            "failed": m["failed"],
            "skipped": m["skipped"],
            "pass_rate": rate,
            "avg_duration_ms": avg_ms,
        }

    critical_total = sum(1 for r in results if r.get("priority") == "Critical")
    critical_failed = sum(1 for r in results if r.get("priority") == "Critical" and r["status"] == "FAILED")
    critical_fail_pct = round((critical_failed / critical_total) * 100, 2) if critical_total > 0 else 0.0

    return {
        "base_url": Settings.BASE_URL,
        "execution_date": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
        "build_status": os.getenv("BUILD_STATUS", "PASS"),
        "deployment_status": os.getenv("DEPLOYMENT_STATUS", "PASS"),
        "total": total,
        "executed": executed,
        "passed": passed,
        "failed": failed,
        "skipped": skipped,
        "pass_percentage": pass_pct,
        "critical_total": critical_total,
        "critical_failed": critical_failed,
        "critical_fail_percentage": critical_fail_pct,
        "duration_seconds": total_duration_s,
        "modules": module_metrics,
    }


def update_history(summary: dict) -> list[dict]:
    os.makedirs(os.path.dirname(Settings.HISTORY_FILE), exist_ok=True)
    history = []
    if os.path.exists(Settings.HISTORY_FILE):
        try:
            with open(Settings.HISTORY_FILE, "r", encoding="utf-8") as f:
                history = json.load(f)
        except Exception:
            history = []

    history.append({
        "date": summary["execution_date"],
        "total": summary["total"],
        "passed": summary["passed"],
        "failed": summary["failed"],
        "pass_percentage": summary["pass_percentage"],
        "duration_seconds": summary["duration_seconds"],
    })
    history = history[-30:]
    with open(Settings.HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(history, f, indent=2)
    return history


def generate_html_reports(results: list[dict], summary: dict, history: list[dict]) -> None:
    os.makedirs(Settings.HTML_DIR, exist_ok=True)

    rows_html = []
    for r in results:
        badge_cls = "pass" if r["status"] == "PASSED" else ("fail" if r["status"] == "FAILED" else "skip")
        rows_html.append(
            f"<tr class='{badge_cls}'>"
            f"<td>{html.escape(r['test_id'])}</td>"
            f"<td>{html.escape(r['module'])}</td>"
            f"<td>{html.escape(r['name'])}</td>"
            f"<td><span class='badge {badge_cls}'>{r['status']}</span></td>"
            f"<td>{r['priority']}</td>"
            f"<td>{r['duration_ms']} ms</td>"
            f"<td>{html.escape(r.get('failure_reason', '') or '-')}</td>"
            f"</tr>"
        )

    failures_html = []
    for r in results:
        if r["status"] == "FAILED":
            ss_link = os.path.basename(r.get("screenshot_path", ""))
            ss_tag = f"<a href='../Screenshots/{html.escape(ss_link)}'>{html.escape(ss_link)}</a>" if ss_link else "N/A"
            failures_html.append(
                f"<div class='fail-card'>"
                f"<h4>{html.escape(r['test_id'])} — {html.escape(r['name'])}</h4>"
                f"<p><strong>Reason:</strong> {html.escape(r.get('failure_reason', ''))}</p>"
                f"<p><strong>Screenshot:</strong> {ss_tag}</p>"
                f"<pre>{html.escape(r.get('stack_trace', '')[:1200])}</pre>"
                f"</div>"
            )

    trend_labels = json.dumps([h["date"][:16] for h in history])
    trend_rates = json.dumps([h["pass_percentage"] for h in history])

    exec_html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>PathoAI Live E2E Execution Report</title>
<style>
body{{font-family:Inter,system-ui,sans-serif;background:#f4f7f6;color:#0f172a;margin:0;padding:24px}}
.wrap{{max-width:1280px;margin:0 auto}}
.kpis{{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:18px 0}}
.kpi{{background:#fff;border:1px solid #d5e2dd;border-radius:14px;padding:16px}}
.kpi .lbl{{font-size:12px;color:#64748b;text-transform:uppercase;font-weight:700}}
.kpi .val{{font-size:28px;font-weight:800;margin-top:6px}}
table{{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #d5e2dd}}
th,td{{padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;text-align:left}}
th{{background:#0d8a74;color:#fff}}
.badge{{padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700}}
.badge.pass{{background:#dcfce7;color:#166534}}.badge.fail{{background:#fee2e2;color:#991b1b}}.badge.skip{{background:#fef9c3;color:#854d0e}}
.fail-card{{background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:14px;margin:10px 0}}
pre{{background:#0f172a;color:#e2e8f0;padding:10px;border-radius:8px;overflow:auto;font-size:11px}}
</style>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>
<div class="wrap">
<h1>PathoAI Live GitHub Pages E2E Execution Report</h1>
<p><strong>Target URL:</strong> <a href="{html.escape(summary['base_url'])}">{html.escape(summary['base_url'])}</a> | <strong>Date:</strong> {summary['execution_date']}</p>
<div class="kpis">
  <div class="kpi"><div class="lbl">Total Tests</div><div class="val">{summary['total']}</div></div>
  <div class="kpi"><div class="lbl">Passed</div><div class="val" style="color:#059669">{summary['passed']}</div></div>
  <div class="kpi"><div class="lbl">Failed</div><div class="val" style="color:#dc2626">{summary['failed']}</div></div>
  <div class="kpi"><div class="lbl">Skipped</div><div class="val" style="color:#d97706">{summary['skipped']}</div></div>
  <div class="kpi"><div class="lbl">Success Rate</div><div class="val">{summary['pass_percentage']}%</div></div>
  <div class="kpi"><div class="lbl">Duration</div><div class="val">{summary['duration_seconds']}s</div></div>
</div>
<div class="kpi" style="margin-bottom:18px"><h3>Historical Pass Rate Trend</h3><canvas id="trendChart" height="70"></canvas></div>
<h2>Failure Details ({summary['failed']})</h2>
{''.join(failures_html) if failures_html else '<p>All executed tests passed with zero failures.</p>'}
<h2>Executed Test Cases ({summary['total']})</h2>
<table><thead><tr><th>Test ID</th><th>Module</th><th>Test Name</th><th>Status</th><th>Priority</th><th>Time</th><th>Failure Reason</th></tr></thead>
<tbody>{''.join(rows_html)}</tbody></table>
</div>
<script>
new Chart(document.getElementById('trendChart'),{{type:'line',data:{{labels:{trend_labels},datasets:[{{label:'Pass %',data:{trend_rates},borderColor:'#0d8a74',tension:0.3}}]}},options:{{scales:{{y:{{min:0,max:100}}}}}}}});
</script>
</body></html>"""

    with open(os.path.join(Settings.HTML_DIR, "execution-report.html"), "w", encoding="utf-8") as f:
        f.write(exec_html)

    mod_rows = "".join(
        f"<tr><td>{html.escape(mod)}</td><td>{m['total']}</td><td>{m['passed']}</td><td>{m['failed']}</td><td>{m['pass_rate']}%</td><td>{m['avg_duration_ms']} ms</td></tr>"
        for mod, m in sorted(summary["modules"].items())
    )
    dash_html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><title>PathoAI QA Dashboard</title>
<style>body{{font-family:Inter,system-ui,sans-serif;background:#0b1218;color:#e2e8f0;padding:24px}}.wrap{{max-width:1100px;margin:0 auto}}.grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:16px 0}}.card{{background:#131f2a;border:1px solid #1e2e3b;border-radius:14px;padding:16px}}table{{width:100%;border-collapse:collapse;background:#131f2a;border-radius:12px;overflow:hidden}}th,td{{padding:10px;border-bottom:1px solid #1e2e3b;text-align:left;font-size:13px}}th{{background:#0d8a74;color:#fff}}</style>
</head><body><div class="wrap">
<h1>PathoAI QA Executive Dashboard</h1>
<p>Live URL: {html.escape(summary['base_url'])} | Pass Rate: <strong>{summary['pass_percentage']}%</strong></p>
<div class="grid">
  <div class="card"><div>Total</div><h2>{summary['total']}</h2></div>
  <div class="card"><div>Passed</div><h2 style="color:#34d399">{summary['passed']}</h2></div>
  <div class="card"><div>Failed</div><h2 style="color:#f87171">{summary['failed']}</h2></div>
  <div class="card"><div>Duration</div><h2>{summary['duration_seconds']}s</h2></div>
</div>
<h2>Module Breakdown</h2>
<table><thead><tr><th>Module</th><th>Total</th><th>Passed</th><th>Failed</th><th>Pass Rate</th><th>Avg Time</th></tr></thead>
<tbody>{mod_rows}</tbody></table>
<p style="margin-top:16px"><a href="./execution-report.html" style="color:#2dd4bf">Open Detailed Execution Report &rarr;</a></p>
</div></body></html>"""

    with open(os.path.join(Settings.HTML_DIR, "dashboard.html"), "w", encoding="utf-8") as f:
        f.write(dash_html)


def generate_markdown_summary(results: list[dict], summary: dict) -> str:
    sorted_mods = sorted(summary["modules"].items(), key=lambda kv: kv[1]["pass_rate"], reverse=True)
    top_passing = "\n".join(f"- {mod}: {m['pass_rate']}% ({m['passed']}/{m['total']})" for mod, m in sorted_mods[:5])
    failed_mods = [f"- {mod}: {m['failed']} failed ({m['pass_rate']}% pass)" for mod, m in sorted_mods if m["failed"] > 0]
    failed_tests = [r for r in results if r["status"] == "FAILED"]
    failed_list = "\n".join(
        f"- **{r['test_id']}** ({r['name']}): {r.get('failure_reason', 'Failed')}" for r in failed_tests[:25]
    ) or "- None"

    md = f"""# Live GitHub Pages E2E Execution Summary

**Deployment URL:** {summary['base_url']}
**Execution Date:** {summary['execution_date']}
**Build Status:** {summary['build_status']}
**Deployment Status:** {summary['deployment_status']}

| Metric | Value |
|---|---|
| Total Test Cases | {summary['total']} |
| Executed | {summary['executed']} |
| Passed | {summary['passed']} |
| Failed | {summary['failed']} |
| Skipped | {summary['skipped']} |
| Pass Percentage | {summary['pass_percentage']}% |
| Execution Duration | {summary['duration_seconds']}s |

### Top Failed Modules
{chr(10).join(failed_mods) if failed_mods else '- None (0 module failures)'}

### Failed Tests
{failed_list}

### Top Passing Modules
{top_passing}

### Artifacts Generated
- ✓ Excel Reports (`Automation_Test_Report.xlsx`, `Failed_Test_Cases.xlsx`, `Passed_Test_Cases.xlsx`, `Summary_Report.xlsx`)
- ✓ HTML Reports (`execution-report.html`, `dashboard.html`)
- ✓ Screenshots
- ✓ Logs
- ✓ JSON Results (`execution-results.json`)
"""
    os.makedirs(Settings.SUMMARY_DIR, exist_ok=True)
    with open(os.path.join(Settings.SUMMARY_DIR, "summary.md"), "w", encoding="utf-8") as f:
        f.write(md)
    return md


def main():
    os.makedirs(Settings.JSON_DIR, exist_ok=True)
    results = load_worker_results()
    summary = compute_summary(results)
    history = update_history(summary)

    with open(os.path.join(Settings.JSON_DIR, "execution-results.json"), "w", encoding="utf-8") as f:
        json.dump({"summary": summary, "results": results, "history": history}, f, indent=2)

    generate_excel_reports(results, summary)
    generate_html_reports(results, summary, history)
    generate_markdown_summary(results, summary)
    logger.info(
        f"Reports generated: total={summary['total']}, passed={summary['passed']}, "
        f"failed={summary['failed']}, pass_rate={summary['pass_percentage']}%"
    )


if __name__ == "__main__":
    main()
