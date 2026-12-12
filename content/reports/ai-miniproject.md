# AI Interview Preparation System Using Search Algorithms and Generative AI

---

## Abstract
Technical interview preparation requires students to bridge two distinct challenges: identifying a structured learning pathway from their academic background to a target industry role, and validating genuine conceptual mastery rather than superficial memorization. Traditional preparation platforms rely on static checklists and standard multiple-choice quizzes, offering neither algorithmic pathway optimization nor semantic evaluation of a candidate's reasoning.

This project presents the **AI Interview Preparation System Using Search Algorithms and Generative AI**, a full-stack academic web application built with React 18, Vite, Node.js, Express, and a Python single-file launcher (`app.py`). The system models academic courses, foundational skills, specialized topics, and target job roles as a directed weighted career knowledge graph comprising 31 nodes and 59 edges. Five classical AI search algorithms—Breadth-First Search (BFS), Depth-First Search (DFS), Uniform Cost Search (UCS), Greedy Best-First Search, and A* Search—are implemented from scratch in pure JavaScript without external graph libraries. An admissible and consistent heuristic function $h(n)$ is computed via reverse Dijkstra exploration, enabling A* to discover optimal-cost career pathways while exploring fewer nodes than uninformed alternatives.

Once a target career role is selected, the system delivers randomized technical assessments drawn from a curated 180-question bank (30 questions per role across six roles) using the Fisher-Yates shuffle on both question order and answer options. Candidates may submit optional natural-language explanations alongside their selected choices, which are evaluated semantically using the Google Gemini REST API with automatic model fallback and deterministic rule-based offline fallback. Topic-wise accuracy diagnostics flag weak areas below a 60% threshold and generate a targeted revision roadmap.

The resulting system demonstrates a practical synthesis of classical deterministic search and modern generative AI, serving both as an interactive career-readiness platform and a transparent laboratory benchmark for uninformed and informed search strategies.

---

# CHAPTER 1: INTRODUCTION

## 1.1 Introduction and Background
Transitioning from undergraduate or postgraduate coursework into specialized software and data engineering roles presents a persistent planning and assessment challenge for students. Academic curricula cover broad foundations—such as programming fundamentals, discrete mathematics, database systems, and introductory machine learning—while industry job descriptions demand role-specific competencies arranged in strict prerequisite hierarchies. Without a structured roadmap, learners frequently invest effort in advanced topics before mastering foundational skills, or prepare for interviews using unguided question banks that do not diagnose underlying conceptual gaps.

At the same time, Artificial Intelligence (AI) education emphasizes two complementary paradigms: classical state-space search and modern Generative AI. Classical search algorithms—including Breadth-First Search (BFS), Depth-First Search (DFS), Uniform Cost Search (UCS), Greedy Best-First Search, and A* Search—provide deterministic, mathematically provable mechanisms for finding optimal paths through structured knowledge graphs. Generative AI models, such as Google Gemini, excel at natural-language understanding, qualitative reasoning assessment, and personalized feedback synthesis. Combining both paradigms inside a single cohesive web application bridges theoretical AI laboratory concepts with practical interview preparation.

## 1.2 Project Definition
The **AI Interview Preparation System Using Search Algorithms and Generative AI** is a full-stack web application designed to guide students from an enrolled academic course to a target technical job role and evaluate their interview readiness. The system comprises two integrated engines:

1. **Deterministic Career Path Search Engine**: Models courses, foundational skills, specialized topics, and job roles as a directed, weighted knowledge graph (`careerGraph.json`). Five search algorithms implemented from scratch in pure JavaScript (`server/search/`) compute and compare learning pathways, exposing step-by-step traversal traces, path costs $g(n)$, heuristic estimates $h(n)$, and node expansion counts.
2. **Generative Technical Assessment Engine**: Unlocks role-specific mock assessments drawn from a curated 180-question bank (`fallbackQuestions.json`) randomized via the Fisher-Yates algorithm. Candidates can justify their selected options in natural language; the backend (`GeminiService`) evaluates both option correctness and conceptual reasoning using the Google Gemini API, with deterministic offline fallback when external API access is unavailable.

## 1.3 Statement of the Problem
Conventional interview preparation portals and academic career tools suffer from three interconnected limitations:

- **Lack of Algorithmic Pathway Optimization**: Existing platforms present static, one-size-fits-all roadmaps without accounting for a student's starting degree or the cumulative learning difficulty of intermediate prerequisites.
- **Opaque Search Behavior in Academic Tools**: Students studying AI search algorithms rarely observe how uninformed strategies (BFS, DFS, UCS) and informed strategies (Greedy Best-First, A*) behave differently on the same weighted domain graph.
- **Superficial MCQ Evaluation**: Standard multiple-choice platforms score only the final selected letter (`A`, `B`, `C`, or `D`), failing to distinguish between a lucky guess, a near-miss misconception, and a sound mental model.

## 1.4 Project Objectives and Purposes
The primary objectives of this project are:

