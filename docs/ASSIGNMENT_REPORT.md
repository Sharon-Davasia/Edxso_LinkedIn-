# EDXSO AI Intern Assignment — Project Status Report

**Project:** LinkedIn School Influencer Discovery Tool · **Software checked:** 9 December 2026, working tree based on `365815d`

**Verdict:** The local MVP works end to end using the assignment’s permitted labeled test dataset. A separate private run recorded `llm+embedding` for all 43 commenter rows. LinkedIn-wide recency, complete comment capture, and real-data ranking accuracy remain unverified. The walkthrough video and submission are pending.

## Requirement-by-requirement assessment

| Assignment requirement | Status | What was verified |
| --- | --- | --- |
| **1. Phrase input:** accept a phrase in the UI or CLI | **Met** | Both accept a user-entered phrase. The demo uses `K12 B2B Sales`; alternate-phrase tests cover matches and no-match outcomes. |
| **2. Post discovery:** five recent relevant posts with URL, author, date, and snippet | **Verified within the labeled source; live coverage unverified** | The demo returns five posts with the requested fields and fixture dates: four `exact`, one `variant`. The private run used five manually selected posts with approximate dates: one `tokens_all`, three `tokens_partial`, and one `none`. |
| **3. Commenter extraction:** deduplicate commenters and retain the posts they commented on | **Met for available inputs** | One ranked row per resolved commenter, with a link for each retained comment. A synthetic test confirms one identity with comments on three posts. The real input yielded 43 unique commenters; 42 had a profile URL and one did not. Displayed counts agreed for all five posts, but they do not prove complete capture. |
| **4. AI analysis:** show available profile fields and school-sector indicators | **Met for available evidence** | The app displays the supplied name and profile URL and shows supported facts and persona indicators, such as advisor, school leader, owner, trustee, education entrepreneur, network operator, or decision-maker connector. For the private run, role, organization, and location were populated for 35, 16, and 0 of 43 respectively. Missing facts remain unknown. |
| **5. Ranking:** score relevance using AI and explain each result | **Met for the method; real-world accuracy unverified** | The final private run recorded `llm+embedding` for all 43 rows. Scores have a breakdown and an explanation citing available evidence or saying when it is missing. The labeled tests checked that a relevant advisor ranked above an unrelated vendor repeating the search words. No labeled real-data accuracy evaluation exists. |
| **6. Results:** traceable CSV and JSON | **Met** | The dashboard shows rankings, score explanations, and source links. Both formats preserve the relationship between people, posts, and comments. The test exports were reconciled with SQLite, and the previously verified private exports reconciled with their own SQLite snapshot. |
| Authorized data sources and responsible storage | **Implemented; provider terms review pending** | The app does not scrape LinkedIn or automate sign-in. It accepts authorized supplied records, a configured licensed provider, or a clearly labeled fictional fixture. It minimizes stored fields, redacts recognized email and phone patterns, and supports deletion. See [model processing and retention](../TECHNICAL_NOTE.md#4-privacy-and-data-protection). |
| Working MVP, GitHub repository, setup, and technical note | **Met** | The [published repository](https://github.com/code4wealth/edxso-linkedin-influencer-discovery) includes source, dependencies and configuration templates, [local setup](../README.md#quick-start), the [SQLite schema](schema.sql), and the [technical note](../TECHNICAL_NOTE.md). Local setup satisfies the brief; public deployment is optional. |
| 5–10 minute demo and submission | **Pending** | The [7–8 minute script](DEMO.md) covers all six stages. Submit the recording and repository links with the CSV and JSON from the labeled run shown in the video. |

## Evidence from the two runs

| Measure | Labeled test run | Final private supplied run |
| --- | ---: | ---: |
| Posts | 5 | 5 |
| Comment links | 76 | 55 |
| Unique commenters | 50 | 43 |
| Ranking method | `rules+local`, provisional, zero model calls | All 43 labeled `llm+embedding`, `analysis_quality=full`, 0 needing review |
| CSV/JSON traceability | Verified | Verified when the saved run completed |

The demo has P1, P2, P3, and P5 `exact` and P4 `variant`. P3 intentionally shows **16 retrieved vs. 18 reported**. One profile link is missing; the remaining profile links are `example.invalid` placeholders. The [technical note appendix](../TECHNICAL_NOTE.md#appendix-test-run-evidence) also documents a separate model-backed synthetic run: all 50 had classifications, the semantic advisor ranked #6, and the unrelated keyword-repeating vendor ranked #50.

### Fixture sanity check (not an accuracy evaluation)

The [default fixture](../backend/data/test_dataset/README.md) is synthetic. The author wrote the tagged cases with the ranking in mind. It does not label all 50 identities for relevance. This is a smoke test of ordering only, based on the fixture’s `_test_case` tags and explicit roles, not the app’s predicted personas.

In a fresh `local_only` run of `K12 B2B Sales` with `--mode test --posts 5`, all **9 of 9** tagged target identities ranked in the top 10. Ranks below are deduplicated by commenter identity; repeats on different posts count once.

| Fixture evidence | Observed rank |
| --- | --- |
| Multi-school professional, strategy consultant, and semantic-only advisor | #1, #2, #3 |
| Former principal advising education teams, trustee, and education partnerships coordinator | #4, #5, #6 |
| Multi-school owner/director, education technology founder, and school network operations lead | #7, #8, #10 |
| Keyword-stuffed vendor, unrelated recruiter, industrial software vendor, and student exploring careers (seeded non-fits) | #35, #41, #44, #48 |
| Furniture repair technician (unrelated role evident from the headline) | #38 |

The remaining profiles were left unjudged, including the untagged row at #9. The scores are provisional `rules+local` results. No labeled real-data accuracy evaluation exists.

### What the real sample showed

The author selected five public posts from a larger private collection using **“recent posts about selling into K-12 schools”** before ranking. The author checked links and displayed totals by hand on **3 December 2026**. In selection order, the app retrieved **23, 6, 3, 12, and 11** comments, matching every displayed total. LinkedIn may count replies differently, some text was truncated, and comment dates were dropped as unreliable. EDXSO did not independently verify collection or ranking.

The final score range was **0.00–64.11**, with a **9.07** median. No score reached the project’s conservative high-confidence reporting gate of ≥75. All 43 commenters appeared on only one selected post, so none earned repeat-engagement points. `full` describes the recorded analysis method; it does not establish ranking accuracy, influence, or an embedding for text-empty rows.

### How the ranking works

Chat classifies the persona and identifies supporting evidence. Embeddings compare the text with K–12 and unrelated examples. Python then adds up to **50 points for persona fit**, **30 for multi-school reach**, and **20 for engagement depth**. The offline demo uses rules and TF-IDF; its scores are provisional. The dashboard uses High ≥80, Moderate 50 to <80, and Low <50. The ≥75 reporting gate is separate from those bands and is neither an assignment requirement nor an automatic filter. See [Run notes explained](../TECHNICAL_NOTE.md#run-notes-explained).

## Verification and outstanding work

On 9 December, a Windows check used a fresh SQLite database and existing dependencies. It passed **210 backend tests**, Ruff lint and format, **2 frontend tests**, frontend lint, the Next.js 16.4.6 production build, and **10 CLI audit checks**. Alembic migrated the database. `GET /health` returned `{"status":"ok"}`, and CORS accepted the configured IP origin and rejected the hostname variant. The default ports were occupied, so the check used alternate loopback ports.

Chrome completed the five-post labeled dashboard run, recovered from simulated API failures during startup, submission, and saved-run loading, and verified that retry did not replay a POST. Filters, pagination, the workflow graph, the traceability drawer, and both downloads passed. At **1366, 1024, and 390 px** in light and dark modes, keyboard navigation, focus return, labels, live status, and overflow checks passed. The lowest sampled text contrast was **5.10:1**; the lowest sampled control boundary or focus indicator was **3.67:1**. Tab brought the first persona control into view immediately, and sampled download text stayed at or above **7.27:1** during both theme switches at 390 px. The clean profile and a profile with `data-smart-converter-loaded="true"` injected on `<body>` before React loaded both hydrated without warnings after the fix.

Initials avatars use a fixed palette keyed to the saved commenter ID. At all three widths, the ranked rows aligned and kept the same dimensions between themes. Initials retained their accessible names and at least **4.99:1** contrast across the eight colors. The [README screenshots](../README.md#at-a-glance) show the labeled dashboard, ranking, and profile detail.

The fresh CLI and dashboard runs each returned **5 posts, 76 links, and 50 commenters**, with zero model calls and provisional `rules+local` scores. Each CSV/JSON pair reconciled with its own SQLite snapshot by rank, score components, post, match tag, and link ID; both files matched the corresponding API downloads byte for byte. The [public sample CSV](sample-output/LABELED_TEST_DATASET.csv) and [JSON](sample-output/LABELED_TEST_DATASET.json) also agree on all 76 links. The private figures come from the previously reconciled snapshot documented in the technical note.

The labeled run has zero **Former principals** and **Multi-school leaders** in the persona cluster because it counts saved primary labels. For example, the former principal (#4) and the multi-school professional (#1) were classified by the local rules as `school_director_owner`. The multi-school professional separately earned **12/30** reach points.

**Finish the submission:**

1. Record the 5–10 minute walkthrough with `LABELED_TEST_DATASET` on screen. Describe the private run with aggregate counts only.
2. Add the recording link in the [README deliverables](../README.md#deliverables). Submit it with the repository link and the matching labeled CSV and JSON.

Provider terms for model processing have not been formally reviewed; this must be completed before any production use.

**For live production use:** See the [path to production](../TECHNICAL_NOTE.md#path-to-production) for data access, privacy, calibration, and operating requirements.
