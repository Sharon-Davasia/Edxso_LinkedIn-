# Assignment traceability

See the [assignment status report](ASSIGNMENT_REPORT.md) for the latest verification results and the [technical note appendix](../TECHNICAL_NOTE.md#appendix-test-run-evidence) for synthetic evidence and aggregate private run results.

## Deliverables

| Requirement | Evidence |
| --- | --- |
| Local MVP and source repository | [Source on `code4wealth/master`](https://github.com/code4wealth/edxso-linkedin-influencer-discovery/tree/master), [setup](../README.md#quick-start), [API and CLI](REFERENCE.md#api-and-cli), [architecture](ARCHITECTURE.md), and [migration-derived schema](schema.sql). |
| Lawful access, distinct data modes and no fabricated real profiles | [`providers`](../backend/app/providers), [fixture description](../backend/data/test_dataset/README.md), and source banner in [`page.tsx`](../frontend/app/page.tsx). The author manually supplied five posts for the final `llm+embedding` run. Licensed provider retrieval was tested with mocks. |
| Explainable hybrid ranking and target personas | [Technical note](../TECHNICAL_NOTE.md), [ranking spec](specs/ranking.md), `test_analysis.py` and `test_ranking.py`. |
| Traceable CSV and JSON | [`export.py`](../backend/app/pipeline/export.py), [integrity tests](../backend/tests/test_export_integrity.py), and [verification results](ASSIGNMENT_REPORT.md#verification-and-outstanding-work). The [labeled sample outputs](sample-output) show the format. |
| 5–10 minute demo and short technical note | [7–8 minute recording script](DEMO.md) and [one-page technical summary](../TECHNICAL_NOTE.md#one-page-summary). Recording and submission attachments are pending. |

## Assignment acceptance — `K12 B2B Sales` (PRD §10, items 1–11)

| # | Result | Evidence |
| --- | --- | --- |
| 1. CLI completes and prints summary | Pass | `python -m cli run --phrase "K12 B2B Sales" --mode test --posts 5` in `local_only` reported `LABELED_TEST_DATASET`, 5 posts, 76 links, 50 commenters, and zero model calls. See [`test_interfaces.py`](../backend/tests/test_interfaces.py). |
| 2. Exactly five labeled posts and post fields | Pass | [Demo post table](../README.md#labeled-offline-demo): P1, P2, P3, and P5 `exact`, P4 `variant`. [`test_export_integrity.py`](../backend/tests/test_export_integrity.py) reconciles the post fields and provenance across both export formats. |
| 3. Three-post commenter deduplicated | Pass | `test_exports_preserve_snapshot_and_traceability` in [`test_export.py`](../backend/tests/test_export.py) verifies one identity with three source links in SQLite and exports. |
| 4. No commenter or link orphans | Pass | CLI audit and the [composite foreign keys](schema.sql). [`test_database.py`](../backend/tests/test_database.py) rejects missing and cross-run parents. |
| 5. Validated role, organization, location, persona and signals | Verified on synthetic and mocked inputs | Earlier model-backed synthetic run classified 50/50. [`test_analysis.py`](../backend/tests/test_analysis.py) checks schema validation and grounded profile facts. Unsupported values remain `null`; `local_only` results are provisional. |
| 6. Reproducible score; target persona outranks unrelated role | Verified on synthetic inputs | [`test_ranking.py`](../backend/tests/test_ranking.py) checks stored totals, four target personas outranking both negative controls, and persona-independent engagement. In the built-in fixture, advisor #3 outranked vendor #35 under `rules+local`. |
| 7. Semantic match without obvious keywords | Verified on synthetic inputs | `test_semantic_only_advisor_outranks_keyword_stuffing` in [`test_analysis.py`](../backend/tests/test_analysis.py); earlier model-backed run advisor #6 vs vendor #50. |
| 8. Grounded one- or two-sentence explanations | Pass on fixtures | `test_explanations_filter_unsupported_evidence_and_facts` checks evidence against source text. [Export reconciliation](../backend/tests/test_export_integrity.py) verifies an explanation for every exported person. |
| 9. UI results, labeled source, expandable post links, CSV and JSON | Pass on loopback | [Browser verification](ASSIGNMENT_REPORT.md#verification-and-outstanding-work) covered the traceability drawer, filters, keyboard navigation, and responsive light/dark states. The labeled browser downloads matched the API byte for byte and reconciled with SQLite. |
| 10. No scraping or automated sign-in | Pass | CLI audit 10/10, [service endpoint policy](../backend/app/http_policy.py), and blocked-host tests in [`test_live_adapters.py`](../backend/tests/test_live_adapters.py). |
| 11. Supplied input and graceful unconfigured API | Pass | [`test_interfaces.py`](../backend/tests/test_interfaces.py) verifies file input, upload, inline input, and unconfigured API rejection. The [earlier fresh-clone checks](../TECHNICAL_NOTE.md#earlier-fresh-clone-verification) ran both alternate phrases through CLI file input and local API inline input. Vendor retrieval was mocked. |

### Additional PRD checks

| PRD item | Result | Evidence |
| --- | --- | --- |
| 12. Match levels and recency | Pass within source | `test_phrase_match_levels` and `test_supplied_limits_by_date_even_when_newest_post_does_not_match`; five labels in the UI and exports. Approximate dates do not establish LinkedIn-wide freshness. |
| 13. Comment completeness | Comparison verified; full coverage unverified | P3 shows 16 retrieved vs. 18 reported. `test_vendor_completeness_and_missing_links_reach_api_and_exports` covers matching, mismatched, and unverified counts. All five totals matched in the final private sample; displayed totals may count replies differently. |
| 14. Decision-maker connector | Pass on fixtures | `decision_maker_connector` in [`prompts.py`](../backend/app/llm/prompts.py) and [`analysis.py`](../backend/app/schemas/analysis.py), and the seeded fixture checks. |
| 15. Technical note and demo | Recording pending | [Technical note](../TECHNICAL_NOTE.md) and [recording script](DEMO.md); submit the recording and matching labeled downloads together. |

The project’s ≥75 high-confidence reporting gate is separate from these acceptance criteria. The displayed High band starts at 80; neither threshold automatically filters an export.

## Compliance checklist (items 1–9)

| # | Result | Evidence |
| --- | --- | --- |
| 1 | PASS | `python -m cli audit` and `http_policy.py` / `test_api_blocks_linkedin_hosts`; UI only offers user-clicked HTTPS source links. |
| 2 | PASS | `providers/registry.py`, `pipeline/runner.py` and `pipeline/orchestrator.py` route ingestion through `DataProvider`. |
| 3 | PASS | Label and `.invalid` host audit; `test_fixture_seeded_identity_cases_and_synthetic_names`. |
| 4 | PASS | [`privacy.py`](../backend/app/privacy.py), provider validation, and ingestion sanitation; `test_sanitizer_redacts_before_truncating` and `test_api_mapping_and_sanitizer`. |
| 5 | PASS | Minimized schema, contact audit, and `test_comment_excerpt_limit_is_enforced_by_sqlite`. No deliberate private contact fields; regex cannot guarantee anonymization. |
| 6 | PASS | DB audit and `test_links_reject_missing_or_cross_run_parents`; controller also checks unlinked commenters before commit. |
| 7 | Pass on local audit | `.gitignore`, `.env.example`, tracked-path checks, and the CLI audit's credential-pattern check of runtime code. |
| 8 | PASS | Source banner, mode table in README, and export source-label assertions in `test_export.py`. |
| 9 | Pass | [`analysis.py`](../backend/app/pipeline/analysis.py) produces inputs; [`ranking.py`](../backend/app/pipeline/ranking.py) computes scores at stage 5. The parent of `8724aac` contains Stage 4 analysis but predates the Stage 5 ranking module. |
