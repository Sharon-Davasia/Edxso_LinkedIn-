# EDXSO LinkedIn School Influencer Discovery

Rank K–12 outreach candidates from authorized posts and comments. Each ranked result links back to the comments used to score it.

[![CI](https://github.com/code4wealth/edxso-linkedin-influencer-discovery/actions/workflows/ci.yml/badge.svg)](.github/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Status: Working local MVP.** The dashboard and CLI run the labeled demo without credentials. The live provider adapter has been tested with mocks only.

[Quick start](#quick-start) · [Data sources](#access-path-and-data-sources) · [Run evidence](#results-and-evidence) · [Deliverables](#deliverables)

## At a glance

1. **Phrase input:** Enter a phrase in the dashboard or CLI. The demo uses `K12 B2B Sales`.
2. **Post discovery:** Select eligible posts from the chosen source (five by default) and record how each snippet matched.
3. **Commenter extraction:** Deduplicate available commenters and keep the link from each comment to its post.
4. **Context analysis:** Identify school-sector roles and signals from headlines and excerpts; leave unsupported facts unknown.
5. **Ranking:** Score K–12 outreach fit and explain the points awarded.
6. **Results:** Filter the ranked list, open source links, and download CSV or JSON.

| Capability | What you get |
| --- | --- |
| Source selection | An offline fixture, authorized supplied files, or a configured licensed provider. Each run records its source. |
| Explainable ranking | A score out of 100, component points, and a short rationale grounded in available evidence. |
| Traceable exports | CSV and JSON snapshots that preserve the same links between posts, commenters, and comment excerpts. |

![Discovery dashboard for K12 B2B Sales: 5 posts, 76 comment links, and 50 unique commenters](docs/images/dashboard-overview.webp)

*Labeled synthetic dataset: discovery setup and run overview.*

![Ranked commenter list with initials avatars, filters, and download controls](docs/images/ranked-results.webp)

*Labeled synthetic dataset: ranked results and export controls.*

![Commenter profile drawer showing the three score components and their points](docs/images/score-breakdown.webp)

*Labeled synthetic dataset: one commenter’s score breakdown.*

## Access path and data sources

LinkedIn offers no public API for general phrase-based post search or comment retrieval. This tool does not scrape LinkedIn or automate sign-in. The author manually collected posts and comments visible through their own account for the private run. Supplied records must include comments; post URLs only identify records already in the input. For production, use a licensed provider or authorized exports.

| Mode | Source | Status |
| --- | --- | --- |
| `test` | Labeled test dataset (synthetic, not real LinkedIn data) | Runs offline in `local_only`; recorded as `LABELED_TEST_DATASET`. |
| `supplied` | Authorized JSON or a directory with `posts.csv` and `comments.csv` (`SUPPLIED`) | Use a configured file path or submit JSON in the dashboard. See the [input format and example](docs/REFERENCE.md#supplied-json-and-csv). |
| `api` | Configured licensed third-party provider (`API`) | Tested with mocks; disabled without configuration. |

### Phrase matching

| `phrase_match` (strongest first) | Meaning |
| --- | --- |
| `exact` | The literal phrase appears in the snippet. |
| `variant` | The phrase matches after normalization, such as `K12` versus `K-12` or case and spacing changes. |
| `tokens_all` | All meaningful search terms appear, without requiring the full phrase. |
| `tokens_partial` | Some meaningful terms appear. |
| `none` | No meaningful match. |

Test mode excludes `none`. Supplied and API modes keep the newest eligible records within the source limit and can retain `none`. If all retained posts are `none`, ingestion is saved and analysis, ranking, and ranked exports are skipped. If any retained post matches, commenters from all retained posts remain eligible.

## Quick start

Use Python 3.12+ and Node.js 20.9+. Open two terminals, one in `backend/` and one in `frontend/`. The commands below use a separate SQLite file for the labeled demo. No `.env` file or model credentials are required.

The defaults are `FRONTEND_ORIGIN=http://127.0.0.1:3000` and `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000`. Relative backend paths are resolved from the repository root. The API URL is embedded in the frontend at build time.

### Local setup (Windows PowerShell)

Terminal 1, in `backend/`:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -e .
```

```powershell
$env:SQLITE_DB_PATH = 'backend/data/labeled-demo.sqlite3'
$env:FRONTEND_ORIGIN = 'http://127.0.0.1:3000'
$env:ANALYSIS_MODE = 'local_only'
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

Terminal 2, in `frontend/`:

```powershell
$env:NEXT_PUBLIC_API_BASE_URL = 'http://127.0.0.1:8000'
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1
```

### macOS and Linux

Terminal 1, in `backend/`:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -e .
export SQLITE_DB_PATH=backend/data/labeled-demo.sqlite3
export ANALYSIS_MODE=local_only FRONTEND_ORIGIN=http://127.0.0.1:3000
.venv/bin/python -m alembic upgrade head
```

```bash
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

Terminal 2, in `frontend/`:

```bash
export NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
npm ci
npm run dev -- --hostname 127.0.0.1
```

### Verify it works

Open [`GET /health`](http://127.0.0.1:8000/health). It should return `{"status":"ok"}`. Then open <http://127.0.0.1:3000>. API docs are at <http://127.0.0.1:8000/docs>. See the [reference](docs/REFERENCE.md) for optional settings and endpoint details.

### Troubleshooting

| What you see | What to check |
| --- | --- |
| **Could not reach the discovery API** | Check [the backend `/health` endpoint](http://127.0.0.1:8000/health). If it fails, start FastAPI and check its logs. If it responds, open the dashboard at `http://127.0.0.1:3000` and make sure `FRONTEND_ORIGIN` exactly matches it. A hostname and an IP are different browser origins. Restart Next.js after changing `NEXT_PUBLIC_API_BASE_URL`; rebuild for production. |
| SQLite table or column missing | Run `python -m alembic upgrade head` from `backend/`, using the same virtual environment and `SQLITE_DB_PATH` as the API. |
| Port already in use | Pick unused ports. Update Uvicorn and Next.js `--port` flags and set the corresponding origin and API URL explicitly. |
| Source unavailable or no matching posts | Use the labeled fixture with `K12 B2B Sales`. For supplied mode, include comment records and check the snippet match tags. |
| Extra `<body>` attribute appears in a hydration warning | Try the local page in a browser profile with extensions disabled. This can happen when an extension edits the page before React starts. |

## Dashboard walkthrough and CLI

### Six dashboard steps

1. **Enter a phrase.** Choose **Labeled test dataset**, enter `K12 B2B Sales` in **Phrase input**, and select **Run Discovery**.
2. **Check the posts.** Under **Discovered posts**, inspect the match tags, authors, snippets, and fixture dates. The source links are synthetic placeholders; the post cards and exports hold the evidence.
3. **Check commenter coverage.** Compare retrieved and reported counts, including **16 retrieved · 18 reported** on P3. The run has 76 retained comment records and 50 deduplicated commenters.
4. **Read the analysis method.** Open **View workflow graph** or **Run notes**. In the offline demo, `rules+local` uses rules and local text similarity. Its scores are provisional.
5. **Inspect the ranking.** Open a result in **Ranked school influencers**. Expand **Score breakdown**, compare the explanation with the source excerpts, and try filtering by persona, post, or score.
6. **Download the snapshot.** Use **Download CSV** and **Download JSON**. Both contain the full ranked run. Keep the two files from the same `run_id`.

### CLI equivalent

One command covers all six stages. In a PowerShell terminal in `backend/` after the quick-start migration, run:

```powershell
$env:SQLITE_DB_PATH = 'backend/data/labeled-demo.sqlite3'
$env:ANALYSIS_MODE = 'local_only'
.\.venv\Scripts\python.exe -m cli run --phrase "K12 B2B Sales" --mode test --posts 5 --top 8 --export-dir "$env:TEMP\edxso-labeled-demo"
.\.venv\Scripts\python.exe -m cli list-runs
.\.venv\Scripts\python.exe -m cli audit
```

On macOS or Linux, use `.venv/bin/python` and an output path such as `/tmp/edxso-labeled-demo`. Set `SQLITE_DB_PATH` and `ANALYSIS_MODE` as in the backend setup above.

| Dashboard stage | Where to see the same result from the CLI |
| --- | --- |
| Phrase input | `--phrase` and `--mode`; the output prints the run ID and data source. |
| Post discovery | `--posts 5`; inspect the `posts` array and `phrase_match` in JSON. |
| Commenter extraction | Read the `Commenters` and `Links` counts and their IDs in the exports. |
| Context analysis | Read `Analysis method` in the summary and `analysis_method` and `provisional` in the files. |
| Ranking | `--top 8` previews eight rows. Component points and explanations are in the exports. |
| Results and export | `--export-dir` writes both full files; `python -m cli export --run-id RUN_ID --format both --out DIR` re-exports a saved run without reranking. |

See the [CLI and API reference](docs/REFERENCE.md#api-and-cli) for supplied files, resume, and purge.

## Architecture

```mermaid
flowchart LR
    Browser[Next.js dashboard] --> API[FastAPI]
    API --> Pipeline[Python pipeline]
    CLI[Typer CLI] --> Pipeline
    Inputs[Labeled fixture / supplied records / licensed API] --> Adapter[DataProvider]
    Adapter --> Pipeline
    Pipeline --- Models[Chat and embeddings / local analysis]
    Pipeline --> Store[(SQLite)]
    Store --> Output[Ranked results and CSV / JSON]
```

- **Next.js:** Run discovery, inspect evidence, filter results, and download exports.
- **FastAPI:** Start runs, report progress, serve saved results, and handle deletion.
- **Typer:** Run the same discovery pipeline and export or audit saved data from a terminal.
- **Python pipeline:** Ingest through `DataProvider`, deduplicate, analyze, and score.
- **SQLite:** Store run snapshots, posts, commenters, and traceable comment links.

See [stage contracts](docs/ARCHITECTURE.md) and the [migration-derived schema](docs/schema.sql).

## How ranking works

Scores are out of 100. The code adds up to:

- **50 points — persona fit:** Professional context and similarity to school-sector examples.
- **30 points — multi-school reach:** Evidence of work with or access to several schools.
- **20 points — engagement depth:** Substantive excerpts and repeat engagement on distinct posts.

Structured LLM classification identifies school-sector signals using source text. Embeddings compare available evidence with K–12 and unrelated examples. The Python ranking formula calculates the points; matching the search phrase alone does not determine the rank.

The project uses **≥75** as a conservative high-confidence reporting gate. The assignment sets no such cutoff. The dashboard bands are **High ≥80**, **Moderate 50 to <80**, and **Low <50**, with unclassified rows shown separately when applicable. The funnel’s high-fit share uses the 80 threshold. Neither threshold automatically limits the ranked list or exports.

Persona filters and the persona cluster count saved primary labels. Source role text and evidence of multi-school reach can be visible in the ranking even when a corresponding primary persona bucket is empty. See the [ranking specification](docs/specs/ranking.md) for the formula and tie-breaking rules.

### Analysis modes

- **`ANALYSIS_MODE=auto`:** Uses configured chat and embeddings. Chat can fall back to grounded rules and embeddings to local TF-IDF independently. Fallback scores are provisional. Rows with unusable chat results can be flagged for review.
- **`ANALYSIS_MODE=local_only`:** Uses rules plus TF-IDF (`rules+local`), with zero model calls and provisional scores. This is the mode used in the documented offline demo.

## Traceability and exports

CSV writes one row per comment link and keeps post-only rows when a post has no links. JSON nests the same comments under both the post and the commenter. Use **`link_id`** to match a comment across all three views, **`post_id`** to identify its source, and **`commenter_id`** to identify the deduplicated person.

| Field | What it tells you |
| --- | --- |
| `run_id`, `data_source` | Which discovery run and source produced the records. |
| `phrase_match`, `comment_completeness` | How the snippet matched and how retrieved counts compare with the source total. |
| `analysis_method`, `provisional`, `needs_review` | How a score was produced and whether it needs review. |
| `total_score`, `explanation` | The score and the evidence used to explain it. |

See the [field glossary](docs/REFERENCE.md#export-glossary), [sample CSV](docs/sample-output/LABELED_TEST_DATASET.csv), and [sample JSON](docs/sample-output/LABELED_TEST_DATASET.json). The sample pair is labeled synthetic. For submission, use the files from the run shown in the video.

## Results and evidence

### Labeled offline demo

`K12 B2B Sales` returned **5 posts, 76 comment links, and 50 unique commenters**. The run used `rules+local`, made **0 model calls**, and is marked provisional. One weak identity lacks a profile URL; the other profile links are intentionally non-resolving `example.invalid` placeholders.

| Demo post | `phrase_match` | Retrieved / reported |
| --- | --- | ---: |
| P1 | `exact` | 15 / 15 |
| P2 | `exact` | 17 / 17 |
| P3 | `exact` | 16 / 18 |
| P4 | `variant` | 15 / 15 |
| P5 | `exact` | 13 / 13 |

P3 is intentionally incomplete to demonstrate `fewer than reported`. The CSV and JSON sample contain the same 76 comment links. See the [fixture ordering smoke test](docs/ASSIGNMENT_REPORT.md#fixture-sanity-check-not-an-accuracy-evaluation).

### Real-data run

The author manually selected five public posts about selling into K–12 schools before ranking them and checked the links and displayed totals on 3 December 2026. In selection order, the retrieved and displayed totals both read **23, 6, 3, 12, 11**. One post matched all search words, three matched some, and one matched none.

| Measure | Final `SUPPLIED` run |
| --- | --- |
| Posts / comment links / unique commenters | **5 / 55 / 43** |
| Method | All 43 rows labeled `llm+embedding`; `analysis_quality=full`; 0 needing review |
| Role / organization / location populated | **35 / 16 / 0**, out of 43 |
| Profile URLs present | **42 / 43** |
| Score minimum / median / maximum | **0.00 / 9.07 / 64.11**; **0** reached the project’s ≥75 reporting gate |

Post dates were approximate, and comment dates were dropped. All 43 commenters appeared on just one selected post, so none earned repeat-engagement points. The private CSV and JSON reconciled with SQLite at the time of the run. See the [technical note evidence](TECHNICAL_NOTE.md#final-model-backed-supplied-run) and [assignment report](docs/ASSIGNMENT_REPORT.md).

## Known gaps and limitations

- Coverage depends on the chosen source. A licensed vendor has not been tested live, and pasting post URLs does not fetch comments.
- The real selection includes partial and unmatched snippets. It does not establish that the tool found five recent exact matches across LinkedIn.
- Matching displayed totals does not prove complete extraction. LinkedIn may count replies differently, and some supplied text was truncated. Missing profile facts stay unknown.
- The synthetic post dates are fixture values. Relative dates shown in the UI do not establish real-world recency.
- There is no labeled real-data accuracy evaluation, and EDXSO did not verify the rankings. `full` describes which analysis method the run recorded; it is not an accuracy score or proof that every row had embeddable text.
- The MVP uses local SQLite and in-process jobs. It has no production authentication or durable job queue.
- Regex redaction is not anonymization. Free text can still identify people.

## Privacy, retention, and compliance

The app stores post URLs, public author fields, dates, and short snippets. For commenters, it stores the supplied display name, profile URL or provider ID when available, headline, supported public role/organization/location, and comment excerpts capped at 280 characters. It removes recognized email and phone patterns from text before storage and keeps run links, scores, and validated model cache records.

The recorded private run used Google Gemini for chat and embeddings. Requests use sanitized headlines and comment excerpts. Classification prompts include internal commenter IDs and short post snippets as context; a configured fallback chat service can receive the same input. Requests omit separate name and profile URL fields. **Provider terms for model processing have not been formally reviewed; this must be completed before any production use.**

The retention window defaults to **30 days**. Run `python -m cli purge` to enforce it, or schedule that command externally. `python -m cli purge --run-id ID` removes an inactive run and its linked SQLite records, including model cache. Source files, downloaded exports, backups, and any provider-held copies are outside this purge. Standard private paths (`.env`, `real-data/`, `exports/`, and SQLite files) are gitignored; keep private files in ignored locations.

The [path to production](TECHNICAL_NOTE.md#path-to-production) lists the data, privacy, ranking, and operating requirements before shared use.

## Deliverables

| Deliverable | Location or status |
| --- | --- |
| Working MVP | [Local quick start](#quick-start); the brief permits clear local setup instead of a hosted URL. |
| GitHub repository | [Source repository](https://github.com/code4wealth/edxso-linkedin-influencer-discovery), with dependencies and [.env.example configuration](.env.example). |
| 5–10 minute demo | `Demo video: <ADD LINK BEFORE SUBMISSION>`. [7–8 minute recording script](docs/DEMO.md). |
| Technical note | [Architecture, access, AI method, ranking, limits, and setup](TECHNICAL_NOTE.md). |
| SQLite schema | [Schema snapshot](docs/schema.sql) and [Alembic migrations](backend/migrations/versions). |
| CSV and JSON exports | [Labeled CSV](docs/sample-output/LABELED_TEST_DATASET.csv) and [labeled JSON](docs/sample-output/LABELED_TEST_DATASET.json). |
| Assignment evidence | [Status report](docs/ASSIGNMENT_REPORT.md) and [acceptance and compliance matrix](docs/ASSIGNMENT_TRACEABILITY.md). |
| Submission materials | [Interview notes](docs/INTERVIEW_NOTES.md) and [submission email draft](docs/SUBMISSION_EMAIL.md). |

## Repository layout

```text
backend/app/                 FastAPI, providers, ranking, and SQLite models
backend/cli/                 Typer commands
backend/data/test_dataset/   Labeled synthetic fixture
backend/migrations/          SQLite migrations
backend/tests/               Backend tests and mocked services
frontend/app/                Next.js dashboard
frontend/tests/              Frontend tests
docs/                        Setup reference, evidence, walkthrough, and schema
```

## Development commands

From the repository root, use `make setup` for development dependencies, including Ruff and pytest. Then run:

```bash
make test
make lint
npm run build --prefix frontend
```

On Windows with MinGW, use `mingw32-make` for the Make targets and `npm.cmd` from PowerShell if script execution is restricted. `make test` runs backend and frontend tests; `make lint` checks Ruff lint/format and frontend lint. See [CONTRIBUTING.md](CONTRIBUTING.md) for coverage and other targets.

## License

Software and documentation are licensed under [MIT](LICENSE).