1. **Model Career Progression as a Weighted Graph**: Construct a four-level directed knowledge graph connecting 8 academic courses, 8 foundational skills, 9 specialized topics, and 6 industry job roles with difficulty edge weights ranging from 1 to 4.
2. **Implement Classical Search Algorithms from Scratch**: Develop clean, library-free JavaScript implementations of BFS, DFS, UCS, Greedy Best-First Search, and A* Search supported by a custom Min-Heap `PriorityQueue` and an admissible reverse-Dijkstra `HeuristicCalculator`.
3. **Provide Empirical Algorithm Comparison**: Build an interactive AI Lab view and automated test suite (`testSearch.js`) to benchmark path length, cumulative cost, nodes explored, and execution time across all five algorithms.
4. **Deliver Randomized, Bias-Free Assessments**: Implement Fisher-Yates shuffling for both question selection and answer-option ordering across 180 curated technical questions.
5. **Enable Semantic Reasoning Evaluation and Diagnostics**: Integrate Google Gemini REST API evaluation for candidate explanations, generate topic-wise mastery breakdowns (flagging topics below 60% accuracy), and persist assessment history locally.

## 1.5 Existing and Proposed Systems

### 1.5.1 Existing Systems
Existing interview preparation platforms (such as generic coding quiz sites and static PDF roadmaps) operate primarily as content repositories. They offer fixed topic lists and binary right/wrong MCQ grading. While some modern tools wrap LLM chat interfaces, they do not integrate deterministic graph search to model prerequisite dependencies or demonstrate classical AI search trade-offs.

### 1.5.2 Proposed System
The proposed system unifies deterministic graph search and generative evaluation within a modular three-tier architecture (Figure 1.1). A Python launcher (`app.py`) automates environment verification and boots both the React 18 + Vite client and the Node.js + Express backend. Users first discover their optimal career pathway via progressive disclosure and inspect how A* outperforms uninformed search, then transition seamlessly into a randomized mock assessment with semantic explanation analysis and diagnostic reporting.

![High-Level System Architecture of AI Interview Preparation System](../assets/figures/fig_1_1_system_architecture.png)
*Figure 1.1: High-Level System Architecture of AI Interview Preparation System*

## 1.6 Project Scope (Inclusions, Exclusions, Target Users)

### 1.6.1 Inclusions
- Pure JavaScript implementations of BFS, DFS, UCS, Greedy Best-First, and A* Search.
- Interactive Career Path Finder with progressive disclosure and step-by-step search playback.
- Dedicated AI Lab Demonstration page for side-by-side empirical benchmarking.
- Curated 180-question bank covering six technical roles (`Data Scientist`, `AI Engineer`, `Data Analyst`, `Python Developer`, `Backend Developer`, and `Full Stack Developer`) in 5-, 10-, or 15-question modes.
- Dual answer + natural-language explanation evaluation via Google Gemini REST API with rule-based offline fallback.
- Topic-wise diagnostic reports and local JSON assessment history persistence.

### 1.6.2 Exclusions
- User authentication, multi-user accounts, and cloud database hosting (the system is scoped as a single-user local academic web application using JSON persistence).
- Live code execution sandboxes or proctored video interviews.
- Automated scraping of external job boards.

### 1.6.3 Target Users
- **Undergraduate and Postgraduate Students** (B.Tech AI & DS, B.Tech CSE, BCA, MCA) planning technical career transitions and preparing for campus placements.
- **AI Course Instructors and Evaluators** demonstrating Experiment 1 of the AI Laboratory syllabus (*uninformed and informed search*).

## 1.7 System Overview
The application workflow begins at the **Career Path Finder** (`http://localhost:5173`), where the candidate selects an academic course and a target job role. Confirming both triggers parallel calls to `/api/search/run` and `/api/search/compare`, rendering the optimal pathway and comparative metrics. The **AI Lab Demo** tab exposes raw graph traversal steps, queue/stack snapshots, and $f(n) = g(n) + h(n)$ evaluations. Once a role is confirmed, the **Mock Interview** view generates a randomized question set, evaluates each response and optional explanation, and produces a **Diagnostic Report** persisted to `history.json`.

## 1.8 Chapter Summary
This chapter established the motivation, formal problem statement, objectives, scope, and architectural overview of the AI Interview Preparation System. Chapter 2 surveys the specific programming languages, frameworks, and AI services selected to realize this architecture.

---

# CHAPTER 2: SURVEY OF TECHNOLOGY

## 2.1 Technology Stack Overview
Every technology in the project was selected to keep local setup lightweight, avoid external database server overhead, and maintain full transparency in the AI search implementations. Table 2.1 summarizes the verified technology stack extracted from `package.json`, `server/package.json`, `client/package.json`, and `app.py`.

**Table 2.1: Verified Technology Stack Overview**

| Layer | Technology / Library | Version / Spec | Role in System |
|---|---|---|---|
| Launcher | Python (`app.py`) | Python 3.x | Reads `.env`, checks `npm` packages, boots client & server, opens browser |
| Frontend UI | React & ReactDOM | `^18.3.1` | Component-based single-page interface and state management |
| Build & Proxy | Vite & `@vitejs/plugin-react` | `^5.4.11` / `^4.3.4` | Fast dev server (`5173`) and `/api` proxy to Express backend |
| Backend Runtime | Node.js (ES Modules) | `"type": "module"` | Executes REST API controllers, search engine, and Gemini client |
| Web Framework | Express | `^4.21.2` | HTTP routing, JSON body parsing (`2mb`), static fallback serving |
| Middleware | `cors`, `dotenv` | `^2.8.5` / `^16.4.7` | Cross-origin support and centralized `.env` configuration |
| Search Engine | Pure JavaScript | Custom ESM | BFS, DFS, UCS, Greedy, A*, `CareerGraph`, `PriorityQueue`, `HeuristicCalculator` |
| Data Storage | Local JSON Files | `server/data/*.json` | Knowledge graph, courses, job roles, 180 MCQs, assessment history |
| Generative AI | Google Gemini REST API | `gemini-3.6-flash` / `2.5-flash` | Semantic evaluation of explanations and revision roadmap generation |

