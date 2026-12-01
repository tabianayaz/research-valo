# Project guide for Claude

Graduation research (HCI / FPS aiming): a crosshair recommendation system for FPS beginners.
Flow: measure -> analyze -> recommend crosshair candidates -> try -> re-measure -> compare.
The full spec and milestone status are in `README.md`; the experiment protocol is in `docs/experiment_protocol.md`.

## Weekly cycle (until April 2027)

Every Wednesday the user reports to the professor, then pastes his comments here.
For each comment: add it to `docs/professor_feedback_log.md` (meaning, response, status),
act on it, and update `docs/research_plan.md` if the schedule changes. Next week's deck goes in
`docs/slides/progress_report_YYYY-MM-DD.pptx` (Japanese, plain style: bold term → short description,
no decoration). Explanations to the user are in English; slides are in Japanese.

## Layout

| Path | What it is |
|---|---|
| `app/`, `run.py`, `tests/` | Python prototype (PySide6, SQLite, pytest). Run with `python run.py`, test with `pytest`. Use `.venv`. |
| `data/` | Research data (`app.db`). Close the app before committing. |
| `papers/` | Related work found by the user. See "Related papers" below. |
| `unity ver/` | **Unity version** of the prototype (in progress). See below. |
| `claude skill/` | Source clones of the two Claude skills (not part of this repo). |
| `research-valo/` | Separate clone of another repository. |

## Related papers (`papers/`)

The `.docx` files are the user's own Japanese summaries (purpose, method, results), not the papers.
Read them with `unzip -p <file> word/document.xml`. Add new ones as `[AuthorYY] Title`.

| File | Why it matters here |
|---|---|
| `Sequential Gallery ... author-version.pdf` | Koyama, Sato, Goto 2020, ACM TOG 39(4), DOI 10.1145/3386569.3392444. The user's chosen reference paper (choosing visual parameters by comparing candidates). |
| `[Yoon25]` | Model of FPS aim-and-shoot behavior (IJHCS 199, 2025, DOI 10.1016/j.ijhcs.2025.103503). |
| `[Kim22]` | Display size vs FPS targeting performance (Kim, Spjut et al. 2022). Example of a controlled display-setting study. |
| `[Rogers24]` | KovaaK's aim trainer reliability (ICC 0.947–0.995), with a significant practice gain in the 2nd session. Supports controlling practice effects. |
| `[Einhäuser24]` | Higher visual salience can *increase* reaction time (Sci. Rep. 14:8858, 2024). Challenges the score's "more visible is better" (V) term. |
| `[Shen24]` | Flat vs skeuomorphic icons in visual search (Displays 84, 2024). Visual style affects search performance. |
| `[krzysztof08]` | Gajos et al. 2008: predictability and accuracy in adaptive UIs. Relevant to recommending settings to users. |

## Unity version (`unity ver/`)

- Unity **6000.5.7f1** (Unity 6), URP, Input System, Starter Assets.
- Started from the user's earlier *Vision Flappy Bird* project, so it still contains its scripts
  (`Assets/Script/BirdController.cs`, `MotionReceiver.cs`, `PythonLauncher.cs`, `pose_detector.py`, ...)
  and `Main Scene.unity`. These are leftovers, not part of the research port.
- New research scenes: `Assets/Scenes/title.unity`, `Flick.unity`, `track aim.unity`
  (mirroring the Python prototype's Flick Aim and Tracking tasks; Target Switching not started yet).
- It is its **own git repo** and its `origin` still points to `vision-flappy-bird`. Don't push from it
  without asking the user first. It is git-ignored by this parent repo.
- When porting a feature, treat the Python prototype in `app/` as the reference for task
  parameters, metrics and data format, so results from both versions stay comparable.
- Edit C# scripts and text assets only; don't hand-edit `.unity` / `.prefab` / `.meta` YAML unless asked,
  and never touch `Library/`, `Temp/`, `Logs/`.

## Skills (`.claude/skills/`)

- **paper-search**: find, download and read papers (arXiv, Semantic Scholar, CrossRef, OpenAlex, ...).
  CLI: `"claude skill/paper-search-mcp/.venv/Scripts/paper-search.exe"`. Save PDFs into `papers/`.
- **write-academic-report**: long thesis / report writing in LaTeX with a wave pipeline.
  Never write citations from memory: fetch them (paper-search) and check them with
  `.claude/skills/write-academic-report/scripts/citation_checker.py`. Compiling needs `tectonic` (not installed yet).
- On this Windows machine, run the skill's Python scripts with `PYTHONUTF8=1` (the console is cp932 and
  crashes on Unicode output), and use the paper-search venv's Python (it has `requests`):
  `PYTHONUTF8=1 "claude skill/paper-search-mcp/.venv/Scripts/python" .claude/skills/write-academic-report/scripts/citation_checker.py <file.bib>`
