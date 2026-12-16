# EDXSO demo — 7–8 minute recording script

> This tool does not scrape LinkedIn. Data comes from supplied files, a labeled test dataset, or a licensed provider API.

## Before recording

Follow the [README quick start](../README.md#quick-start), using a fresh test-only `SQLITE_DB_PATH` such as `backend/data/labeled-recording.sqlite3` in every backend terminal. Migrate it before starting FastAPI. Check [the backend `/health` endpoint](http://127.0.0.1:8000/health) and open <http://127.0.0.1:3000>. Run the built-in fixture once if you want a saved labeled run available to cut a wait. If you switch to that run, say so on camera and use its exports.

Show only labeled test records. Leave private files and credentials off screen. The script assumes `ANALYSIS_MODE=local_only`. If you choose `auto` with authorized model services, state the method the recorded run actually shows, including any fallback and provisional scores.

## Timed script (7:40)

| Time | Show | Say |
| --- | --- | --- |
| 0:00–0:45 · Access path | Open the local dashboard and point to `LABELED_TEST_DATASET`, the synthetic source label, and **No LinkedIn scraping**. | Say the access-path statement above first. Then: “LinkedIn has no public API for general phrase searches or comment retrieval. Supplied data needs the posts and comments. URLs alone cannot fetch comments. The licensed provider adapter was tested with mocks.” |
| 0:45–1:20 · 1. Phrase input | Choose **Labeled test dataset** and enter `K12 B2B Sales`. Select **Run Discovery** and show the **Execution log**. | “The phrase selects posts from the source. Rankings always measure fit for K–12 outreach, even with a different phrase.” |
| 1:20–2:25 · 2. Post discovery | Scroll across the five source cards. Point to the author, date, snippet, and source link. Compare P4’s **Phrase variant** with the other four **Exact match** tags. | “The links on `example.invalid` are placeholders and do not resolve. The dates come from the fixture. Match tags describe the saved snippets, and supplied runs can retain weak matches or a `none`.” |
| 2:25–3:25 · 3. Commenter extraction | On P3, point to **16 retrieved · 18 reported** and **fewer than reported**. Show **76** retained comment links and **50** unique commenters. Use **Multi-post only** to find a row linked to several posts, then clear the filter. | “P3 is intentionally incomplete. We compare what was retrieved with what the source reported. Deduplication makes one row per resolved identity and keeps every retained comment’s post link.” |
| 3:25–4:30 · 4. Context analysis | Expand **Run notes** and show **Contact redactions** and **Weak identity**. Point to **Analysis method** and the provisional banner if shown. Open **View workflow graph**. | “The fixture triggers four contact redactions of recognized email or phone patterns. That is a count of redactions, not people. One commenter had neither a profile URL nor a provider ID, so deduplication used name and headline and flagged a weak identity.” Then use the matching analysis-mode branch below. |
| 4:30–5:40 · 5. Ranking | Point to a numbered `Test Persona` name and the **Synthetic profile** label. Open the row, expand **Score breakdown**, and show its source excerpt. Point to the score bands. | “These names are placeholders. Profile and post links on `example.invalid` do not resolve. Persona fit is worth up to 50, multi-school reach 30, and engagement 20. The High band begins at 80. The project’s separate gate at 75 is for reporting; the assignment sets no cutoff. Scores below the gate still appear in the ranking and downloads.” |
| 5:40–6:35 · 6. Results and exports | Select **Download CSV** and **Download JSON**. Show their shared `run_id` and `data_source`. Match one `link_id` and its post and commenter IDs. Show the CSV `profile_url` column and JSON field. | “CSV has a row per comment link. JSON puts the same links under posts and under commenters. The missing profile URL is exported as `not available`. These two files are from this run, even if a screen filter is active.” |
| 6:35–7:40 · Limits and privacy | Keep the labeled dashboard in view. Use the aggregate table in the [technical note](../TECHNICAL_NOTE.md#final-model-backed-supplied-run) as a speaking reference. | “The separate private run used five manually selected posts, with 55 comment links and 43 commenters. It had 42 profile URLs, 35 roles, 16 organizations, and no locations. The resumed run recorded `llm+embedding` for all 43, with none flagged for review. Scores were 0.00 minimum, 9.07 median, and 64.11 maximum; none reached 75. One post matched all search terms, three matched some, and one matched none. We haven’t verified LinkedIn-wide recency or complete capture, and there’s no labeled real-data accuracy evaluation. The app runs locally. Provider terms for model processing have not been formally reviewed; this must be completed before any production use.” |

### Analysis-mode branch at 3:25

- **`local_only`:** Point to the provisional banner. Say: “This run used `rules+local`: text rules and local TF-IDF. It made zero model calls, and the scores are provisional.”
- **`auto`:** Read the recorded method from the screen. Say `llm+embedding` only if it is shown. If a fallback or mixed result appears, name the methods shown, point out the provisional banner, and mention `needs_review` rows if present. The method describes how the score was produced.

## Submission check

- Compare the files with the [sample CSV](sample-output/LABELED_TEST_DATASET.csv) and [sample JSON](sample-output/LABELED_TEST_DATASET.json) for layout. Attach the actual downloaded pair from the run on screen. If needed, use the [CLI export command](../README.md#cli-equivalent) with that run ID and the same SQLite file.
- Check that both files have the same `run_id` as the recorded run and are labeled `LABELED_TEST_DATASET`.
- Confirm the recording fits the assignment’s 5–10 minute limit. Add the recording link to [README deliverables](../README.md#deliverables) and submit it with the repository link and matching labeled export pair. See the [submission email draft](SUBMISSION_EMAIL.md) and [interview notes](INTERVIEW_NOTES.md).