## 2.2 Programming Languages

### 2.2.1 JavaScript (ECMAScript Modules)
The entire backend API, classical search engine, and React frontend are authored in modern JavaScript using native ES Modules (`"type": "module"`). Using a single language across both client and server eliminates impedance mismatch when serializing graph nodes, search trace arrays, and diagnostic JSON payloads. Furthermore, implementing the five search algorithms directly in pure JavaScript without third-party graph packages ensures every queue, stack, and min-heap operation is inspectable for academic evaluation.

### 2.2.2 Python
Python powers the single-file orchestration script `app.py` at the project root. Rather than requiring students or evaluators to open multiple terminals and manually run backend and frontend servers, `app.py` parses `.env`, verifies `node_modules` directories, spawns both Node.js and Vite subprocesses, launches the default web browser, and handles graceful shutdown on `Ctrl + C`.

## 2.3 Frontend Technologies

### 2.3.1 React 18
React (`^18.3.1`) provides a declarative, component-driven user interface organized into seven focused components inside `client/src/components/`: `Navbar`, `CareerSearchVisualizer`, `AlgorithmComparisonTable`, `AssessmentPlayer`, `DiagnosticReport`, `AILabDemonstration`, and `AssessmentHistory`. React hooks (`useState`, `useEffect`) manage progressive disclosure states, light/dark theme persistence in `localStorage`, and background question prefetching.

### 2.3.2 Vite
Vite (`^5.4.11`) serves as the frontend bundler and development server. Its configuration in `client/vite.config.js` dynamically loads the root `.env` file via `loadEnv`, binds the client to `CLIENT_PORT` (default `5173`), and proxies all `/api` requests to `http://localhost:${PORT}` (default `5000`), preventing CORS friction during local development.

## 2.4 Backend Technologies

### 2.4.1 Node.js and Express
Express (`^4.21.2`) structures the backend (`server/server.js`) into modular route and controller layers (`/api`, `/api/search`, `/api/interview`, `/api/history`). Built-in `express.json({ limit: '2mb' })` middleware parses incoming search and assessment payloads, while `cors` (`^2.8.5`) and `dotenv` (`^16.4.7`) handle cross-origin headers and environment loading. Express also supports serving production static assets from `client/dist` when present.

### 2.4.2 High-Resolution Timing (`process.hrtime.bigint()`)
To benchmark search algorithms accurately even when graph traversal completes in sub-millisecond durations, every algorithm in `server/search/` records start and end timestamps using Node.js `process.hrtime.bigint()` and converts the nanosecond delta into milliseconds (`executionTimeMs`).

## 2.5 Data Persistence and JSON Modeling
Instead of requiring an external SQL or NoSQL database daemon (such as MySQL, PostgreSQL, or MongoDB), the system stores structured domain data in lightweight JSON files under `server/data/`:

- `careerGraph.json`: Stores 31 typed nodes (`COURSE`, `SKILL`, `TOPIC`, `JOB_ROLE`) and 59 directed weighted edges.
- `courses.json` and `jobRoles.json`: Store metadata, descriptions, and required skills for the 8 supported courses and 6 target job roles.
- `fallbackQuestions.json`: Stores 180 curated MCQs (30 per role) with topic tags, difficulty levels, and four options (`A`–`D`).
- `history.json`: Persists up to the 50 most recent assessment summary records for longitudinal review.

## 2.6 Generative AI Integration (Google Gemini REST API)
Semantic evaluation of candidate explanations and personalized revision roadmaps are powered by the Google Gemini REST API (`generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`). Inside `server/ai/geminiClient.js`, `GeminiService` invokes the native Node.js `fetch` API with `responseMimeType: 'application/json'` and `temperature: 0.4` to enforce structured JSON responses. A built-in model fallback chain (`GEMINI_MODEL` -> `GEMINI_FALLBACK_MODEL` -> `gemini-1.5-flash` -> `gemini-2.5-flash`) and deterministic rule-based offline fallback ensure the application remains functional even without network connectivity or an active API key.

To prevent malformed markdown wrappers from breaking `JSON.parse()`, `GeminiService._callGeminiApi` strips any accidental ```` ```json ```` or ```` ``` ```` code fences before parsing the candidate payload. Furthermore, system instructions are separated cleanly into the `systemInstruction` field of the Gemini REST payload, ensuring consistent persona framing ("senior technical interviewer" for per-question evaluation and "executive engineering hiring mentor" for final diagnostic reports) without polluting the user prompt context.

---

# CHAPTER 3: SYSTEM ANALYSIS AND DESIGN

## 3.1 Requirement Analysis
Requirement analysis establishes the functional capabilities, operational constraints, and system resources needed to deliver an accurate career-search and interview-evaluation platform.

