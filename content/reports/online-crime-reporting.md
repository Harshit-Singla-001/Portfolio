# Online Crime Reporting System (OCRS) — Project Report


---

# ABSTRACT

Public safety and law enforcement agencies increasingly rely on digital platforms to bridge the communication gap between citizens and police administration. Traditional manual First Information Report (FIR) registration often introduces geographical barriers, delayed case tracking, paper-based record fragmentation, and limited transparency into resolved public safety incidents. The **Online Crime Reporting System (OCRS)** addresses these challenges by providing a unified, role-based web application built on the MERN stack (MongoDB, Express.js, React, and Node.js).

The primary objective of OCRS is to enable citizens to register securely, submit structured incident reports with supporting photographic evidence and geolocation verification, monitor live case progression, and access curated community safety resources. Simultaneously, the platform equips authorized police administrators with a centralized moderation console to review incoming FIRs, update investigation statuses (`Pending`, `Approved`, `Solved`, `Rejected`), publish sanitized records to a public safety database, manage user accounts, and configure global system policies dynamically.

Architecturally, OCRS separates concerns across a React 19 Single-Page Application (SPA) bundled with Vite, an Express 5 RESTful API server, and a MongoDB Atlas database modeled through Mongoose 9 ODM schemas. Security is enforced through JSON Web Tokens (JWT) stored in HTTP-only cookies, `bcryptjs` password hashing, IP-based rate limiting, toggleable SVG CAPTCHA challenges, automated 7-day account lockouts after repeated failed logins, and an AES-256-CBC encrypted 10-word mnemonic phrase recovery workflow powered by a drag-and-drop interface.

Overall, OCRS demonstrates how modern full-stack web engineering can modernize civic crime reporting, strengthen accountability through structured administrative moderation, and promote proactive community awareness while maintaining strict role-based access control and data validation.

---

# CHAPTER 1: INTRODUCTION

## 1.1 Introduction and Background
Timely and accurate reporting of criminal incidents is foundational to effective law enforcement and community safety. Historically, citizens seeking to lodge a First Information Report (FIR) or inquire about case progress have been required to visit a local police station in person, submit handwritten or typed statements, and rely on periodic physical follow-ups to learn whether an investigation has been initiated or resolved. This manual workflow creates friction for complainants—particularly in non-emergency situations, cyber incidents, or cases involving vulnerable populations—and burdens administrative staff with repetitive data entry and physical file archival.

The widespread adoption of broadband internet, mobile geolocation, and modern web frameworks has made it practical to digitize initial crime reporting and public safety communication. By transitioning routine intake, status tracking, and public awareness dissemination to a structured web platform, law enforcement agencies can standardize incident metadata, reduce transcription errors, and maintain auditable digital records. The **Online Crime Reporting System (OCRS)** is designed and implemented as a full-stack web application using the MERN technology stack (MongoDB, Express.js, React, and Node.js) to realize these capabilities in a cohesive, role-based environment.

## 1.2 Project Definition
The Online Crime Reporting System (OCRS) is a full-stack, role-based web platform that connects citizens with police administrators through two dedicated portals—a Citizen Portal and an Administrative Control Panel—backed by a RESTful API and a cloud-hosted NoSQL database. Citizens can create verified accounts using email-based One-Time Passwords (OTPs) and identity attributes (Aadhaar Number, PAN Number, and phone number), file structured FIRs with up to three photographic evidence attachments, save incomplete drafts locally, track the real-time status of their submissions, browse approved public safety records, and vote on community safety tips. Police administrators authenticate via a segregated staff collection and gain access to live operational metrics, an FIR moderation engine, user account controls, contact message management, safety tip authoring, and global system configuration toggles.

## 1.3 Statement of the Problem
Conventional paper-based or fragmented crime reporting workflows exhibit several operational and technical shortcomings:
- **Accessibility and Delay**: Citizens must physically travel to police stations during working hours to lodge complaints or request status updates, discouraging prompt reporting of non-emergency incidents such as theft or cybercrime.
- **Lack of Structured Metadata and Evidence**: Unstructured narratives omit critical fields such as standardized categories, severity priorities, timestamps, and verifiable location context, slowing triage by duty officers.
- **Opaque Case Progression**: Complainants rarely receive asynchronous visibility into whether a report is pending review, approved for investigation, solved, or rejected with reasons.
- **Account Security and Recovery Risks**: Civic portals handling sensitive personal and incident data require strong protection against brute-force attacks, automated bots, and unauthorized privilege escalation, alongside reliable self-service account recovery.
- **Limited Public Safety Feedback Loops**: Without a centralized mechanism to publish sanitized solved/approved records and curated safety advisories, communities lack actionable local awareness.

## 1.4 Project Objectives and Purposes
The principal objectives of OCRS are:
1. **Digitize End-to-End FIR Intake**: Provide a guided, validated web form supporting incident categorization (`Theft`, `Assault`, `Missing Person`, `Cyber Crime`, `Other`), automatic priority assignment (`High`, `Medium`, `Low`), geolocation verification, and multi-image evidence upload.
2. **Enforce Multi-Layered Security**: Protect user and staff accounts using `bcryptjs` password hashing, HTTP-only JWT session cookies, IP rate limiting (`20` requests per `15` minutes on authentication routes), toggleable `svg-captcha` challenges, automatic 7-day lockouts after `5` failed login attempts, and AES-256-CBC encrypted 10-word mnemonic recovery phrases.
3. **Streamline Administrative Moderation**: Equip police administrators with a unified dashboard to inspect private FIR details, transition statuses (`Pending`, `Approved`, `Solved`, `Rejected`), attach official review remarks, and automatically synchronize approved or solved cases to a sanitized public collection (`FIRPublicRecord`).
4. **Promote Community Safety Awareness**: Deliver a categorized Safety Tips Center with user voting (`like`/`dislike`) and a searchable Public FIR Database so citizens can stay informed about regional safety trends.
5. **Support Dynamic Governance**: Allow administrators to toggle user registration, login CAPTCHA enforcement, FIR filing availability, and maintenance mode at runtime via persistent configuration (`settings.json`).

