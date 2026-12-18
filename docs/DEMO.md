# School Influence Discovery — recording script (7 minutes)

**Recording status: pending.** No screen recording or hosted app is included in this repository. This script is a checklist and narration plan, not evidence that a recording or live run has occurred. Record an actual local execution; do not use old screenshots/export files as if they were the run on camera.

## Preparation

1. Complete [README setup](../README.md#setup) and start the API and UI locally.
2. Use an empty demo SQLite database and `ANALYSIS_MODE=local_only` for the offline scenario. The displayed results will be **synthetic test data and provisional rules+local analysis**, not live LinkedIn or live AI.
3. Hide personal files and secrets. Do not select a real supplied dataset unless authorized to show it.
4. Have no pre-existing run selected if possible; if the fixture's quick local analysis is already saved, explain that you are opening that actual saved run rather than implying it just ran.
5. Use the current UI/API output and download exports from that same run.

## Timed walkthrough

| Time | Action and evidence to show | Narration |
| --- | --- | --- |
| 0:00–0:45 | Identify **School Influence Discovery**, the selected source, and the source disclosure. | “This local MVP explores phrase-led school-network discovery. The current run uses a committed, wholly synthetic fixture with placeholder URLs. It is not live LinkedIn data. The app does not scrape LinkedIn or bypass its access controls.” |
| 0:45–1:25 | Enter `K12 B2B Sales`, select **Labeled test dataset**, start discovery. Show stage states and the submitted phrase. | “The phrase is user-configurable. The workflow is phrase input, post discovery, commenter extraction, context analysis, ranking, and results. A running stage does not imply a completed or comprehensive retrieval.” |
| 1:25–2:20 | Inspect the available posts: URL, author, fixture date, snippet, match and source. | “These `example.invalid` URLs and dates belong to the fixture. They are not LinkedIn posts. The test dataset has only the posts it contains; the date values do not establish current recency.” |
| 2:20–3:20 | Review extracted comment counts and unique commenters; inspect one commenter linked to multiple posts and a partial-coverage warning. | “The source provides a deliberately incomplete count for one test post. Deduplication preserves post-to-commenter links and flags weak identity resolution. Reported totals help describe this fixture but do not prove complete LinkedIn coverage.” |
| 3:20–4:15 | Show professional context/evidence, unknown fields, analysis method, and provisional warning. | “This run uses `rules+local`: deterministic rules and local text similarity, with zero model calls. It is provisional and does not satisfy the assignment's live AI/ML demonstration. Unknown role, organization, and location values remain unknown; no unsupported profile facts are invented.” |
| 4:15–5:25 | Open a ranked result and explain its score components and source evidence. | “The score is a human-review aid. Its components are professional-context fit, multi-school reach, and engagement depth. The explanation should be checked against the linked evidence; it does not prove influence or decision-making authority.” |
| 5:25–6:15 | Download CSV and JSON, inspect the same `run_id`, a post ID, commenter ID, and relationship/link ID. | “CSV repeats a row for each comment relationship and includes post-only rows where needed. JSON exposes relationships under both posts and commenters. These files carry the synthetic source and run provenance; keep and delete them separately from the database.” |
| 6:15–7:00 | Show source limitation and privacy/deletion documentation. | “For live use, supply data you are authorized to process, or configure and verify a licensed provider for the specific post, comment, and pagination capabilities. A URL does not fetch comments. Retention, consent, reuse, and provider terms need review under applicable rules. A model-enabled run and this recording remain pending.” |

## Recording integrity checklist

- Keep the source label visible and state that the dataset is synthetic.
- Do not present placeholder profiles or old private-run metrics as real people or freshly verified results.
- Say `rules+local`, provisional, and zero model calls if that is what the run records.
- If you choose a different source or analysis mode, narrate the actual recorded status and warnings.
- Capture the exported CSV/JSON from the run shown and confirm their run IDs before sharing.
- Keep the final recording between 5 and 10 minutes. Add its real link only after it exists.