### 3.1.1 Functional Requirements
- **FR1 — Course and Role Selection**: The system shall allow candidates to select an enrolled academic course (from 8 available courses) and a target industry job role (from 6 available roles) via progressive disclosure.
- **FR2 — Deterministic Career Path Search**: Given a start node and goal node, the system shall execute BFS, DFS, UCS, Greedy Best-First, or A* Search and return the discovered path, cumulative cost, node count, and step-by-step expansion trace.
- **FR3 — Side-by-Side Algorithm Benchmarking**: The system shall execute all five search algorithms simultaneously on the same `(startNode, goalNode)` pair and present a comparative matrix of path cost, path length, nodes explored, heuristic usage, and execution time.
- **FR4 — Randomized Technical Assessment**: Upon confirming a job role, the system shall generate 5, 10, or 15 MCQs from the role's 30-question pool using Fisher-Yates randomization on both question sequence and option labels (`A`–`D`).
- **FR5 — Dual Answer and Explanation Evaluation**: The system shall evaluate both the candidate's selected option and optional natural-language reasoning via Google Gemini, falling back to deterministic rule-based evaluation if the API is unconfigured or unreachable.
- **FR6 — Diagnostic Reporting and History Persistence**: The system shall compute overall accuracy and topic-wise mastery, flag topics below 60% accuracy as weak areas, generate a revision roadmap, and store up to 50 recent summaries in `history.json`.

### 3.1.2 Non-Functional Requirements
- **NFR1 — Sub-Millisecond Search Responsiveness**: Graph search across the 31-node career knowledge graph shall complete in under 5 ms on standard desktop hardware.
- **NFR2 — Graceful Offline Resilience**: Absence of a `GEMINI_API_KEY` or external network failure shall never crash the assessment workflow.
- **NFR3 — Single-Command Startup**: The full-stack application shall launch via `python app.py` without requiring separate database servers.
- **NFR4 — Security Hygiene**: API keys and port configurations shall remain isolated in `.env` and never be exposed to the frontend bundle.

### 3.1.3 Software, Hardware, and Data Requirements
- **Software**: Windows / Linux / macOS, Node.js v18+, Python 3.9+, modern Chromium/Firefox/Edge browser.
- **Hardware**: Dual-core CPU, 4 GB RAM minimum (8 GB recommended), 500 MB free disk space.
- **Data**: Structured JSON datasets (`careerGraph.json`, `courses.json`, `jobRoles.json`, `fallbackQuestions.json`) and writable `history.json`.

## 3.2 Feasibility Analysis

### 3.2.1 Technical Feasibility
All core technologies—React 18, Vite, Node.js, Express, and Python—are mature, cross-platform, and open-source. Implementing the five search algorithms directly in JavaScript requires only standard `Map`, `Set`, `Array`, and a custom binary `PriorityQueue`, making the solution technically sound and dependency-light.

### 3.2.2 Economic Feasibility
The system incurs zero licensing costs. Local JSON storage eliminates cloud database hosting fees, and the 180-question curated bank avoids recurring LLM token charges for MCQ generation, reserving Gemini API calls strictly for qualitative explanation evaluation and final report synthesis.

### 3.2.3 Operational Feasibility
Through `app.py`, any student or lab evaluator can start both servers and open the web interface with a single command. The progressive disclosure UI guides users step-by-step without requiring prior familiarity with graph theory.

## 3.3 Planning and Scheduling
Development was structured across six sequential and overlapping phases spanning 13 weeks: (1) Requirement & Syllabus Analysis, (2) Career Graph & Schema Design, (3) Search Algorithms Implementation, (4) Question Bank & Gemini AI Integration, (5) React UI & Search Visualizer, and (6) Testing, Verification & Report Preparation. Figure 3.1 illustrates the project schedule.

![Project Planning and Scheduling Gantt Chart](../assets/figures/fig_3_1_wbs_gantt.png)
*Figure 3.1: Project Planning and Scheduling Gantt Chart*

## 3.4 Conceptual Models

### 3.4.1 UML Use Case Diagram
Figure 3.2 depicts the interactions between the primary actor (**Student / Candidate**), the six core use cases (`UC1`–`UC6`), and the external **Google Gemini REST API** actor.

![UML Use Case Diagram for Candidate and AI Services](../assets/figures/fig_3_2_use_case.png)
*Figure 3.2: UML Use Case Diagram for Candidate and AI Services*

### 3.4.2 UML Class Diagram
Figure 3.3 illustrates the object-oriented and modular structure of the backend, highlighting `CareerGraph`, `HeuristicCalculator`, `PriorityQueue`, `SearchAlgorithms & Comparator`, and `GeminiService`.

![UML Class Diagram of Search Engine and AI Services](../assets/figures/fig_3_3_class_diagram.png)
*Figure 3.3: UML Class Diagram of Search Engine and AI Services*

### 3.4.3 UML Sequence Diagram
Figure 3.4 traces the runtime message flow from course/role selection through parallel search execution, Fisher-Yates question generation, and dual answer evaluation.

![Sequence Diagram for Career Search and Dual Answer Evaluation](../assets/figures/fig_3_4_sequence_diagram.png)
*Figure 3.4: Sequence Diagram for Career Search and Dual Answer Evaluation*

### 3.4.4 Data-Flow Diagram (Level 1 DFD)
Figure 3.5 presents the Level 1 Data-Flow Diagram showing how candidate inputs flow through Processes `1.0` to `4.0` and interact with data stores `D1` (`careerGraph.json`), `D2` (`fallbackQuestions.json`), and `D3` (`history.json`).

![Level 1 Data-Flow Diagram (DFD)](../assets/figures/fig_3_5_dfd.png)
*Figure 3.5: Level 1 Data-Flow Diagram (DFD)*

