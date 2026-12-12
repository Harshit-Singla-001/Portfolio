# Task Manager — Complete Project Knowledge Base (RAG Reference)

> **Purpose**: This document is a self-contained, source-verified technical knowledge base for the **Task Manager** project (`d:\task-manager-app`). It is structured into topic-complete sections, tables, API mappings, and Q&A pairs for Retrieval-Augmented Generation (RAG) assistants.

---

## 1. Project Overview & Dual-Mode Architecture

**Task Manager** is a Windows operating system utility for monitoring active processes, inspecting per-process memory usage, sorting and filtering process lists, and managing process lifecycles (launch, terminate, and restart).

The repository implements **two independent, feature-aligned modes** that operate directly against the Windows OS process table without an external database, backend server, or `.env` configuration:

1. **C++ Command-Line Interface (CLI) Mode** (`main.cpp`, `ProcessList.h`, `ProcessList.cpp`, compiled to `task_manager.exe`):
   - Uses native Windows **Win32 API** (`windows.h`, `tlhelp32.h`) and **Process Status API (PSAPI)** (`psapi.h`, linked with `-lpsapi`).
   - Provides a synchronous, menu-driven console interface (`stdin`/`stdout`).
   - Compiled as a standalone static executable using MinGW `g++ -static`.

2. **Python PySide6 Graphical User Interface (GUI) Mode** (`task_manager.py`):
   - Uses **Python 3**, **PySide6** (Qt 6 for Python), **psutil**, and Python's standard `subprocess` module.
   - Provides an `800x600` dark-themed desktop window (Catppuccin Mocha color palette) with real-time search, ascending column sorting, live status-bar telemetry, and a `1000 ms` `QTimer`-driven differential table refresh.

### Documentation Note (`Readme.txt` vs. Repository State)
Line 3 of `Readme.txt` states `"A Command Line Interface Task Manager(NO GUI)"`, reflecting the initial C++ CLI phase. However, lines 11–14 of `Readme.txt` and `task_manager.py` (added in later commits: `Added GUI using pyhton`, `Added GUI`) implement the full PySide6 GUI.

---

## 2. Repository File Inventory

| File | Size / Lines | Language / Type | Primary Role |
|---|---:|---|---|
| `main.cpp` | 1,034 bytes / 43 lines | C++ | CLI entry point; runs the 5-option `while (true)` console menu loop |
| `ProcessList.h` | 925 bytes / 51 lines | C++ Header | Declares `Process` and `ProcessList` classes; defines `_WIN32_WINNT 0x0600` |
| `ProcessList.cpp` | 9,147 bytes / 291 lines | C++ Source | Implements Win32 Toolhelp32 enumeration, PSAPI memory queries, sorting, add, delete, and restart |
| `task_manager.py` | 15,421 bytes / 407 lines | Python (PySide6) | Implements `NumericTableWidgetItem` and `TaskManager(QMainWindow)` desktop GUI |
| `task_manager.exe` | 2,256,773 bytes | Windows PE Binary | Pre-compiled static C++ CLI executable |
| `Readme.txt` | 454 bytes / 14 lines | Plain Text | Build and execution instructions for C++ CLI and Python GUI |

---

## 3. Build, Dependencies, and Execution

### 3.1 C++ CLI Build & Run
- **Build Command**:
  ```bash
  g++ -static main.cpp ProcessList.cpp -o task_manager -lpsapi
  ```
- **Flags Explained**:
  - `-static`: Links C/C++ standard runtime libraries statically into `task_manager.exe` so it runs without external MinGW DLLs.
  - `-lpsapi`: Links Windows PSAPI (`libpsapi.a`) required for `GetProcessMemoryInfo` and `GetModuleFileNameExA`.
- **Target Windows Macro**: `_WIN32_WINNT 0x0600` (Windows Vista or later), defined in `ProcessList.h`.
- **Run Command**: `task_manager.exe` (or `.\task_manager.exe` in PowerShell).
- **Verified Compiler**: `g++.exe (MinGW.org GCC-6.3.0-1) 6.3.0`.

### 3.2 Python PySide6 GUI Setup & Run
- **Install Dependencies**:
  ```bash
  pip install PySide6 psutil
  ```
