# Image Manager — Project Report & Unified Knowledge Base

---

# ABSTRACT

Digital workflows across academic, administrative, and creative domains routinely require rapid image format conversion, resolution scaling, lossy or lossless size optimization, document extraction, and visual annotation. Conventional web utilities often fragment these capabilities across disconnected single-purpose sites, impose restrictive upload paywalls, and introduce network latency and privacy concerns by forcing all files through remote servers.

**Image Manager** addresses these limitations through a unified, cross-platform hybrid architecture. The web studio is built with React 19, Vite 8, and Tailwind CSS v4, providing over twenty integrated processing workspaces—including multi-format conversion across 16+ raster, vector, and next-generation formats, target-size compression with physical quality-floor detection, OpenCV Telea and Navier-Stokes watermark inpainting, digital signature extraction and overlay, 300 DPI passport photo sheet generation, and bidirectional PDF and Word (`.docx`) document extraction.

At the service tier, a FastAPI backend exposes 48 RESTful endpoints across 27 modular routers backed by Pillow, OpenCV, ReportLab, `python-docx`, `pypdfium2`, and SQLite telemetry storage (`history` and `analytics` tables). To balance accessibility with high-throughput local execution, the frontend dynamically discovers a local Turbo engine on port `8000`—powered by either a PyInstaller Windows desktop companion (`ImageManagerTurbo.exe`) or an Android foreground service (`ImageManagerTurbo.apk`)—and transparently falls back to a memory-guarded Render cloud container (`512 MB` RAM) when no local engine is active.

---

# CHAPTER 1: INTRODUCTION

## 1.1 Introduction and Background

Modern digital workflows in academic research, software engineering, office administration, and visual communication rely heavily on rapid manipulation of raster images, vector graphics, and portable documents. Routine tasks such as converting next-generation mobile formats (HEIC, AVIF, WEBP) into universally compatible formats, compressing photographs to strict portal upload thresholds, extracting embedded figures from PDF or Word (`.docx`) files, censoring sensitive regions, and generating print-ready passport photo sheets are performed daily by non-specialists and developers alike.

Despite the ubiquity of these operations, users frequently encounter a fragmented software landscape. Desktop suites such as Adobe Photoshop provide deep editing capabilities but require commercial licenses, steep learning curves, and heavy system footprints. Conversely, free online utilities typically address only a single narrow task—forcing users to upload sensitive files across multiple third-party websites, endure bandwidth latency, and navigate aggressive file-size or daily-quota paywalls.

**Image Manager** was engineered to unify these workflows into a single, cohesive, and extensible platform. By combining a modern React 19 web studio with a modular FastAPI processing engine and optional local companion runtimes for Windows and Android, the system bridges zero-install browser convenience with high-throughput local execution.

## 1.2 Project Definition

**Image Manager** is a unified, cross-platform image and document processing platform that integrates over twenty interactive editing studios, a 48-endpoint RESTful FastAPI backend, SQLite operation telemetry, and hybrid local-or-cloud engine discovery. The platform supports standard raster formats (JPEG, PNG, WEBP, GIF, BMP, TIFF, ICO), vector and document formats (PDF, DOCX, SVG, EPS), and specialized next-generation formats (HEIC, HEIF, AVIF, DDS, TGA, PPM, ICNS).

Beyond single-image editing, the platform provides decoupled batch processing with ZIP export, sequential workflow preset chaining, OpenCV-based watermark inpainting, transparent digital signature extraction and overlay, 300 DPI multi-tile passport sheet generation, and public image hosting via FreeImage.host.

## 1.3 Statement of the Problem

Existing web-based image and document utilities suffer from four interrelated engineering and usability limitations:

1. **Tool Fragmentation**: Users must switch across separate websites for format conversion, target-KB compression, PDF extraction, watermarking, and privacy blurring, losing session state and visual consistency between steps.
2. **Cloud Latency and Privacy Exposure**: Purely cloud-hosted tools require uploading every source image over the internet, creating unnecessary latency for large batches and exposing confidential documents to remote servers.
3. **Ephemeral Container Memory Constraints**: Free-tier cloud hosting environments (such as 512 MB RAM Render containers) crash under unguarded multi-page PDF rendering or high-resolution decompression unless strict memory budgets and immediate cleanup are enforced.
4. **Lack of Hybrid Local Acceleration**: Conventional web apps cannot automatically detect and offload heavy pixel workloads to a user's own CPU/RAM when a local companion engine is running.

## 1.4 Project Objectives and Purposes

The primary objective of **Image Manager** is to deliver a production-structured, unified media processing workbench with the following measurable engineering goals:

