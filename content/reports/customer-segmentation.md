# Project Knowledge Base (RAG Reference): Customer Segmentation System using K-Means Clustering (SegmentIQ)

> **Document Purpose:** Comprehensive, source-code-verified technical knowledge base for Retrieval-Augmented Generation (RAG) assistants. Every file path, symbol name, route, SQL table, index, and behavioral rule below is verified against the actual codebase in `d:\ml-miniproject`. Secrets (`.env` values) are intentionally omitted.

---

## 1. Project Identity & High-Level Overview

- **Project Name:** Customer Segmentation System using K-Means Clustering
- **UI Brand Name:** SegmentIQ
- **Type:** Educational / Academic Full-Stack Data Science & Machine Learning Web Application
- **Primary Stack:** Python 3.9+, Flask (Blueprints + Jinja2), Scikit-Learn (`KMeans`, `StandardScaler`), Pandas, NumPy, SQLite3 (default) / MySQL 8.x (`PyMySQL`), HTML5, Vanilla CSS3, ES6+ JavaScript, Chart.js.
- **Entrypoint:** `app.py` (calls `create_app()` from `app/__init__.py`, runs Flask dev server on `127.0.0.1:5000` with `debug=True`).
- **Core Capabilities:**
  1. **Customer Storefront:** Browse product catalog, live client-side keyword search and category pill filtering, session-backed shopping cart, AJAX 10-digit Indian mobile number lookup, and two-step quick checkout.
  2. **Real-Time K-Means Segmentation:** Partitions customers into exactly 3 behavioral clusters (`Budget Customer`, `Average Customer`, `High Paying Customer`) and dynamically reclassifies any customer immediately upon checkout completion.
  3. **Admin Analytics Portal:** Protected executive dashboard with 5 linked KPI cards, interactive `Chart.js` 2D scatter plot (Annual Income vs. Total Spending with centroids), Elbow Method inertia curve (`K=1..8`), age-bracket sub-segment breakdown (`<26`, `26–45`, `>45`), actionable marketing strategies, sortable/paginated directories, and one-click batch re-clustering.
  4. **Zero-Config Database & Warmup:** Sub-millisecond SQLite startup check, automatic schema/seed initialization, 8 B-tree indexes, and background daemon warmup thread (`AdminPreloadWorker`).

---

## 2. Repository Directory & File Structure