---

# CHAPTER 4: SYSTEM DESIGN

## 4.1 System Architecture
The system follows a decoupled client-server architecture orchestrated by `app.py`. The React 18 frontend communicates exclusively with `/api/*` endpoints, which Vite proxies to the Express backend on `PORT` (default `5000`). Inside the Express backend, route modules delegate HTTP requests to four stateless controllers (`careerController`, `searchController`, `interviewController`, `historyController`), which in turn coordinate the pure-JavaScript search engine (`server/search/`), the `GeminiService` AI client (`server/ai/geminiClient.js`), and JSON data files (`server/data/`).

## 4.2 Knowledge Graph and Data Schema Design

### 4.2.1 Four-Level Career Knowledge Graph
`server/data/careerGraph.json` models academic-to-industry progression as a directed weighted graph $G = (V, E)$ with $|V| = 31$ nodes and $|E| = 59$ edges. Every node carries `id`, `label`, `type`, and `level` attributes across four hierarchical tiers (Figure 4.1):

- **Level 0 (`COURSE`, 8 nodes)**: `COURSE_BTECH_AIDS`, `COURSE_BTECH_CSE`, `COURSE_BCA`, `COURSE_MCA`, `COURSE_DATA_SCIENCE`, `COURSE_MACHINE_LEARNING`, `COURSE_PYTHON_PROG`, `COURSE_WEB_DEV`.
- **Level 1 (`SKILL`, 8 nodes)**: Foundational competencies such as Python, Statistics & Probability, SQL & Databases, and JavaScript.
- **Level 2 (`TOPIC`, 9 nodes)**: Specialized domains such as Machine Learning, Deep Learning, Data Analytics, and Backend & APIs.
- **Level 3 (`JOB_ROLE`, 6 nodes)**: `ROLE_DATA_SCIENTIST`, `ROLE_AI_ENGINEER`, `ROLE_DATA_ANALYST`, `ROLE_PYTHON_DEV`, `ROLE_BACKEND_DEV`, and `ROLE_FULLSTACK_DEV`.

Directed edges carry integer difficulty weights $c(u, v) \in \{1, 2, 3, 4\}$ representing prerequisite learning effort.

![Four-Level Career Knowledge Graph Topology](../assets/figures/fig_4_1_career_graph.png)
*Figure 4.1: Four-Level Career Knowledge Graph Topology*

### 4.2.2 Question Bank and History Schemas
- **Question Schema (`fallbackQuestions.json`)**: Keyed by `jobRoleId`, each of the 6 arrays contains 30 objects with `question`, `options` (`A`, `B`, `C`, `D`), `correctAnswer`, `topic`, and `difficulty`.
- **History Schema (`history.json`)**: Stores an array (capped at 50 entries via `history.slice(0, 50)`) containing `id`, `jobRoleId`, `jobRoleTitle`, `timestamp`, `score`, `totalQuestions`, `accuracyPercent`, and `weakTopics`.

## 4.3 Module Description
- **`CareerGraph` (`server/search/graph.js`)**: Parses `careerGraph.json` into forward (`adjacency`) and reverse (`reverseAdjacency`) adjacency maps, and provides `reconstructPath(parentMap, goalId)` and `computePathCost(path)`.
- **`PriorityQueue` (`server/search/priorityQueue.js`)**: Implements a binary Min-Heap with configurable comparator functions, supporting $O(\log n)$ `push` and `pop` via `_bubbleUp` and `_sinkDown`.
- **`HeuristicCalculator` (`server/search/heuristic.js`)**: Computes and caches exact minimum remaining distances to `goalId` by running reverse Dijkstra over `reverseAdjacency`. Because reverse shortest-path distance equals true minimum remaining cost $h^*(n)$, the heuristic satisfies both admissibility ($h(n) \le h^*(n)$) and consistency ($h(u) \le c(u, v) + h(v)$). A level-difference fallback (`Math.max(0, goal.level - node.level) * 1`) handles unindexed nodes.
- **`searchComparator` (`server/search/searchComparator.js`)**: Executes all five search algorithms on `(startId, goalId)` and formats a unified `comparisonTable` alongside `detailedResults`.
- **`GeminiService` (`server/ai/geminiClient.js`)**: Manages Fisher-Yates question/option randomization, Gemini REST API invocation with model fallback, and rule-based offline evaluation.

## 4.4 REST API Design
Table 4.1 documents the 11 REST endpoints exposed by `server/server.js` and its four route modules.

**Table 4.1: Backend REST API Endpoint Specification**

| Method & Endpoint | Controller | Purpose |
|---|---|---|
| `GET /api/health` | `server.js` | Returns server status, Gemini key readiness, and active model |
| `GET /api/courses` | `careerController` | Lists all 8 academic courses |
| `GET /api/courses/:id` | `careerController` | Retrieves metadata for a specific course |
| `GET /api/job-roles` | `careerController` | Lists all 6 target job roles |
| `GET /api/job-roles/:id` | `careerController` | Retrieves metadata and required skills for a job role |
| `GET /api/graph` | `careerController` | Returns full 31-node, 59-edge `careerGraph.json` payload |
| `POST /api/search/run` | `searchController` | Executes one selected algorithm (`BFS`, `DFS`, `UCS`, `Greedy`, `A*`) |
| `POST /api/search/compare` | `searchController` | Benchmarks all 5 algorithms on `(startNode, goalNode)` |
| `POST /api/interview/generate` | `interviewController` | Returns 5, 10, or 15 Fisher-Yates randomized MCQs |
| `POST /api/interview/evaluate` | `interviewController` | Evaluates selected option + optional text explanation |
| `POST /api/interview/submit` | `interviewController` | Computes topic breakdown, weak topics (`<60%`), and saves history |
| `GET /api/history` | `historyController` | Retrieves persisted assessment summaries |
| `DELETE /api/history` | `historyController` | Clears `history.json` |

