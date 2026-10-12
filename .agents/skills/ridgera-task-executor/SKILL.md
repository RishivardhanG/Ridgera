---
name: ridgera-task-executor
description: >-
  Use this skill when executing any authorized development task on the Ridgera
  fingerprint privacy protection project. Activate it before implementing,
  testing, or documenting any Ridgera task (T1 through T22). It defines the
  mandatory pre-execution checklist, workspace inspection steps, implementation
  constraints, test-reporting rules, and post-task documentation protocol.
  Do not skip or abbreviate any step in this skill.
---

# Ridgera Task Executor

This skill governs how every AI model and developer executes an authorized task on the Ridgera project. It is model-independent: follow it exactly regardless of which Antigravity model is active.

**Workspace root:** `d:/Rishivardhan/Ridgera/Ridgera/`  
**Key documents:** `PROGRESS.md`, `docs/TODO.md`, `docs/CODEBASE.md`, `docs/PROJECT_SPEC.md`, `docs/TECHNICAL_DECISIONS.md`, `docs/SESSION_HANDOFF.md`

---

## Step 1 — Pre-Execution Checklist (MANDATORY)

Read each file in order before touching a single line of code. Do not trust previous session summaries; inspect the actual files.

### 1.1 Read the project documentation

```
1. PROGRESS.md                 — overall task progress and user to-do checklist
2. docs/CODEBASE.md            — current repository structure, module boundaries, conventions
3. docs/TODO.md                — task status, subtasks, acceptance criteria, dependencies
4. docs/PROJECT_SPEC.md        — functional and non-functional requirements
5. docs/TECHNICAL_DECISIONS.md — open and decided architectural choices
6. docs/SESSION_HANDOFF.md     — what was done last session and the next authorized action
```

### 1.2 Inspect the actual workspace

Run these commands and record the output:

```powershell
# Confirm working directory and repository state
git status
git log --oneline -10

# List tracked and untracked files
git ls-files
git ls-files --others --exclude-standard

# Show any staged changes
git diff --cached --stat

# Check installed Python environment (if T1 or later)
python --version
pip list --format=columns   # or: uv pip list
```

Do NOT rely on what a previous model said exists. Verify with your own eyes.

### 1.3 Confirm authorization and dependencies

Before writing any code, confirm all of the following:

- [ ] The project owner has explicitly said "Continue with Task N" (or equivalent).
- [ ] You are executing exactly **one** task — the one that was authorized.
- [ ] All dependency tasks listed in `TODO.md` for this task are in `VERIFIED` or `COMPLETE` status.
- [ ] The task's acceptance criteria are fully understood.
- [ ] No acceptance criteria depend on a later task (if they do, note the blocker).

If any dependency is not `VERIFIED` or `COMPLETE`, **stop** and report the blocker. Do not proceed.

---

## Step 2 — Implementation Rules

### 2.1 Language selection

| Situation | Language |
|-----------|---------|
| All tasks T1–T13 unless noted | Python |
| Virtual camera (Windows DirectShow/COM) | C++ — only if research in T8.1 confirms it is unavoidable |
| Virtual camera (macOS DAL / Camera Extension) | Objective-C or Swift — only if research in T12.1 confirms it is unavoidable |
| Performance optimization | C++ — only after T17 profiling data shows Python is the bottleneck |
| No other situation | Do not introduce C++ without profiling evidence |

Never introduce C++ to make code "faster in theory". Measure first.

### 2.2 AI and ML models — Phase 1 prohibition

During tasks T1 through T13:

- Do **not** import TensorFlow, PyTorch, JAX, ONNX Runtime, MediaPipe, or any other ML framework.
- Do **not** download pretrained model weights.
- Do **not** use `cv2.dnn`, `cv2.ml`, or any OpenCV module backed by a neural network.
- Detection must use only: skin-color segmentation (HSV/YCrCb), contour detection, convex hull, convexity defects — all conventional OpenCV.

AI detection is introduced in T14–T16, and only if T6 evaluation shows the non-AI baseline is insufficient.