## 1.5 Existing and Proposed Systems
In traditional manual systems, complaint registration relies on physical registers, isolated desktop spreadsheets, and telephone follow-ups. Searching historical records across categories or cities is slow, evidence photographs are stored separately from textual logs, and there is no automated synchronization between internal case files and public safety advisories.

The proposed OCRS platform replaces these disconnected steps with a unified three-tier web architecture. All citizen submissions are validated at both the React client and Express server layers before persistence in MongoDB Atlas. Automated Mongoose `pre('validate')` hooks compute case priority deterministically from the selected crime category (`Missing Person` and `Assault` receive `High` priority; `Theft` receives `Medium`; `Cyber Crime` and `Other` receive `Low`). When an administrator approves or solves a case, the backend automatically creates or updates a corresponding sanitized document in `FIRPublicRecord`, ensuring public transparency without exposing private reporter identities or sensitive addresses.

## 1.6 Project Scope
### 1.6.1 Inclusions
- Multi-step citizen registration with email OTP verification and 10-word mnemonic key generation.
- Role-based authentication and route protection for `user` (Citizen) and `admin` (Police Staff) roles.
- Complete FIR lifecycle: local draft saving, submission with geolocation check and up to 3 images (JPEG/JPG/PNG, max 5 MB each), user-side editing of pending FIRs, and administrative status moderation.
- Public FIR records browsing, categorized Safety Tips with upvote/downvote tracking, and a Contact & Feedback messaging center.
- Administrative user moderation (block/unblock, delete), report abuse flagging, and global site settings toggles.

### 1.6.2 Exclusions
- Real-time integration with external government Aadhaar/PAN verification APIs (identity numbers are format-validated and stored as user attributes rather than queried against UIDAI/NSDL).
- Native iOS/Android mobile applications (the system is delivered as a responsive web SPA).
- Automated machine-learning crime prediction or real-time WebSocket chat.

### 1.6.3 Target Users
- **Citizens (Registered Users)**: Individuals filing FIRs, tracking personal reports, and voting on safety tips.
- **Guest Visitors**: Unauthenticated users browsing public FIR records, safety tips, and informational pages (`About`, `Privacy Policy`, `Terms of Service`).
- **Police Administrators (Staff)**: Authorized personnel reviewing FIRs, managing user accounts, responding to feedback messages, and administering platform settings.

## 1.7 System Overview
Figure 1.1 illustrates the high-level architecture and interaction boundaries of OCRS. Citizens and Police Administrators interact with the React 19 + Vite Single-Page Application over HTTPS, which communicates with the Express 5 REST API. The API coordinates authentication, rate limiting, file uploads, and business logic before persisting structured documents to MongoDB Atlas and dispatching transactional emails via Brevo SMTP Relay.

![Figure 1.1: High-Level System Overview of OCRS](../assets/figures/fig_1_1_system_overview.png)

## 1.8 Chapter Summary
This chapter established the motivation, formal definition, problem statement, objectives, and operational scope of the Online Crime Reporting System (OCRS). By replacing fragmented manual reporting with a secure, role-based MERN web application, OCRS improves reporting accessibility, enforces structured moderation, and fosters community safety awareness. Chapter 2 surveys the specific technologies and libraries selected to implement this architecture.

---

# CHAPTER 2: SURVEY OF TECHNOLOGY

## 2.1 Technology Stack Overview
The Online Crime Reporting System (OCRS) is engineered using the MERN stack alongside specialized security, routing, and media-handling libraries. Every technology listed in Table 2.1 was verified directly in the project's root `package.json` and `server/package.json` manifests.

**Table 2.1: OCRS Verified Technology Stack Overview**

| Layer | Technology / Library | Version | Role in OCRS |
|---|---|---|---|
| Frontend Framework | React | ^19.2.7 | Component-based SPA user interface |
| Build Tool | Vite | ^8.1.1 | Fast HMR dev server & production bundling |
| Client Routing | React Router DOM | ^7.18.1 | Declarative routing & RBAC route guards |
| UI & Styling | Bootstrap / React Bootstrap | ^5.3.8 / ^2.10.10 | Responsive grid & accessible UI components |
| HTTP Client | Axios | ^1.18.1 | Promise-based API requests with credentials |
| Drag & Drop | @dnd-kit/core | ^6.3.1 | Interactive 10-word mnemonic recovery UI |
| Carousel & Icons | Swiper / React Icons | ^14.0.1 / ^5.7.0 | Sliders and vector iconography |
| Backend Runtime | Node.js (CommonJS) | LTS | Asynchronous server-side JavaScript runtime |
| Web Framework | Express | ^5.2.1 | REST API routing and middleware pipeline |
| Database & ODM | MongoDB Atlas & Mongoose | ^9.7.3 | Cloud NoSQL storage & schema validation |
| Authentication | JSON Web Token & BcryptJS | ^9.0.3 / ^3.0.3 | Stateless signed tokens & password hashing |
| Security & Anti-Bot | Express Rate Limit & Svg-Captcha | ^8.5.2 / ^1.4.0 | Brute-force throttling & SVG CAPTCHA |
| File & Email | Multer & Nodemailer | ^2.2.0 / ^9.0.3 | Multipart evidence uploads & SMTP OTPs |

## 2.2 Programming Languages
OCRS uses **JavaScript (ES6+)** uniformly across both client and server tiers, enabling shared mental models for JSON payloads, asynchronous `async/await` control flow, and modular code organization. The frontend utilizes **JSX** syntax compiled via Babel and Vite, alongside **HTML5** (`index.html` entry point and semantic form elements) and **CSS3** (`src/styles/variables.css`, `src/styles/App.css`, and Bootstrap utility classes) for responsive layout and dark-themed visual styling.