| Path | Role | Key Responsibilities |
|---|---|---|
| `app.py` | Application Entrypoint | Instantiates `app = create_app()` and runs `app.run(host='127.0.0.1', port=5000, debug=True)`. |
| `config.py` | Configuration Loader | Loads `.env` via `python-dotenv`; defines `Config` class (`DB_TYPE`, `SQLITE_PATH`, MySQL params, `UPLOAD_FOLDER`, `MAX_CONTENT_LENGTH`, `ALLOWED_EXTENSIONS`). |
| `.env.example` | Env Template | Documents supported environment variables (`FLASK_APP`, `FLASK_ENV`, `SECRET_KEY`, `DB_TYPE`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`, `UPLOAD_FOLDER`, `MAX_CONTENT_LENGTH`). |
| `requirements.txt` | Dependencies | `Flask`, `pymysql`, `cryptography`, `python-dotenv`, `pandas`, `numpy`, `scikit-learn`, `matplotlib`, `seaborn`, `Faker`. |
| `app/__init__.py` | Flask App Factory | `create_app()`, `format_inr()` (`inr` filter), `get_current_ist_time()`, `format_ist()` (`ist` filter), `_run_warmup()`, `start_background_warmup()`. |
| `app/db/connection.py` | Database Abstraction | `get_db_connection()`, `execute_query()`, `SQLiteConnectionWrapper`, `SQLiteCursorWrapper`, `init_db()`, `is_sqlite_data_inserted()`, `ensure_db_indexes()`, `check_and_auto_import_db()`, `resolve_host()`. |
| `app/ml/clustering.py` | K-Means ML Engine | `fetch_all_customer_features()`, `train_kmeans_model()`, `load_or_train_model()`, `classify_single_customer()`, `get_dashboard_ml_data()`, `invalidate_dashboard_cache()`, `CLUSTER_NAMES`, `CLUSTER_MARKETING_STRATEGIES`. |
| `app/routes/main.py` | Public Blueprint (`main_bp`) | `/` (`index`), `/init-db` (`initialize_database`). |
| `app/routes/customer.py` | Customer Blueprint (`customer_bp`) | `/customer/products`, `/customer/check-customer`, `/customer/add-to-cart`, `/customer/remove-from-cart`, `/customer/cart`, `/customer/update-cart`, `/customer/checkout`. |
| `app/routes/admin.py` | Admin Blueprint (`admin_bp`) | `/admin/login`, `/admin/logout`, `/admin/preload`, `/admin/dashboard`, `/admin/recluster`, `/admin/customers`, `/admin/customers/toggle-status/<id>`, `/admin/customers/delete/<id>`, `/admin/products`, `/admin/products/get/<id>`, `/admin/products/edit/<id>`, `/admin/products/delete/<id>`, `/admin/purchases`. |
| `app/templates/` | Jinja2 HTML Templates | `base.html`, `index.html`, `customer/{products,cart,register}.html`, `admin/{login,dashboard,customers,products,purchases}.html`. |
| `app/static/` | Frontend Static Assets | `css/style.css`, `js/main.js`, `js/chart.min.js`. |
| `sql/` | DDL Schemas | `sql/schema_sqlite.sql` (SQLite DDL + seed admin/products), `sql/schema.sql` (MySQL DDL + seed admin/products). |
| `scripts/` | Utility Scripts | `init_db.py`, `import_to_db.py`, `generate_dataset.py`. |
| `instance/` | Runtime Artifacts | `customer_segmentation.db` (SQLite DB), `kmeans_3clusters.pkl` (pickled ML bundle), `db_fingerprint.txt` (MySQL connection fingerprint). |

---

## 3. Configuration, Localization & Startup Lifecycle

### 3.1 Configuration (`config.py`)
- `DB_TYPE`: Defaults to `'sqlite'` (`os.environ.get('DB_TYPE', 'sqlite').lower()`). Set to `'mysql'` for MySQL.
- `SQLITE_DB_NAME`: Defaults to `'customer_segmentation.db'`, stored at `os.path.join(BASE_DIR, 'instance', SQLITE_DB_NAME)`.
- `DB_HOST` (`localhost`), `DB_PORT` (`3306`), `DB_USER` (`root`), `DB_PASSWORD`, `DB_NAME` (`customer_segmentation_db`), `DB_SSL` (`false`).
- `UPLOAD_FOLDER`: Defaults to `uploads` under `BASE_DIR`.
- `MAX_CONTENT_LENGTH`: Defaults to `16 * 1024 * 1024` (16 MB).
- `ALLOWED_EXTENSIONS`: `{'csv', 'xlsx', 'xls'}`.

### 3.2 Localization Filters (`app/__init__.py`)
- **`format_inr(value)` (Jinja filter `| inr`)**: Formats numbers into Indian Rupee notation without decimals (e.g., `125000` -> `₹1,25,000`, negative values -> `-₹...`, `None`/invalid -> `₹0`).
- **`get_current_ist_time()` & `format_ist(value, fmt="%d %b %Y, %I:%M %p")` (Jinja filter `| ist`)**: Dynamically reads the host device's local timezone via `datetime.now().astimezone()` and converts to Indian Standard Time (`IST = timezone(timedelta(hours=5, minutes=30))`).

### 3.3 Startup Sequence (`create_app()` in `app/__init__.py`)
1. Registers `inr` and `ist` Jinja2 filters and creates `uploads/` and `exports/` directories.
2. Registers `main_bp` (`/`), `customer_bp` (`/customer`), and `admin_bp` (`/admin`).
3. On main reloader process (`WERKZEUG_RUN_MAIN == 'true'` or `not app.debug`):
   - Calls `check_and_auto_import_db()` to verify DB tables and seed data if missing.
   - Calls `start_background_warmup(app)` which spawns daemon thread `AdminPreloadWorker` running `_run_warmup(app)`:
     - Calls `ensure_db_indexes()`.
     - Calls `load_or_train_model()` and `get_dashboard_ml_data()` to warm RAM caches.
     - Pre-compiles `admin/dashboard.html`, `admin/login.html`, `admin/customers.html`, `admin/products.html`, and `admin/purchases.html`.

---

## 4. Database Architecture & Schema (`app/db/connection.py`, `sql/`)

### 4.1 Dual-Engine Compatibility Layer (`app/db/connection.py`)
- **`get_db_connection(with_database=True)`**:
  - **SQLite mode (`Config.DB_TYPE == 'sqlite'`)**: Opens `Config.SQLITE_PATH` with `timeout=30.0`, `check_same_thread=False`, `row_factory = dict_factory`, enables `PRAGMA foreign_keys = ON;`, registers SQLite UDFs `GREATEST`, `LEAST`, and `NOW()`, and returns `SQLiteConnectionWrapper`.
  - **`SQLiteCursorWrapper`**: Adapts MySQL-style queries automatically via `_adapt_sql()`: translates `INSERT IGNORE INTO` -> `INSERT OR IGNORE INTO` and `%s` placeholders -> `?`. Supports `with conn.cursor() as cursor:`, `lastrowid`, `rowcount`, `execute`, `executemany`.
  - **MySQL mode (`Config.DB_TYPE == 'mysql'`)**: Connects via `pymysql.connect` with `DictCursor`, `autocommit=False`, `connect_timeout=10`, DNS fallback `resolve_host()` (uses `socket.gethostbyname`, falling back to `nslookup <host> 8.8.8.8`), and optional SSL context when `DB_SSL=true` or `aivencloud.com` is in `DB_HOST`.
- **`execute_query(query, params=None, fetch_all=False, fetch_one=False, commit=False)`**: Safe query helper managing connection lifecycle, commit, rollback on exception, and close.

### 4.2 Relational Schema (7 Tables)
Defined in `sql/schema_sqlite.sql` and `sql/schema.sql`:
1. **`admins`**: `admin_id` (PK), `username` (UNIQUE), `password_hash` (`scrypt` hash), `email` (UNIQUE), `created_at`. Default seeded admin: `admin` / `admin123` / `admin@example.com`.
2. **`customers`**: `customer_id` (PK), `name`, `email` (UNIQUE), `phone` (UNIQUE), `income`, `age`, `gender`, `city`, `status` (default `'Active'`), `created_at`.
3. **`products`**: `product_id` (PK), `name`, `category`, `price`, `stock_quantity` (default `0`), `status` (default `'Active'`), `description`, `created_at`. Seeded with 5 default products if not imported from CSV.
4. **`purchases`**: `purchase_id` (PK), `customer_id` (FK -> `customers.customer_id` `ON DELETE CASCADE`), `total_amount`, `status` (default `'Completed'`), `purchase_date`.
5. **`purchase_items`**: `item_id` (PK), `purchase_id` (FK -> `purchases.purchase_id` `ON DELETE CASCADE`), `product_id` (FK -> `products.product_id` `ON DELETE CASCADE`), `quantity`, `unit_price`, `subtotal`.
6. **`dataset_imports`**: `import_id` (PK), `filename`, `filepath`, `row_count`, `imported_at`.
7. **`clusters`**: `cluster_id` (PK), `customer_id` (FK -> `customers.customer_id` `ON DELETE SET NULL`), `import_id` (FK -> `dataset_imports.import_id` `ON DELETE CASCADE`), `cluster_label` (0, 1, or 2), `cluster_name`, `annual_income`, `spending_score`, `total_spending`, `purchase_frequency`, `algorithm` (default `'K-Means'`), `k_value` (default `3`), `created_at`.

### 4.3 B-Tree Indexes (`ensure_db_indexes()`)
1. `idx_purchases_customer` on `purchases(customer_id)`
2. `idx_purchase_items_purchase` on `purchase_items(purchase_id)`
3. `idx_purchase_items_product` on `purchase_items(product_id)`
4. `idx_clusters_customer` on `clusters(customer_id)`
5. `idx_clusters_label` on `clusters(cluster_label)`
6. `idx_products_status` on `products(status)`
7. `idx_customers_status` on `customers(status)`
8. `idx_customers_phone` on `customers(phone)`

---

## 5. Machine Learning Pipeline (`app/ml/clustering.py`)

### 5.1 Features & Model Configuration
- **`FEATURE_COLUMNS`**: `['total_spent', 'income', 'order_count', 'avg_order_value']`.
- **SQL Aggregation (`fetch_all_customer_features()`)**: Left-joins `customers` with `purchases`, imputing missing `income` with `COALESCE(c.income, 500000.0)` and computing `COUNT(p.purchase_id)` as `order_count`, `SUM(p.total_amount)` as `total_spent`, and `AVG(p.total_amount)` as `avg_order_value`.
- **Preprocessing**: `StandardScaler()` standardizes the 4-feature matrix `X` to zero mean and unit variance.
- **Clustering Algorithm**: `KMeans(n_clusters=3, random_state=42, n_init=10)`.
- **Deterministic Cluster Mapping**: Raw K-Means cluster indices are sorted ascending by mean `total_spent`:
  - Lowest mean `total_spent` -> `0`: `"Budget Customer"`
  - Middle mean `total_spent` -> `1`: `"Average Customer"`
  - Highest mean `total_spent` -> `2`: `"High Paying Customer"`
- **Model Persistence**: Pickled dictionary bundle saved to `instance/kmeans_3clusters.pkl` containing `scaler`, `kmeans`, `raw_to_final`, `feature_cols`, `trained_at`, and `customer_count`.

### 5.2 Batch Training vs. Real-Time Online Inference
- **Batch Training (`train_kmeans_model(save=True)`)**: Requires at least 3 customers. Fits `StandardScaler` + `KMeans`, updates `_CACHED_MODEL_BUNDLE`, saves `kmeans_3clusters.pkl`, clears and bulk-inserts the `clusters` table, calls `invalidate_dashboard_cache()`, and returns `(True, summary)`.
- **Model Loading (`load_or_train_model()`)**: Returns `_CACHED_MODEL_BUNDLE` from RAM if present; otherwise loads `instance/kmeans_3clusters.pkl` via `pickle.load`; if missing/corrupt, trains a fresh model.
- **Real-Time Checkout Classification (`classify_single_customer(customer_id)`)**: Called after checkout commits. Fetches the customer's updated 4-feature vector, transforms it using the cached `scaler`, predicts `raw_label = int(kmeans.predict(features_scaled)[0])`, maps to `(cluster_label, cluster_name)` via `raw_to_final`, replaces that customer's row in `clusters`, and calls `invalidate_dashboard_cache()`.

### 5.3 Dashboard Analytics & Caching (`get_dashboard_ml_data()`)
- Caches payload in `_CACHED_DASHBOARD_ML_DATA`.
- **Cluster Summary & Age Brackets**: Aggregates `num_customers`, `avg_income`, `avg_spending`, `avg_age`, `young_cnt` (`c.age < 26`), `adult_cnt` (`c.age BETWEEN 26 AND 45`), and `mature_cnt` (`c.age > 45`).
- **Scatter Plot Payload**: Groups points into `budget`, `average`, `high`, and `centroids` (`x = annual_income`, `y = total_spending`, plus `name`, `age`, `orders`).
- **Precomputed Elbow Curve**: `k_values = [1, 2, 3, 4, 5, 6, 7, 8]`, `inertias = [3008, 1506, 1023, 700, 579, 488, 445, 410]`, `optimal_k = 3`.

---

## 6. Cluster Personas & Marketing Strategies (`CLUSTER_MARKETING_STRATEGIES`)

1. **High Paying Customer (Label `2`)**:
   - *Core Goal:* Maximize lifetime customer retention & exclusive brand prestige.
   - *Age Sub-Segments:* `18–25 (Tech Early Adopters)`, `26–45 (Prime Executives)`, `46+ (Affluent Household Heads)`.
   - *Preferred Channels:* VIP Email Newsletter, Direct WhatsApp Concierge, In-App Exclusive Banners.
2. **Average Customer (Label `1`)**:
   - *Core Goal:* Upgrade basket value & transition customers into High-Paying tier.
   - *Age Sub-Segments:* `18–25 (Upwardly Mobile)`, `26–45 (Family Shoppers)`, `46+ (Steady Practical Buyers)`.
   - *Preferred Channels:* Personalized Email Recommendations, Cart Abandonment SMS, Loyalty Points Alerts.
3. **Budget Customer (Label `0`)**:
   - *Core Goal:* Boost purchase frequency & increase minimum order basket size.
   - *Age Sub-Segments:* `18–25 (Students & Beginners)`, `26–45 (Cost-Conscious Homes)`, `46+ (Bargain Seekers)`.
   - *Preferred Channels:* Weekend Flash SMS, Push Notifications for Price Drops, Site Banner Deals.

---

## 7. Complete HTTP Routes & API Reference

### 7.1 `main_bp` (`/`)
- `GET /` (`main.index`): Fetches all products ordered by `category, name`, extracts sorted unique categories, renders `index.html`.
- `GET/POST /init-db` (`main.initialize_database`): Calls `init_db()`, flashes status, redirects to `/`.

### 7.2 `customer_bp` (`/customer`)
- `GET /customer/products`: Renders `customer/products.html` with products and categories.
- `GET /customer/check-customer?phone=<phone>`: AJAX JSON endpoint returning `{exists: True/False, name, age, gender, city, income}`.
- `POST /customer/add-to-cart`: Adds `product_id` and `quantity` (default 1) to `session['cart']` after verifying stock (`status != 'Out of Stock'` and `stock_quantity > 0`). Supports AJAX JSON and form redirect.
- `POST /customer/remove-from-cart`: Removes `product_id` from `session['cart']`.
- `GET /customer/cart`: Renders `customer/cart.html` with line items and `total_amount`.
- `POST /customer/update-cart`: Handles `action` in `('increase', 'decrease', 'remove')`.
- `POST /customer/checkout`: Validates 10-digit Indian mobile (`len == 10` and first digit in `('6','7','8','9')`), clamps `income` to `[0, 100000000]`, upserts `customers` (synthetic email `user_<phone>@customer.local` for new customers), inserts `purchases` with `get_current_ist_time()`, inserts `purchase_items`, decrements `products.stock_quantity` (auto-setting `status = 'Out of Stock'` when `<= 0`), clears `session['cart']`, calls `classify_single_customer(customer_id)`, and flashes Order ID + assigned segment.

### 7.3 `admin_bp` (`/admin`)
- `GET/POST /admin/login`: Verifies `admins.password_hash` via `check_password_hash`, sets `session['admin_id']`, `session['admin_user']`, `session['admin_username']`.
- `GET /admin/logout`: Clears session and redirects to `/`.
- `GET /admin/preload`: Pre-warms `load_or_train_model()` and `get_dashboard_ml_data()`, returns `{"status": "ready", "cached": true}`.
- `GET /admin/dashboard`: Requires `admin_id` in session. Runs single consolidated SQL query for 8 KPI metrics + calls `get_dashboard_ml_data()`, renders `admin/dashboard.html`.
- `GET/POST /admin/recluster`: Requires `admin_id` in session. Calls `train_kmeans_model(save=True)` and flashes result.
- `GET /admin/customers`: Paginated (`per_page=30`), filterable by `segment`, sortable via whitelist `CUSTOMER_SORT_COLUMNS` (`customer_id`, `name`, `phone`, `income`, `age`, `order_count`, `total_spent`, `segment`, `status`).
- `POST /admin/customers/toggle-status/<int:customer_id>`: Toggles `Active` <-> `Inactive`.
- `POST /admin/customers/delete/<int:customer_id>`: Deletes customer by ID.
- `GET/POST /admin/products`: `GET` filters by `stock_status` (`in_stock`, `out_of_stock`), `category`, and sorts via `PRODUCT_SORT_COLUMNS`. `POST` validates non-empty name and non-negative `price`/`stock`, auto-sets `status = 'Out of Stock' if stock <= 0 else 'Active'`, and inserts product.
- `GET /admin/products/get/<int:product_id>`: Returns JSON product details (401 if unauthenticated, 404 if not found).
- `POST /admin/products/edit/<int:product_id>`: Validates and updates product fields and stock status.
- `POST /admin/products/delete/<int:product_id>`: Deletes product by ID.
- `GET /admin/purchases`: Paginated (`per_page=30`), searchable by `q_id`, `q_name`, `q_phone`, `q_date`, sortable by `newest`, `oldest`, `highest`, `lowest`.

---

## 8. Frontend Architecture & Client-Side JavaScript (`app/static/js/main.js`)

1. **Theme Initialization**: Sets `data-theme="light"` on `<html>` by default.
2. **Storefront Live Filtering**: `filterProducts()` filters `.product-card` DOM nodes by `data-category`, `data-name`, and `data-desc`, updating `#visibleCount` and toggling `#noResults`.
3. **Dynamic Sort Labels**: `updateSortDirLabels(field)` adapts sort dropdown labels (`A -> Z` / `Z -> A` for text, `Young -> Old` / `Old -> Young` for age, `Low -> High` / `High -> Low` for numeric fields).
4. **Two-Step Quick Checkout**:
   - Step 1 (`#check-account-btn`): Validates `/^[6-9]\d{9}$/`, fetches `/customer/check-customer?phone=...`. If `data.exists`, hides `#extraFields`, auto-fills name/age/gender/city/income, and reveals `#place-order-btn`. If new, shows `#extraFields` with `required` on name and age.
   - Prevents `Enter` key or form submission before phone verification is completed.
5. **Auto-Dismiss Alerts**: Fades out `.alert` flash messages after 4 seconds.

---

## 9. Security, Validation & Known Discrepancies

### 9.1 Security Controls
- Passwords hashed with Werkzeug `scrypt` and verified via `check_password_hash()`.
- Every `/admin/*` management/analytics route checks `if 'admin_id' not in session`.
- Parameterized SQL queries (`%s` / `?`) used throughout; dynamic `ORDER BY` clauses strictly whitelisted via `CUSTOMER_SORT_COLUMNS` and `PRODUCT_SORT_COLUMNS`.
- No automated `pytest` or `unittest` suite exists in the repository.

### 9.2 Verified Discrepancies (README.md vs. Actual Source Code)
- **Model Serialization:** `README.md` mentions `Joblib`, whereas `app/ml/clustering.py` actually uses Python's `pickle` module (`instance/kmeans_3clusters.pkl`).
- **Age Brackets:** `README.md` mentions `Youth 18–29, Middle-Aged 30–49, Senior 50+`, whereas `app/ml/clustering.py` actually queries `c.age < 26`, `26–45`, and `> 45` (`18–25`, `26–45`, `46+`).
- **Recency Sorting:** `README.md` mentions sorting/filtering customers by `Recency`, whereas `CUSTOMER_SORT_COLUMNS` in `app/routes/admin.py` does not include a `recency` key.
- **Seed CSV Directory:** `README.md` and `scripts/import_to_db.py` reference `generated_dataset/*.csv`, which is not present in the workspace root (must be generated via `scripts/generate_dataset.py` if re-seeding from scratch).

---

## 10. Quick Q&A Reference for RAG Retrieval

- **Q: Which features does K-Means use to segment customers?**
  A: Four features defined in `FEATURE_COLUMNS` (`app/ml/clustering.py`): `total_spent`, `income` (missing values imputed as `500000.0`), `order_count`, and `avg_order_value`, scaled with `StandardScaler` before `KMeans(n_clusters=3, random_state=42, n_init=10)`.
- **Q: How are cluster numbers mapped to names consistently?**
  A: `train_kmeans_model()` groups customers by `raw_cluster`, sorts by mean `total_spent` ascending, and maps lowest -> `0 ("Budget Customer")`, middle -> `1 ("Average Customer")`, highest -> `2 ("High Paying Customer")`.
- **Q: How does the app support both SQLite and MySQL without duplicating queries?**
  A: `app/db/connection.py` wraps SQLite connections in `SQLiteConnectionWrapper` and `SQLiteCursorWrapper`, translating `%s` to `?`, `INSERT IGNORE INTO` to `INSERT OR IGNORE INTO`, and registering `GREATEST`, `LEAST`, and `NOW()` UDFs.
- **Q: What happens immediately when a customer places an order?**
  A: `POST /customer/checkout` validates the 10-digit Indian mobile number, upserts the customer, creates `purchases` (with IST timestamp) and `purchase_items` rows, decrements `products.stock_quantity`, commits, and calls `classify_single_customer(customer_id)` to assign/update their K-Means cluster in real time and invalidate `_CACHED_DASHBOARD_ML_DATA`.
- **Q: What are the default admin login credentials for local testing?**
  A: Seeded in `sql/schema_sqlite.sql` and `sql/schema.sql`: URL `/admin/login`, username `admin`, password `admin123` (stored as an `scrypt` hash).