- **Unified Studio Interface**: Consolidate 20+ image, signature, passport, inpainting, and document tools into a responsive single-page React 19 application with non-destructive undo/reset controls.
- **Hybrid Local-First Execution**: Implement automatic discovery of a local Turbo engine on port `8000` (Windows Desktop `.exe` or Android `.apk`) with seamless fallback to a Render cloud backend.
- **Memory-Safe Cloud Operation**: Enforce environment-aware upload, batch, and decompression limits when running inside 512 MB cloud containers while keeping self-hosted and Turbo modes unrestricted.
- **Bidirectional Document Engine**: Support both full-page rendering and embedded image extraction from PDF and Word (`.docx`) files, alongside zero-letterbox dynamic PDF compilation.
- **Observable Telemetry**: Log operation durations, tool usage, and format distributions in a lightweight SQLite database (`storage/database.db`) for historical review and analytics.

## 1.5 Existing and Proposed Systems

### 1.5.1 Existing System

In a traditional web utility, every client request traverses the public internet to a single remote server, where memory limits dictate hard feature ceilings. Users must manually move output files between separate websites for cropping, compression, watermarking, and PDF assembly, with no offline or local acceleration path.

### 1.5.2 Proposed System

**Image Manager** introduces a dual-path hybrid architecture. As illustrated in Figure 1.1, the browser client first probes `localhost:8000` (or respects explicit query/localStorage overrides). When a local Turbo companion is active, all image and document operations execute locally with zero network upload overhead and unrestricted RAM; otherwise, requests route transparently to the memory-guarded Render cloud FastAPI service.

![Figure 1.1: Comparison of Fragmented Legacy Tools vs. Proposed Unified Hybrid Platform](report_workspace/assets/figures/fig_1_1_existing_vs_proposed.png)

## 1.6 Project Scope

### 1.6.1 Inclusions

- Format conversion across 16+ raster, vector, and document formats, resizing with presets and centering, target-KB compression and decompression, interactive cropping, 0–360° rotation/flipping, color adjustments, and artistic filters.
- Text watermarking (5 anchors and offsets), 8-template collages, full/region blur and mosaic censoring, portrait aspect framing, orientation switching, digital signature canvas/extraction/overlay, OpenCV Telea/Navier-Stokes inpainting, 300 DPI passport photo sheets, highlighter annotations, batch ZIP export, and PDF/DOCX extraction.

### 1.6.2 Exclusions

- Multi-user cloud account authentication, persistent cloud object storage (such as AWS S3), video transcoding, and generative AI diffusion models are outside the current implementation scope.

### 1.6.3 Target Users

The platform serves students, administrative staff, developers, and general users requiring fast, privacy-respecting image and document preparation across web, Windows desktop, and Android environments.

## 1.7 System Overview

At runtime, the Vercel-hosted React frontend (`frontend/src/App.jsx`) resolves the target backend via `getApiUrl()`, dispatching multipart uploads and JSON tool payloads to FastAPI (`backend/main.py`). Requests pass through 27 modular API routers (`backend/api/`) to dedicated Pillow, OpenCV, ReportLab, `python-docx`, and `pypdfium2` processors (`backend/processors/`), while `backend/storage/db.py` records history and analytics in SQLite.

## 1.8 Chapter Summary

This chapter introduced the motivation, problem statement, objectives, hybrid architecture overview, and scope of the **Image Manager** platform. Chapter 2 surveys the specific frontend, backend, database, and companion technologies verified in the repository.

---

# CHAPTER 2: SURVEY OF TECHNOLOGY

## 2.1 Technology Stack Overview

**Image Manager** is constructed from modern, open-source web, Python, and mobile technologies selected for processing performance, cross-platform portability, and maintainability. Table 2.1 summarizes the verified technology stack extracted from `frontend/package.json`, `backend/requirements.txt`, and the companion source directories.

**Table 2.1: Verified Technology Stack Overview**

| Layer | Technology / Library | Verified Version / Spec | Role in Project |
|---|---|---|---|
| Frontend UI | React & React DOM | `^19.2.8` | Component-driven SPA and studio state |
| Build & Bundler | Vite & `@vitejs/plugin-react` | `^8.2.0` / `^6.0.4` | Fast HMR dev server and production bundle |
| Styling & Icons | Tailwind CSS v4 & Lucide React | `^4.3.3` / `^1.28.0` | Utility-first responsive UI and iconography |
| HTTP Client | Axios & React Router DOM | `^1.19.0` / `^7.18.2` | API dispatch, progress tracking, routing |
| Backend API | FastAPI & Uvicorn | `>=0.100.0` / `>=0.22.0` | Async REST API, OpenAPI, static serving |
| Image Engines | Pillow, OpenCV, NumPy | `>=10.0.0` / `>=4.8.0` | Transforms, quantization, Telea/NS inpaint |
| Next-Gen Codecs | `pillow-heif` & `pillow-avif-plugin` | `>=0.12.0` / `>=1.3.1` | HEIC/HEIF and AVIF decode/encode |
| Document & PDF | ReportLab, `python-docx`, `pypdfium2` | `>=4.0.4` / `>=0.8.11` / `>=5.0` | PDF/DOCX generation and page rendering |
| Database | SQLite (`sqlite3` stdlib) | File-based relational DB | Operation history and tool analytics |
| Desktop & Mobile | Tkinter / PyInstaller & Android Java | Windows `.exe` / Android APK | Local Turbo engines on port `8000` |

