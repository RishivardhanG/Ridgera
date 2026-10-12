# Contributing to Ridgera

**Last updated:** 2026-10-12

Thank you for contributing to Ridgera. This document explains how to work with the repository, follow the task workflow, run tests, submit changes, and update documentation.

---

## Before You Begin

1. **Read `CODEBASE.md`** — Understand the current repository structure and what exists vs. what is planned.
2. **Read `TODO.md`** — Understand the current task status and what is authorized to be worked on.
3. **Read `docs/SESSION_HANDOFF.md`** — Understand what was done in the last session and what the next authorized action is.
4. **Check `TECHNICAL_DECISIONS.md`** — Understand open and decided architectural choices.

Do not begin implementing any task that has not been explicitly authorized by the project owner.

---

## Development Environment Setup

Ridgera requires a clean, reproducible development environment. Follow these step-by-step instructions:

### Prerequisites

- **Git:** Version 2.30 or newer.
- **Python:** Version 3.10, 3.11, or 3.12.
- **Platform compilers (optional/future):**
  - Windows: MSVC / Visual Studio Build Tools (only if C++ extensions are compiled in T17).
  - Linux: `build-essential`, `v4l2loopback-dkms` (for virtual camera testing in T10).
  - macOS: Xcode Command Line Tools (`xcode-select --install`).

### Step-by-Step Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/RishivardhanG/Ridgera.git
   cd Ridgera
   ```

2. **Create and activate an isolated virtual environment:**
   ```bash
   # Create virtual environment
   python -m venv .venv

   # Activate virtual environment:
   # On Windows (Command Prompt / PowerShell):
   .venv\Scripts\activate

   # On Linux / macOS:
   source .venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   # Upgrade pip
   python -m pip install --upgrade pip

   # Install development dependencies (once T1 environment is committed):
   pip install -r requirements.txt
   # Or install editable package:
   pip install -e .
   ```

4. **Verify installation with a smoke test:**
   ```bash
   # Verify dependency imports:
   python -c "import cv2, numpy; print('OpenCV:', cv2.__version__, 'NumPy:', numpy.__version__)"

   # Verify CLI entry point:
   python -m ridgera --help

   # Run automated test suite:
   pytest tests/ -v
   ```

---

## Model-Independent Execution Protocol

All contributing models and developers follow the same protocol.

### Before executing a task

1. Read `CODEBASE.md`.
2. Read the relevant task entry in `TODO.md`.
3. Read the relevant sections of `PROJECT_SPEC.md` and `TECHNICAL_DECISIONS.md`.
4. Inspect the current implementation and any recent Git changes.
5. Confirm that all task dependencies are in `VERIFIED` or `COMPLETE` status.
6. Confirm acceptance criteria are understood.
7. Execute only the task explicitly authorized by the project owner.

### After implementing a task

1. Run the tests specified in the task's "Required Tests" section.
2. Run automated launch and smoke tests.
3. Fix any failures caused by the changes made in this task.
4. Review the actual implementation against the acceptance criteria.
5. Update `TODO.md`:
   - Check off completed subtasks.
   - Update task status to `IMPLEMENTED`, `TESTING`, `VERIFIED`, or `COMPLETE`.
   - Document any failures or blockers.
6. Update `CODEBASE.md` if the repository structure or architecture changed.
7. Update `docs/SESSION_HANDOFF.md` with:
   - Files changed in this session.
   - Actual test results (commands run and output observed).
   - Known issues.
   - Next authorized action.
8. Mark the task `COMPLETE` only if all acceptance criteria are satisfied.
9. If acceptance criteria are not met, mark the task `BLOCKED` or `IMPLEMENTED` and explain why.
10. Stop and wait for the project owner's next instruction.

---

## Branching and Pull Request Workflow

1. Create a feature branch from `main`:
   ```bash
   git checkout -b task/<task-id>-<short-description>
   # Example: git checkout -b task/T2-detection-module
   ```
2. Commit changes using conventional commit messages.
3. Ensure all tests pass locally:
   ```bash
   pytest tests/ -v
   python -m ridgera --help
   ```
4. Perform repository hygiene checks:
   - Ensure zero hardcoded local paths (no `C:\Users\...` or machine-specific directories).
   - Ensure zero committed credentials or API keys.
   - Ensure `.gitignore` ignores all virtual environments and build artifacts.
5. Push branch and open a Pull Request against `main`. All CI checks on GitHub Actions must pass before merging.

---

## Commit Messages

Use the following format:

```
<type>(<scope>): <short description>

[Optional body explaining why, not just what]
[Task: T2.3]
```

**Types:**
- `feat` — new feature or capability
- `fix` — bug fix
- `test` — test additions or fixes
- `docs` — documentation changes
- `refactor` — code refactoring with no behavior change
- `perf` — performance improvement
- `chore` — tooling, dependency updates, CI

**Examples:**
```
feat(detection): add skin segmentation using HSV thresholds
Task: T2.2

docs(codebase): update repository structure after T2 implementation
Task: T2.12

test(detection): add unit tests for fingertip locator
Task: T2.10
```

---

## Code Standards

- **Python style:** PEP 8. Enforced by `ruff` or `flake8` (tool chosen in T1).
- **Type hints:** Required on all public functions and class methods.
- **Docstrings:** Google-style on all public modules, classes, and functions.
- **No global state:** All configuration passed explicitly.
- **No silent failures:** Raise typed exceptions or return result types.
- **No network calls** in core processing modules.

---

## Running Tests

> Tests are not yet runnable (T1 required for environment setup). This section will be updated with verified commands.

```bash
# Intended — update this section with verified commands after T1
pytest tests/ -v
pytest tests/test_detection.py -v
```

See `TESTING.md` for the full test suite description.

---

## Updating Documentation

After every completed task, update:

| File | When to update |
|------|---------------|
| `TODO.md` | After every task — update status, check subtasks, record blockers |
| `CODEBASE.md` | When repository structure or architecture changes |
| `docs/SESSION_HANDOFF.md` | After every session — record files changed, test results, next action |
| `TECHNICAL_DECISIONS.md` | When an open decision is made or a new decision point emerges |
| `CHANGELOG.md` | When a meaningful user-visible change is complete |
| `PROJECT_SPEC.md` | When acceptance thresholds are measured (T6) |

---

## What Not to Do

- Do not fabricate test results or benchmarks.
- Do not mark a task `COMPLETE` if acceptance criteria are not met.
- Do not silently introduce ML frameworks before T14.
- Do not overwrite or delete working code without authorization.
- Do not commit real fingerprint or hand biometric data.
- Do not make network connections from core processing code.
- Do not make architectural decisions (language choice, virtual camera approach, license) without consulting `TECHNICAL_DECISIONS.md` and the project owner.
- Do not automatically proceed to the next task without authorization.

---

## Getting Help

- For task questions: read `TODO.md` and `docs/SESSION_HANDOFF.md` first.
- For architecture questions: read `CODEBASE.md` and `TECHNICAL_DECISIONS.md`.
- For requirements: read `PROJECT_SPEC.md`.
- If something is unclear or blocked, document the blocker in `TODO.md` and stop.