## 2.3 Frontend Technologies
- **React (`^19.2.7`) & Vite (`^8.1.1`)**: React powers the declarative component hierarchy, state hooks, and Context providers (`AuthContext` for session state and `ServerStatusContext` for backend health monitoring). Vite provides sub-second Hot Module Replacement (HMR) during development and optimized ES module bundling (`vite build`) for production deployment on Vercel (`vercel.json` SPA rewrites).
- **React Router DOM (`^7.18.1`)**: Manages client-side navigation across public, authentication, citizen (`/user/*`), and administrative (`/admin/*`) routes, enforced by the `ProtectedRoute` wrapper component.
- **Bootstrap (`^5.3.8`) & React Bootstrap (`^2.10.10`)**: Provides responsive containers, navigation bars, modals, alerts, badges, and form controls without custom CSS boilerplate.
- **Axios (`^1.18.1`)**: Centralizes HTTP communication to `VITE_API_URL` with cookie credential forwarding (`withCredentials: true`).
- **@dnd-kit/core (`^6.3.1`)**: Enables an accessible, drag-and-drop word-ordering interface on the `ForgotKey` page, allowing users to reconstruct their 10-word mnemonic recovery phrase from a pool containing decoy words.
- **Swiper (`^14.0.1`) & React Icons (`^5.7.0`)**: Swiper powers interactive content carousels, while React Icons supplies consistent vector icons across dashboards and navigation menus.

## 2.4 Backend Technologies
- **Node.js & Express (`^5.2.1`)**: Express structures the backend into modular route groups (`/api/auth`, `/api/user`, `/api/admin`, `/api/public`) and controller modules (`authController`, `firController`, `adminController`, `userController`, `tipController`, `messageController`). `app.set('trust proxy', 1)` ensures accurate client IP resolution behind reverse proxies.
- **Multer (`^2.2.0`)**: Handles `multipart/form-data` requests for FIR evidence uploads, enforcing a maximum of `3` files per submission, a `5 MB` per-file size limit, and strict MIME/extension filtering (`jpeg`, `jpg`, `png`). Uploaded files are stored in `server/uploads/` and optionally mirrored to `freeimage.host`.
- **Nodemailer (`^9.0.3`)**: Dispatches HTML/text transactional emails—including registration OTPs, password reset OTPs, and FIR status notifications—via Brevo SMTP Relay (`smtp-relay.brevo.com`, port `587`).
- **Svg-Captcha (`^1.4.0`)**: Generates 5-character alphanumeric SVG CAPTCHAs with noise level `3`, paired with a 5-minute JWT (`captchaToken`) for stateless verification without server-side session memory.

## 2.5 Database Technologies
- **MongoDB Atlas & Mongoose (`^9.7.3`)**: OCRS stores all persistent entities in MongoDB Atlas using Mongoose Object Data Modeling (ODM). Mongoose enforces schema types, required fields, `enum` constraints, sparse unique indexes (such as `aadhaar_number` on `User`), compound unique indexes (`{ user_id: 1, tip_id: 1 }` on `UserTipVote`), and `pre('validate')` lifecycle hooks. In `server/config/db.js`, the connection module explicitly configures public DNS resolvers (`8.8.8.8`, `8.8.4.4`, `1.1.1.1`) so `mongodb+srv://` SRV lookups resolve reliably across restricted local networks.

## 2.6 Security and Authentication Libraries
- **JSON Web Token (`jsonwebtoken` `^9.0.3`)**: Issues signed session tokens transmitted in HTTP-only cookies (with `Authorization: Bearer` header fallback in `authMiddleware.js`), as well as short-lived tokens for CAPTCHA and OTP verification steps.
- **BcryptJS (`^3.0.3`)**: Performs salted password hashing (cost factor `12` for seeded administrator accounts) and constant-time hash comparison during login.
- **Express Rate Limit (`^8.5.2`)**: Configures `authLimiter` in `rateLimitMiddleware.js` to cap authentication endpoints at `20` requests per `15`-minute window per IP address.
- **Node.js `crypto` Module**: Provides AES-256-CBC symmetric encryption (`encryptKey` and `decryptKey` in `authController.js`) using a 32-byte key derived from `JWT_SECRET` and a random 16-byte initialization vector (`iv`) to store each user's 10-word recovery phrase securely while allowing the server to reconstruct the drag-and-drop word pool during recovery.
- **CORS (`^2.8.6`) & Dotenv (`^17.4.2`)**: `cors` enables credentialed cross-origin requests between the Vite frontend and Express API, while `dotenv` loads environment variables from `server/.env` without hardcoding secrets in source files.

---

# CHAPTER 3: SYSTEM ANALYSIS AND DESIGN

## 3.1 Requirement Analysis
A structured requirement analysis was conducted to ensure that OCRS satisfies both citizen usability expectations and administrative security controls.

### 3.1.1 Functional Requirements
1. **User Registration & Verification**: The system shall support multi-step citizen registration (`SignupStep1` -> `VerifyOTP` -> `CompleteSignup`), validating alphabetic names, 10-digit phone numbers, unique email addresses, strong passwords (minimum 8 characters with uppercase, lowercase, digit, and special character), and generating a unique 10-word mnemonic recovery phrase.
2. **Authentication & Session Management**: The system shall authenticate both Citizens (`User` model) and Police Administrators (`Staff` model) via email and password, enforce optional SVG CAPTCHA verification, track failed login attempts, lock accounts for 7 days after 5 consecutive failures, and maintain sessions via HTTP-only JWT cookies.
3. **Password Recovery**: The system shall allow both `User` and `Staff` accounts to reset forgotten passwords either via a 6-digit email OTP or by ordering their 10-word mnemonic recovery phrase in a drag-and-drop interface.
4. **FIR Filing & Management**: Registered citizens shall be able to save FIR drafts locally, submit FIRs with incident metadata, geolocation verification, and up to 3 evidence images, view their personal FIR history, and edit FIRs while status remains `Pending`.
5. **Public Portal & Community Engagement**: Visitors and citizens shall be able to browse `Approved` and `Solved` public FIR records, read categorized safety tips, cast `like`/`dislike` votes (authenticated users, one vote per tip), and submit contact inquiries.
6. **Administrative Moderation & Governance**: Police administrators shall be able to view aggregate dashboard statistics, approve/solve/reject FIRs with review remarks, block/unblock or delete user accounts, manage safety tips (CRUD), moderate contact messages, and toggle global settings (`maintenanceMode`, `firSubmission`, `userRegistration`, `captchaEnabled`).