## 4.5 Search Algorithms and Heuristic Design
Table 4.2 contrasts the five implemented algorithms. Figure 4.2 visualizes the empirical benchmark from `node server/testSearch.js` for `COURSE_BTECH_AIDS` -> `ROLE_DATA_SCIENTIST`: while BFS and DFS find a 4-node path with cost 6, UCS, Greedy Best-First, and A* discover the optimal cost-5 path (`B.Tech AI & DS -> Stats -> ML -> Data Scientist`), with A* exploring only **9 nodes** compared to **16 nodes** for UCS and Greedy Best-First.

**Table 4.2: Implemented Search Algorithms Comparison**

| Algorithm | Class | Data Structure | Evaluation Metric | Optimal on Weighted Graph? |
|---|---|---|---|---|
| BFS | Uninformed | FIFO Queue | Hop count | No (ignores weights) |
| DFS | Uninformed | LIFO Stack | Depth-first order | No |
| UCS | Uninformed | Min-Heap PQ | $g(n)$ | Yes |
| Greedy Best-First | Informed | Min-Heap PQ | $f(n) = h(n)$ | No (in general) |
| A* Search | Informed | Min-Heap PQ | $f(n) = g(n) + h(n)$ | Yes (admissible $h(n)$) |

![Empirical Search Benchmark: Path Cost vs. Nodes Explored](../assets/figures/fig_4_2_astar_benchmark.png)
*Figure 4.2: Empirical Search Benchmark: Path Cost vs. Nodes Explored*

## 4.6 Fisher-Yates Randomization and Gemini Evaluation Pipeline
To prevent answer-position bias, `getRandomQuestionsFromBank` applies the Fisher-Yates shuffle twice: first on the role's 30-question array, and second on each question's four option strings before remapping `correctAnswer` to the new letter (`A`–`D`). By capturing `origCorrectText = q.options[q.correctAnswer]` prior to shuffling `Object.values(q.options)` and then matching each shuffled option string back to `origCorrectText`, the backend guarantees that the remapped `correctAnswer` letter remains invariant across every randomized attempt. During evaluation, `evaluateAnswerAndExplanation` sends the question, options, correct letter, candidate choice, and candidate explanation to Gemini with a strict JSON schema prompt. The concise core of A* evaluation in `server/search/aStar.js` is shown below:

```javascript
const pq = new PriorityQueue((a, b) => {
  if (a.f === b.f) return a.h - b.h;
  return a.f - b.f;
});
// ...
const tentativeG = current.g + edge.cost;
if (prevG === undefined || tentativeG < prevG) {
  gScore.set(edge.to, tentativeG);
  parentMap.set(edge.to, current.id);
  const h = heuristicCalculator.getH(edge.to, goalId);
  pq.push({ id: edge.to, g: tentativeG, h, f: tentativeG + h });
}
```

---

# CHAPTER 5: SYSTEM IMPLEMENTATION

## 5.1 Development Environment and Project Structure
The project is organized into a clean multi-module workspace at `d:\ai-miniproject` separating the Python launcher (`app.py`), the Node.js backend (`server/`), and the React/Vite frontend (`client/`). Running `python app.py` parses `.env`, verifies `node_modules` in both `server/` and `client/`, spawns `node --watch server.js` on port `5000` and `npm run dev` on port `5173`, and opens `http://localhost:5173` automatically.

## 5.2 Backend and Search Engine Implementation
The backend entry point (`server/server.js`) configures `cors()`, `express.json({ limit: '2mb' })`, `/api/health`, and mounts four route groups (`/api`, `/api/search`, `/api/interview`, `/api/history`). Each search module in `server/search/` returns a standardized result object containing `algorithm`, `searchType`, `success`, `path`, `pathCost`, `pathLength`, `nodesExploredCount`, `nodesExplored`, `searchOrder`, and `executionTimeMs`.

In `server/controllers/searchController.js`, `runSearch` normalizes algorithm names (`bfs`, `dfs`, `ucs`, `greedy`, `astar`), validates node existence in `CareerGraph`, executes the selected algorithm, and enriches the returned path with full node metadata (`enrichedPath`). `compareSearch` invokes `compareSearchAlgorithms` to run all five strategies in a single request.

## 5.3 Frontend Implementation and Progressive Disclosure
`client/src/App.jsx` coordinates six views (`home`, `ailab`, `interview-setup`, `assessment`, `report`, `history`) and persists light/dark theme preference in `localStorage`. On the Home view, progressive disclosure prevents cognitive overload:

1. **Step 1 (Course Selection)**: Displays the 8 academic courses. Once confirmed, collapses to the chosen course with a "Change Course" option and reveals Step 2.
2. **Step 2 (Job Role Selection)**: Prioritizes roles mapped to the selected course via `courseRelatedRolesMap`. Confirming a role triggers parallel search execution (`/api/search/run` and `/api/search/compare`) and background question prefetching (`prefetchQuestionsForRole`).
3. **Step 3 (Visualization & Assessment Launch)**: Renders `CareerSearchVisualizer` with step-by-step playback and `AlgorithmComparisonTable` with one-click algorithm inspection.