- **Run Command**:
  ```bash
  python task_manager.py
  ```
- **Verified Runtime Environment**: Python `3.14.6` (64-bit), PySide6 `6.11.1`, psutil `7.2.2`.
- **Environment Variables / Secrets**: None required. No `.env` file, API keys, tokens, or database credentials exist in the project.

---

## 4. C++ CLI Architecture & Implementation Details

### 4.1 Entry Point (`main.cpp`)
`main()` instantiates a single `ProcessList processList;` object and enters an infinite `while (true)` loop displaying five menu options:
1. `Show all processes` -> calls `processList.printList()`
2. `Add new process` -> calls `cin.ignore()`, `getline(cin, name)`, and `processList.addProcess(name)`
3. `Delete process` -> calls `processList.deleteProcess()`
4. `Restart process` -> calls `processList.restartProcess()`
5. `Exit` -> returns `0`

Invalid numeric choices print `"Invalid choice\n"`.

### 4.2 `Process` Class (`ProcessList.h`, `ProcessList.cpp`)
Represents a single snapshot record of an active Windows process.
- **Private Members**:
  - `PROCESSENTRY32 pe32`: Win32 Toolhelp32 process entry (`th32ProcessID`, `szExeFile`).
  - `PROCESS_MEMORY_COUNTERS pmc`: PSAPI memory counters (`WorkingSetSize`).
- **Public Methods**:
  - `Process()` and `Process(PROCESSENTRY32 _pe32, PROCESS_MEMORY_COUNTERS _pmc)`
  - `int getPID() const`: Returns `pe32.th32ProcessID`.
  - `string getImageName() const`: Returns `string(pe32.szExeFile)`.
  - `int getMemUsage() const`: Returns `static_cast<int>(pmc.WorkingSetSize / 1024)` (memory in KB).

### 4.3 `ProcessList` Class (`ProcessList.h`, `ProcessList.cpp`)
Manages the collection `vector<Process> listVec` and all Win32 process operations.

#### `makeList()` (Private)
1. Calls `listVec.clear()` to discard stale entries from previous calls.
2. Captures a system-wide snapshot via `CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0)`. Returns early if `INVALID_HANDLE_VALUE`.
3. Iterates entries using `Process32First(hSnap, &pe32)` and `Process32Next(hSnap, &pe32)` with `pe32.dwSize = sizeof(PROCESSENTRY32)`.
4. For each process, opens a handle via `OpenProcess(PROCESS_QUERY_INFORMATION | PROCESS_VM_READ, FALSE, pe32.th32ProcessID)`.
5. If `hProcess` succeeds, calls `GetProcessMemoryInfo(hProcess, &pmc, sizeof(pmc))`, appends `Process(pe32, pmc)` to `listVec`, and closes `hProcess` with `CloseHandle(hProcess)`. Protected processes where `OpenProcess` fails are skipped silently.
6. Closes the snapshot handle with `CloseHandle(hSnap)`.

#### `toLower(string s)` (Private Static)
Normalizes a `std::string` to lowercase using `std::transform` and `::tolower` for case-insensitive process name matching.

#### `printList()`
1. Calls `makeList()` to refresh `listVec`.
2. Loops over sorting options: `1) Name`, `2) PID`, `3) Memory`, `4) Back`.
3. Calls `sortList(...)` with C++11 lambda comparators (`std::sort` on `listVec.begin()`, `listVec.end()`).
4. Prints an aligned table using `<iomanip>` (`setw(15)` left-aligned `PID`, `setw(40)` left-aligned `Process Name`, `setw(15)` right-aligned `Memory(KB)`).

#### `sortList(Compare comp)` (Template Method)
`template<typename Compare> void ProcessList::sortList(Compare comp)` delegates to `std::sort(listVec.begin(), listVec.end(), comp)`.

#### `deleteProcess()`
1. Calls `makeList()`.
2. Prompts for deletion mode: `1) By PID`, `2) By Name`, `3) Back`.
3. Iterates `listVec` matching `p.getPID() == pid` (stops after first match for PID) or `toLower(p.getImageName()) == name` (terminates all matching instances when deleting by name).
4. Opens target with `OpenProcess(PROCESS_TERMINATE, FALSE, p.getPID())` and calls `TerminateProcess(hProcess, 0)`.
5. Tracks `terminatedCount` and `failedCount`, printing `GetLastError()` on `OpenProcess` or `TerminateProcess` failures, or `"Process not found.\n"` if no match existed.