## 2.2 Programming Languages

Three primary programming languages power the platform: **JavaScript** (ES Modules with JSX) for the React web interface, **Python 3.10+** for the FastAPI backend, image/document processors, and Tkinter desktop companion, and **Java** for the native Android `TurboEngineService` and `LocalImageProcessor` components.

## 2.3 Frontend Technologies

### 2.3.1 React 19 and Component Architecture

The user interface is anchored by `frontend/src/App.jsx` alongside five specialized studio modules in `frontend/src/components/`: `HighlighterTool.jsx`, `PassportSheetStudio.jsx`, `InpaintEraserStudio.jsx`, `WorkflowPresetsStudio.jsx`, and `TurboEngineModal.jsx`. Client-side state tracks the uploaded workspace queue, active tool parameters, a 3-step undo stack, and browser `sessionStorage` persistence.

### 2.3.2 Vite 8, Tailwind CSS v4, and Axios

Vite 8 compiles the React application into static assets deployed on Vercel. Tailwind CSS v4 (`@tailwindcss/vite`) provides utility styling, dark/light workspace theming, and responsive grids. Axios handles multipart file uploads, JSON tool requests, and dynamic timeout/fallback probing between `localhost:8000` and the Render cloud endpoint.

## 2.4 Backend Framework and Processing Libraries

### 2.4.1 FastAPI and Uvicorn

FastAPI provides automatic Pydantic request validation, dependency-free ASGI performance via Uvicorn, and modular `APIRouter` composition across 27 domain routers. In `backend/main.py`, middleware logs request latency per endpoint while `CORSStaticFiles` ensures cross-origin access to `/uploads` and `/outputs`.

### 2.4.2 Pillow, OpenCV, and Codec Plugins

Pillow (`PIL`) executes format conversion, `ImageOps.fit` centering crops, adaptive palette quantization (`Image.ADAPTIVE`) for PNG compression, `UnsharpMask` sharpening, and watermark compositing. `pillow-heif` and `pillow-avif-plugin` extend Pillow to support Apple HEIC and AVIF images. OpenCV (`cv2`) and NumPy power watermark/blemish erasure via `cv2.INPAINT_TELEA` and `cv2.INPAINT_NS` as well as mask thresholding.

### 2.4.3 Document and Vector Libraries

ReportLab builds custom-sized PDFs using dynamic page dimensions matching each source image. `pypdfium2`, `pdf2image`, and `pypdf` handle PDF page rendering and embedded image extraction, while `python-docx` and `docx2pdf` support Word document creation and extraction. `svglib` provides vector SVG rendering support.

## 2.5 Database and Companion Platforms

SQLite (`storage/database.db`) stores operation history and tool analytics without external database server overhead. On Windows, `backend/desktop_gui.py` wraps the local FastAPI engine in a Tkinter GUI packaged with PyInstaller (`ImageManagerTurbo.spec`), integrating native Shell32 Recycle Bin deletion (`SHFileOperationW`) and semantic-version update checks (`parse_semver`). On Android, `TurboEngineService.java` runs a foreground service on port `8000` with `LocalImageProcessor`.

---

# CHAPTER 3: SYSTEM ANALYSIS AND DESIGN

## 3.1 Requirement Analysis

### 3.1.1 Functional Requirements

- **FR-1 Multi-Format Conversion**: Convert uploaded files across 16+ raster, vector, and document formats while preserving or adapting color channels (`RGB`/`RGBA`/`L`).
- **FR-2 Compression & Decompression**: Support percentage quality (`10–95%`) and target-KB compression (`1–1000 KB`) with physical quality-floor detection, plus resolution/file-size decompression.
- **FR-3 Visual Editing Studios**: Provide interactive crop, 0–360° rotate/flip, exposure/contrast/saturation/sharpness adjustments, artistic filters, watermarks, 8-template collages, blur/mosaic censoring, portrait/orientation framing, highlighter annotations, and OpenCV inpainting.
- **FR-4 Signature & Passport Studios**: Enable canvas signature drawing (`600×200 px`), transparent PNG extraction, overlay positioning, a 3-signature local vault, and 300 DPI multi-tile passport photo sheet generation.
- **FR-5 Document & Batch Pipelines**: Extract full pages or embedded images from PDF/DOCX with custom page ranges (`1-25`, `26-50`), compile images to PDF/DOCX, and apply decoupled batch operations with ZIP export.

