# PathoAI — CI/CD Deployment & Live Selenium E2E Guide

## 1. Repository Configuration (GitHub Pages & Actions)

1. **Initialize Git in this project folder** (`c:\Users\Lakshmi\Desktop\Mike`) and push to `https://github.com/MaheshZU9908/mahesh-PDD.git`:
   ```powershell
   cd c:\Users\Lakshmi\Desktop\Mike
   git init -b main
   git add .
   git commit -m "Add PathoAI platform and Phase 7 CI/CD + Selenium E2E pipeline"
   git remote add origin https://github.com/MaheshZU9908/mahesh-PDD.git
   git push -u origin main
   ```
   > **Security Note:** Never commit passwords, tokens, or `.env` files. Authenticate `git push` using GitHub CLI (`gh auth login`), SSH keys, or Windows Credential Manager with a Personal Access Token (PAT).

2. **GitHub Repository Settings (`Settings -> Pages`):**
   - **Source:** Select **GitHub Actions**.
   - **Environment:** `github-pages` (created automatically by `.github/workflows/deploy-and-test.yml`).
   - **Permissions (`Settings -> Actions -> General -> Workflow permissions`):** Enable **Read and write permissions** (the workflow also declares `pages: write`, `id-token: write`, `contents: read`).

3. **Optional Repository Variables (`Settings -> Secrets and variables -> Actions -> Variables`):**
   - `BASE_URL`: Optional override; defaults automatically to `https://MaheshZU9908.github.io/mahesh-PDD/`.
   - `VITE_API_URL`: Optional deployed backend URL (e.g. `https://your-backend.onrender.com/api`).

---

## 2. Pipeline Stages (`.github/workflows/deploy-and-test.yml`)

| Stage | Description |
|---|---|
| 1 | Repository Checkout |
| 2 | Dependency Installation (Node 20, Python 3.12, Selenium/openpyxl/pytest-xdist, Headless Chrome) |
| 3 | Build Web Application (`web/dist`) |
| 4 | Static Analysis (`tsc --noEmit` + Python `compileall`) |
| 5 | Deploy `web/dist` to GitHub Pages |
| 6 | Wait for Deployment (`HTTP 200` polling) |
| 7 | Deployment Verification (`automation/utils/verify_deployment.py`: HTML root, CSS & JS assets) |
| 8 | Run 470 Selenium E2E Tests in parallel Headless Chrome against live `BASE_URL` |
| 9 | Generate HTML (`execution-report.html`, `dashboard.html`), JSON, and `summary.md` |
| 10 | Generate Excel Workbooks (`Automation_Test_Report.xlsx` [6 sheets], `Failed_Test_Cases.xlsx`, `Passed_Test_Cases.xlsx`, `Summary_Report.xlsx`) |
| 11 | Upload `Test Results/` Artifacts (30-day retention) |
| 12 | Publish Execution Summary to GitHub Actions Summary |
| 13 | Store Historical Results (`execution-history.json`) & enforce Pass/Fail gate (`>= 95%` pass rate, `<= 5%` critical failure rate) |

---

## 3. Local Execution Guide (Against LIVE GitHub Pages Only)

> **Mandatory:** `automation/config/settings.py` blocks `localhost` and `127.0.0.1`. Always point `BASE_URL` to the live GitHub Pages URL.

```powershell
cd c:\Users\Lakshmi\Desktop\Mike
pip install -r automation/requirements.txt

$env:BASE_URL = "https://MaheshZU9908.github.io/mahesh-PDD/"
$env:HEADLESS = "true"
$env:PYTHONPATH = "c:\Users\Lakshmi\Desktop\Mike"

# 1. Verify live deployment assets
python -m automation.utils.verify_deployment

# 2. Run all 470 Selenium E2E tests in parallel
pytest automation/tests -n auto --dist loadscope

# 3. Generate Excel, HTML, JSON, and Markdown reports
python -m automation.utils.report_generator

# 4. Run Pass/Fail quality gate check
python -m automation.utils.gate_check
```

---

## 4. Troubleshooting Guide

- **`BASE_URL` rejected with `Forbidden BASE_URL`:** Ensure `BASE_URL` is `https://MaheshZU9908.github.io/mahesh-PDD/` (never `localhost`).
- **Stage 6/7 fails with 404:** Confirm `Settings -> Pages -> Source` is set to **GitHub Actions** and the `main` branch has been pushed.
- **ChromeDriver mismatch locally:** `automation/drivers/chrome_driver.py` uses system `chromedriver` or `webdriver-manager` automatically; update Chrome or clear `%USERPROFILE%\.wdm` if needed.
- **Artifact missing on failed runs:** Stage 11 uses `if: always()`, so `Test Results/` is uploaded even if tests fail.