#### `restartProcess()`
1. Calls `makeList()` and prompts for `1) By PID`, `2) By Name`, `3) Back`.
2. On first matching process, opens a handle with `PROCESS_TERMINATE | PROCESS_QUERY_LIMITED_INFORMATION` (falling back to `PROCESS_QUERY_INFORMATION`).
3. Resolves the full executable path into a `vector<char> pathBuf(32768)`:
   - Dynamically loads `QueryFullProcessImageNameA` from `kernel32.dll` via `GetProcAddress(GetModuleHandleA("kernel32.dll"), "QueryFullProcessImageNameA")`.
   - Falls back to `GetModuleFileNameExA(hProcess, NULL, pathBuf.data(), pathBuf.size())` if needed, or defaults to `p.getImageName()`.
4. Calls `TerminateProcess(hProcess, 0)` and closes `hProcess`.
5. Copies `fullPath` into a writable null-terminated `vector<char> cmdBuf` and launches a new instance via `CreateProcess(NULL, cmdBuf.data(), ...)`.
6. Closes `pi.hProcess` and `pi.hThread`, or prints `GetLastError()` on failure.

#### `addProcess(const string& processName)`
1. Copies `processName` into a writable null-terminated `vector<char> cmd` (because `CreateProcessA` may mutate `lpCommandLine`).
2. Calls `CreateProcess(NULL, cmd.data(), NULL, NULL, FALSE, 0, NULL, NULL, &si, &pi)`.
3. On failure, prints `GetLastError()` and returns `false`. On success, closes `pi.hProcess` and `pi.hThread` and returns `true`.

---

## 5. Python PySide6 GUI Architecture & Implementation Details (`task_manager.py`)

### 5.1 `NumericTableWidgetItem(QTableWidgetItem)`
- Stores integer values (`pid` and `mem_kb`) via `self.setData(Qt.ItemDataRole.EditRole, value)`.
- Ensures `QTableWidget.sortByColumn()` sorts PIDs and Memory numerically (e.g., `200` before `1000`) rather than lexicographically.

### 5.2 `TaskManager(QMainWindow)` UI & Styling
- **Window**: Title `"Task Manager"`, initial size `800x600`.
- **Theme (Catppuccin Mocha QSS)**:
  - Window & table background: `#1e1e2e`
  - Alternating table row background: `#252538`
  - Inputs, headers, dropdowns, selected row: `#313244`
  - Borders: `#45475a` / `#313244`
  - Primary text: `#cdd6f4`; status bar text: `#a6adc8` on `#11111b`
  - Primary accent & buttons: `#89b4fa` (hover `#b4befe`, pressed `#74c7ec`)
  - Danger button (`#dangerButton` for End Process): `#f38ba8` (hover `#f9e2af`, pressed `#eba0ac`)
- **Layout**:
  - **Top Bar (`top_layout`)**: `search_bar` (`QLineEdit`, placeholder `"🔍 Search processes by name or PID..."`, connected to `filter_processes`) and `btn_add` (`"➕ Run New Process"`, connected to `add_process`).
  - **Table (`self.table`)**: `QTableWidget` with 3 columns (`"PID"`, `"Process Name"`, `"Memory Usage (KB)"`), `SelectRows`, `SingleSelection`, `NoEditTriggers`, `alternatingRowColors=True`, `sortingEnabled=True`. Column resize modes: PID `ResizeToContents`, Process Name `Stretch`, Memory `ResizeToContents`. Header `sectionClicked` connects to `sync_combo_box_to_header`.
  - **Bottom Bar (`bottom_layout`)**: `btn_refresh` (`"🔄 Force Refresh"`), `sort_combo` (`QComboBox` with `"Sort by PID"`, `"Sort by Name"`, `"Sort by Memory"`), `btn_restart` (`"🔁 Restart Process"`), stretch spacer, and `btn_terminate` (`"🛑 End Process"`, `objectName="dangerButton"`).
  - **Status Bar (`self.status_bar`)**: Displays `"Processes: <count> | Total App Memory: <MB> MB | System RAM: <percent>% used"`.