### 3.1.2 Non-Functional Requirements
- **Security**: Passwords hashed via `bcryptjs`; recovery keys encrypted via AES-256-CBC; sensitive routes guarded by `protect` and `adminOnly` middleware; authentication endpoints rate-limited to 20 requests per 15 minutes.
- **Reliability & Availability**: Health-check endpoint (`/api/health`) polled by `ServerStatusContext` to alert users of backend connectivity issues; custom DNS resolvers configured for MongoDB Atlas SRV reliability.
- **Usability & Responsiveness**: Responsive Bootstrap 5 layout compatible with desktop and mobile viewports; clear inline validation feedback.
- **Maintainability**: Modular MVC-style separation (`routes/`, `controllers/`, `models/`, `middleware/`, `utils/`) on the backend and feature-grouped pages/contexts on the frontend.

### 3.1.3 Software and Hardware Requirements
- **Development Software**: Node.js (LTS), npm, Git, Visual Studio Code (or modern IDE), MongoDB Atlas cluster, Brevo SMTP credentials, and a modern Chromium/Firefox web browser.
- **Minimum Hardware (Development / Client)**: Dual-core processor, 4 GB RAM (8 GB recommended), 500 MB free disk space, and active internet connection for MongoDB Atlas and SMTP relay.

## 3.2 Feasibility Analysis
- **Technical Feasibility**: The MERN stack is mature, open-source, and well-suited for JSON-driven REST APIs and reactive SPAs. All required capabilities—OTP email delivery (`nodemailer`), SVG CAPTCHA (`svg-captcha`), multipart file uploads (`multer`), and drag-and-drop UI (`@dnd-kit/core`)—are supported by actively maintained npm packages.
- **Economic Feasibility**: All core frameworks (React, Vite, Express, Mongoose, Bootstrap) and cloud free-tier services (MongoDB Atlas, Vercel, Render, Brevo SMTP) incur zero licensing cost for academic development and demonstration.
- **Operational Feasibility**: The two-portal role separation mirrors real-world police workflows (citizen intake vs. officer moderation), requiring minimal training for citizens and straightforward status-transition controls for administrators.

## 3.3 Planning and Scheduling
Project execution followed an iterative 12-week schedule organized into seven work packages: requirement analysis, database and authentication design, backend API and security middleware, frontend portals, evidence and mnemonic workflows, integration testing, and documentation. Figure 3.1 presents the project Gantt chart.

![Figure 3.1: Project Planning and Gantt Schedule](../assets/figures/fig_3_1_gantt_schedule.png)

## 3.4 Conceptual Models
### 3.4.1 Use Case Model
Figure 3.2 depicts the primary actors—`Guest Visitor`, `Citizen User`, and `Police Admin`—and their interactions within the OCRS system boundary.

![Figure 3.2: Use Case Diagram for Citizen User and Police Administrator](../assets/figures/fig_3_2_use_case.png)

### 3.4.2 Data Flow Diagram (Level 1)
Figure 3.3 illustrates the Level 1 Data Flow Diagram, showing how citizen credentials, FIR submissions, and administrative moderation decisions flow through core processes (`1.0 Auth & OTP`, `2.0 FIR Filing`, `3.0 Moderation`) into persistent data stores (`Users & Staff`, `FIRRecords`, and `FIRPublicRecords`).

![Figure 3.3: Context (Level 0) and Level 1 Data Flow Diagram](../assets/figures/fig_3_3_dfd_level0_1.png)

### 3.4.3 Sequence Diagram
Figure 3.4 details the end-to-end chronological sequence of an FIR submission by a citizen and its subsequent approval and public synchronization by a police administrator.

![Figure 3.4: Sequence Diagram for FIR Filing and Moderation Workflow](../assets/figures/fig_3_4_sequence_fir.png)

---

# CHAPTER 4: SYSTEM DESIGN

## 4.1 System Architecture
OCRS adopts a clean three-tier MERN architecture that decouples presentation, application logic, and data persistence (Figure 4.1).

![Figure 4.1: Three-Tier MERN System Architecture of OCRS](../assets/figures/fig_4_1_architecture.png)

1. **Presentation Tier (React 19 + Vite SPA)**: Renders role-specific views under `/auth/*`, `/user/*`, and `/admin/*`, manages global authentication state (`AuthContext`) and backend availability (`ServerStatusContext`), and enforces client-side route guards via `ProtectedRoute`.
2. **Application Tier (Node.js + Express 5 REST API)**: Exposes version-flexible route groups (`/api/auth`, `/api/user`, `/api/admin`, `/api/public`, plus non-`/api` aliases), enforces IP rate limiting (`authLimiter`), verifies JWT cookies/headers, processes multipart image uploads via `multer`, and dispatches transactional emails via `nodemailer`.
3. **Data & Storage Tier (MongoDB Atlas + Mongoose 9)**: Persists normalized and indexed document collections in MongoDB Atlas alongside static evidence files in `server/uploads/` and optional external hosting on `freeimage.host`.

## 4.2 Database Design
The OCRS database comprises eight Mongoose collections. Figure 4.2 illustrates the Entity-Relationship (ER) model and cardinality between collections.

