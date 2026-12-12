# PathoAI Documentation Generator - Word to PDF via COM Automation (Updated with Deep Learning)

$outputDocx = "C:\Users\Lakshmi\Desktop\PathoAI_Documentation.docx"
$outputPdf  = "C:\Users\Lakshmi\Desktop\PathoAI_Documentation.pdf"

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$doc = $word.Documents.Add()
$sel = $word.Selection

function Set-Font($sel, $size, $bold) {
    $sel.Font.Name = "Times New Roman"
    $sel.Font.Size = $size
    $sel.Font.Bold = $bold
}

function Write-Heading($sel, $text) {
    Set-Font $sel 14 $true
    $sel.ParagraphFormat.Alignment = 0
    $sel.TypeText($text)
    $sel.TypeParagraph()
}

function Write-SubHeading($sel, $text) {
    Set-Font $sel 12 $true
    $sel.ParagraphFormat.Alignment = 0
    $sel.TypeText($text)
    $sel.TypeParagraph()
}

function Write-Body($sel, $text) {
    Set-Font $sel 12 $false
    $sel.ParagraphFormat.Alignment = 0
    $sel.TypeText($text)
    $sel.TypeParagraph()
}

function Write-Bullet($sel, $text) {
    Set-Font $sel 12 $false
    $sel.ParagraphFormat.Alignment = 0
    $sel.TypeText("  * " + $text)
    $sel.TypeParagraph()
}

function Write-BlankLine($sel) {
    Set-Font $sel 12 $false
    $sel.TypeParagraph()
}

# ── TITLE ────────────────────────────────────────────────────────────────────
Set-Font $sel 22 $true
$sel.ParagraphFormat.Alignment = 1
$sel.TypeText("PathoAI")
$sel.TypeParagraph()

Set-Font $sel 13 $false
$sel.ParagraphFormat.Alignment = 1
$sel.TypeText("Clinical AI Decision-Support Android Application")
$sel.TypeParagraph()

Set-Font $sel 11 $false
$sel.ParagraphFormat.Alignment = 1
$sel.TypeText("Version 2.1.0  |  2026")
$sel.TypeParagraph()

$sel.ParagraphFormat.Alignment = 0
Write-BlankLine $sel

# ── 1. APP OVERVIEW ──────────────────────────────────────────────────────────
Write-Heading $sel "1. App Overview"
Write-Body    $sel "PathoAI is an Android mobile application that brings AI-powered pathology analysis to clinical professionals. It wraps a React-based web front-end inside an Android WebView and connects securely to a Python/FastAPI back-end that runs a CLAM-based Multi-Instance Learning (MIL) deep learning pipeline for cancer diagnosis and nodal metastasis risk prediction from Whole-Slide histopathology images."
Write-BlankLine $sel

# ── 2. KEY FEATURES ──────────────────────────────────────────────────────────
Write-Heading $sel "2. Key Features"
Write-Bullet  $sel "Whole-Slide Image (WSI) upload and AI-powered histopathology analysis"
Write-Bullet  $sel "Nodal metastasis risk prediction with probability scores (HIGH / MODERATE / LOW)"
Write-Bullet  $sel "Gated-Attention heat map: highlights tumor-infiltrating patches"
Write-Bullet  $sel "Real-time and Demo mode switching (live model vs. synthetic demo data)"
Write-Bullet  $sel "Interactive dashboard with patient case management"
Write-Bullet  $sel "Secure login and role-based access control"
Write-Bullet  $sel "Mobile-optimised UI with bottom navigation bar"
Write-Bullet  $sel "Safe-area insets support for modern Android notch devices"
Write-Bullet  $sel "JavaScript Bridge (AndroidInterface) for native-to-web communication"
Write-Bullet  $sel "Offline-capable asset serving via WebViewAssetLoader"
Write-Bullet  $sel "REST API integration for report generation and history retrieval"
Write-Bullet  $sel "Responsive dark-themed design with Tailwind CSS"
Write-BlankLine $sel

# ── 3. MACHINE LEARNING & DEEP LEARNING MODELS ───────────────────────────────
Write-Heading $sel "3. Machine Learning & Deep Learning Models"