### 5.3 Differential Table Refresh Pipeline (`refresh_process_list()`)
Triggered automatically every `1000 ms` by `self.timer = QTimer()` (`self.timer.start(1000)`) or manually via Force Refresh:
1. Saves `selected_pid = self.get_selected_pid()` and reads `sort_column = self.sort_combo.currentIndex()` (clamped to `0..2`).
2. Disables sorting (`self.table.setSortingEnabled(False)`) to prevent rows from jumping mid-update.
3. Snapshots active processes via `psutil.process_iter()`, storing `current_procs[pid] = (name, mem_kb)` where `mem_kb = int(proc.memory_info().rss / 1024)`. Catches `(psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess)`.
4. Maps existing table PIDs (`table_pids[pid] = row`).
5. Removes rows whose PIDs are absent from `current_procs` in reverse row order (`sorted(rows_to_remove, reverse=True)`).
6. Re-indexes `table_pids`, updates `EditRole` memory in place for existing PIDs, and inserts new rows with `NumericTableWidgetItem` (left-aligned PID, right-aligned Memory) and `QTableWidgetItem` (Process Name).
7. Re-enables sorting (`setSortingEnabled(True)`) and sorts ascending (`self.table.sortByColumn(sort_column, Qt.SortOrder.AscendingOrder)`).
8. Restores row selection for `selected_pid`, re-applies `self.filter_processes()`, and updates `self.status_bar`.

### 5.4 Search, Sorting, and Lifecycle Methods
- **`filter_processes()`**: Reads `self.search_bar.text().lower()` and hides rows (`setRowHidden(row, True)`) unless `search_text` is a substring of `name` or `pid`.
- **`get_selected_pid()`**: Reads `selectedRanges()[0].topRow()` and returns `int(pid_item.data(Qt.ItemDataRole.EditRole))` or `None`.
- **`terminate_process()`**: Guards against `None` selection; prompts `QMessageBox.question` (`Yes`/`No`, default `No`); calls `proc.terminate()`, `proc.wait(timeout=1.5)`, and falls back to `proc.kill()` on `psutil.TimeoutExpired`; refreshes table and reports errors via `QMessageBox.critical`.
- **`restart_process()`**: Guards against `None` selection; retrieves `exe_path = proc.exe()`; prompts confirmation showing `pid` and `exe_path`; calls `proc.terminate()` + `wait(1.5)` / `proc.kill()`; relaunches via `subprocess.Popen([exe_path], shell=True)`; catches `psutil.AccessDenied` with a UAC/privilege explanation dialog.
- **`add_process()`**: Prompts via `QInputDialog.getText`; launches `subprocess.Popen(name.strip(), shell=True)`; schedules `QTimer.singleShot(1000, self.refresh_process_list)`.
- **`apply_combo_sort()` & `sync_combo_box_to_header(logical_index)`**: Enforces `Qt.SortOrder.AscendingOrder` and blocks `sort_combo` signals while updating its index on header clicks.

---

## 6. Cross-Mode Feature & API Mapping

| Capability | C++ CLI (`ProcessList.cpp`) | Python GUI (`task_manager.py`) |
|---|---|---|
| Process Enumeration | `CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0)` + `Process32First`/`Next` | `psutil.process_iter()` |
| Memory Metric | `GetProcessMemoryInfo` (`WorkingSetSize / 1024`) | `proc.memory_info().rss / 1024` |
| Sorting | `sortList(Compare)` via `std::sort` & lambdas | `sortByColumn(..., AscendingOrder)` + `NumericTableWidgetItem` |
| Search / Filter | Not implemented (lookup by PID/Name in delete/restart) | `filter_processes()` real-time substring filter |
| Auto-Refresh | Manual per menu action | `QTimer` every `1000 ms` with differential row updates |
| Launch Process | `CreateProcess` with writable `vector<char>` | `subprocess.Popen(name.strip(), shell=True)` |
| Terminate Process | `OpenProcess(PROCESS_TERMINATE)` + `TerminateProcess` | `proc.terminate()` -> `wait(1.5)` -> `proc.kill()` |
| Restart Process | `QueryFullProcessImageNameA` / `GetModuleFileNameExA` + `TerminateProcess` + `CreateProcess` | `proc.exe()` + `terminate()`/`kill()` + `subprocess.Popen([exe_path], shell=True)` |
| System RAM Telemetry | Not implemented | `psutil.virtual_memory().percent` in `QStatusBar` |