![Figure 4.2: Entity-Relationship (ER) Diagram of OCRS MongoDB Collections](../assets/figures/fig_4_2_er_diagram.png)

### 4.2.1 Core Collection Schemas
Table 4.1 summarizes the `User` and `Staff` authentication collections, while Table 4.2 details the `FIRRecord` and `FIRPublicRecord` collections.

**Table 4.1: User and Staff Collection Schemas**

| Collection | Key Fields | Constraints & Indexes | Purpose |
|---|---|---|---|
| `User` | `full_name`, `dob`, `aadhaar_number`, `pan_number`, `address`, `phone_number`, `email`, `password_hash`, `recovery_key_hash`, `role`, `status`, `failed_attempts`, `blocked_until`, `last_login`, `profile_edited`, `reports_count` | `email` unique lowercase; `aadhaar_number` sparse unique; index on `phone_number`; `role` enum `['user','admin']`; `status` enum `['active','suspended','blocked']` | Stores citizen accounts, identity metadata, lockout state, and encrypted recovery keys |
| `Staff` | `full_name`, `dob`, `phone_number`, `aadhaar_number`, `pan_number`, `address`, `email`, `password_hash`, `recovery_key_hash`, `role`, `status`, `failed_attempts`, `last_login` | `email` unique lowercase; `role` enum `['admin']`; `status` enum `['active','suspended','blocked']` | Segregated collection for police administrator accounts |

**Table 4.2: FIRRecord and FIRPublicRecord Collection Schemas**

| Collection | Key Fields | Constraints & Indexes | Purpose |
|---|---|---|---|
| `FIRRecord` | `user_id` (ref `User`), `title`, `category`, `priority`, `description`, `incident_date`, `incident_time`, `city`, `full_address`, `current_address`, `suspect_description`, `witness_description`, `status`, `admin_review`, `images` | `category` enum `['Theft','Assault','Missing Person','Cyber Crime','Other']`; `priority` auto-set (`High`/`Medium`/`Low`); `status` enum `['Pending','Approved','Solved','Rejected']`; `images` max 3; indexes on `user_id`, `category`, `city`, `status` | Primary private store for all citizen-filed FIRs |
| `FIRPublicRecord` | `fir_id` (ref `FIRRecord`), `city`, `category`, `incident_datetime`, `status`, `description`, `admin_review`, `created_at` | Indexes on `fir_id`, `category`, `city`, `status` | Sanitized public mirror for `Approved` and `Solved` FIRs |

Supporting collections include `SafetyTip` (`title`, `category` enum across four safety domains, `content`, `short_description`, `likes_count`), `UserTipVote` (`user_id`, `tip_id`, `vote_type` with a compound unique index on `{ user_id: 1, tip_id: 1 }`), `UserMessage` (`user_id`, `name`, `email`, `subject`, `message` min 10 chars, `status` enum `['unread','read','replied']`), and `Report` (`reporter_id`, `user_id`, `fir_id`, `reason` with a `pre('validate')` guard requiring at least one target).

## 4.3 Module Description
- **Authentication & Recovery Module**: Handles 3-step OTP signup, login with optional CAPTCHA, 7-day lockout enforcement, and dual-mode password recovery (Email OTP or 10-word drag-and-drop mnemonic phrase) across both `User` and `Staff` models.
- **Citizen FIR Module**: Provides local draft persistence, multi-field FIR submission with geolocation verification and 3-image evidence upload, personal FIR listing (`MyFIRs`), and editing of `Pending` FIRs.
- **Public Awareness Module**: Serves approved/solved public FIR records (`FIRRecords`, `FIRDetails`), categorized safety tips (`SafetyTips`), and authenticated tip voting.
- **Administrative Moderation Module**: Delivers live dashboard statistics (`/api/admin/stats`), FIR status transitions and review comments, user blocking/deletion, contact message triage, safety tip CRUD, and runtime `settings.json` management.

## 4.4 API and Route Design
Table 4.3 documents the verified REST API endpoints exposed by the Express 5 backend.

**Table 4.3: Verified REST API Endpoints**

| Route Group | Method & Path | Auth / Middleware | Responsibility |
|---|---|---|---|
| Auth (`/api/auth`) | `GET /captcha`, `GET /settings` | Public | Fetch SVG CAPTCHA & public site toggles |
| Auth (`/api/auth`) | `POST /signup`, `/verify-otp`, `/complete-signup` | `authLimiter` | 3-step citizen registration & OTP verification |
| Auth (`/api/auth`) | `POST /login`, `POST /logout`, `GET /me` | `authLimiter` / `protect` | Authenticate, clear cookie, or inspect session |
| Auth (`/api/auth`) | `POST /forgot-password`, `/forgot-otp*`, `/forgot-key*`, `/reset-password` | `authLimiter` | OTP and 10-word mnemonic password recovery |
| User (`/api/user`) | `GET /profile`, `PUT /profile` | `protect` | View and update citizen profile |
| User (`/api/user`) | `POST /fir/file`, `GET /fir/my-firs`, `GET /fir/my-fir-details/:id`, `PUT /fir/edit/:id`, `POST /fir/report` | `protect` | File, list, inspect, edit pending FIRs, or report abuse |
| User (`/api/user`) | `POST /tips/:id/vote`, `GET /tips/:id/vote-status`, `POST /messages` | `protect` / `optionalProtect` | Vote on safety tips & submit contact messages |
| Admin (`/api/admin`) | `GET /stats`, `GET /firs`, `GET /fir/details/:id`, `PUT /fir/status/:id` | `protect`, `adminOnly` | Dashboard metrics & FIR moderation |
| Admin (`/api/admin`) | `GET /users`, `PUT /user/:id/block`, `DELETE /user/:id` | `protect`, `adminOnly` | User listing, block toggle, and deletion |
| Admin (`/api/admin`) | `GET/PUT /settings`, `GET/PUT /profile`, `/messages*`, `/tips*` | `protect`, `adminOnly` | Global settings, admin profile, messages & tips CRUD |
| Public (`/api/public`) | `GET /fir-records`, `GET /fir-details/:id`, `GET /tips`, `GET /tip-details/:id` | Public | Browse approved/solved FIRs & safety tips |