## 5.4 Validation, Security, and Offline Fallback Mechanisms
- **Input Validation**: `searchController` rejects missing or unknown `startNode`/`goalNode` identifiers with HTTP `400`. `interviewController` clamps requested question counts to `{5, 10, 15}` and requires `questionText`, `options`, `correctAnswer`, and `userSelectedOption` on `/api/interview/evaluate`.
- **Credential Isolation**: `GEMINI_API_KEY` is read exclusively server-side from `.env` via `dotenv` and is never transmitted to the React client. `/api/health` exposes only a boolean `geminiConfigured` flag.
- **Offline & Quota Resilience**: If `GEMINI_API_KEY` is unset or all four Gemini models in `GeminiService._callGeminiApi` fail, `evaluateAnswerAndExplanation` and `generatePersonalizedReport` seamlessly return structured rule-based diagnostics so mock interviews never stall.

## 5.5 Screenshots of the System
Figures 5.1 through 5.5 mark the five primary user interfaces of the running web application. Each placeholder box below can be replaced directly in Microsoft Word via **Right-click -> Change Picture** (or deleted with a single `Delete` keypress before pasting a live capture).

![Career Path Finder and Progressive Disclosure Interface](../assets/figures/placeholder_5_1_career_finder.png)
*Figure 5.1: Career Path Finder and Progressive Disclosure Interface*

![Interactive Search Path Visualizer and Step-by-Step Playback](../assets/figures/placeholder_5_2_search_visualizer.png)
*Figure 5.2: Interactive Search Path Visualizer and Step-by-Step Playback*

![AI Lab Demonstration and Comparative Algorithm Matrix](../assets/figures/placeholder_5_3_ai_lab_demo.png)
*Figure 5.3: AI Lab Demonstration and Comparative Algorithm Matrix*

![Technical Assessment Player with Explanation Evaluation](../assets/figures/placeholder_5_4_assessment_player.png)
*Figure 5.4: Technical Assessment Player with Explanation Evaluation*

![Performance Diagnostic Report and Revision Roadmap](../assets/figures/placeholder_5_5_diagnostic_report.png)
*Figure 5.5: Performance Diagnostic Report and Revision Roadmap*

## 5.6 Testing Methodology
Verification combines automated unit/benchmark testing of the pure-JavaScript search engine (`node server/testSearch.js`) with structural verification of the 180-question bank and manual end-to-end inspection guidelines for the REST API and React interface. Observed test outcomes are documented in Chapter 6.

---

# CHAPTER 6: TEST CASES

## 6.1 Search Algorithm and Edge Case Verification
The search engine was verified using `node server/testSearch.js` on `COURSE_BTECH_AIDS` -> `ROLE_DATA_SCIENTIST` across all five algorithms plus `start === goal` and invalid-node boundary checks; all seven automated checks passed.

## 6.2 System Test Case Matrix
Table 6.1 records observed `Pass` results and marks unexecuted browser UI / live Gemini API tests as `Not executed`.

**Table 6.1: Verified System Test Cases**

| Test ID | Test Description | Expected Result | Status |
|---|---|---|---|
| `TC-01` | BFS path (`B.Tech AI & DS` -> `Data Scientist`) | 4-node path, cost `6`, 14 explored | Pass |
| `TC-02` | DFS path (`B.Tech AI & DS` -> `Data Scientist`) | 4-node path, cost `6`, 5 explored | Pass |
| `TC-03` | UCS optimal path (`B.Tech AI & DS` -> `Data Scientist`) | Optimal cost `5` (`Stats -> ML`), 16 explored | Pass |
| `TC-04` | Greedy Best-First (`B.Tech AI & DS` -> `Data Scientist`) | Cost `5` path via $h(n)$, 16 explored | Pass |
| `TC-05` | A* optimal search (`B.Tech AI & DS` -> `Data Scientist`) | Optimal cost `5` exploring `9` nodes | Pass |
| `TC-06` | Invalid start/goal node edge case (`testSearch.js`) | `success: false`, `"Invalid start or goal node"` | Pass |
| `TC-07` | Trivial path (`startNode === goalNode`) | `success: true`, `[COURSE_BTECH_AIDS]` | Pass |
| `TC-08` | Question bank check (`fallbackQuestions.json`) | 6 roles × 30 questions = 180 MCQs | Pass |
| `TC-09` | Live `POST /api/interview/evaluate` (Gemini key) | Returns `GEMINI_AI` feedback JSON | Not executed |
| `TC-10` | Browser UI progressive disclosure & assessment | Course/role gating & `history.json` save | Not executed |

---

# CHAPTER 7: CONCLUSION AND FUTURE SCOPE

## 7.1 Project Summary and Achievement of Objectives
The **AI Interview Preparation System Using Search Algorithms and Generative AI** successfully integrates classical state-space search with modern generative evaluation inside a unified academic web application. All five planned search algorithms (BFS, DFS, UCS, Greedy Best-First, and A*) were implemented from scratch in pure JavaScript and verified against a 31-node, 59-edge weighted career knowledge graph. The curated 180-question bank with dual Fisher-Yates randomization and Google Gemini semantic reasoning evaluation provides a complete, offline-resilient interview readiness workflow.