### 2.3 Privacy rules (always enforced)

- Do **not** commit real fingerprint images, hand biometric data, or minutiae to the repository.
- Do **not** add any code that transmits data over a network (unless the feature explicitly requires user-initiated network access, and it has been approved).
- Do **not** log raw pixel values from fingertip regions.
- Test fixtures must use synthetic images (programmatically generated) or explicitly licensed non-biometric images.

### 2.4 File handling rules

- Never overwrite an input file with processed output. Always write to a new path.
- Never delete existing working code without authorization.
- Do not reorganize files or directories beyond what the authorized task requires.
- When adding a new file, place it in the location defined in `CODEBASE.md` for that module.

### 2.5 Dependency rules

- Pin all dependency versions. Do not use unpinned `>=` specifiers unless the task explicitly requires it.
- Do not add a dependency that is not listed in the task's "Expected Deliverables" without documenting the reason.
- Do not add dependencies that require system-level installation (outside pip/PyPI) without documenting the requirement.

### 2.6 Error handling rules

- Never silently swallow exceptions. Raise typed exceptions or return a result type that the caller must handle.
- Detection failure (no fingers found): return empty list, log at INFO level — do not raise an exception.
- Frame decode failure: log at WARNING level and skip the frame — do not crash.
- Configuration error: fail fast at startup with a descriptive message.
- Missing virtual camera device: raise a typed exception with a user-friendly message.

---

## Step 3 — Running Tests

### 3.1 Run the required tests

Every task in `TODO.md` specifies a "Required Tests" section. Run every test listed there.

```powershell
# Activate environment first (once T1 is complete)
.venv\Scripts\activate

# Run the full suite
pytest tests/ -v

# Run a specific module
pytest tests/test_detection.py -v

# Run with short traceback
pytest tests/ -v --tb=short
```

### 3.2 Test result rules — CRITICAL

- **Record the exact output** of each test command (pass/fail count, any error message).
- **Do not round, summarize, or paraphrase** test results. Copy exact output.
- **Do not invent test results.** If a test was not run, say so.
- **Do not mark a test as passing** unless you ran it and observed a passing result.
- **Fix regressions** caused by changes made in this task before stopping. If a test that previously passed now fails because of your changes, fix it before marking the task complete.
- **Do not fix pre-existing failures** that are unrelated to the authorized task; document them as known issues instead.

### 3.3 What to do when tests fail

1. Read the failure message carefully.
2. Determine if the failure was caused by the changes made in this task, or if it was pre-existing.
3. If caused by this task: fix and re-run. Repeat until passing.
4. If pre-existing: document in `docs/SESSION_HANDOFF.md` under "Known Issues". Do not fix unless the fix is within the authorized task scope.
5. If the failure cannot be resolved within the authorized task scope: mark the task `BLOCKED` and explain why.

### 3.4 Performance measurements

- When a task requires FPS or latency measurement: record the **actual** measured value.
- Specify the hardware (CPU model, RAM), OS, and Python version used for the measurement.
- Do not state performance targets as achieved results. Targets in `PROJECT_SPEC.md` are `[GOAL]` until measured.
- Do not extrapolate ("it should be faster on better hardware"). Report what was measured.

---

## Step 4 — Post-Task Documentation Updates

After all tests pass and acceptance criteria are satisfied, update these files:

### 4.1 Update `TODO.md`

- Check off every subtask that was completed (`- [x]`).
- Update the task's **Status** field to `IMPLEMENTED`, `TESTING`, `VERIFIED`, or `COMPLETE`.
  - `IMPLEMENTED` — code written; tests not yet run.
  - `TESTING` — tests running; not all passing yet.
  - `VERIFIED` — all acceptance criteria confirmed; tests pass.
  - `COMPLETE` — verified, documented, handoff updated, ready for next task.
- If any subtask could not be completed: leave it unchecked and add a note explaining why.
- If a blocker was discovered: update the **Known Blockers** section.
- Use `BLOCKED` status if the task cannot proceed.

