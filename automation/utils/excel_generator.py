import os
from collections import defaultdict
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from automation.config.settings import Settings

HEADER_FILL = PatternFill(start_color="0F766E", end_color="0F766E", fill_type="solid")
HEADER_FONT = Font(bold=True, color="FFFFFF", size=11)
PASS_FILL = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid")
FAIL_FILL = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")
SKIP_FILL = PatternFill(start_color="FEF9C3", end_color="FEF9C3", fill_type="solid")


def _style_sheet(ws, headers):
    ws.append(headers)
    for cell in ws[1]:
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(horizontal="center", vertical="center")
    ws.freeze_panes = "A2"


def _auto_fit(ws):
    for col in ws.columns:
        max_len = 0
        col_letter = col[0].column_letter
        for cell in col:
            val = str(cell.value or "")
            max_len = max(max_len, len(val))
        ws.column_dimensions[col_letter].width = min(max(max_len + 4, 14), 55)


def _apply_status_fill(ws, status_col_idx: int):
    for row in ws.iter_rows(min_row=2):
        cell = row[status_col_idx - 1]
        val = str(cell.value or "").upper()
        if val == "PASSED":
            cell.fill = PASS_FILL
        elif val == "FAILED":
            cell.fill = FAIL_FILL
        elif val == "SKIPPED":
            cell.fill = SKIP_FILL


def generate_excel_reports(results: list[dict], summary: dict) -> None:
    os.makedirs(Settings.EXCEL_DIR, exist_ok=True)
    os.makedirs(os.path.join(Settings.AUTOMATION_DIR, "reports"), exist_ok=True)

    passed = [r for r in results if r["status"] == "PASSED"]
    failed = [r for r in results if r["status"] == "FAILED"]
    skipped = [r for r in results if r["status"] == "SKIPPED"]

    # 1. Automation_Test_Report.xlsx (6 required sheets)
    wb = Workbook()

    # Sheet 1: Executed Test Cases
    ws1 = wb.active
    ws1.title = "Executed Test Cases"
    _style_sheet(
        ws1,
        ["Test ID", "Module", "Test Name", "Status", "Execution Time (ms)", "Priority", "Preconditions", "Test Steps", "Expected Result", "Actual Result"],
    )
    for r in results:
        ws1.append([
            r["test_id"], r["module"], r["name"], r["status"],
            r["duration_ms"], r["priority"], r["preconditions"],
            r["steps"], r["expected_result"], r["actual_result"],
        ])
    _apply_status_fill(ws1, 4)
    _auto_fit(ws1)

    # Sheet 2: Passed Tests
    ws2 = wb.create_sheet("Passed Tests")
    _style_sheet(ws2, ["Test ID", "Module", "Test Name", "Status", "Execution Time (ms)", "Priority"])
    for r in passed:
        ws2.append([r["test_id"], r["module"], r["name"], r["status"], r["duration_ms"], r["priority"]])
    _apply_status_fill(ws2, 4)
    _auto_fit(ws2)

    # Sheet 3: Failed Tests
    ws3 = wb.create_sheet("Failed Tests")
    _style_sheet(ws3, ["Test ID", "Module", "Test Name", "Status", "Execution Time (ms)", "Priority", "Failure Reason", "Screenshot"])
    for r in failed:
        ws3.append([
            r["test_id"], r["module"], r["name"], r["status"],
            r["duration_ms"], r["priority"], r.get("failure_reason", ""), r.get("screenshot_path", ""),
        ])
    _apply_status_fill(ws3, 4)
    _auto_fit(ws3)

    # Sheet 4: Skipped Tests
    ws4 = wb.create_sheet("Skipped Tests")
    _style_sheet(ws4, ["Test ID", "Module", "Test Name", "Status", "Priority", "Reason"])
    for r in skipped:
        ws4.append([r["test_id"], r["module"], r["name"], r["status"], r["priority"], r.get("actual_result", "")])
    _apply_status_fill(ws4, 4)
    _auto_fit(ws4)

    # Sheet 5: Execution Metrics
    ws5 = wb.create_sheet("Execution Metrics")
    _style_sheet(ws5, ["Module", "Total", "Passed", "Failed", "Skipped", "Pass Rate (%)", "Avg Duration (ms)"])
    for mod, m in sorted(summary["modules"].items()):
        ws5.append([mod, m["total"], m["passed"], m["failed"], m["skipped"], m["pass_rate"], m["avg_duration_ms"]])
    _auto_fit(ws5)

    # Sheet 6: Defect Summary
    ws6 = wb.create_sheet("Defect Summary")
    _style_sheet(ws6, ["Module", "Priority", "Failure Reason", "Occurrences", "Affected Test IDs"])
    grouped = defaultdict(list)
    for r in failed:
        grouped[(r["module"], r["priority"], r.get("failure_reason", "Unknown"))].append(r["test_id"])
    for (mod, prio, reason), ids in grouped.items():
        ws6.append([mod, prio, reason, len(ids), ", ".join(ids[:20])])
    _auto_fit(ws6)

    wb.save(os.path.join(Settings.EXCEL_DIR, "Automation_Test_Report.xlsx"))

    # 2. Failed_Test_Cases.xlsx
    wb_fail = Workbook()
    ws_f = wb_fail.active
    ws_f.title = "Failed Test Cases"
    _style_sheet(ws_f, ["Test ID", "Module", "Test Name", "Priority", "Execution Time (ms)", "Failure Reason", "Screenshot", "Console Logs"])
    for r in failed:
        ws_f.append([
            r["test_id"], r["module"], r["name"], r["priority"],
            r["duration_ms"], r.get("failure_reason", ""), r.get("screenshot_path", ""),
            "\n".join(r.get("console_logs", [])),
        ])
    _auto_fit(ws_f)
    wb_fail.save(os.path.join(Settings.EXCEL_DIR, "Failed_Test_Cases.xlsx"))

    # 3. Passed_Test_Cases.xlsx
    wb_pass = Workbook()
    ws_p = wb_pass.active
    ws_p.title = "Passed Test Cases"
    _style_sheet(ws_p, ["Test ID", "Module", "Test Name", "Priority", "Execution Time (ms)"])
    for r in passed:
        ws_p.append([r["test_id"], r["module"], r["name"], r["priority"], r["duration_ms"]])
    _auto_fit(ws_p)
    wb_pass.save(os.path.join(Settings.EXCEL_DIR, "Passed_Test_Cases.xlsx"))

    # 4. Summary_Report.xlsx
    wb_sum = Workbook()
    ws_s = wb_sum.active
    ws_s.title = "Summary"
    _style_sheet(ws_s, ["Metric", "Value"])
    for k, v in [
        ("Deployment URL", summary["base_url"]),
        ("Execution Date", summary["execution_date"]),
        ("Build Status", summary["build_status"]),
        ("Deployment Status", summary["deployment_status"]),
        ("Total Test Cases", summary["total"]),
        ("Executed", summary["executed"]),
        ("Passed", summary["passed"]),
        ("Failed", summary["failed"]),
        ("Skipped", summary["skipped"]),
        ("Pass Percentage (%)", summary["pass_percentage"]),
        ("Execution Duration (s)", summary["duration_seconds"]),
    ]:
        ws_s.append([k, v])
    _auto_fit(ws_s)
    wb_sum.save(os.path.join(Settings.EXCEL_DIR, "Summary_Report.xlsx"))
