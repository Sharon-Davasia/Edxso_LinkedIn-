# Technical note — School Influence Discovery

## Purpose and current status

School Influence Discovery turns a configurable phrase into a reviewable set of posts, commenters, professional-context evidence, relevance scores, and traceable exports. The local MVP is implemented in Next.js, FastAPI, Python, Typer, and SQLite. No live LinkedIn data source is included. The bundled demonstration fixture is explicitly synthetic and cannot establish real-world recency, coverage, or ranking quality.

**Verification boundary:** the inherited repository contains a configured-provider adapter, optional LLM/embedding clients, and automated tests for them. A configured adapter is not proof of a provider entitlement; no live vendor or model service is verified in this branch. The no-credential path is deterministic and provisional, not AI classification. The recording is pending.

## Architecture

- **Next.js dashboard** collects phrase/source input, displays run progress and saved results, and requests CSV/JSON downloads.
- **FastAPI** exposes runs, provider readiness, result records, and deletion controls.
- **Typer CLI** invokes the same pipeline and supports runs, exports, listing, audit, and purge.
- **Provider boundary** separates the labeled fixture, supplied JSON/CSV, and a configurable authorized vendor API adapter. Supplied comments are required; post URLs alone are not fetched.
- **Python pipeline** validates and deduplicates posts, imports comments, retains relationships, analyzes, ranks, and records stage/warning metadata.
- **SQLite/Alembic** stores run-scoped records and links. See [`docs/schema.sql`](docs/schema.sql) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Retrieval and traceability

The test source reads only committed synthetic JSON. Supplied-data mode accepts records provided by the operator. The generic vendor adapter uses configured HTTPS endpoints, field mappings, bounded pagination/retries, and refuses LinkedIn hosts; it does not prove access rights or provider completeness. The source mode, run timestamp, warnings, expected/retrieved comment counts, and phrase-match level are recorded where the source provides them. A missing reported total means completeness cannot be verified; a matching reported total is not proof of global completeness.

Post records retain URL, available author/date/snippet, source context, and a distinct per-post retrieval/import timestamp; it is not conflated with publication date. Commenter records retain only needed identifiers and professional facts available in input. Comment rows become `PostCommentLink` records. Identity matching prioritizes normalized profile URLs and provider IDs; weak name/headline fallback is flagged, not treated as certain. CSV repeats one row per relationship and JSON exposes links from both sides.

## AI/ML and ranking

The configured analysis implementation supports structured LLM classification and embeddings against school-sector and general-work anchors. It validates structured results and records method, evidence, uncertainty, review, and fallback state. Prompts use sanitized professional evidence, which remains untrusted input. Live behavior, provider, model, costs, and quality have not been verified in this branch.

With `ANALYSIS_MODE=local_only`, the implementation uses evidence rules and local TF-IDF (`rules+local`) without model calls; those results are provisional and do not satisfy the assignment's AI/ML analysis requirement. With `auto`, configured model services may be tried and failures can produce an explicitly labeled fallback. Inspect the run's actual recorded method; credentials alone do not establish model success.

The scoring formula implemented in `backend/app/pipeline/ranking.py` allocates up to 50 points to persona/professional-context fit, 30 to evidence of multi-school reach, and 20 to engagement depth. Missing evidence is not proof of irrelevance. Score components and evidence-backed explanations are retained, with deterministic tie-breaking. Scores prioritize human review; they do not verify influence, authority, or personal relationships. Known uncertainties include sparse/uneven profiles, source coverage, model/provider bias, language, and fixture-designed test cases. See [`docs/specs/ranking.md`](docs/specs/ranking.md).

## Privacy, costs, and limitations

Potential personal data includes name/profile URL, professional headline/role/organization/location, post snippet, and brief comment excerpt. The local SQLite database is configured with `SQLITE_DB_PATH`; `RETENTION_DAYS` is an assumption and deletion is explicit via purge. Export files require separate deletion. Contact-pattern sanitization is not anonymization. Consent, lawful basis, retention, reuse, redistribution, provider terms, and model processing must be assessed under applicable rules; the application makes no legal-compliance claim.

Fixture mode has no service cost. Configured model/vendor usage can incur costs, rate limits, and provider-specific restrictions; free tiers are not guaranteed. There is no production authentication or deployment claim. Real post discovery, complete commenter capture, a verified licensed provider, live AI analysis, and a real-data accuracy evaluation remain unverified.

## Setup and demo

Follow [README setup](README.md#setup), then use `K12 B2B Sales` with the **Labeled test dataset** mode. Set `ANALYSIS_MODE=local_only` for the no-credential walk-through and clearly say that this is a synthetic, provisional run. The fixture is not current LinkedIn data. To satisfy the model-backed part of the assignment, configure an authorized provider and model, run the full flow, and verify that the saved rows record actual model methods without fallback. The [5–10 minute recording script](docs/DEMO.md) is ready; the recording itself is pending.

The full assignment and branch verification matrix is in [`docs/ASSIGNMENT_REPORT.md`](docs/ASSIGNMENT_REPORT.md). Historical notes in the inherited repository have not been used as fresh verification evidence.