Write-SubHeading $sel "3.1  CLAM - Clustering-Constrained Attention MIL (Core Model)"
Write-Body       $sel "Model Name: MIL-NodalMetastasis-CLAM  |  Version: v2.1.0"
Write-Bullet     $sel "Full name: Clustering-constrained Attention Multiple Instance Learning (CLAM)."
Write-Bullet     $sel "Task: Predicts nodal metastasis (cancer spread to lymph nodes) from H&E biopsy images."
Write-Bullet     $sel "Approach: Treats the entire WSI as a 'bag' of tissue patches. No patch-level labels needed - the model learns which patches are diagnostically relevant automatically."
Write-Bullet     $sel "Aggregation: Gated-Attention Pooling (CLAM-SB). Formula: a_k = softmax(w^T * (tanh(V*h_k) x sigm(U*h_k))) for each patch k."
Write-Bullet     $sel "Output: Bag representation M = sum(a_k * h_k) fed to classifier head -> P(Nodal Metastasis | Bag)."
Write-Bullet     $sel "Result classes: Positive (High Risk >= 0.70), Indeterminate (Moderate Risk 0.35-0.70), Negative (Low Risk < 0.35)."
Write-Bullet     $sel "Supported modalities: H&E Histopathology, Biopsy Tissue Section."
Write-BlankLine  $sel

Write-SubHeading $sel "3.2  Deep CNN Patch Feature Extractor"
Write-Bullet     $sel "Architecture options: ResNet-50, CTransPath, or UNI Foundation Model (configurable)."
Write-Bullet     $sel "Extracts 1024-dimensional feature vectors from each 256x256 pixel tissue patch at 20x magnification."
Write-Bullet     $sel "Pre-trained on large-scale histopathology datasets (e.g., TCGA, Camelyon16, PAIP)."
Write-Bullet     $sel "Produces instance embeddings H = [h1, h2, ..., hN] passed to the CLAM aggregator."
Write-Bullet     $sel "Patch extraction: Grid-based tiling of the WSI, up to 256 patches per slide evaluated."
Write-BlankLine  $sel

Write-SubHeading $sel "3.3  H&E Stain Tissue Segmentation (Preprocessing DL Step)"
Write-Bullet     $sel "Identifies tissue regions on the glass slide vs. white background before patching."
Write-Bullet     $sel "Uses Hematoxylin-Eosin (H&E) channel ratio heuristics combined with thresholding."
Write-Bullet     $sel "Filters out non-tissue patches (glass, pen marks) to reduce noise before MIL inference."
Write-BlankLine  $sel

Write-SubHeading $sel "3.4  Attention-Based Explainability (XAI)"
Write-Bullet     $sel "Attention weights (a_k) from CLAM are used to generate patch-level saliency maps."
Write-Bullet     $sel "High-attention patches: patches with the highest a_k values that drove the model decision."
Write-Bullet     $sel "Reported in API response: highAttentionPatches count and topFeatureScore."
Write-Bullet     $sel "Enables clinicians to visually verify which tissue regions the AI flagged as suspicious."
Write-BlankLine  $sel

Write-SubHeading $sel "3.5  Demo / Synthetic Inference Mode"
Write-Bullet     $sel "When a live back-end is not configured, the app uses pre-computed synthetic results."
Write-Bullet     $sel "Deterministic simulation based on RGB channel mean ratio (Eosin/Hematoxylin ratio)."
Write-Bullet     $sel "Allows clinicians to explore the full UI workflow without a running AI server."
Write-Bullet     $sel "Toggle exposed through the AndroidInterface JavaScript bridge."
Write-BlankLine  $sel

# ── 4. TOOLS & TECHNOLOGIES ──────────────────────────────────────────────────
Write-Heading $sel "4. Tools & Technologies"

Write-SubHeading $sel "Android Layer"
Write-Bullet  $sel "Kotlin 1.9 - Primary language for Android development"
Write-Bullet  $sel "AndroidX WebView - Renders the React front-end natively inside the APK"
Write-Bullet  $sel "WebViewAssetLoader - Serves local web assets over https:// scheme"
Write-Bullet  $sel "Jetpack WindowInsets API - Handles notch / status-bar safe areas"
Write-Bullet  $sel "Android Gradle Plugin (AGP) 8.x - Build system for APK packaging"
Write-Bullet  $sel "Gradle Kotlin DSL (build.gradle.kts) - Typed, concise build configuration"
Write-Bullet  $sel "minSdk 24 / targetSdk 35 - Wide device compatibility"

