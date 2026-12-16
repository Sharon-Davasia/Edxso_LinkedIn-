# Technical Note — EDXSO LinkedIn School Influencer Discovery

## One-page summary

**What the MVP does.** A Next.js dashboard and Typer CLI run the same Python pipeline and save results in SQLite. A phrase selects posts from the chosen source; the pipeline groups commenter records, analyzes school-sector evidence, and scores K–12 outreach fit. Each ranked result links to the posts and excerpts behind it. CSV and JSON preserve the same comment links.

**Access.** LinkedIn has no public API for general phrase searches or comment retrieval. The tool accepts authorized supplied records, the labeled synthetic fixture, or a configured licensed provider. URLs alone cannot retrieve comments. The provider adapter has been tested with mocks. The author gathered the private sample manually.

**How it scores.** Chat classifies personas and embeddings measure similarity when available. The offline demo instead uses rules and local TF-IDF (`rules+local`). Python assigns up to 50 points for persona fit, 30 for multi-school reach, and 20 for engagement. The project’s conservative high-confidence reporting gate is **≥75**. The display bands are **High ≥80**, **Moderate 50 to <80**, and **Low <50**; the full ranking is exportable.

| Evidence | Result |
| --- | --- |
| Labeled offline demo | **5 posts / 76 links / 50 commenters**, provisional scores, zero model calls. P3 intentionally has **16 retrieved / 18 reported**. |
| Final private `SUPPLIED` run | **5 posts / 55 links / 43 commenters**. After resume, all 43 recorded `llm+embedding`; none needed review. Top score **64.11**; zero reached 75. |

**Limits and privacy.** The two runs do not establish LinkedIn-wide recency, complete comment capture, or real-data ranking accuracy. `full` records the analysis method, not accuracy or whether text-empty rows had embeddings. Recognized contact details are removed before storage, and retention requires invoking purge. Provider terms for model processing have not been formally reviewed; this must be completed before any production use.

