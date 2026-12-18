# School Influence Discovery

**From a search phrase to relevant school-network relationships.**
**Discover the conversation. Understand the people. Trace every result.**

School Influence Discovery is a local-first research tool for turning an arbitrary phrase into an evidence-linked review of school-ecosystem conversations. Its defining idea is **Evidence-Linked School Influencer Discovery**: every ranked person remains connected to the post and comment evidence used in the run.

> **Source disclosure:** the bundled demo is synthetic test data, not LinkedIn data. No live LinkedIn discovery or comment retrieval is provided. A licensed-provider adapter and optional model interfaces exist, but production provider access and live model results have not been verified in this checkout. Never treat a configured credential as proof of access.

## Contents

- [Problem and six-stage workflow](#problem-and-six-stage-workflow)
- [Repository provenance](#repository-provenance)
- [Source modes and responsible access](#source-modes-and-responsible-access)
- [Setup](#setup)
- [Run the required demonstration](#run-the-required-demonstration)
- [Use the UI or CLI](#use-the-ui-or-cli)
- [Data model, de-duplication, and traceability](#data-model-de-duplication-and-traceability)
- [AI analysis and ranking](#ai-analysis-and-ranking)
- [Exports](#exports)
- [Privacy, retention, and deletion](#privacy-retention-and-deletion)
- [Testing and verification](#testing-and-verification)
- [Deliverables and demo recording](#deliverables-and-demo-recording)
- [Costs, dependencies, and limitations](#costs-dependencies-and-limitations)

## Problem and six-stage workflow

Finding people who may understand school networks currently requires manually finding relevant conversations, opening comments, deduplicating commenters, and reviewing sparse professional evidence. This project organizes those tasks without bypassing access controls or claiming that limited sources provide complete coverage.

1. **Phrase input** — enter a phrase such as `K12 B2B Sales`; input is normalized and validated.
2. **Post discovery** — select posts available from the chosen test, supplied-data, or configured provider source; record source, URL, author, date, snippet, and match status when available.
3. **Commenter extraction** — import available comments, keep post-to-comment links, deduplicate by stable profile/provider identity where possible, and flag weak identities.
4. **AI context analysis** — assess professional context from supplied headlines and relevant excerpts; preserve unknown facts and report the method and fallback status.
5. **Explainable ranking** — score school-ecosystem relevance using the recorded analysis and available cross-post evidence; show component values, explanations, and uncertainty.
6. **Results and export** — inspect posts, commenters, relationships, provenance, warnings, and download traceable CSV or JSON.

The interface and CLI show source labels, run stage states, counts, warnings, analysis method, and known completeness limits. Each persisted post also records its retrieval/import timestamp separately from its publication date. A started run is not proof of successful or complete retrieval.

## Repository provenance

The working tree was inspected at base commit [`7391350`](https://github.com/Sharon-Davasia/Edxso_LinkedIn-/commit/739135072a6e4c48f14dd04ed089eb48c5a5b24c). The dashboard, FastAPI/CLI, provider interfaces, SQLite pipeline, ranking, exporters, test suite, and much of the documentation were already present in that baseline. They are preserved rather than represented as newly authored here.

Material changes in this sprint include a per-post retrieval/import timestamp exposed in the API, UI, and exports (with a migration/backfill), aligning product identity, fixing the audited frontend dependency lockfile, and correcting unsupported inherited submission claims. Attribute only changes visible in this branch's diff to this sprint. AI-assisted development was used in this Arena session; no particular model or external AI coding product is claimed. See [the short technical note](TECHNICAL_NOTE.md) for current implementation references and status.

## Source modes and responsible access

| Mode | What it reads | Honest status |
| --- | --- | --- |
| `test` | `backend/data/test_dataset/dataset.json`; fabricated names and reserved `example.invalid` URLs | **Labeled synthetic test data.** No real people, no LinkedIn data, no live post search. The fixture demonstrates partial counts and deduplication only. |
| `supplied` | JSON containing both posts and comments, a JSON file, or a CSV pair | **Manually/user supplied.** Use only records you are authorized to process. Post URLs alone do not retrieve comments. |
| `api` | Configured HTTPS vendor endpoints through the generic adapter | **Configured is not verified.** Use only a licensed/authorized vendor with explicit permission and matching field mapping. This repository does not verify provider entitlements or service terms. |

The application does not scrape LinkedIn, automate sign-in, bypass authentication/CAPTCHA/rate limits, or request LinkedIn pages. The generic API adapter targets configured provider endpoints, not LinkedIn. The test fixture and screenshots must remain clearly identified as synthetic. The test records' 2025 post dates are fixed fixture values and do not demonstrate current recency.

A real run can only be as complete as the supplied/provider source. The app records the reported and retrieved comment counts when available, flags unknown or partial counts, limits pagination according to provider configuration, and surfaces failures. Count agreement is not proof of complete LinkedIn coverage.

## Setup

### Requirements

- Python **3.12 or newer** (the backend uses Python 3.12 syntax).
- Node.js **20.9 or newer** and npm.
- Git.
- No credentials are needed for the labeled local fixture.

Clone the review branch (after it has been pushed):

```bash
git clone --branch arena/4b9a1156-edxso-linkedin --single-branch https://github.com/Sharon-Davasia/Edxso_LinkedIn-.git
cd Edxso_LinkedIn-
```

If the branch is not yet published, clone the repository's default branch and switch to the assigned branch after its push:

```bash
git clone https://github.com/Sharon-Davasia/Edxso_LinkedIn-.git
cd Edxso_LinkedIn-
git fetch origin arena/4b9a1156-edxso-linkedin
git switch --track origin/arena/4b9a1156-edxso-linkedin
```

### macOS / Linux

From the repository root:

```bash
python3.12 -m venv backend/.venv
backend/.venv/bin/python -m pip install -e 'backend/[dev]'
(cd frontend && npm ci)
cp .env.example .env
```

Start the backend in terminal 1:

```bash
export SQLITE_DB_PATH=backend/data/demo.sqlite3
export DATA_MODE=test
export ANALYSIS_MODE=local_only
(cd backend && .venv/bin/python -m alembic upgrade head)
(cd backend && .venv/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --no-access-log)
```

Start the web application in terminal 2:

```bash
cd frontend
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000 npm run dev -- --hostname 0.0.0.0
```

Open <http://127.0.0.1:3000> (this matches the default `FRONTEND_ORIGIN`). If you prefer `localhost`, set `FRONTEND_ORIGIN=http://localhost:3000` and `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` before starting/building the apps. For hosted previews, use the preview proxy URL rather than making browser code call a sandbox-local address; configure both settings for the actual environment.

### Windows PowerShell

From the repository root:

```powershell
py -3.12 -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -e 'backend/[dev]'
Push-Location frontend; npm.cmd ci; Pop-Location
Copy-Item .env.example .env
```

Terminal 1:

```powershell
$env:SQLITE_DB_PATH = 'backend/data/demo.sqlite3'
$env:DATA_MODE = 'test'
$env:ANALYSIS_MODE = 'local_only'
cd backend
.venv\Scripts\python.exe -m alembic upgrade head
.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --no-access-log
```

Terminal 2:

```powershell
$env:NEXT_PUBLIC_API_BASE_URL = 'http://127.0.0.1:8000'
cd frontend
npm.cmd run dev -- --hostname 0.0.0.0
```

`SQLITE_DB_PATH` is resolved relative to the repository root, including when Uvicorn is launched from `backend/`.

### Optional environment configuration

`.env.example` documents the settings. For a real authorized deployment:

1. Obtain vendor access and confirm the data scope/terms permit the intended retrieval and processing.
2. Configure `DATA_PROVIDER_BASE_URL`, `DATA_PROVIDER_API_KEY`, endpoint paths, and the provider-specific `DATA_PROVIDER_FIELD_MAPPING`. Never paste secrets into the UI, logs, source control, or chat.
3. Test the vendor's actual post-search, comment, pagination, and profile capabilities separately. The generic adapter cannot grant entitlements.
4. Configure an OpenAI-compatible chat and/or embedding endpoint using `LLM_*` and `EMBEDDING_*`. Use only a service permitted to process this data. No provider is verified by this repository merely because variables are set.
5. Set `ANALYSIS_MODE=auto` to attempt configured model analysis. With absent/unusable model service, results may fall back to `rules+local` and are labeled provisional; this fallback is **not** AI/ML classification. Set `ANALYSIS_MODE=local_only` to avoid model requests entirely.

Never deploy the local MVP publicly without authentication, privacy controls, and a security review.

## Run the required demonstration

The required phrase is configurable and is not hard-coded as the only supported search. For the offline walkthrough, use `K12 B2B Sales` and choose **Labeled test dataset** in the UI, or run from the repository root:

```bash
export SQLITE_DB_PATH=backend/data/demo.sqlite3
export ANALYSIS_MODE=local_only
(cd backend && .venv/bin/python -m alembic upgrade head)
(cd backend && .venv/bin/python -m cli run --phrase 'K12 B2B Sales' --mode test --posts 5 --top 8 --export-dir ../exports/demo)
```

On Windows replace `.venv/bin/python` with `.venv\Scripts\python.exe` and use `py -3.12` for setup. The CLI emits `LABELED_TEST_DATASET`, its run ID, counts, method, and warnings. This is an actual offline execution of the fixture when run locally; it is not live LinkedIn discovery or an AI-backed result. Expected fixture design: five posts; intentionally partial commenter coverage on one post; synthetic profile links; deduplication across comment records. Let the actual command output determine final counts and warnings.

The additional fixture `backend/data/test_dataset_extended/dataset.json` contains two synthetic posts, 22 comments, and 20 placeholder identities, including two people appearing on both posts. Use it to check the alternate phrase `school leadership partnerships`: the fixture yields partial token matches because the snippet text only overlaps on `school`. A regression test covers the import and cross-post deduplication stage. Results remain synthetic, only two posts are available, and this does not prove live discovery, AI analysis, or current recency. See the fixture's [provenance note](backend/data/test_dataset_extended/README.md). For a local full run, set `TEST_DATASET_PATH=backend/data/test_dataset_extended/dataset.json` and run `--phrase 'school leadership partnerships' --mode test --posts 5`; it does not satisfy the five-post demo.

To run the model-enabled acceptance check, configure a real permitted model provider first, set `ANALYSIS_MODE=auto`, run the workflow, and verify that returned rows actually record the model method (for example, `llm+embedding`) with no fallback/review warning. Do not call the local deterministic fallback live AI. Model-backed end-to-end execution has not been verified as part of this checkout.

## Use the UI or CLI

### UI

Open <http://localhost:3000>, select the source, enter a phrase, and run. Review post records and source labels first; then inspect unique commenters, linked posts, analysis method, score explanation, warning/completeness state, and CSV/JSON downloads. Supplied JSON must include comment records linked to supplied post URLs; entering URLs cannot fetch comments.

### CLI

Useful commands from `backend/` (after migration, with `SQLITE_DB_PATH` and settings in the environment):

```bash
.venv/bin/python -m cli --help
.venv/bin/python -m cli run --phrase 'school leadership partnerships' --mode test --posts 5 --top 10 --export-dir ../exports/alternate
.venv/bin/python -m cli list-runs
.venv/bin/python -m cli export --run-id RUN_ID --format both --out ../exports/re-export
.venv/bin/python -m cli purge --run-id RUN_ID
.venv/bin/python -m cli audit
```

For supplied data use `--mode supplied --supplied-file /path/to/authorized-records.json`. The JSON must contain `phrase`, `posts`, and `comments`; its post/comment URLs must match. See [the reference](docs/REFERENCE.md) and [input template](backend/data/supplied/template.json).

## Data model, de-duplication, and traceability

The FastAPI app and Typer CLI share Python provider, pipeline, and SQLite code. The main records are `Run`, `Post`, `Commenter`, `PostCommentLink`, and run-scoped model cache entries; migrations are under `backend/migrations/`, with a schema snapshot at [docs/schema.sql](docs/schema.sql).

```mermaid
flowchart LR
  Phrase --> Provider[Selected source adapter]
  Provider --> Posts[Posts + provenance]
  Provider --> Comments[Available comment records]
  Posts --> Links[Post-commenter relationships]
  Comments --> Identity[Deduplication and evidence]
  Links --> Identity
  Identity --> Context[Optional model analysis / explicit fallback]
  Context --> Rank[Explainable score]
  Rank --> UI[Results and CSV / JSON]
```

Identity resolution prioritizes normalized profile URLs and provider IDs. Name/headline fallbacks are weak identities and flagged; names alone must not imply a stable identity. Each retained comment relationship has its own link row, preserving a many-to-many graph between posts and people.

## AI analysis and ranking

When configured, the model path uses structured LLM classification for professional-context categories and embeddings to compare available evidence against school-sector and general-work anchors. Source text is treated as untrusted evidence; fields are validated, supported facts are checked against supplied text, and missing facts remain unknown. The application records its method, review/quality indicators, and explanation evidence. Provider/model errors can trigger a labeled fallback; they do not become verified AI results.

The local fallback combines deterministic evidence rules and local text similarity (`rules+local`); it is explicitly provisional and does **not** meet the assignment's embeddings/LLM criterion. A missing LLM key is not silently represented as a successful model call. The actual model provider, model name, costs, and request usage depend on the operator's configuration; none has been live-verified for this repository in this branch.

The scoring implementation adds:

- **Up to 50 points:** persona/professional-context fit.
- **Up to 30 points:** evidence of multi-school reach.
- **Up to 20 points:** engagement depth across available distinct posts/comments.

The code records component scores and an evidence-based explanation; ties use stable deterministic ordering. Missing evidence should limit the score rather than be treated as a negative fact. The method is a prioritization aid, not proof of influence, authority, relationships, or outreach suitability. Search-phrase matching is not a substitute for professional-context analysis. See [ranking specification](docs/specs/ranking.md) for implementation detail and uncertainty.

## Exports

CSV and JSON exports include run ID, source label, submitted phrase, post details, commenter fields, score/method/status, and post-commenter links. CSV represents comment links as repeated rows and retains post-only rows when a post has no links. JSON groups links under both their post and commenter. Formula-leading CSV values are escaped. Treat exports as personal data if the supplied records identify people; store and distribute them accordingly.

Previously checked-in sample exports under `docs/sample-output/` are synthetic test examples only, not current run results.

## Privacy, retention, and deletion

The product may process names, profile URLs, professional headlines/roles, organizations/locations when supplied, public post snippets, and brief comment excerpts. These fields are used only to connect source evidence and support human review for school-network outreach. The app sanitizes recognized contact patterns and limits excerpts, but text sanitization is not anonymization and may not remove all personal data.

Data is stored locally in SQLite at `SQLITE_DB_PATH`. `RETENTION_DAYS` is an operator-configured assumption; purge is explicit through `python -m cli purge` and the API. Export files are separate copies and must be deleted separately. Retention, consent, lawful basis, use, cross-border processing, and provider terms must be assessed under applicable data-protection rules; this project does not claim legal compliance. Reuse, redistribution, or model submission must follow the source/provider terms and applicable law. Do not upload data unless authorized.

## Testing and verification

From the repository root after setup:

```bash
(cd backend && .venv/bin/python -m pytest)
(cd backend && .venv/bin/python -m ruff check .)
(cd backend && .venv/bin/python -m ruff format --check .)
(cd frontend && npm test)
(cd frontend && npm run lint)
(cd frontend && npm run build)
```

The committed test suites cover phrase validation, source adapters, duplicates and cross-post links, partial counts/pagination, malformed model results, ranking, export relationships, and CSV formula protection. These tests require execution in the matching runtime; inherited documentation's historical test totals are not evidence of a fresh run. The consolidated verification status for this branch is recorded in [docs/ASSIGNMENT_REPORT.md](docs/ASSIGNMENT_REPORT.md).

## Deliverables and demo recording

1. **Working MVP:** local setup above; no public deployment is claimed.
2. **Repository:** source, Python/Node manifests, `.env.example`, migrations/schema, and documentation are included. GitHub push status belongs to this branch handover and must be verified separately.
3. **Screen-recorded 5–10 minute demo:** **pending**. No recording is included. Use the precise [recording script](docs/DEMO.md), show the actual running app, state that the data is synthetic, and show actual exports and method disclosures.
4. **Short technical note:** [TECHNICAL_NOTE.md](TECHNICAL_NOTE.md).

## Historical interface snapshots

The repository includes three inherited screenshots under `docs/images/`. They depict synthetic fixture data and an earlier interface state, were not captured in this sprint, and are not current-run or live-data evidence. A fresh recording/screenshot from the current integrated application is not available yet.

![Inherited historical dashboard screenshot with synthetic test data](docs/images/dashboard-overview.webp)

![Inherited historical ranked results screenshot with synthetic test data](docs/images/ranked-results.webp)

![Inherited historical commenter score drawer with synthetic test data](docs/images/score-breakdown.webp)

## Costs, dependencies, and limitations

Python dependencies are declared in `backend/pyproject.toml`; frontend dependencies and lockfile are in `frontend/package.json` and `frontend/package-lock.json`. Local fixture mode requires no external service. Model APIs can incur usage charges and provider terms/rate limits apply; no price or free-tier guarantee is implied.

Key limits: the test fixture is synthetic, has only five posts and known incomplete comments, uses non-resolving placeholder URLs and historical fixed dates. No live LinkedIn search/comment path is available. The generic licensed-provider adapter requires operator integration and authorization. Profile enrichment depends only on fields lawfully included by the source; no separate profile lookup is implied. No current provider entitlements, model endpoint, live accuracy, complete commenter coverage, production security, deployment, or demo recording has been verified here.