---

## 7. Privilege Boundaries, Known Limitations, and Verification

### Windows Security & Privilege Boundaries
- When run as a standard (non-Administrator) user, Windows User Account Control (UAC) prevents opening elevated or `SYSTEM` processes for termination or path inspection.
  - **C++ CLI**: `OpenProcess` returns `NULL` and prints `GetLastError()` (e.g., Error `5` for Access Denied).
  - **Python GUI**: `psutil.AccessDenied` is caught during enumeration (skipped) and during `restart_process()` (displays a `QMessageBox.critical` alert).

### Current Limitations
- Does not track per-process CPU %, disk I/O, network I/O, or parent-child process trees (`ppid`).
- Python GUI enforces ascending sort order (`Qt.SortOrder.AscendingOrder`) rather than toggling ascending/descending.
- C++ CLI relies on Windows-specific headers (`windows.h`, `tlhelp32.h`, `psapi.h`).

### Verified Build & Runtime Tests
- **C++ Build (`Pass`)**: `g++ -static main.cpp ProcessList.cpp -o ... -lpsapi` compiled with exit code `0` under MinGW GCC 6.3.0.
- **C++ CLI Non-Destructive Run (`Pass`)**: Menu sequence `1 -> 2 -> 4 -> 5` enumerated active processes, sorted by PID, and exited cleanly.
- **Python Bytecode Check (`Pass`)**: `python -B -m py_compile task_manager.py` succeeded with exit code `0`.
- **psutil Telemetry Check (`Pass`)**: `psutil.process_iter()` and `psutil.virtual_memory()` executed cleanly in Python 3.14.6.
- **Interactive GUI & Destructive Process Actions (`Not executed`)**: Launching, terminating, and restarting live processes in the GUI/CLI were not executed automatically to preserve host stability.

---

## 8. High-Signal Q&A Reference for RAG Retrieval

**Q: Why does `ProcessList.cpp` copy command strings into `std::vector<char>` before calling `CreateProcess`?**  
A: The ANSI Win32 `CreateProcessA` function may modify the `lpCommandLine` string buffer in place. Passing a read-only `const char*` (such as `std::string::c_str()`) can cause an access violation. Using a null-terminated `std::vector<char>` provides a safe, writable buffer.

**Q: How does `task_manager.py` sort PID and Memory columns numerically instead of alphabetically?**  
A: It defines `NumericTableWidgetItem(QTableWidgetItem)`, which stores the integer value using `self.setData(Qt.ItemDataRole.EditRole, value)`. Qt's `sortByColumn` compares numeric `EditRole` values rather than string text.

**Q: How does `task_manager.py` avoid UI flicker during 1-second auto-refresh?**  
A: `refresh_process_list()` uses a differential update: it disables sorting temporarily, removes only exited PIDs (in reverse row order), updates memory in place for existing PIDs, inserts only newly spawned PIDs, and then restores sorting, row selection, and the active search filter.

**Q: Why does `restartProcess()` in `ProcessList.cpp` use `GetProcAddress` for `QueryFullProcessImageNameA`?**  
A: Older MinGW headers may not expose `QueryFullProcessImageNameA` directly at compile time. Resolving it dynamically from `kernel32.dll` via `GetProcAddress` (with a fallback to `GetModuleFileNameExA`) ensures compatibility across MinGW GCC 6.3.0 builds on Windows Vista+.

**Q: What happens if a process refuses to terminate in the Python GUI?**  
A: `terminate_process()` and `restart_process()` call `proc.terminate()` and wait up to `1.5` seconds (`proc.wait(timeout=1.5)`). If `psutil.TimeoutExpired` occurs, they escalate to `proc.kill()`.