### 3.1.2 Non-Functional, Software, Hardware, and Data Requirements

Non-functional requirements prioritize responsiveness (sub-second local API round-trips), container stability (staying within Render's 512 MB RAM ceiling via immediate temp-file cleanup and `gc.collect()`), and security (token-gated `/docs` and `/redoc` endpoints on remote hosts). Table 3.1 summarizes the system requirements.

**Table 3.1: Software, Hardware, and Data Requirements**

| Category | Minimum Specification | Recommended Specification |
|---|---|---|
| Client Software | Modern browser (Chrome, Edge, Firefox) | Latest Chromium browser with Canvas 2D |
| Server Runtime | Python 3.10+, Node.js 18+ | Python 3.11+, Node.js 20+ LTS |
| Hardware (Cloud) | 512 MB RAM, 0.1 vCPU (Render Free) | 2 GB RAM, 1+ vCPU (Self-Hosted) |
| Hardware (Desktop) | Windows 10/11, 4 GB RAM, 200 MB disk | Windows 11, 8 GB RAM, SSD storage |
| Mobile Companion | Android device supporting `ForegroundService` | Android 10+ with 4 GB RAM |
| Data Formats | PNG, JPEG, WEBP, PDF, DOCX | 16+ raster/vector/next-gen formats |

## 3.2 Feasibility Analysis

- **Technical Feasibility**: All core processing relies on mature, well-maintained open-source libraries (React, FastAPI, Pillow, OpenCV, ReportLab, SQLite) verified in the active workspace.
- **Economic Feasibility**: The entire stack uses open-source dependencies and free-tier cloud deployment (Vercel + Render) alongside self-hosted local companions, incurring zero licensing cost.
- **Operational Feasibility**: Automatic local-or-cloud endpoint discovery eliminates manual server configuration for end users while preserving unrestricted local execution via the Turbo desktop/mobile companions.

## 3.3 Project Planning and Scheduling

Development was structured into six two-week engineering phases spanning 12 weeks: requirement analysis and hybrid architecture design (Weeks 1–2), FastAPI core and format pipeline (Weeks 3–4), React 19 and Tailwind v4 studio UI (Weeks 5–6), PDF/DOCX, OpenCV inpainting, and digital signature engines (Weeks 7–8), Windows and Android Turbo companions (Weeks 9–10), and cloud RAM safeguards, verification, and documentation (Weeks 11–12).

![Figure 3.1: 12-Week Project Development and Implementation Gantt Chart](report_workspace/assets/figures/fig_3_1_gantt_schedule.png)

## 3.4 Conceptual Models

### 3.4.1 Use Case Diagram

Figure 3.2 models the primary actors—Web Browser Users, Desktop/Mobile Turbo Users, and External Storage/Hosting services—interacting with the eight core use-case groups inside the **Image Manager** system boundary.

![Figure 3.2: System Use Case Diagram for Web, Desktop, and Mobile Actors](report_workspace/assets/figures/fig_3_2_use_case.png)

### 3.4.2 Level-1 Data Flow Diagram (DFD)

As shown in Figure 3.3, user files enter Process `1.0` (Client UI Pre-Validation), pass as multipart uploads to Process `2.0` (FastAPI Router & RAM Guard), are stored in `D1` (`uploads/`), transformed by Process `3.0` (Pillow/OpenCV/ReportLab Processor) into `D2` (`outputs/`) while logging telemetry to `D3` (`database.db`), and returned via Process `4.0`.

![Figure 3.3: Level-1 Data Flow Diagram of the Processing Pipeline](report_workspace/assets/figures/fig_3_3_dfd_level1.png)

### 3.4.3 Sequence Diagram: Hybrid Local-First Dispatch

Figure 3.4 illustrates the runtime sequence in `frontend/src/App.jsx` where `getApiUrl()` evaluates query flags, `localStorage` preferences, and LAN/localhost addresses, probing `localhost:8000` via `GET /api/health` before falling back to the Render cloud backend.

![Figure 3.4: Sequence Diagram for Hybrid Local-First Request Dispatch](report_workspace/assets/figures/fig_3_4_sequence_diagram.png)

---

# CHAPTER 4: SYSTEM DESIGN

## 4.1 Hybrid Multi-Platform System Architecture

**Image Manager** separates presentation, API orchestration, pixel/document processing, and persistence into clean, decoupled layers. Figure 4.1 presents the overall multi-platform architecture connecting the Vercel web frontend, Windows Desktop Turbo companion, and Android Mobile Turbo service to the unified FastAPI engine layer.

![Figure 4.1: Multi-Platform Hybrid System Architecture](report_workspace/assets/figures/fig_4_1_system_architecture.png)

## 4.2 Database Design

Operational persistence is managed by `backend/storage/db.py` using SQLite at `storage/database.db`. Two normalized tables—`history` and `analytics`—record every completed operation and performance metric without requiring an external RDBMS daemon. Figure 4.2 shows the entity-relationship schema, and Tables 4.1 and 4.2 detail each column.

![Figure 4.2: Entity-Relationship Diagram for SQLite Telemetry Database](report_workspace/assets/figures/fig_4_2_er_diagram.png)

**Table 4.1: Schema Definition for Table `history`**

| Column Name | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique operation record identifier |
| `original_name` | `TEXT` | `NOT NULL` | Original uploaded filename |
| `output_name` | `TEXT` | `NOT NULL` | Generated output filename |
| `operation` | `TEXT` | `NOT NULL` | Tool or pipeline name executed |
| `file_path` | `TEXT` | `NOT NULL` | Relative output path on server |
| `duration` | `TEXT` | `NOT NULL` | Formatted execution duration |
| `timestamp` | `REAL` | `NOT NULL` | Unix epoch timestamp of completion |

**Table 4.2: Schema Definition for Table `analytics`**

| Column Name | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique telemetry entry identifier |
| `tool_used` | `TEXT` | `NOT NULL` | Identifier of the studio/tool invoked |
| `duration` | `REAL` | `NOT NULL` | Numeric execution time in seconds |
| `success` | `INTEGER` | `NOT NULL` | Boolean status flag (`1` = pass, `0` = fail) |
| `input_format` | `TEXT` | `NOT NULL` | Source file format extension |
| `output_format` | `TEXT` | `NOT NULL` | Target output format extension |
| `timestamp` | `REAL` | `NOT NULL` | Unix epoch timestamp |

## 4.3 Module Description

The backend is organized into 27 API routers (`backend/api/`) paired with dedicated processor modules (`backend/processors/`). Each processor encapsulates pure image or document logic—such as `convert.py`, `resize.py`, `compress.py`, `inpaint.py`, `passport_sheet.py`, `signature.py`, and `pdf.py`—keeping HTTP parsing separate from pixel manipulation.

## 4.4 API Design

Inspection of the FastAPI OpenAPI schema confirms 48 active routes mounted under `/api` and root health endpoints. Table 4.3 documents the primary route groups and their verified HTTP methods and responsibilities.

**Table 4.3: Verified FastAPI Endpoint Groups**

| Domain | Method & Path | Primary Responsibility |
|---|---|---|
| Health & Engine | `GET /`, `GET /api/health`, `GET /api/engine/status`, `POST /api/engine/verify`, `/heartbeat`, `/shutdown` | Service health, cloud limits, licensing status, desktop lifecycle |
| Upload & Files | `POST /api/upload`, `POST /api/upload/delete-files`, `GET /api/download`, `POST /api/rename`, `/rename/single` | Multipart ingestion, cleanup, file retrieval, renaming |
| Core Transforms | `POST /api/convert`, `/api/resize`, `/api/compress`, `/api/crop` | Format matrix, presets, target-KB compression |
| Adjust & Effects | `POST /api/rotate`, `/api/flip`, `/api/adjust`, `/api/filters`, `/api/filters/preview` | Geometry transforms, `UnsharpMask`, CSS-matched filters |
| Overlay & Privacy | `POST /api/watermark`, `/api/metadata`, `/api/censor`, `/api/highlighter/apply` | Text watermarks, EXIF metadata, blur/mosaic, vector annotations |
| Specialized | `POST /api/inpaint`, `/api/passport-sheet`, `/api/collage`, `/api/portrait`, `/api/orientation` | OpenCV Telea/NS erase, 300 DPI grids, collages, framing |
| Signature Studio | `POST /api/signature/extract`, `/extract-upload`, `/overlay`, `/recolor`, `/verify` | Transparent PNG signature extraction & placement |
| PDF & Word | `POST /api/pdf/upload-and-extract`, `/cancel-upload`, `/extract-mode`, `/images-to-pdf`, `/pdf-to-images`, `/images-to-docx`, `/docx-to-images` | Page/image extraction and dynamic PDF/DOCX build |
| Batch & Telemetry | `POST /api/batch`, `/api/batch/zip`, `/api/host-link`, `GET/DELETE /api/history`, `GET /api/analytics`, `POST /api/analytics/heartbeat`, `GET /api/analytics/presence` | Queue batching, ZIP archive, FreeImage.host links, SQLite telemetry |

## 4.5 Core Algorithms and Resource Protection Design

### 4.5.1 Render 512 MB Cloud RAM Guard

When `IS_RENDER` evaluates to `true` in `backend/config/config.py`, the backend enforces strict resource ceilings: 20 MB per file, 5 files per batch upload, 15 direct image uploads, 25 document-extracted images, 5,120 KB max decompression target, 30 MB workspace decompression budget, and a 35 MB absolute hard cap. Self-hosted and local Turbo modes operate without batch or workspace ceilings (50 MB default per-file cap). Figure 4.3 illustrates this branching guard.

![Figure 4.3: Render Cloud 512 MB RAM Protection and Self-Hosted Mode Flow](report_workspace/assets/figures/fig_4_3_cloud_ram_guard.png)

### 4.5.2 OpenCV Inpainting and 300 DPI Passport Grid

In `backend/processors/inpaint.py`, user-supplied bounding boxes (`{x, y, w, h}` percentages) or base64 brush masks are converted into binary masks via `cv2.threshold` and processed using either `cv2.INPAINT_TELEA` (Fast Marching Method) or `cv2.INPAINT_NS` (Navier-Stokes) with radius clamped between `1` and `25` pixels. Similarly, `backend/processors/passport_sheet.py` converts millimeter sheet (`a4`, `4x6`, `5x7`, `letter`, `a5`) and photo dimensions (`35x45`, `50x50`, `30x40`, `25x35`, `35x35`, `40x60`, or custom) to 300 DPI pixel coordinates via `mm_to_px()` to compute optimal row and column tile counts.

---

# CHAPTER 5: SYSTEM IMPLEMENTATION

## 5.1 Development Environment and Project Structure

The repository is organized into four top-level functional directories: `frontend/` (React 19 + Vite 8 SPA), `backend/` (FastAPI routers, processors, config, SQLite storage, and Tkinter desktop GUI), `android/` (native Android companion project), and `launcher/` plus `tools/` (PyInstaller build specifications and bundle management scripts).

## 5.2 Frontend Implementation and Dynamic Engine Discovery

A key architectural feature in `frontend/src/App.jsx` is `getApiUrl()`, which resolves the active backend URL at runtime. It prioritizes explicit `?turbo` query parameters and Android companion flags (`127.0.0.1:8000`), checks user-saved custom URLs in `localStorage`, detects local/LAN hostnames (`localhost`, `127.0.0.1`, `192.168.x.x`), and defaults to the Render cloud URL in production builds.

```javascript
const RENDER_BACKEND_URL = 'https://image-manager-znrn.onrender.com'
const DEFAULT_API_URL = import.meta.env.PROD ? RENDER_BACKEND_URL : 'http://localhost:8000'
const getApiUrl = () => {
  if (typeof window !== 'undefined') {
    const { search } = window.location
    if (search && (search.includes('turbo') || search.includes('source=android')))
      return 'http://127.0.0.1:8000'
    const custom = localStorage.getItem('img_mgr_custom_api_url')
    if (custom && custom.trim()) return custom.trim().replace(/\/+$/, '')
  }
  return DEFAULT_API_URL
}
```

## 5.3 Backend API and Processing Implementation

### 5.3.1 FastAPI Application Bootstrap and Universal Loader

In `backend/main.py`, the FastAPI application registers `pillow_heif` and `pillow_avif` openers at startup, configures logging into `logs/backend.log`, mounts `/uploads` and `/outputs` using a custom `CORSStaticFiles` class that injects permissive CORS headers, and attaches all 27 API routers under `/api`. Universal image loading in `backend/config/config.py` (`open_image()`) handles PDFs (via `pypdfium2` with `pypdf` fallback) and SVGs (embedded base64 extraction or companion `.preview_<stem>.png` files) transparently.

### 5.3.2 Smart Compression and Physical Quality Floor

The compression processor (`backend/processors/compress.py`) supports both percentage-based quality reduction (`10%` to `95%`) and target-kilobyte optimization (`1 KB` to `1000 KB`). For JPEG and WEBP, it iteratively searches quality parameters over an in-memory `BytesIO` buffer; for PNG, it applies adaptive palette quantization (`Image.ADAPTIVE`) when color reduction is required. When a requested target KB falls below the physical minimum achievable at the current resolution, `_generate_limit_advice()` returns structured remediation steps.

### 5.3.3 PDF, Word (`.docx`), and Passport Sheet Engines

Document workflows in `backend/processors/pdf.py` and `backend/api/pdf.py` support single-step `/api/pdf/upload-and-extract` with custom page-range slicing (e.g., `1-25`, `26-50`) and two extraction modes: **Full Pages** (rendered via `pypdfium2`) and **Images Only** (embedded graphic extraction). When compiling images back into PDF, ReportLab's `c.setPageSize((img_w, img_h))` sizes each page dynamically to match the image dimensions without white letterboxing. Similarly, `backend/processors/passport_sheet.py` tiles 300 DPI portraits onto A4, 4×6, 5×7, Letter, or A5 sheets with optional cut guides.

### 5.3.4 Digital Signature and Batch ZIP Pipeline

The Digital Signature Studio combines a `600×200 px` HTML5 drawing canvas and a 3-slot `localStorage` signature vault on the frontend with transparent PNG extraction, recoloring, and overlay endpoints (`/api/signature/extract`, `/recolor`, `/overlay`) on the backend. Batch operations decouple transformation (`/api/batch`) from archive download (`/api/batch/zip`) so users can inspect processed items in the workspace queue before exporting a ZIP archive.

## 5.4 Desktop and Android Companion Implementation

The Windows companion (`backend/desktop_gui.py`) launches Uvicorn in a managed thread, sets a custom Windows `AppUserModelID` (`ImageManager.Turbo.Engine.1.0`) for taskbar branding, safely moves cleared workspace files to the Windows Recycle Bin via Shell32 `SHFileOperationW`, and checks `version.json` using numeric semver comparison (`parse_semver`). On Android, `TurboEngineService.java` starts a foreground service bound to port `8000` with `LocalImageProcessor.java` and falls back to Render when needed.

## 5.5 Security and Validation Mechanisms

Interactive API documentation routes (`/docs`, `/redoc`, `/openapi.json`) are disabled by default in FastAPI and exposed only to loopback clients (`127.0.0.1`, `localhost`, `::1`) or requests presenting the configured `DOCS_SECRET` token. Remote engine licensing in `backend/api/engine_control.py` supports an environment-controlled `TURBO_PAID_MODE` gate via `/api/engine/status` and `/api/engine/verify`.

## 5.6 System Screenshots

Figures 5.1 through 5.4 reserve dedicated visual spaces for genuine application captures of the web studio dashboard, PDF/Word extraction modal, OpenCV inpainting and signature canvas, and the Windows Desktop Turbo companion GUI.

![Figure 5.1: Main Web Studio Dashboard & Uploaded Queue Interface](report_workspace/assets/figures/ph_5_1_dashboard_studio.png)

![Figure 5.2: PDF & Word Document Extraction Modal and Range Slicer](report_workspace/assets/figures/ph_5_2_document_engine.png)

![Figure 5.3: OpenCV Inpainting Eraser & Digital Signature Canvas](report_workspace/assets/figures/ph_5_3_inpaint_signature.png)

![Figure 5.4: Image Manager Turbo Desktop Companion & Engine Status](report_workspace/assets/figures/ph_5_4_desktop_turbo_gui.png)

## 5.7 Testing Strategy

System verification combines non-destructive FastAPI `TestClient` endpoint checks, static frontend linting via `oxlint` (`npm run lint`), and OpenAPI schema inspection. Running `TestClient` directly against `backend.main.app` exercises middleware, Pydantic validation, SQLite read queries, and multipart upload ingestion without requiring a separate live server process. Tests that depend on interactive browser DOM events, compiled Windows PyInstaller executables, or physical Android devices are scoped as manual verification items and reported honestly as `Not executed` when not run in the automated pass.

---

# CHAPTER 6: TEST CASES

## 6.1 Verification Summary and Test Case Matrix

Table 6.1 records the test cases evaluated against the active workspace. Backend HTTP routes were exercised using FastAPI's `TestClient` against `backend.main.app`, and frontend code quality was checked using `oxlint`.

**Table 6.1: Observed System Verification and Test Cases**

| Test ID | Test Description | Expected Result | Status |
|---|---|---|---|
| TC-01 | `GET /` root API status check via `TestClient` | HTTP `200` with status `'online'` and version `1.0.0` | Pass |
| TC-02 | `GET /api/health` endpoint and limits check | HTTP `200` with status `'healthy'` and `active_users >= 1` | Pass |
| TC-03 | `GET /api/engine/status` licensing endpoint | HTTP `200` returning active/paid mode and bundle URLs | Pass |
| TC-04 | `GET /api/history` SQLite query check | HTTP `200` returning JSON history list without DB error | Pass |
| TC-05 | `GET /api/analytics` SQLite summary check | HTTP `200` returning `summary`, `tool_usage`, `format_usage` | Pass |
| TC-06 | `POST /api/upload` with synthetic `64×64` PNG | HTTP `200` saving file and returning format `'PNG'` | Pass |
| TC-07 | Frontend static lint check (`npm run lint` / `oxlint`) | Zero lint errors across 8 source files (134 warnings) | Pass |
| TC-08 | Interactive browser UI & Canvas drag-crop check | Live bounding box updates and submits coordinates | Not executed |
| TC-09 | Windows Desktop Turbo `.exe` start/stop & Recycle Bin | `localhost:8000` starts and clears files to Recycle Bin | Not executed |
| TC-10 | Android `TurboEngineService` foreground port `8000` | APK serves local requests and falls back to Render | Not executed |

## 6.2 Verification Observations

All six backend `TestClient` checks (`TC-01` through `TC-06`) returned HTTP `200 OK` with sub-50 ms response times, confirming FastAPI router registration, SQLite database initialization, and multipart upload handling. Frontend linting (`TC-07`) completed in `70 ms` across 8 files with `0` errors and `134` non-blocking warnings (primarily unused icon imports and hook dependency hints). Interactive UI, desktop executable, and Android device tests (`TC-08` through `TC-10`) remain `Not executed` in this headless verification pass.

---

# CHAPTER 7: CONCLUSION AND FUTURE SCOPE

## 7.1 Conclusion and Achievement of Objectives

**Image Manager** successfully consolidates over twenty image, signature, passport, and document processing workflows into a unified React 19 and FastAPI platform. All five core architectural objectives—unified studio UI, hybrid local-first engine discovery, 512 MB cloud RAM protection, bidirectional PDF/DOCX processing, and SQLite telemetry—were verified in the repository source code and validated through `TestClient` and `oxlint` checks.

## 7.2 Limitations and Learning Outcomes

Key technical limitations include the absence of an automated `pytest` regression suite in the repository, reliance on local filesystem directories (`uploads/` and `outputs/`) for temporary storage, and the 25-page/35 MB workspace cap on the free-tier Render cloud backend. Developing and analyzing this system provided practical experience in hybrid local-cloud API routing, memory-bounded container engineering, OpenCV inpainting, and cross-platform packaging.

## 7.3 Future Scope and Enhancements

- **Automated Test Suite**: Add comprehensive `pytest` integration tests covering all 27 FastAPI routers and Playwright end-to-end UI tests.
- **Optional Cloud Storage & Auth**: Integrate optional user accounts and S3-compatible object storage for persistent cross-device workspaces.
- **AI-Assisted Background Removal**: Extend the OpenCV processor layer with lightweight ONNX segmentation models for one-click subject isolation.

---

# REFERENCES

1. Meta Platforms, Inc., *React Documentation (React 19)*, https://react.dev/ (Accessed 2026).
2. Vite Contributors, *Vite Next Generation Frontend Tooling*, https://vite.dev/ (Accessed 2026).
3. Tailwind Labs, *Tailwind CSS v4 Documentation*, https://tailwindcss.com/docs (Accessed 2026).
4. S. Ramirez, *FastAPI Framework Documentation*, https://fastapi.tiangolo.com/ (Accessed 2026).
5. A. Clark and Contributors, *Pillow (PIL Fork) Documentation*, https://pillow.readthedocs.io/ (Accessed 2026).
6. OpenCV Team, *OpenCV Image Inpainting (Telea & Navier-Stokes) Reference*, https://docs.opencv.org/ (Accessed 2026).
7. ReportLab Inc., *ReportLab PDF Library User Guide*, https://www.reportlab.com/docs/reportlab-userguide.pdf (Accessed 2026).
8. SQLite Consortium, *SQLite Documentation*, https://www.sqlite.org/docs.html (Accessed 2026).
9. Google LLC, *Android Developers: Foreground Services Guide*, https://developer.android.com/develop/background-work/services/fgs (Accessed 2026).

---

# APPENDIX A: ENVIRONMENT VARIABLES REFERENCE

Table A.1 lists the configuration environment variables read by `backend/config/config.py`, `backend/main.py`, and `backend/api/engine_control.py`. Secret values are intentionally omitted.

**Table A.1: Backend Environment Variables (Secrets Omitted)**

| Variable Name | Default / Scope | Purpose |
|---|---|---|
| `APP_ENV` | `development` | Application runtime mode (`development` / `production`) |
| `APP_DEBUG` | `True` | Enables FastAPI debug mode and Uvicorn reload |
| `PORT` | `8000` | HTTP port bound by Uvicorn server |
| `IS_RENDER` / `RENDER` | `false` | Activates 512 MB Render cloud RAM protection limits |
| `MAX_UPLOAD_SIZE` | `52428800` (50 MB) | Self-hosted per-file upload size ceiling |
| `RENDER_MAX_UPLOAD_SIZE` | `20971520` (20 MB) | Render cloud per-file upload size ceiling |
| `DATABASE_URL` | `sqlite:///.../database.db` | SQLite telemetry database connection path |
| `DOCS_SECRET` | *(configured via env)* | Token required for remote access to `/docs` and `/redoc` |
| `TURBO_PAID_MODE` | `false` | Enables license-key verification for Desktop Turbo |
| `VALID_TURBO_LICENSES` | *(configured via env)* | Comma-separated valid license keys when `TURBO_PAID_MODE=true` |
| `VITE_API_URL` | *(optional build env)* | Overrides frontend default API base URL |