## 4.5 Authentication, Authorization, and Core Workflow Design
Figure 4.3 illustrates the combined authentication, brute-force lockout, and mnemonic recovery workflow implemented in `authController.js` and `authMiddleware.js`.

![Figure 4.3: Authentication, Lockout, and Mnemonic Recovery Flow](../assets/figures/fig_4_3_auth_recovery_flow.png)

When a login request arrives, `authLimiter` first enforces the 20-requests-per-15-minutes IP quota. Next, `authController.login` verifies the optional `captchaToken` (when `captchaEnabled` is true in `settings.json`), checks account `status` and `blocked_until`, and compares the password against `password_hash` via `bcryptjs`. Five consecutive failures trigger a 7-day `blocked` status. On success, a signed JWT is issued in an HTTP-only cookie. If a user or staff member forgets their password, the recovery endpoints search both `User` and `Staff` collections and verify either a 6-digit email OTP or the decrypted 10-word mnemonic phrase reassembled via `@dnd-kit/core`.

## 4.6 Code Brief Explanation
Two core server-side patterns enforce data integrity and access control cleanly:

1. **Deterministic Priority Assignment (`server/models/FIRRecord.js`)**: Before Mongoose validates a new or updated FIR document, a `pre('validate')` hook assigns `priority` automatically from `category`, preventing client-side tampering:
```javascript
firRecordSchema.pre('validate', function(next) {
  if (this.category) {
    if (this.category === 'Missing Person' || this.category === 'Assault') {
      this.priority = 'High';
    } else if (this.category === 'Theft') {
      this.priority = 'Medium';
    } else {
      this.priority = 'Low';
    }
  }
  if (typeof next === 'function') next();
});
```

2. **Stateless CAPTCHA Token Verification (`server/utils/captcha.js`)**: Instead of storing CAPTCHA answers in server memory, `generateCaptcha()` signs the lowercase answer inside a 5-minute JWT (`captchaToken`), enabling stateless verification across horizontally scaled instances.

---

# CHAPTER 5: SYSTEM IMPLEMENTATION

## 5.1 Development Environment and Project Structure
OCRS was developed in a dual-package workspace (`d:\crs`) separating the Vite/React frontend at the repository root from the Express/Mongoose backend inside `server/`. Key directories include:
- `src/components/`: Reusable UI and guard components (`Navbar.jsx`, `Footer.jsx`, `ProtectedRoute.jsx`, `Captcha.jsx`, `ServerStatusAlert.jsx`).
- `src/context/`: Global React Context providers (`AuthContext.jsx`, `ServerStatusContext.jsx`).
- `src/pages/auth/`: Authentication and recovery views (`SignupStep1.jsx`, `VerifyOTP.jsx`, `CompleteSignup.jsx`, `ForgotPassword.jsx`, `ForgotOTP.jsx`, `ForgotKey.jsx`, `ResetPassword.jsx`).
- `src/pages/user/`: Citizen portal views (`Home.jsx`, `FileFIR.jsx`, `MyFIRs.jsx`, `MyFIRDetails.jsx`, `FIRRecords.jsx`, `FIRDetails.jsx`, `SafetyTips.jsx`, `Contact.jsx`, `Profile.jsx`, `About.jsx`, `PrivacyPolicy.jsx`, `TermsOfService.jsx`).
- `src/pages/admin/`: Police administrator views (`Dashboard.jsx`, `ManageFIRs.jsx`, `AdminFIRDetails.jsx`, `ManageUsers.jsx`, `ManageTips.jsx`, `ContactMessages.jsx`, `SiteSettings.jsx`, `AdminProfile.jsx`, `Help.jsx`).
- `server/`: Express entry point (`server.js`), MongoDB connection (`config/db.js`), runtime toggles (`config/settings.json`), middleware (`authMiddleware.js`, `rateLimitMiddleware.js`), 8 Mongoose models, 4 route files, 6 controllers, and utility modules (`captcha.js`, `mailer.js`, `recovery.js`, `seedData.js`).

## 5.2 Frontend Implementation
The React 19 SPA initializes `BrowserRouter`, `ServerStatusProvider`, and `AuthProvider` inside `src/App.jsx`. `ServerStatusContext` monitors `/api/health` and displays `ServerStatusAlert` if the backend is unreachable. `ProtectedRoute` inspects `user.role` from `AuthContext` and restricts `/user/*` routes to `'user'` and `/admin/*` routes to `'admin'`, redirecting unauthenticated visitors to the login page (`/`).

On the `FileFIR` page, citizens complete a structured incident form with category selection, date/time pickers, address fields, browser Geolocation API capture, and optional evidence image selection (up to 3 files). Incomplete forms can be saved locally as drafts and resumed later. On the `ForgotKey` page, `@dnd-kit/core` renders a draggable word pool containing the user's 10 recovery words mixed with decoy words from `WORDS_POOL`, requiring exact sequence reconstruction before password reset is permitted.

## 5.3 Backend and Database Implementation
`server/server.js` initializes Express 5, applies `cors` with `credentials: true`, mounts static evidence serving at `/uploads`, and registers all four route groups under both `/api/*` and root aliases. Upon database connection via `config/db.js`, the server executes a self-healing step on `User` (unsetting `null` `aadhaar_number` fields so the sparse unique index behaves correctly) and seeds default `Staff` (`admin@crs.com`), sample `User` profiles, and initial `SafetyTip` records if collections are empty.

