# Library Management System — Project Report


---

# ABSTRACT

Academic institutions manage substantial inventories of textbooks, reference volumes, and student circulation records that require strict transactional accuracy, role-based access control, and transparent fine accounting. Manual ledger-based library administration is prone to inventory discrepancies, delayed overdue tracking, and inconsistent enforcement of borrowing policies. To address these operational challenges, this project presents the design and implementation of a **Library Management System**, a web-based relational database application built using Python, Flask, MySQL 8.0, and SQLite 3.

The system is architected around a normalized Third Normal Form (3NF) relational schema comprising eight interconnected tables—`users`, `students`, `categories`, `authors`, `books`, `book_authors`, `issued_books`, and `fines`—enforcing referential integrity through foreign keys, domain validation via check constraints, and query optimization through targeted secondary indexes. A central architectural contribution of the project is its dual-engine database abstraction layer (`db.py`), which detects the availability of a local MySQL 8.0 server at runtime and seamlessly operates in either Dual-Engine Synchronized Mode (mirroring all mutating operations across MySQL and SQLite) or standalone SQLite Primary Mode, while also supporting automatic schema and data migration from SQLite to MySQL.

Application workflows are divided into three modular Flask blueprints covering authentication (`auth_bp`), librarian administration (`admin_bp`), and student self-service (`student_bp`). Student book checkout is governed by an atomic five-rule verification pipeline—checking borrowing permission status, active loan limits, unpaid fine balances, duplicate active loans, and row-level copy availability—wrapped within ACID-compliant database transactions (`START TRANSACTION`, `COMMIT`, and `ROLLBACK`). In addition, the system demonstrates database-level Data Control Language (DCL) privileges alongside application-level borrowing controls and integrates a live SQL query inspector for educational transparency.

---

# CHAPTER 1: INTRODUCTION

## 1.1 Introduction and Background

Modern academic libraries serve as foundational knowledge hubs within colleges and universities, supporting coursework, research, and independent study across diverse engineering and science disciplines. As student enrollment and catalog volumes expand, managing physical book circulation, multi-author cataloging, borrowing eligibility, and overdue fine assessment manually becomes increasingly error-prone. Paper registers and disconnected spreadsheets lack atomic concurrency control, fail to enforce relational integrity across student and book records, and make analytical reporting—such as identifying overdue loans or popular titles—time-consuming.

A Database Management System (DBMS) provides a structured, reliable, and queryable foundation for automating these library workflows. By modeling library entities in a normalized relational database, institutions can guarantee that physical copy counts remain consistent with active loan records, that students cannot bypass borrowing limits, and that financial penalties are calculated deterministically. The **Library Management System** developed in this project is an academic DBMS web application engineered to demonstrate core relational database principles—including Third Normal Form (3NF) schema design, Transaction Control Language (TCL) atomicity, Data Control Language (DCL) privilege separation, and complex SQL reporting—within a practical, interactive web interface.

## 1.2 Project Definition

The **Library Management System** is a role-based web application built with Python 3, Flask 3, Jinja2 templates, Vanilla CSS3/JavaScript, and a dual-engine relational persistence layer supporting both **MySQL 8.0 (InnoDB)** and **SQLite 3**. The system provides two distinct user portals:

- **Librarian / Administrator Portal (`/admin/*`)**: Enables library staff to manage student profiles, maintain the catalog of books, authors, and subject categories, grant or revoke student borrowing permissions, record fine settlements, and execute analytical SQL reports.
- **Student Self-Service Portal (`/student/*`)**: Enables authenticated students to search the catalog, issue available books subject to automated policy checks, return borrowed books with automatic overdue fine calculation, inspect personal loan history, and view outstanding fines.

To enhance its value as a DBMS learning and demonstration platform, the application includes a **Live SQL Query Inspector** in the user interface that displays the exact parameterized SQL statements, execution durations, and transaction boundaries (`START TRANSACTION`, `COMMIT`, `ROLLBACK`) executed during each page load or form submission.

## 1.3 Statement of the Problem

Traditional manual library workflows and naive CRUD prototypes suffer from several critical operational and architectural deficiencies:

1. **Inventory Synchronization Errors**: Without atomic database transactions, concurrent or interrupted checkout operations can decrement available book counts without recording a loan, or record a loan without updating shelf availability.
2. **Inconsistent Policy Enforcement**: Enforcing institutional rules—such as a maximum loan quota, blocking checkout for students with unpaid fines, or preventing duplicate active loans of the same title—requires multi-table verification inside a single transactional boundary.
3. **Lack of Relational Normalization**: Storing comma-separated author names or repeated category descriptions inside a single `books` table violates First and Third Normal Forms, leading to update anomalies and redundant storage.
4. **Environment Portability Barriers**: Academic database projects configured exclusively for a local MySQL server often fail to run during evaluation or demonstration on machines where MySQL is not installed or running.
5. **Conflation of Database vs. Application Security**: Students often confuse SQL-level Data Control Language (`GRANT`/`REVOKE` on database user accounts) with application-level business permissions (toggling a student's checkout eligibility).

## 1.4 Project Objectives and Purposes

The primary objectives of this project are defined as follows:

- **Design a 3NF Relational Database**: Model `users`, `students`, `categories`, `authors`, `books`, `book_authors`, `issued_books`, and `fines` in Third Normal Form with explicit primary keys, foreign keys, `CHECK` constraints, and secondary indexes.
- **Guarantee ACID Transactional Integrity**: Implement atomic checkout and return workflows using `get_db_transaction()` and row-level locking (`SELECT ... FOR UPDATE` in MySQL) so inventory counts and loan records never diverge.
- **Provide Dual-Engine Database Resilience**: Build an automatic database detection and synchronization layer (`db.py`) supporting Dual-Engine Synchronized Mode (MySQL + SQLite), standalone SQLite Primary Mode, and automatic SQLite-to-MySQL migration.
- **Enforce Role-Based Access and Library Invariants**: Separate Administrator and Student routes via session decorators (`@admin_required`, `@student_required`) and enforce all library business rules (maximum 3 active books, 14-day loan period, ₹5.00/day overdue fine, borrowing permission check, and unpaid fine block).
- **Demonstrate SQL DCL, TCL, and Analytical DQL**: Supply dedicated SQL scripts (`schema.sql`, `sample_data.sql`, `queries.sql`, `tcl.sql`, `dcl.sql`) alongside a live web-based SQL query inspector and analytical reports dashboard.

## 1.5 Existing and Proposed Systems

### 1.5.1 Existing System

In a conventional manual or semi-automated college library setup, circulation clerks record book issues in physical registers or standalone spreadsheets. Verifying whether a student already holds three books or owes an overdue fine requires manual cross-referencing across multiple sheets. Furthermore, if a power failure or application crash occurs mid-operation, partial updates leave inventory counts inaccurate.

### 1.5.2 Proposed System

The proposed **Library Management System** replaces manual cross-referencing with a centralized relational database and a modular Flask web backend. Every checkout request is validated against five deterministic rules inside an atomic database transaction. If any rule fails, the transaction exits cleanly without modifying inventory. Overdue fines are computed automatically at return time based on the configured daily rate (`₹5.00/day` after a `14-day` loan period). Moreover, the dual-engine persistence layer ensures zero-configuration portability via SQLite while delivering full MySQL 8.0 InnoDB concurrency and DCL capabilities whenever a MySQL server is available.

## 1.6 Project Scope

### 1.6.1 Inclusions

- Dual-role authentication (`/login`, `/logout`) with PBKDF2/Werkzeug password hash verification.
- Full CRUD management for students, books, authors, and categories, including many-to-many book-author mapping.
- Student self-service book issue and return workflows enforcing all configured business invariants.
- Application-level borrowing permission toggling (`GRANTED` / `REVOKED`) and fine settlement tracking (`UNPAID` / `PAID`).
- Five analytical SQL reports (top borrowed books, students at max limit, non-borrowers subquery, category distribution, and overdue loans).
- Dual-engine MySQL 8.0 and SQLite 3 synchronization and query adaptation.

### 1.6.2 Exclusions

- Online payment gateway integration (fine settlement is recorded manually by the librarian in the admin portal).
- Email or SMS notification dispatch for upcoming due dates.
- Barcode/RFID hardware scanner integration and cloud production deployment infrastructure.

### 1.6.3 Target Users

The system serves two primary user groups: **Librarians / Administrators**, who oversee catalog inventory, student eligibility, fine collection, and circulation analytics; and **Students**, who browse available titles, borrow and return books, and monitor their loan history and dues.

## 1.7 System Overview

At startup (`app.py`), the application initializes its database subsystem (`init_db_system()` in `db.py`), probing the configured MySQL host (`127.0.0.1:3306`) and automatically selecting either Dual-Engine Synchronized Mode or SQLite Primary Mode. Requests are routed through three Flask Blueprints (`auth_bp`, `admin_bp`, `student_bp`), rendered via responsive Jinja2 templates, and instrumented to surface executed SQL statements in real time.

## 1.8 Chapter Summary

This chapter introduced the problem domain of academic library management, defined the scope and objectives of the proposed system, contrasted manual ledger-based workflows with the proposed transactional architecture, and outlined the dual-engine MySQL and SQLite approach. By establishing clear functional boundaries between librarian administration and student self-service, the system provides a structured foundation for relational integrity and automated policy enforcement.

In addition, the chapter highlighted the educational significance of separating application-level borrowing permissions from native database-level Data Control Language (DCL) privileges, ensuring that both business-rule governance and DBMS access control are clearly demonstrated. Chapter 2 surveys the programming languages, web framework components, security utilities, and database technologies utilized to realize this system.

---

# CHAPTER 2: SURVEY OF TECHNOLOGY

## 2.1 Technology Stack Overview

The Library Management System is constructed using a lightweight, standards-compliant web and database technology stack chosen for clarity, relational rigor, and minimal external framework overhead. Table 2.1 summarizes the verified technologies and libraries used across the application layers.

**Table 2.1: Verified Technology Stack Overview**

| Layer | Technology / Library | Purpose in Project |
|---|---|---|
| Programming Language | Python 3 | Backend routing, business logic, and DB abstraction |
| Web Framework | Flask (`>= 3.0.0`) | Application factory, Blueprints, Jinja2, sessions |
| Security Utility | Werkzeug (`>= 3.0.0`) | PBKDF2 password hashing and verification |
| Primary RDBMS | MySQL 8.0 (InnoDB) | Transactional relational storage, row locking, DCL |
| Fallback / Mirror RDBMS | SQLite 3 (stdlib `sqlite3`) | Zero-config local database and dual-write mirror |
| MySQL Driver | `mysql-connector-python` (`>= 8.0.0`) | Connection pooling and parameterized MySQL queries |
| Configuration | `python-dotenv` (`>= 1.0.0`) | Loading `.env` settings into `Config` |
| Frontend Markup & Style | HTML5, Jinja2, Vanilla CSS3 | Server-rendered responsive UI without CSS bloat |
| Client Scripting | Vanilla JavaScript | Confirmation modals and client-side interactions |

## 2.2 Programming Languages

### 2.2.1 Python 3

Python serves as the sole backend programming language. Its readability, native `sqlite3` standard library support, `contextlib.contextmanager` decorator for clean transaction scoping, and `datetime`/`decimal` modules make it well suited for implementing deterministic financial fine calculations and database abstraction layers.

### 2.2.2 Structured Query Language (SQL)

SQL is used directly—without an Object-Relational Mapper (ORM)—to preserve complete transparency over Data Definition Language (DDL), Data Manipulation Language (DML), Data Query Language (DQL), Transaction Control Language (TCL), and Data Control Language (DCL) operations. Writing explicit parameterized SQL queries enables direct inspection of joins, aggregations, subqueries, and row locks.

### 2.2.3 HTML5, CSS3, and JavaScript

The user interface relies on semantic HTML5 rendered through Flask's Jinja2 templating engine, styled with custom Vanilla CSS3 (`static/css/style.css`), and enhanced with Vanilla JavaScript (`static/js/main.js`) for modal confirmations and interactive UI feedback. Avoiding heavy frontend build toolchains keeps the project self-contained and easy to deploy locally.

## 2.3 Frontend Technologies

### 2.3.1 Jinja2 Templating Engine

Jinja2 provides template inheritance via `templates/base.html`, allowing consistent navigation bars, flash alert banners, role-specific menus, and the Live SQL Query Inspector panel to be shared across all 19 role-specific templates (`auth/login.html`, 11 admin views, and 7 student views).

### 2.3.2 Responsive CSS3 and Vanilla JavaScript

Custom CSS3 stylesheets implement card-based dashboard summaries, responsive data tables, status badges (`GRANTED`, `REVOKED`, `ISSUED`, `OVERDUE`, `PAID`, `UNPAID`), and collapsible SQL trace drawers without requiring external CDN dependencies.

## 2.4 Backend Framework and Libraries

### 2.4.1 Flask 3.x

Flask is a micro web framework for Python based on Werkzeug and Jinja2. In `app.py`, the `create_app()` factory initializes configuration from `config.Config`, registers three modular Blueprints (`auth_bp`, `admin_bp`, `student_bp`), attaches `@app.after_request` and `@app.context_processor` hooks for SQL query tracing across redirects, and defines custom `404` and `500` error handlers.

### 2.4.2 Werkzeug Security and Session Management

Werkzeug provides `check_password_hash` and `generate_password_hash` for salted cryptographic password hashing. Flask's signed cookie-based `session` object stores authenticated user identity (`user_id`, `username`, `role`, `student_id`, `roll_number`, `full_name`) protected by `Config.SECRET_KEY`.

### 2.4.3 python-dotenv

The `python-dotenv` library loads database host, port, credentials, and application debug flags from a local `.env` file (modeled after `.env.example`) into `os.environ` without hardcoding sensitive credentials in source code.

## 2.5 Database Technologies

### 2.5.1 MySQL 8.0 (InnoDB Storage Engine)

MySQL 8.0 with the InnoDB storage engine is used as the primary enterprise RDBMS when available. InnoDB provides full ACID transaction support, foreign key constraint enforcement (`ON DELETE RESTRICT`, `ON DELETE CASCADE`, `ON UPDATE CASCADE`), `CHECK` constraints, row-level locking via `SELECT ... FOR UPDATE`, and native user privilege management (`CREATE USER`, `GRANT`, `REVOKE`).

### 2.5.2 SQLite 3

SQLite 3 is an embedded, serverless relational database engine included in Python's standard library. In this project, `db.py` enables foreign key enforcement (`PRAGMA foreign_keys = ON;`), registers custom user-defined functions (`CURDATE()`, `NOW()`, `DATEDIFF()`), and uses a custom row factory (`sqlite_dict_factory`) to return mutable dictionaries with parsed Python `date` and `datetime` objects matching MySQL Connector's dictionary cursor behavior.

### 2.5.3 MySQL Connector/Python

The `mysql-connector-python` driver provides `mysql.connector.pooling.MySQLConnectionPool` for efficient connection reuse and parameterized `%s` query execution, mitigating SQL injection vulnerabilities.

## 2.6 Security and Transaction Concepts

The system integrates two complementary security paradigms:

1. **Application-Level Security**: Parameterized SQL queries prevent SQL injection; Werkzeug salted hashing protects stored passwords; role decorators (`@admin_required`, `@student_required`) enforce route-level authorization; and `students.borrowing_permission` controls student checkout eligibility.
2. **Database-Level Security (SQL DCL)**: Demonstrated in `database/dcl.sql`, native MySQL accounts (`library_admin`, `library_staff`, `library_readonly`) illustrate least-privilege separation at the DBMS engine level.
3. **ACID Transactions (TCL)**: Multi-step mutations—such as inserting an `issued_books` record and decrementing `books.available_copies`—execute inside explicit transaction blocks (`START TRANSACTION` / `COMMIT` / `ROLLBACK`) so partial failures never corrupt inventory state.

---

# CHAPTER 3: SYSTEM ANALYSIS AND DESIGN

## 3.1 Requirement Analysis

Requirement analysis establishes the functional capabilities, operational constraints, and system resources necessary for the Library Management System.

### 3.1.1 Functional Requirements

- **Authentication & Role Routing**: Users authenticate via `/login` using a username (`admin`) or 7-digit student roll number (`2417101`–`2417150`) and password, redirecting to the respective dashboard.
- **Catalog & Metadata Management (Admin)**: Librarians can add, edit, search, and delete books, authors, and categories, as well as assign multiple authors to a single book via `book_authors`.
- **Student & Permission Management (Admin)**: Librarians can register new students (creating linked `users` and `students` records), update student details, view individual loan/fine profiles, and toggle `borrowing_permission` between `GRANTED` and `REVOKED`.
- **Self-Service Book Issue & Return (Student)**: Students can browse available titles and issue books subject to five automated checks (permission granted, fewer than 3 active loans, zero unpaid fines, no duplicate active copy, and `available_copies > 0`). On return, the system restores `available_copies` and assesses `₹5.00/day` overdue fines if `return_date > due_date`.
- **Fine Settlement & Analytical Reporting (Admin)**: Librarians can filter `UNPAID`/`PAID` fines, mark fines as settled (`PAID`), and view five real-time SQL analytical reports.

### 3.1.2 Non-Functional Requirements

- **Atomicity & Data Integrity**: All multi-table mutations must execute within ACID transactions with automatic rollback on exception.
- **Portability & Fault Tolerance**: The application must operate seamlessly in Dual-Engine Mode (MySQL + SQLite) or standalone SQLite Mode without manual code changes.
- **Security**: Passwords must be stored as cryptographic hashes (`password_hash`), and all SQL queries must use parameterized placeholders (`%s` / `?`).
- **Usability & Transparency**: Responsive layout across desktop and mobile viewports, paired with a Live SQL Query Inspector for academic demonstration.

### 3.1.3 Software, Hardware, and Data Requirements

Table 3.1 outlines the verified software, hardware, and data requirements for running the system locally.

**Table 3.1: Software, Hardware, and Data Requirements**

| Category | Specification |
|---|---|
| Operating System | Windows 10/11, Linux, or macOS |
| Runtime & Language | Python 3.10+ (tested on Python 3.14) |
| Python Dependencies | `Flask>=3.0.0`, `mysql-connector-python>=8.0.0`, `python-dotenv>=1.0.0`, `Werkzeug>=3.0.0` |
| Database Engines | MySQL 8.0 (InnoDB, optional) and SQLite 3 (built-in) |
| Hardware (Minimum) | Dual-core CPU, 4 GB RAM, 500 MB free disk space |
| Seeded Data Volume | 50 student profiles, multi-category book catalog, authors, sample loans, and fines |

## 3.2 Feasibility Analysis

### 3.2.1 Technical Feasibility

The system relies on mature, widely supported open-source technologies (Python, Flask, MySQL 8.0, SQLite 3). Because SQLite is bundled with Python's standard library and `db.py` automatically adapts MySQL queries to SQLite syntax, the system requires zero complex infrastructure and is highly feasible technically.

### 3.2.2 Economic Feasibility

All software components—Python, Flask, MySQL Community Server 8.0, SQLite 3, and standard web technologies—are free and open-source, resulting in zero licensing cost for academic or institutional deployment.

### 3.2.3 Operational Feasibility

The web interface separates librarian and student responsibilities cleanly, eliminating manual register lookups and reducing checkout validation to a single click. Librarians retain full control over borrowing permissions and fine settlement.

## 3.3 Project Planning and Scheduling

Development was structured across eight sequential and overlapping phases spanning a 12-week academic schedule: (1) Problem Analysis & 3NF Schema Design, (2) SQL DDL, Sample Data, TCL & DCL Scripts, (3) Dual-Engine Database Layer (`db.py`), (4) Authentication & Admin Blueprint, (5) Student Portal & 5-Rule Transaction Engine, (6) Frontend Templates & Live SQL Inspector, (7) Integration Testing, and (8) Documentation & Report Preparation. Figure 3.1 illustrates the project Gantt chart.

![Figure 3.1: Project Development Schedule (Gantt Chart)](../assets/figures/fig_3_1_gantt_chart.png)

## 3.4 Conceptual Models

### 3.4.1 Use Case Diagram

Figure 3.2 models the interactions between the two system actors—**Librarian / Admin** and **Student**—and the core use cases inside the Library Management System boundary.

![Figure 3.2: System Use Case Diagram (Admin & Student Actors)](../assets/figures/fig_3_2_use_case.png)

### 3.4.2 Data Flow Diagram (DFD)

Figure 3.3 presents the Level 1 Data Flow Diagram, tracing how user requests flow through Authentication (`1.0`), Catalog & Permission Management (`2.0`), and the Book Issue/Return & Fine Engine (`3.0`) into the four logical data stores (`D1`–`D4`) backed by the Dual-Engine Sync layer.

![Figure 3.3: Data Flow Diagram (Level 1 — Core Processes & Data Stores)](../assets/figures/fig_3_3_dfd_level0_1.png)

### 3.4.3 Activity Diagram for Book Issue Workflow

Figure 3.4 details the sequential five-rule validation pipeline inside `student_bp.issue_book()`, illustrating how failure of any invariant immediately rejects the request while success commits both the `issued_books` insert and `books` inventory decrement atomically.

![Figure 3.4: Activity Diagram for 5-Rule Book Issue Workflow](../assets/figures/fig_3_4_activity_issue.png)

### 3.4.4 Sequence Diagram for Dual-Engine ACID Transaction

Figure 3.5 illustrates the runtime message exchange between the student browser, Flask blueprint, `db.py` transaction manager, MySQL 8.0, and the SQLite 3 mirror during an atomic write operation.

![Figure 3.5: Sequence Diagram for Dual-Engine ACID Transaction](../assets/figures/fig_3_5_sequence_dual_tx.png)

---

# CHAPTER 4: SYSTEM DESIGN

## 4.1 System Architecture

The Library Management System follows a **Three-Tier Architecture** augmented with a **Dual-Engine Database Abstraction Layer** in `db.py`, as shown in Figure 4.1.

![Figure 4.1: Three-Tier Dual-Engine System Architecture](../assets/figures/fig_4_1_system_architecture.png)

- **Presentation Tier**: Server-rendered HTML5 templates (`templates/`) powered by Jinja2, styled with `static/css/style.css`, and enhanced by `static/js/main.js`. Every rendered page receives `page_sql_queries` and `recent_action_queries` via Flask's `@app.context_processor`.
- **Application Tier**: Modular Python logic organized into `app.py` (application factory), `config.py` (environment configuration and business constants), and three Flask Blueprints (`auth_bp`, `admin_bp`, `student_bp`).
- **Persistence Tier**: `db.py` manages a `MySQLConnectionPool` alongside SQLite 3 connections (`database/library.db`). At startup, `init_db_system()` selects `DUAL` mode (synchronized MySQL + SQLite) when MySQL is reachable, or `SQLITE` mode when MySQL is offline, automatically migrating tables and records if `library_db` is missing on a live MySQL server.

## 4.2 Database Design

### 4.2.1 Entity-Relationship (ER) Diagram

Figure 4.2 depicts the Entity-Relationship schema of `library_db`, comprising eight normalized tables and their cardinality relationships (`1:1`, `1:N`, and `M:N` resolved via `book_authors`).

![Figure 4.2: Entity-Relationship (ER) Schema Diagram](../assets/figures/fig_4_2_er_diagram.png)

### 4.2.2 Normalization Analysis (1NF to 3NF)

- **First Normal Form (1NF)**: All attributes are atomic. Multi-valued author lists are eliminated by introducing `authors` and the junction table `book_authors(book_id, author_id)`.
- **Second Normal Form (2NF)**: Every non-key attribute depends on the entire primary key. In `book_authors`, the composite key `(book_id, author_id)` has no partial dependencies.
- **Third Normal Form (3NF)**: Transitive dependencies are removed. Category descriptions reside in `categories` rather than `books`; student academic details reside in `students` rather than `users` or `issued_books`; and overdue penalty settlements reside in `fines` linked `1:1` to `issued_books`.

### 4.2.3 Relational Schema Specifications

Table 4.1 summarizes the eight relational tables defined in `database/schema.sql`, including primary keys, foreign keys, and integrity constraints.

**Table 4.1: Relational Schema Summary (`library_db`)**

| Table Name | Primary Key | Foreign Keys & Unique Constraints | Key Attributes & Check Constraints |
|---|---|---|---|
| `users` | `user_id` | `UNIQUE(username)` | `password_hash`, `role` (`ADMIN`/`STUDENT`), `created_at` |
| `students` | `student_id` | `FK(user_id) -> users` (1:1), `UNIQUE(roll_number, email)` | `full_name`, `phone`, `department`, `borrowing_permission` (`GRANTED`/`REVOKED`) |
| `categories` | `category_id` | `UNIQUE(category_name)` | `category_name`, `description` |
| `authors` | `author_id` | — | `author_name`, `biography` |
| `books` | `book_id` | `FK(category_id) -> categories`, `UNIQUE(isbn)` | `title`, `total_copies >= 0`, `available_copies >= 0`, `available_copies <= total_copies` |
| `book_authors` | `(book_id, author_id)` | `FK(book_id) -> books`, `FK(author_id) -> authors` | Composite PK resolving M:N relationship |
| `issued_books` | `issue_id` | `FK(student_id) -> students`, `FK(book_id) -> books` | `issue_date`, `due_date`, `return_date`, `status` (`ISSUED`/`RETURNED`/`OVERDUE`) |
| `fines` | `fine_id` | `FK(issue_id) -> issued_books` (1:1), `FK(student_id) -> students` | `fine_amount >= 0`, `payment_status` (`UNPAID`/`PAID`), `paid_date` |

To accelerate frequent joins and dashboard filters, `database/schema.sql` defines six secondary indexes: `idx_books_category`, `idx_books_title`, `idx_issued_books_student`, `idx_issued_books_status`, `idx_issued_books_due`, and `idx_fines_student_status`.

## 4.3 Module Description

- **`app.py`**: Defines `create_app()`, registers blueprints, redirects `/` based on session role, preserves POST SQL logs across redirects (`preserve_post_queries`), and injects global template context (`inject_global_data`).
- **`config.py`**: Loads `.env` variables via `python-dotenv` and defines `MAX_ISSUED_BOOKS = 3`, `LOAN_PERIOD_DAYS = 14`, and `DAILY_FINE_RATE = 5.00`.
- **`db.py`**: Implements `query_db()`, `execute_db()`, `get_db_transaction()`, `DualTransactionCursor`, `SQLiteTransactionCursor`, and SQL dialect adaptation (`adapt_query_for_sqlite`).
- **`blueprints/auth.py`**: Handles `/login`, `/logout`, and RBAC decorators (`login_required`, `admin_required`, `student_required`).
- **`blueprints/admin.py`**: Implements 19 admin routes for dashboard metrics, student/book/author/category CRUD, borrowing permission updates, fine payments, and 5 analytical SQL reports.
- **`blueprints/student.py`**: Implements 7 student routes for dashboard, catalog browsing, 5-rule atomic book issue, book return with fine calculation, loan history, fines, and profile.

## 4.4 API and Route Design

Table 4.2 lists the primary HTTP routes exposed by the application across its three blueprints.

**Table 4.2: Application Route Inventory**

| Blueprint | Route | Methods | Access | Purpose |
|---|---|---|---|---|
| `auth_bp` | `/login`, `/logout` | GET, POST | Public / Auth | Credential verification & session teardown |
| `admin_bp` | `/admin/dashboard` | GET | Admin | Library KPIs, recent loans & overdue summary |
| `admin_bp` | `/admin/students/*` | GET, POST | Admin | List, add, edit, delete, and view student details |
| `admin_bp` | `/admin/books/*` | GET, POST | Admin | List, add, edit, and delete books with authors |
| `admin_bp` | `/admin/authors/*`, `/admin/categories/*` | GET, POST | Admin | Manage author and category taxonomies |
| `admin_bp` | `/admin/permissions/*` | GET, POST | Admin | Filter students & toggle `GRANTED`/`REVOKED` |
| `admin_bp` | `/admin/fines/*` | GET, POST | Admin | Filter fines & mark `UNPAID` fines as `PAID` |
| `admin_bp` | `/admin/reports` | GET | Admin | Execute 5 analytical SQL reports |
| `student_bp` | `/student/dashboard`, `/student/books` | GET | Student | Student overview & searchable book catalog |
| `student_bp` | `/student/issue/<book_id>` | POST | Student | Execute 5-rule atomic book checkout |
| `student_bp` | `/student/return`, `/student/return/<issue_id>` | GET, POST | Student | View active loans & process return/fine |
| `student_bp` | `/student/history`, `/student/fines`, `/student/profile` | GET | Student | Loan history, fine dues, and account details |

## 4.5 Authentication, Authorization, and Core Workflow Algorithms

### 4.5.1 Role-Based Access Control

Authentication (`blueprints/auth.py`) queries `users` by `username` using a parameterized query and verifies the password via `check_password_hash()`. On success, `session.clear()` prevents session fixation before populating `user_id`, `username`, and `role`. Route decorators (`@admin_required`, `@student_required`) reject unauthorized requests with a flash warning and redirect to `/login`.

### 4.5.2 Five-Rule Book Issue & Return Fine Algorithm

Inside `student_bp.issue_book(book_id)`, all five invariants are checked within `with get_db_transaction() as cursor:`: (1) `borrowing_permission == 'GRANTED'`, (2) active `ISSUED`/`OVERDUE` count `< 3`, (3) `SUM(fine_amount)` for `UNPAID` fines `== 0`, (4) no active loan for the same `book_id`, and (5) `SELECT ... FOR UPDATE` on `books` confirming `available_copies > 0`. Only when all five pass does the transaction insert into `issued_books` (with `due_date = issue_date + 14 days`) and decrement `available_copies`. On return (`process_return`), if `date.today() > due_date`, an `UNPAID` fine of `(today - due_date).days * 5.00` is inserted into `fines` within the same transaction.

## 4.6 Code Brief Explanation

The following snippet from `db.py` illustrates the dual-engine transaction context manager (`get_db_transaction()`), which begins transactions on both MySQL and SQLite simultaneously, committing both on success or rolling back both on any exception.

```python
@contextmanager
def get_db_transaction():
    init_db_system()
    if DB_MODE == 'DUAL':
        mconn = get_mysql_connection()
        sconn = get_sqlite_connection()
        mconn.start_transaction()
        sconn.execute("BEGIN TRANSACTION")
        dual_cursor = DualTransactionCursor(mconn.cursor(dictionary=True), sconn.cursor())
        try:
            yield dual_cursor
            mconn.commit()
            sconn.commit()
        except Exception as e:
            mconn.rollback()
            sconn.rollback()
            raise e
```

This design guarantees that application-level business logic in `blueprints/student.py` and `blueprints/admin.py` remains completely decoupled from engine-specific SQL dialect differences while preserving strict ACID atomicity across both databases.

---

# CHAPTER 5: SYSTEM IMPLEMENTATION

## 5.1 Development Environment and Project Structure

The Library Management System is developed in Python 3 using Flask 3.1, MySQL 8.0, and SQLite 3. The repository separates application entry points (`app.py`, `config.py`, `db.py`), modular route blueprints (`blueprints/`), Jinja2 HTML templates (`templates/`), static assets (`static/css/style.css`, `static/js/main.js`), and standalone SQL demonstration scripts (`database/`).

## 5.2 Database and Dual-Engine Implementation

### 5.2.1 Dialect Adaptation and Connection Management (`db.py`)

To allow seamless execution with or without a running MySQL 8.0 server, `db.py` implements three automatic operating modes:

1. **Case 1 — Dual-Engine Synchronized Mode (`DUAL`)**: When both the MySQL server and `library_db` are present, `query_db()` reads from MySQL with automatic SQLite fallback, while `execute_db()` and `get_db_transaction()` mirror every `INSERT`, `UPDATE`, and `DELETE` statement to both MySQL and SQLite.
2. **Case 2 — SQLite Primary Mode (`SQLITE`)**: When no MySQL server is reachable, `db.py` transparently routes all reads and writes to `database/library.db`.
3. **Case 3 — Auto-Migration Mode**: When MySQL is running but `library_db` does not exist, `db.py` creates the schema and migrates all records from SQLite automatically.

To bridge SQL syntax differences without an ORM, `adapt_query_for_sqlite()` strips `FOR UPDATE` row-locking clauses, converts `GROUP_CONCAT(... SEPARATOR ', ')` to SQLite's two-argument `GROUP_CONCAT`, translates `DATE_ADD(date, INTERVAL n DAY)` into `date(date, '+' || n || ' day')`, and maps `%s` placeholders to `?`. Custom SQLite functions (`CURDATE()`, `NOW()`, and `DATEDIFF()`) are registered on every SQLite connection alongside `PRAGMA foreign_keys = ON;`.

### 5.2.2 SQL Demonstration Suite (`database/`)

The `database/` directory provides five standalone SQL scripts for academic verification: `schema.sql` (3NF DDL and indexes), `sample_data.sql` (50 seeded students `2417101`–`2417150`, books, authors, categories, and sample loans/fines), `queries.sql` (multi-table joins, `GROUP BY`, `HAVING`, and subqueries), `tcl.sql` (`START TRANSACTION`, `COMMIT`, `ROLLBACK`, `SAVEPOINT`, `ROLLBACK TO SAVEPOINT`), and `dcl.sql` (`CREATE USER`, `GRANT`, `REVOKE`, and `SHOW GRANTS` for `library_admin`, `library_staff`, and `library_readonly`).

## 5.3 Backend Blueprints and Business Rule Enforcement

### 5.3.1 Authentication Blueprint (`blueprints/auth.py`)

The `auth_bp` blueprint implements `/login` and `/logout` alongside three access-control decorators: `@login_required`, `@admin_required`, and `@student_required`. Passwords are verified against salted hashes stored in `users.password_hash` using `werkzeug.security.check_password_hash`.

### 5.3.2 Admin Blueprint (`blueprints/admin.py`)

The `admin_bp` blueprint provides full administrative control over library operations:

- **Student & Book CRUD**: Adding a student inserts into `users` and `students` atomically; adding or editing a book updates `books` and synchronizes its `book_authors` mappings.
- **Permission & Fine Control**: `/admin/permissions/update/<student_id>` toggles `students.borrowing_permission` (`GRANTED` / `REVOKED`), while `/admin/fines/pay/<fine_id>` updates `fines.payment_status` to `'PAID'` with `paid_date = NOW()`.
- **Analytical Reports**: `/admin/reports` executes five live SQL queries: Top 5 Most Issued Books (`LEFT JOIN` + `GROUP BY`), Students at Max Borrowing Limit (`HAVING COUNT >= 3`), Non-Borrowing Students (`NOT IN` subquery), Category Distribution (`SUM(total_copies)`), and Current Overdue Loans (`DATEDIFF(CURDATE(), due_date) * 5.00`).

### 5.3.3 Student Blueprint (`blueprints/student.py`)

The `student_bp` blueprint implements catalog search (`/student/books`), atomic 5-rule checkout (`/student/issue/<book_id>`), and return processing with fine calculation (`/student/return/<issue_id>`).

```python
if today > due_date:
    overdue_days = (today - due_date).days
    fine_amount = overdue_days * Config.DAILY_FINE_RATE
    cursor.execute(
        """INSERT INTO fines (issue_id, student_id, fine_amount, payment_status)
           VALUES (%s, %s, %s, 'UNPAID')""",
        (issue_id, student_id, fine_amount)
    )
```

## 5.4 Frontend Templates and Live SQL Inspector

All views extend `templates/base.html`, which renders role-specific navigation links, flash notifications, and a collapsible **Live SQL Query Inspector** powered by `g.sql_queries` and `session['_last_action_queries']`. Even after a `POST` request triggers a `302` redirect, `preserve_post_queries()` in `app.py` retains the executed `START TRANSACTION`, DML, and `COMMIT`/`ROLLBACK` statements so users can inspect the exact SQL trace on the resulting page.

## 5.5 Validation and Security Mechanisms

- **SQL Injection Prevention**: Every database read and write uses parameterized queries (`%s` in MySQL, `?` in SQLite).
- **Session & Role Isolation**: `session.clear()` is invoked on login and logout, and route decorators block cross-role access.
- **Database Integrity Constraints**: `CHECK` constraints (`available_copies >= 0`, `available_copies <= total_copies`, `fine_amount >= 0`) and `ON DELETE RESTRICT` foreign keys prevent orphaned loan or fine records.
- **Secret Isolation**: Database credentials and `SECRET_KEY` are loaded from `.env` via `config.py` and excluded from version control via `.gitignore`.

## 5.6 Screenshots of the System

This section presents the primary user interfaces of the Library Management System. Each placeholder box below marks the exact screen to be captured from the running local application (`http://127.0.0.1:5000`).

![Figure 5.1: Dual-Role Login Interface (/login)](../assets/figures/placeholder_5_1_login.png)

![Figure 5.2: Librarian / Admin Dashboard (/admin/dashboard)](../assets/figures/placeholder_5_2_admin_dashboard.png)

![Figure 5.3: Student Book Catalog and Self-Service Issue (/student/books)](../assets/figures/placeholder_5_3_student_books.png)

![Figure 5.4: Book Return and Overdue Fine Calculation (/student/return)](../assets/figures/placeholder_5_4_student_return.png)

![Figure 5.5: Student Borrowing Permissions Management (/admin/permissions)](../assets/figures/placeholder_5_5_admin_permissions.png)

![Figure 5.6: Analytical SQL Reports and Live Query Inspector (/admin/reports)](../assets/figures/placeholder_5_6_admin_reports.png)

## 5.7 Definition, Goal, and Method of Testing

Software testing evaluates whether an implemented system satisfies its functional, transactional, and security specifications. In this project, testing aims to verify: (1) dual-engine startup and MySQL/SQLite connectivity, (2) role-based route protection and credential validation, (3) HTTP rendering of core admin and student views, and (4) enforcement of the five borrowing invariants and fine calculations.

Two complementary testing methods were employed during verification:

- **Automated Route and Authentication Verification**: Using Flask's built-in `test_client()`, non-destructive HTTP `GET` and `POST` requests were executed against `/`, `/login`, `/admin/dashboard`, `/admin/reports`, `/student/dashboard`, and `/student/books` to confirm status codes, role-based redirects, and template rendering without altering the seeded database.
- **Database and Transaction Integrity Review**: SQL scripts (`schema.sql`, `tcl.sql`, `dcl.sql`) and the five-rule checkout logic in `blueprints/student.py` were inspected to verify constraint enforcement and rollback handling. Mutating end-to-end UI workflows are documented in Chapter 6 with their exact execution status.

---

# CHAPTER 6: TEST CASES

## 6.1 Test Strategy and Environment

Verification was performed against the live Flask application (`app.py`) running in **Case 1: Dual-Engine Synchronized Mode** (MySQL 8.0 `library_db` connected and synchronized with SQLite 3 `database/library.db`). Non-destructive authentication, authorization, and GET route checks were executed via Flask's `test_client()` without modifying seeded database records. Mutating checkout, return, permission, and fine-settlement workflows are listed honestly as `Not executed` to preserve the seeded dataset state.

## 6.2 Functional and Security Test Cases

Table 6.1 records the test suite covering startup, authentication, access control, core views, and transactional business rules.

**Table 6.1: System Test Cases and Observed Results**

| Test ID | Test Description | Expected Result | Status |
|---|---|---|---|
| TC-01 | Application startup & dual-engine initialization | Detects MySQL `library_db` + SQLite (`DUAL` mode) | Pass |
| TC-02 | Root `/` redirect when unauthenticated | HTTP `302` redirect to `/login` | Pass |
| TC-03 | Login page `GET /login` availability | HTTP `200 OK` renders login form | Pass |
| TC-04 | Unauthenticated access to `/admin/dashboard` | HTTP `302` redirect to `/login` | Pass |
| TC-05 | Unauthenticated access to `/student/dashboard` | HTTP `302` redirect to `/login` | Pass |
| TC-06 | Valid Admin login (`admin`) via `POST /login` | HTTP `302` redirect to `/admin/dashboard` | Pass |
| TC-07 | Authenticated Admin `GET /admin/dashboard` & `/admin/reports` | HTTP `200 OK` renders KPIs and SQL reports | Pass |
| TC-08 | Valid Student login (`2417101`) via `POST /login` | HTTP `302` redirect to `/student/dashboard` | Pass |
| TC-09 | Authenticated Student `GET /student/dashboard` & `/student/books` | HTTP `200 OK` renders portal and catalog | Pass |
| TC-10 | Invalid password submission on `POST /login` | HTTP `200 OK` re-renders login with error | Pass |
| TC-11 | Atomic 5-rule book issue (`POST /student/issue/<id>`) | Loan inserted, `available_copies` decremented | Not executed |
| TC-12 | Overdue book return & `₹5.00/day` fine creation | Loan marked `RETURNED`, `UNPAID` fine inserted | Not executed |
| TC-13 | Admin permission toggle (`GRANTED` / `REVOKED`) | `students.borrowing_permission` updated | Not executed |
| TC-14 | Admin fine settlement (`POST /admin/fines/pay/<id>`) | Fine marked `PAID` with `paid_date` | Not executed |

---

# CHAPTER 7: CONCLUSION AND FUTURE SCOPE

## 7.1 Project Summary and Achievement of Objectives

The **Library Management System** successfully achieves its objective of delivering a normalized, transactionally sound, and academically transparent relational database application. By modeling library entities across eight 3NF tables in `library_db`, enforcing foreign key and `CHECK` constraints, and encapsulating checkout and return operations within ACID transactions (`get_db_transaction()`), the system eliminates the inventory drift and policy inconsistencies common in manual ledgers.

## 7.2 Key Architectural and Technical Outcomes

- **Dual-Engine Persistence (`db.py`)**: Automatic runtime switching and dual-write synchronization between MySQL 8.0 and SQLite 3 ensure both enterprise RDBMS rigor and zero-configuration portability.
- **Deterministic Five-Rule Checkout**: Server-side validation of borrowing permission, 3-book active quota, zero unpaid fines, no duplicate active loans, and row-locked copy availability (`FOR UPDATE`) protects catalog integrity.
- **Clear Separation of Security Layers**: The project cleanly distinguishes application-level borrowing permissions (`students.borrowing_permission`) from native database-level SQL DCL privileges (`database/dcl.sql`).
- **Live SQL Transparency**: The integrated SQL Query Inspector surfaces real parameterized queries and transaction lifecycles directly in the web interface.

## 7.3 Limitations

- Fine settlements are recorded manually by the librarian in `/admin/fines` without online payment gateway integration.
- The application is designed for local single-server execution (`127.0.0.1:5000`) and does not include production WSGI/HTTPS deployment or automated email/SMS overdue reminders.
- Mutating end-to-end test cases (TC-11 through TC-14) remain unexecuted in the automated suite to keep the seeded demonstration database unmodified.

## 7.4 Learning and Experience

Designing and implementing this system without an ORM provided practical mastery of relational normalization (1NF–3NF), SQL dialect translation, parameterized query security, ACID transaction scoping (`COMMIT`/`ROLLBACK`/`SAVEPOINT`), and role-based web architecture using Flask Blueprints.

## 7.5 Future Scope and Enhancements

- **Automated Notifications**: Integrate scheduled email/SMS reminders 48 hours prior to `due_date`.
- **Book Reservation Queue**: Allow students to reserve unavailable titles (`available_copies = 0`) with FIFO notification upon return.
- **Barcode / QR Integration**: Support USB barcode scanners for rapid physical check-in and check-out at the circulation desk.
- **Automated Integration Test Suite**: Add an isolated `pytest` suite running against a temporary SQLite test database to automate TC-11 through TC-14.

---

# REFERENCES

1. Python Software Foundation, *Python 3 Documentation*, https://docs.python.org/3/
2. Pallets Projects, *Flask Web Development Documentation (3.x)*, https://flask.palletsprojects.com/
3. Pallets Projects, *Werkzeug Security Utilities (`werkzeug.security`)*, https://werkzeug.palletsprojects.com/en/stable/utils/#module-werkzeug.security
4. Oracle Corporation, *MySQL 8.0 Reference Manual (InnoDB, Transactions, and DCL)*, https://dev.mysql.com/doc/refman/8.0/en/
5. Oracle Corporation, *MySQL Connector/Python Developer Guide*, https://dev.mysql.com/doc/connector-python/en/
6. SQLite Consortium, *SQLite 3 Documentation*, https://www.sqlite.org/docs.html
7. Python Software Foundation, *sqlite3 — DB-API 2.0 Interface for SQLite Databases*, https://docs.python.org/3/library/sqlite3.html
8. Saurabh Kumar, *python-dotenv Documentation*, https://saurabh-kumar.com/python-dotenv/

---

# APPENDIX A: ENVIRONMENT VARIABLES REFERENCE

Table A.1 documents the configuration variables defined in `.env.example` and read by `config.py`. Secret values are intentionally omitted and must be configured locally in `.env`.

**Table A.1: Environment Variables Reference (`.env.example`)**

| Variable Name | Default / Example Format | Purpose |
|---|---|---|
| `DB_HOST` | `127.0.0.1` | Hostname or IP address of the MySQL 8.0 server |
| `DB_PORT` | `3306` | TCP port on which MySQL 8.0 listens |
| `DB_NAME` | `library_db` | Target MySQL database schema name |
| `DB_USER` | `root` | MySQL user account for application connections |
| `DB_PASSWORD` | *(Configured locally in `.env`)* | Password for the configured MySQL user |
| `SQLITE_DB_PATH` | `database/library.db` | Optional override path for the SQLite 3 database file |
| `SECRET_KEY` | *(Configured locally in `.env`)* | Flask session signing key |
| `FLASK_DEBUG` | `1` | Enables Flask debug mode (`1` = enabled, `0` = disabled) |