Write-SubHeading $sel "Front-End Layer"
Write-Bullet  $sel "React 18 (TypeScript) - Component-based UI framework"
Write-Bullet  $sel "Vite 5 - Ultra-fast development server and production bundler"
Write-Bullet  $sel "Tailwind CSS 3 - Utility-first responsive styling"
Write-Bullet  $sel "Lucide React - Modern icon library"
Write-Bullet  $sel "Axios - HTTP client for REST API calls"
Write-Bullet  $sel "React Router - Client-side navigation between screens"

Write-SubHeading $sel "Back-End / AI Service Layer"
Write-Bullet  $sel "Python 3.11 - Core language for the AI service"
Write-Bullet  $sel "FastAPI 2.1.0 - High-performance REST API framework (title: Clinical AI MIL Inference Microservice)"
Write-Bullet  $sel "Uvicorn - ASGI server running the FastAPI app on port 8000"
Write-Bullet  $sel "PyTorch - Deep learning framework powering CLAM and CNN encoder"
Write-Bullet  $sel "OpenSlide / TIAToolbox - Whole-slide image (WSI) processing libraries"
Write-Bullet  $sel "NumPy / Pandas - Numerical computing and data handling"
Write-Bullet  $sel "Pillow (PIL) - Image manipulation and patch extraction"

Write-SubHeading $sel "DevOps & Build"
Write-Bullet  $sel "Node.js / npm - Front-end dependency management and scripts"
Write-Bullet  $sel "Python uv - Fast Python package and virtual-environment manager"
Write-Bullet  $sel "Android SDK / ADB - Device deployment and debugging"
Write-Bullet  $sel "Python (Pillow) scripts - Automated app-icon generation and resizing"
Write-BlankLine $sel

# ── 5. APP ARCHITECTURE ──────────────────────────────────────────────────────
Write-Heading $sel "5. App Architecture"
Write-Body    $sel "[ Android APK ]"
Write-Body    $sel "     |-- MainActivity.kt  (Kotlin)"
Write-Body    $sel "         |-- WebView (renders bundled React app)"
Write-Body    $sel "         |-- AndroidInterface (JS Bridge: setBackendUrl, getMode)"
Write-Body    $sel "         |-- WebViewAssetLoader (serves /assets/ locally)"
Write-Body    $sel "         |-- Safe-inset padding for notch devices"
Write-BlankLine $sel
Write-Body    $sel "[ Front-End Bundle ]  (compiled by Vite, bundled into APK)"
Write-Body    $sel "     |-- React + TypeScript components"
Write-Body    $sel "     |-- Tailwind CSS styles"
Write-Body    $sel "     |-- Axios API client -> FastAPI back-end"
Write-BlankLine $sel
Write-Body    $sel "[ AI Back-End ]  (FastAPI microservice on port 8000)"
Write-Body    $sel "     |-- POST /predict  -> MILPipeline.extract_patches_and_predict()"
Write-Body    $sel "     |-- GET  /model-info -> CLAM model metadata"
Write-Body    $sel "     |-- GET  /health    -> service health check"
Write-Body    $sel "     |-- CLAM-SB Attention MIL aggregator"
Write-Body    $sel "     |-- ResNet-50 / CTransPath patch encoder"
Write-Body    $sel "     |-- WSI patching (256x256 tiles at 20x)"
Write-BlankLine $sel

# ── 6. SYSTEM REQUIREMENTS ───────────────────────────────────────────────────
Write-Heading $sel "6. System Requirements"
Write-Bullet  $sel "Android 7.0 (API 24) or higher"
Write-Bullet  $sel "Minimum 2 GB RAM on device (4 GB recommended)"
Write-Bullet  $sel "Network access to the PathoAI FastAPI back-end server (port 8000)"
Write-Bullet  $sel "Camera / Storage permissions (for future image capture features)"
Write-BlankLine $sel

# ── FOOTER ───────────────────────────────────────────────────────────────────
Set-Font $sel 10 $false
$sel.ParagraphFormat.Alignment = 1
$sel.TypeText("PathoAI v2.1.0  |  Confidential Clinical Research Document  |  2026")

# ── SAVE DOCX & EXPORT PDF ───────────────────────────────────────────────────
$doc.SaveAs([ref]$outputDocx, [ref]16)
$doc.ExportAsFixedFormat($outputPdf, 17)
$doc.Close([ref]$false)
$word.Quit()

Write-Host "Done!"
Write-Host "  DOCX: $outputDocx"
Write-Host "  PDF:  $outputPdf"