In `firController.js`, `fileFIR` checks `settings.json` (`firSubmission`), processes up to 3 JPEG/JPG/PNG images (max 5 MB each) via `multer`, verifies geolocation permission metadata, validates the incident date calendar year, saves the `FIRRecord`, and increments the user's `reports_count`. When an administrator updates an FIR status to `Approved` or `Solved` in `adminController.js`, the backend synchronizes a sanitized entry in `FIRPublicRecord` without exposing sensitive reporter details.

## 5.4 Validation and Security Mechanisms
- **Input & Schema Validation**: `authController.js` enforces alphabetic names, valid email format, exact 10-digit phone numbers, and strong passwords (length >= 8, uppercase, lowercase, digit, special character). Mongoose schemas enforce `enum` constraints and unique indexes.
- **Session & Role Protection**: `authMiddleware.js` extracts JWTs from HTTP-only cookies (with `Authorization: Bearer` fallback), verifies signatures with `JWT_SECRET`, and checks `user.status`—automatically lifting expired `blocked_until` lockouts.
- **Brute-Force & Bot Defense**: `rateLimitMiddleware.js` restricts auth routes to `20` requests per `15` minutes per IP; `svg-captcha` challenges can be toggled globally via `SiteSettings`.
- **Encrypted Recovery Phrases**: `recovery.js` draws 10 unique words from a 50-word pool, encrypted with AES-256-CBC (`crypto.createCipheriv`) using a 32-byte key derived from `JWT_SECRET` and a random 16-byte IV.

## 5.5 Screenshots of the System
Figures 5.1 and 5.2 reserve dedicated spaces for genuine application captures of the Citizen Portal and Police Administrator Dashboard. Refer to `SCREENSHOT_INSERTION_GUIDE.md` for capture URLs and replacement instructions.

![Figure 5.1: Citizen Portal — Login & FIR Filing Interface](../assets/figures/placeholder_5_1_user_portal.png)

![Figure 5.2: Police Administrator Dashboard & FIR Moderation Interface](../assets/figures/placeholder_5_2_admin_dashboard.png)

## 5.6 Testing Methodology and Deployment Configuration
The frontend is configured for static Single-Page Application (SPA) deployment on Vercel: `vercel.json` defines a catch-all rewrite rule (`/(.*)` -> `/index.html`) so client-side React Router paths resolve cleanly on direct browser refresh. During local development, Vite serves the client on port `5173` while `nodemon --ignore config/settings.json server.js` runs the Express backend on port `5000`, preventing runtime toggle updates from triggering unnecessary server restarts.

For cloud Node.js hosting (such as Render), `server/server.js` enables `app.set('trust proxy', 1)` so `express-rate-limit` inspects the true client IP behind reverse proxies. Operational readiness is supported by `/api/health` (monitored continuously by `ServerStatusContext` in the frontend) and `/api/test-smtp` (verifying Brevo SMTP connectivity). Because `server/package.json` does not define an automated unit-test suite, verification relies on Vite production build checks (`npm run build`), ESLint static analysis (`npm run lint`), and the structured functional and security test cases documented in Chapter 6.

## 5.7 Chapter Summary
This chapter detailed the implementation of OCRS across its React 19 frontend, Express 5 REST API, and MongoDB Atlas persistence layer, including role-based route protection, multipart evidence handling, AES-256-CBC mnemonic recovery, and deployment configuration. Chapter 6 presents the verification strategy and test case matrix.

---

# CHAPTER 6: TEST CASES

## 6.1 Test Strategy
System verification combines Vite production build checks with structured functional and security test cases covering authentication, FIR filing, and administrative moderation. Only checks directly executed in this workspace are marked `Pass`; unexecuted runtime API/UI cases are marked `Not executed`.

## 6.2 Functional and Security Test Cases
Table 6.1 presents the core test suite for OCRS.

**Table 6.1: Functional, Security, and Build Verification Test Cases**

| Test ID | Test Description | Expected Result | Status |
|---|---|---|---|
| TC-01 | Vite production build (`npm run build`) of React 19 frontend | Bundle compiles cleanly into `dist/` without syntax or import errors | Pass |
| TC-02 | Citizen 3-step registration (`/api/auth/signup`, `verify-otp`, `complete-signup`) | Validates inputs, sends 6-digit OTP via SMTP, creates `User` with 10-word encrypted recovery key | Not executed |
| TC-03 | Login with invalid password 5 consecutive times | `failed_attempts` increments to 5 and account is locked (`blocked_until` +7 days) | Not executed |
| TC-04 | Rate limiter on `/api/auth/login` (>20 requests in 15 min) | `authLimiter` returns HTTP 429 with rate-limit message | Not executed |
| TC-05 | Mnemonic password recovery for `User` and `Staff` (`/api/auth/forgot-key*`) | Decrypted 10-word pool returned; valid DnD sequence allows password reset | Not executed |
| TC-06 | File FIR with geolocation & 3 evidence images (`/api/user/fir/file`) | `FIRRecord` saved with auto-computed `priority` (`High`/`Medium`/`Low`) and `Pending` status | Not executed |
| TC-07 | File FIR with >3 images or unsupported file type (e.g., `.pdf`) | `multer` rejects upload with HTTP 400 validation error | Not executed |
| TC-08 | Admin FIR moderation (`PUT /api/admin/fir/status/:id` -> `Approved`) | `FIRRecord` updated and sanitized entry synced to `FIRPublicRecord` | Not executed |
| TC-09 | Role-based access guard: Citizen token accessing `/api/admin/stats` | `adminOnly` middleware rejects request with HTTP 403 | Not executed |
| TC-10 | Safety tip voting uniqueness (`POST /api/user/tips/:id/vote`) | `UserTipVote` compound unique index `{ user_id, tip_id }` prevents duplicate votes | Not executed |

---

# CHAPTER 7: CONCLUSION AND FUTURE SCOPE