## 7.2 Key Architectural and Technical Outcomes
1. **Empirical Proof of A* Efficiency**: Benchmark execution (`node server/testSearch.js`) confirmed that A* with a reverse-Dijkstra admissible heuristic discovers the exact same optimal cost-5 pathway as UCS while reducing explored nodes from 16 to 9 (a 43.75% reduction in node expansions).
2. **Bias-Free Assessment Delivery**: Double Fisher-Yates shuffling randomizes both question order and option labels (`A`–`D`), preventing answer-position memorization.
3. **Zero-Daemon Portability**: Single-file startup via `app.py` and local JSON persistence eliminate database server setup barriers for college laboratory evaluation.

## 7.3 Limitations
- **Static Knowledge Graph**: The 31-node, 59-edge graph (`careerGraph.json`) is authored manually; new industry roles or emerging skills require JSON updates.
- **Local Single-User Persistence**: `history.json` stores up to 50 recent attempts without user authentication or multi-user isolation.
- **External API Dependency for Deep Semantics**: Without a valid `GEMINI_API_KEY`, explanation evaluation falls back to rule-based feedback rather than deep semantic analysis.

## 7.4 Learning and Experience
Developing this system reinforced the mathematical distinction between uninformed search (blind to edge weights or remaining cost) and informed search (leveraging admissible heuristics). Engineering the full-stack bridge between deterministic Node.js algorithms, React state-driven visualization, and structured JSON prompting with Gemini provided practical experience in resilient AI system design.

## 7.5 Future Scope and Enhancements
- **Dynamic Graph Authoring UI**: Allow instructors to add or edit course, skill, and role nodes directly from an admin panel.
- **Multi-User Authentication & Database Backend**: Migrate `history.json` to PostgreSQL or MongoDB with student login and cohort analytics.
- **Interactive Coding & Voice Viva Mode**: Extend the MCQ player with timed coding sandboxes and speech-to-text explanation capture.

---

# REFERENCES

1. Russell, S., & Norvig, P. (2020). *Artificial Intelligence: A Modern Approach* (4th ed.). Pearson. (Classical uninformed and informed search algorithms: BFS, DFS, UCS, Greedy Best-First, and A* Search).
2. Meta Platforms, Inc. (2024). *React Documentation (v18)*. Retrieved from https://react.dev/
3. Vitejs Contributors. (2024). *Vite: Next Generation Frontend Tooling*. Retrieved from https://vite.dev/
4. OpenJS Foundation. (2024). *Express.js Web Framework Documentation (v4.x)*. Retrieved from https://expressjs.com/
5. OpenJS Foundation. (2024). *Node.js Documentation — ES Modules & Process High-Resolution Time*. Retrieved from https://nodejs.org/docs/
6. Google LLC. (2025). *Gemini API Documentation — Generate Content & Structured JSON Output*. Retrieved from https://ai.google.dev/gemini-api/docs
7. Knuth, D. E. (1997). *The Art of Computer Programming, Volume 2: Seminumerical Algorithms* (3rd ed.). Addison-Wesley. (Fisher-Yates / Knuth shuffle algorithm).

---

# APPENDICES

## Appendix A: Environment Variables Reference (`.env.example`)
Table A.1 lists the centralized configuration keys defined in `.env.example`. Secret values (such as `GEMINI_API_KEY`) are intentionally omitted.

**Table A.1: Environment Configuration Variables**

| Variable Name | Default / Example Value | Purpose |
|---|---|---|
| `PORT` | `5000` | Express backend HTTP server port |
| `CLIENT_PORT` | `5173` | Vite React development server port |
| `GEMINI_API_KEY` | `<configured in .env>` | Server-side API key for Google Gemini REST calls |
| `GEMINI_MODEL` | `gemini-3.6-flash` | Primary Gemini model identifier |
| `GEMINI_FALLBACK_MODEL` | `gemini-2.5-flash` | Fallback Gemini model if primary model fails |
| `NODE_ENV` | `development` | Node.js runtime environment mode |

## Appendix B: Career Knowledge Graph Summary (`careerGraph.json`)
Table B.1 summarizes the node distribution across the four hierarchical levels of `server/data/careerGraph.json` (31 nodes and 59 weighted edges total).

**Table B.1: Career Knowledge Graph Node Distribution**

| Level | Node Type | Count | Representative Identifiers |
|---|---|---|---|
| Level 0 | `COURSE` | 8 | `COURSE_BTECH_AIDS`, `COURSE_BTECH_CSE`, `COURSE_BCA`, `COURSE_MCA`, `COURSE_DATA_SCIENCE`, `COURSE_MACHINE_LEARNING`, `COURSE_PYTHON_PROG`, `COURSE_WEB_DEV` |
| Level 1 | `SKILL` | 8 | `SKILL_PYTHON`, `SKILL_STATS`, `SKILL_SQL`, `SKILL_JS`, etc. |
| Level 2 | `TOPIC` | 9 | `TOPIC_ML`, `TOPIC_DL`, `TOPIC_ANALYTICS`, `TOPIC_BACKEND`, etc. |
| Level 3 | `JOB_ROLE` | 6 | `ROLE_DATA_SCIENTIST`, `ROLE_AI_ENGINEER`, `ROLE_DATA_ANALYST`, `ROLE_PYTHON_DEV`, `ROLE_BACKEND_DEV`, `ROLE_FULLSTACK_DEV` |