**Reproduce it.** Use the [local setup](#6-local-setup) and [recording script](docs/DEMO.md). The [evidence appendix](#appendix-test-run-evidence) records the synthetic checks and aggregate results from the private run.

<div style="break-after: page;"></div>

## 1. System Architecture

The Next.js dashboard starts runs through FastAPI. The Typer CLI calls the same Python pipeline directly. Both can read a saved run without repeating discovery or model calls. The [README diagram](README.md#architecture) shows how these parts fit together.

[SQLite](docs/schema.sql) stores the posts, commenters, and a link for each retained comment. The app deduplicates by normalized profile URL, then provider ID, then name and headline. The last case is flagged as a weak identity. A commenter can appear once in the ranking and still link to many posts. CSV has one row per comment link and preserves posts without links; JSON groups the same links under both posts and commenters.

## 2. Data Retrieval and LinkedIn API Limitations

LinkedIn does not offer a public API for general phrase-based post search and comment extraction. The app never fetches LinkedIn pages or signs in. It accepts customer-supplied JSON or CSV (`SUPPLIED`), records from a configured licensed provider (`API`), or the fictional fixture (`LABELED_TEST_DATASET`). Supplied files must include comments; URLs alone cannot retrieve them. The author collected the private sample manually through their own account, without scraping or automation. The public demo uses the labeled test fixture.

From strongest to weakest, `phrase_match` is `exact` (literal), `variant` (normalized case, dashes, or whitespace), `tokens_all`, `tokens_partial`, or `none`. Test mode excludes `none`. Supplied and API modes keep the newest eligible posts up to the limit and warn on weak matches. If every retained post is `none`, those modes keep the records and skip analysis, ranking, and ranked exports.

The vendor adapter has been exercised with mocks. See [Path to production](#path-to-production) for what needs to be verified before relying on a live data source.

### Run notes explained

| Note or flag | How to read it |
| --- | --- |
| `phrase_match` | How the selected snippet matched the search phrase. It measures text match; comment coverage and person-level fit are separate. In the labeled demo, P1, P2, P3, and P5 are `exact`; P4 is a `variant`. |
| Comment completeness | Compares the number of retained comments with the total reported by the source. P3 shows 16 of 18; agreement on the other posts does not prove that replies were counted or captured the same way. |
| Contact redactions | Count of recognized email and phone patterns removed during ingestion. It counts redactions, not people; identifying information can remain in free text. |
| Weak identity | The deduplicator had neither a usable profile URL nor a provider profile ID. It grouped the record using normalized name and headline, which can merge similar people or split one person across differing text. |
| Provisional scores | The recorded analysis used a fallback or the row needs review. `rules+local` uses grounded text rules and TF-IDF rather than model-backed classification and embeddings. In `local_only` there are zero model calls; `auto` can reach a fallback after attempting a model. Inspect the underlying evidence before using those scores. |

## 3. AI/ML Ranking Method

The score estimates K–12 outreach fit for any search phrase. Chat classifies personas using JSON checked against a schema. The app checks quotations against the input and leaves unsupported profile facts unknown. Embeddings compare available text with school-sector and unrelated examples; the gap between their best matches gives the similarity input. The final supplied run recorded `llm+embedding` for all 43 rows (`analysis_quality=full`, no review rows).

| Component | Maximum | How points are assigned |
| --- | ---: | --- |
| Persona fit | 50 | With embeddings, multiply the 60% role-fit / 40% similarity blend by role confidence. With local TF-IDF, only the role term is confidence-weighted. |
| Multi-school reach | 30 | Award 0, 12, 22.5, or 30 points based on evidence of reach. |
| Engagement depth | 20 | Blend 60% repeat engagement across distinct posts and 40% excerpt substance. A repeat counts only when its post has a substantive excerpt. |

Python adds the points and rounds the total to two decimals. The explanation describes engagement and cites source text when usable evidence exists. The project reports a conservative high-confidence gate of ≥75; the assignment does not set a score cutoff. The dashboard bands are High ≥80, Moderate 50 to <80, and Low <50. The ≥75 gate does not filter the dashboard or exports. In `auto`, unavailable chat falls back to rules and flags affected rows for review; unavailable embeddings trigger local TF-IDF for the run. Fallback scores are provisional. `local_only` makes no model requests.

<div style="break-after: page;"></div>

## 4. Privacy and Data Protection

For posts, the app keeps source URLs, public author fields, dates, and snippets. For commenters it keeps a display name, available profile URL or provider ID, headline, public role, organization and location when supported, and comment excerpts of up to 280 characters. It also stores run links, analysis, scores, and validated model cache entries. Ingestion removes recognized email and phone patterns before truncation. Redaction does not anonymize the text.

Google Gemini processed the final supplied run: `gemini-3.5-flash-lite` for chat and `gemini-embedding-001` for embeddings. Requests use sanitized headlines and comment excerpts; classification prompts also include internal commenter IDs and short post snippets. A configured fallback chat service can receive the same input. Model requests omit name and profile URL fields. Free text can still identify people. **Provider terms for model processing have not been formally reviewed; this must be completed before any production use.**

The default retention window is 30 days and takes effect when purge is invoked. A CLI or API action can also delete an inactive run. Purge removes the run’s SQLite records and model cache. Raw and prepared inputs, exports, browser downloads, backups, and any copies held by providers are outside this purge. Keep private files and credentials out of Git.

## 5. Limitations

Agreement with displayed counts does not prove completeness: LinkedIn may count replies differently, and some displayed text was truncated. The private post dates are approximate and comment dates were dropped as unreliable. The demo uses fixture dates, not evidence of current LinkedIn activity. Missing public facts limit the evidence available for ranking.

EDXSO did not verify the supplied sample or review the ranking. There is no labeled accuracy evaluation for the real data. `full` is a method-coverage label; it does not measure accuracy or prove an embedding was generated for rows without usable text. The MVP runs locally; shared use would require authentication, access controls, durable jobs, and scheduled retention.

## 6. Local Setup

Install Python 3.12+ and Node.js 20.9+. Follow the [README quick start](README.md#quick-start) to migrate a labeled-demo SQLite file and start FastAPI and Next.js with `ANALYSIS_MODE=local_only`. At `http://127.0.0.1:3000`, choose **Labeled test dataset** and enter `K12 B2B Sales`. The [CLI walkthrough](README.md#cli-equivalent) reproduces the same labeled snapshot format. No model credentials are needed. Keep private inputs and outputs separate from the [demo](docs/DEMO.md).

## Path to production

The MVP runs locally and is not deployed. These are the gaps before a shared rollout:

| Production requirement | Status and work needed |
| --- | --- |
| Authorized data source | **Not implemented for production.** Supplied JSON/CSV works locally; the licensed provider adapter was mock-tested. Review source terms, permitted uses, coverage, and cost before choosing a licensed provider or customer-supplied exports. |
| Lawful basis, consent, and retention policy | **Not implemented.** Establish a lawful basis, determine when consent is required, and set a retention and deletion policy for inputs, SQLite, downloads, backups, and provider-held copies. The MVP has a configurable retention window and on-demand purge. |
| Model-provider terms review | **Not implemented.** Provider terms for model processing have not been formally reviewed; this must be completed before any production use. |
| Calibration of the ≥75 reporting gate | **Not implemented.** Define a useful outreach outcome and agree on labels. Evaluate thresholds on a held-out authorized sample, measuring false positives and missed fits before choosing a cutoff. |
| Human review | **Not implemented as a workflow.** The UI and exports flag `needs_review`; CLI resume retries automated classification. Assign reviewers to inspect the evidence and decide which rows can be used. |
| Authentication and access control | **Not implemented.** CORS allows the configured browser origin. Add user identity and per-run authorization for data, downloads, and deletion. |
| Persistent job queue and scheduled purge | **Not implemented.** FastAPI runs jobs in-process via `BackgroundTasks`; purge runs only when called. Add durable job execution and a deletion schedule that covers stored data and its copies. |
| Provider monitoring | **Not implemented.** The model client already logs failure metadata, retries eligible errors, and attempts one schema repair. The [private run](#final-model-backed-supplied-run) observed chat HTTP 503s and a successful schema repair. Track failures, invalid replies, retries, fallbacks, and review counts without logging payloads. |

<div style="break-after: page;"></div>

## Appendix: Test Run Evidence

### Labeled offline demo — `LABELED_TEST_DATASET`

The `K12 B2B Sales` run retained 5 posts and 76 links to 50 unique commenters. It recorded `rules+local`, provisional scores, and zero model calls. One weak identity lacks a profile URL. The other profile links use deliberately non-resolving `example.invalid` URLs; the fixture dates are synthetic. See the [per-post match and count table](README.md#labeled-offline-demo), [fixture sanity check](docs/ASSIGNMENT_REPORT.md#fixture-sanity-check-not-an-accuracy-evaluation), and [labeled sample downloads](README.md#traceability-and-exports).

### Final model-backed supplied run

The author manually selected five public posts about selling into K–12 schools before ranking the selection and checked the links and totals on 3 December 2026. In selection order, retrieved/reported were **23/23, 6/6, 3/3, 12/12, and 11/11**. Preparation retained approximate post dates, dropped comment dates, and excluded six unmatched profile references. The run stored **5 posts, 43 unique commenters, and 55 comment links**. The post match counts were one `tokens_all`, three `tokens_partial`, and one `none`.

| Snapshot or check | Model calls | Outcome |
| --- | ---: | --- |
| Synthetic chat check before the supplied run | 1 chat | HTTP 200 and valid structured reply. |
| New supplied run | 12 chat, 2 embedding | `mixed`, `reduced`: 38 `llm+embedding` and 5 `rules+embedding`. One HTTP 503 and three unusable structured replies; no HTTP 429 or timeout. |
| First resume | 1 chat | HTTP 503; all five review rows remained. No further request in this attempt. |
| Successful resume | 2 chat | The batch passed after one schema repair. No HTTP 429, 503, timeout, or embedding call. `llm+embedding`, `full`, 0 needing review. |

The final scores were **0.00 / 9.07 / 64.11** minimum, median, and maximum. No score reached the project’s ≥75 reporting gate. All 43 commenters engaged with just one selected post, so none earned repeat-engagement points. Role, organization, and location were populated for **35 / 16 / 0** of 43. There were **42 / 43** profile URLs. One persona changed and three people moved more than five places compared with the first ranking. At the time of the run, the final private CSV and JSON matched SQLite by post, commenter, score, and comment link.

### Earlier model-backed synthetic run — `LABELED_TEST_DATASET`

- Run `7a9a39e2-d83b-421c-b203-8008a76efaa6`: 5 posts, 76 comment records, 50 unique commenters classified, 0 needing review, and 1 missing profile URL. Both CSV and JSON matched SQLite. Both synthetic acceptance gates passed.
- Wall time: 108.36 seconds; 18 of 60 allowed model calls (2 Gemini `gemini-embedding-001` calls, 10 successful Groq `openai/gpt-oss-120b` chat calls, and 6 recovered HTTP 429s).
- Role, organisation, and location populated: 32/0/0. The fixture's headlines contain no named organisations or locations; a mocked-headline test checks that both fields are stored when supported.
- Personas: 40 `other`, 4 `consultant_advisor`, and one each `decision_maker_connector`, `edtech_entrepreneur`, `former_principal`, `network_operator`, `school_director_owner`, and `trustee`. The semantic advisor ranked #6, the keyword-stuffed vendor #50, the furniture technician #35, and the other synthetic identity with the same name #10.

### Earlier synthetic runs and calibration

| `LABELED_TEST_DATASET` run | Classified / review | Role / organisation / location | Advisor / vendor / technician ranks |
| --- | --- | --- | --- |
| Before evidence rule (102.49 s, 19 calls, 7 recovered rate limits) | 50 / 0 | 47 / 0 / 0 | #8 / #42 / #43 |
| Windows clone rerun `e773670a-c5dc-4d1b-b6ef-b23625749d35` (112.10 s, 18/30 calls, 7 rate limits, 1 timeout) | 40 / 10 | 19 / 0 / 0 | #4 / #43 / #37 |
| Resume of the same run (2 chat calls) | 50 / 0 | 24 / 0 / 0 | #4 / #49 / #38 |

All 50 commenter input hashes matched across these snapshots. In the partial run, the 10 review rows had previously had roles; another 18 roles went blank across the 40 classified rows. The resume filled five of the 10 and preserved the other 40 classifications. Four of five examined classifications moved to `other` when the source quote did not establish the claimed role or multi-school reach. One advisor label still rested on a partnerships headline, a reminder that a verbatim quote can be real without supporting the conclusion. The retained cache contains validated results, so it cannot tell whether a missing role came from model omission or validation. The resumed exports also reconciled with SQLite.

The embedding contrast is the best cosine score across eight persona anchors and one school-ecosystem anchor minus the best score across six generic anchors. The app normalizes the margin with `clamp((margin − 0.05) / 0.50, 0, 1)`. On [20 separate synthetic calibration profiles](backend/data/calibration/profiles.json), cutoffs 0, 0.05, and 0.10 got 15/20, 18/20, and 13/20 correct. Positive margins were 0.013 to 0.111 and negative margins −0.078 to 0.047, so they overlapped. This is calibration for these fixtures and this embedding model.

In the held-out 50-person fixture, min/median/max were `0.52887/0.60373/0.82201` for school persona similarity, `0.56483/0.62152/0.73188` for non-school similarity, and `−0.15814/−0.00396/0.15050` for the margin. The cutoff got 13 of 14 labeled relevance cases right; the other 36 contribute only to the distributions. The advisor, vendor, and technician margins were `0.09935`, `0.00035`, and `−0.01228`. These checks do not estimate real-world ranking quality.

### Earlier local verification

Offline verification output (temporary SQLite and synthetic fixtures):

```text
pytest: 199 passed; no skips or warnings
Ruff: lint and format checks passed
frontend: 2 tests passed; lint and production build passed
browser: source labels, fallback, missing profile link, unknown totals, CSV/JSON passed
SQLite: documented DDL matched all 11 objects at 0007_comment_retrieval
CLI: LABELED_TEST_DATASET | 5 posts | 76 links | 50 commenters | 0 model calls | 0.16 s
Analysis method: rules+local | reduced quality, provisional scores
CLI audit: 10/10 checks passed
```

In the offline synthetic CLI check above, the semantic advisor ranked #3 (39.48) and the keyword vendor #35 (6.13). A separate labeled fixture tested four target personas against a job-seeker and a keyword-repeating vendor, and verified that substantive engagement earns points without a persona match. The export integrity tests reconciled generated CSV and JSON with SQLite for both mocked `llm+embedding` and `local_only`.

### Earlier fresh-clone verification

A prior check copied source and docs into a fresh local clone without ignored files. It used Python 3.12 and Node 24. Frontend `npm ci` used the offline npm cache. The `pip` install could not resolve build dependencies offline; cached `uv` packages installed the app, pytest and Ruff in a fresh environment. Coverage was not measured in that check. Alembic, FastAPI, Next.js in development and production build modes, the browser smoke check, and the suite above passed. The schema check matched all 11 documented objects against Alembic head.

| Phrase | Mode | Posts / comment links / ranked | Result in CLI and localhost API |
| --- | --- | --- | --- |
| `school leadership` | Test | 0 / 0 / 0 | No match; no ranked exports |
| `cricket coaching` | Test | 0 / 0 / 0 | No match; no ranked exports |
| `school leadership` | Supplied fictional README JSON | 1 / 1 / 1 | Exact match; CSV and JSON reconciled |
| `cricket coaching` | Supplied fictional README JSON | 1 / 1 / 0 | Post and comment retained; analysis and ranking skipped |

The labeled run from that check had 5 posts, 76 comment links, and 50 ranked commenters. Its CLI CSV and JSON matched the local API downloads byte for byte. The [assignment report](docs/ASSIGNMENT_REPORT.md#verification-and-outstanding-work) summarizes the latest checks. The video and submission remain pending.