## 7.1 Project Summary and Achievement of Objectives
The Online Crime Reporting System (OCRS) successfully delivers a full-stack, role-based web application on the MERN stack that digitizes citizen crime reporting, case status tracking, and police administrative moderation. All primary objectives defined in Chapter 1 were implemented in the codebase: structured FIR submission with automatic priority classification and evidence uploads, multi-layered authentication with rate limiting and mnemonic recovery, a dedicated Administrative Control Panel with live statistics and public record synchronization, and a community Safety Tips Center with voting.

## 7.2 Key Technical Outcomes
- **Role-Segregated Architecture**: Clean separation between Citizen (`User`) and Police Administrator (`Staff`) models, API route groups (`/api/user` vs. `/api/admin`), and React `ProtectedRoute` guards.
- **Defense-in-Depth Security**: Combines `bcryptjs` password hashing, HTTP-only JWT cookies, IP-based `express-rate-limit` throttling (`20` requests per `15` minutes), toggleable `svg-captcha` challenges, 7-day failed-attempt lockouts, and AES-256-CBC encrypted 10-word mnemonic recovery phrases.
- **Automated Sanitization & Priority Triage**: Mongoose `pre('validate')` hooks compute FIR priority deterministically, while `FIRPublicRecord` exposes only sanitized `Approved` and `Solved` case summaries to the public.

## 7.3 Limitations
1. **No Automated Test Suite**: Neither the frontend nor `server/package.json` currently includes automated unit or integration tests (e.g., Jest/Supertest or Playwright), requiring manual verification of runtime API and UI flows.
2. **Database Fallback Discrepancy**: Although `README.md` mentions an automatic `MongoDB Memory Server` fallback, `server/package.json` and `server/config/db.js` connect exclusively to `MONGODB_URI` (MongoDB Atlas) and exit on connection failure.
3. **External Identity & Media Dependencies**: Aadhaar and PAN inputs are stored and format-checked locally rather than verified against live government APIs, and `freeimage.host` evidence mirroring relies on third-party availability.
4. **File-Based Runtime Settings**: Global toggles in `server/config/settings.json` are persisted on local disk, which does not synchronize across ephemeral multi-instance cloud containers without a shared database collection.

## 7.4 Learning and Experience
Developing OCRS provided practical experience in full-stack JavaScript engineering—specifically designing Mongoose schemas with sparse and compound unique indexes, implementing stateless JWT and CAPTCHA flows in Express 5, handling multipart file uploads with `multer`, building accessible drag-and-drop recovery interfaces with `@dnd-kit/core`, and coordinating cross-origin cookie authentication between a Vite/React SPA and an Express REST API.

## 7.5 Future Scope and Enhancements
- **Automated Testing & CI/CD**: Introduce Jest + Supertest API integration tests and Playwright end-to-end tests in GitHub Actions.
- **Database-Backed Settings & Audit Logs**: Migrate `settings.json` into a MongoDB collection and add an immutable administrative audit trail for FIR status changes.
- **Real-Time Notifications & Geospatial Mapping**: Integrate WebSockets (Socket.io) for instant FIR status alerts and interactive Leaflet/Mapbox incident heatmaps.
- **Official PDF/Signed FIR Receipts**: Provide downloadable, digitally signed FIR acknowledgement receipts for citizens once a report is registered.

---

# REFERENCES

1. React Team, "React Documentation (v19)," Meta Open Source. Available: https://react.dev/
2. Vite Contributors, "Vite: Next Generation Frontend Tooling," Available: https://vite.dev/
3. Remix Software, "React Router Documentation (v7)," Available: https://reactrouter.com/
4. OpenJS Foundation, "Express.js — Node.js Web Application Framework (v5)," Available: https://expressjs.com/
5. MongoDB Inc., "MongoDB Atlas & Mongoose ODM Documentation," Available: https://mongoosejs.com/docs/
6. Auth0 / Okta, "JSON Web Tokens (JWT) — RFC 7519 & node-jsonwebtoken," Available: https://jwt.io/
7. Nodemailer Contributors, "Nodemailer — Send e-mails from Node.js," Available: https://nodemailer.com/
8. Dnd Kit Contributors, "@dnd-kit/core — Modern Drag and Drop Toolkit for React," Available: https://docs.dndkit.com/
9. Bootstrap Team, "Bootstrap v5 & React-Bootstrap Documentation," Available: https://react-bootstrap.netlify.app/
10. Express Rate Limit Contributors, "express-rate-limit Middleware," Available: https://express-rate-limit.mintlify.app/

---

# APPENDIX A: ENVIRONMENT VARIABLES REFERENCE

Table A.1 lists the environment variables required to configure the OCRS frontend and backend, verified from `.env.example` and `server/.env.example`. Secret values are intentionally omitted.

**Table A.1: Verified Environment Variables (No Secrets)**

| Scope | Variable Name | Purpose |
|---|---|---|
| Frontend (`.env`) | `VITE_API_URL` | Base URL of the Express backend API (e.g., `http://localhost:5000/api`) |
| Backend (`server/.env`) | `PORT` | HTTP port for the Express server (default `5000`) |
| Backend (`server/.env`) | `NODE_ENV` | Runtime environment (`development` or `production`) |
| Backend (`server/.env`) | `MONGODB_URI` | MongoDB Atlas connection string (`mongodb+srv://...`) |
| Backend (`server/.env`) | `JWT_SECRET` | Secret key used to sign JWTs and derive the AES-256-CBC encryption key |
| Backend (`server/.env`) | `EMAIL_USER` | SMTP authentication username (e.g., Brevo SMTP relay) |
| Backend (`server/.env`) | `EMAIL_PASS` | SMTP authentication password or API key |
| Backend (`server/.env`) | `SENDER_EMAIL` | Verified sender email address for OTP and notification emails |
| Backend (`server/.env`) | `FRONTEND_URL` | Allowed frontend origin URL for CORS configuration |