**Marking a task `COMPLETE` is only valid when:**
- Every acceptance criterion in the task entry is satisfied.
- Every test in the "Required Tests" section has been run and passed.
- `CODEBASE.md` and `docs/SESSION_HANDOFF.md` have been updated.

If any criterion is not met, mark the task `IMPLEMENTED`, `TESTING`, or `BLOCKED` with an explanation.

### 4.2 Update `CODEBASE.md`

Update `CODEBASE.md` when any of the following change:

- New files or directories are added to the repository.
- A module's interface changes (input/output types, function signatures).
- A new dependency is added.
- An architectural decision is implemented (change the label from `[PLANNED]` to `[CURRENT]`).
- A build or execution command is verified (change the label from `[UNVERIFIED]` to `[VERIFIED]`).

Do not update `CODEBASE.md` with speculative or planned changes; only record what now exists and works.

### 4.3 Update `docs/SESSION_HANDOFF.md`

Replace the entire content with an accurate snapshot of the current state. Include:

```
## Current Project State
- Date of last update
- Last completed task and status

## Repository State
- Git branch
- Last verified commit hash and message
- Any untracked or unstaged files

## Files Changed in Last Task
- List every file created, modified, or deleted
- Describe the change briefly

## Tests Run
- Exact command(s) run
- Exact output (pass/fail counts, any errors)

## Known Issues
- Pre-existing failures not addressed in this task
- Open architectural decisions that affect next steps

## Next Authorized Action
- What the project owner should authorize next
- Any prerequisite conditions

## Instructions for the Next Model
- What to read first
- What the current state of the implementation is
- Any gotchas or non-obvious things discovered in this session
```

### 4.4 Update `TECHNICAL_DECISIONS.md` if applicable

If an `[OPEN]` decision was resolved during this task:
- Change the status from `[OPEN]` to `[DECIDED]`.
- Add the date decided and the selected approach.
- Fill in the "Reasons" and "Validation Required" sections with actual findings.

### 4.5 Update `CHANGELOG.md`

Add an entry under `[Unreleased]` for each user-visible change delivered by this task. Format:

```markdown
### Added
- <description of what was added> (Task: T<N>)

### Changed
- <description> (Task: T<N>)

### Fixed
- <description> (Task: T<N>)
```

---

## Step 5 — Stopping Conditions

### Stop and mark COMPLETE when:

- All acceptance criteria in `TODO.md` are satisfied.
- All required tests pass.
- `TODO.md`, `CODEBASE.md`, and `docs/SESSION_HANDOFF.md` are updated.

### Stop and mark BLOCKED when:

- A dependency task is not `VERIFIED` or `COMPLETE`.
- A required tool, account, or environment is unavailable (e.g., Apple Developer account, Linux VM).
- A test cannot be made to pass within the scope of the authorized task.
- An architectural decision (`[OPEN]`) must be resolved before implementation can continue.

### Stop and mark INCOMPLETE when:

- The task was partially implemented but not all acceptance criteria are met.
- Tests are failing for reasons within the task scope that could not be resolved.

In all stopping cases:

1. Document the reason clearly in `docs/SESSION_HANDOFF.md` under "Known Issues".
2. Update the task status in `TODO.md`.
3. **Do not automatically start the next task.**
4. **Stop and wait for the project owner's next instruction.**

---

## Quick Reference — What Never to Do

| Prohibition | Reason |
|------------|--------|
| Import ML frameworks before T14 | Violates non-AI Phase 1 requirement |
| Write C++ without profiling data | Premature optimization |
| Commit real fingerprint images | Privacy violation |
| Make network connections from core processing code | Privacy and offline requirements |
| Fabricate test results or FPS numbers | Integrity of the project |
| Mark a task COMPLETE when tests fail | Corrupts the project state for the next model |
| Proceed to the next task without authorization | Violates the execution protocol |
| Overwrite input files with output | Data loss risk |
| Delete working code without authorization | Destructive change |
| Trust a previous model's claims without inspecting files | Models can be wrong |
