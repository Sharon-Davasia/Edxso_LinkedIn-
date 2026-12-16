# Configuration, interfaces, and export fields

See [Quick start](../README.md#quick-start) for the local demo and [Architecture](ARCHITECTURE.md) for the pipeline and storage model.

## Environment variables

Backend settings read the repository-root `.env` if present, with environment variables taking precedence. Relative backend paths are resolved against the project root. Set `NEXT_PUBLIC_API_BASE_URL` in the frontend terminal or in a frontend `.env.local` before building. Use the [placeholder template](../.env.example); do not put credentials in `NEXT_PUBLIC_*` variables.

| Settings | Purpose |
| --- | --- |
| `ANALYSIS_MODE` | `auto` uses configured model services with fallback; `local_only` makes no model calls. |
| `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` | Primary OpenAI-compatible chat service. |
| `LLM_FALLBACK_BASE_URL`, `LLM_FALLBACK_API_KEY`, `LLM_FALLBACK_MODEL` | Optional fallback chat service. Set all three or leave them blank. |
| `EMBEDDING_BASE_URL`, `EMBEDDING_API_KEY`, `EMBEDDING_MODEL` | Embedding service. |
| `LLM_BATCH_SIZE`, `LLM_MIN_INTERVAL_SECONDS`, `LLM_USE_RESPONSE_FORMAT`, `LLM_MAX_CALLS`, `EXPLAIN_WITH_LLM` | Batch size, pacing, structured-output hint, optional model call cap, and optional model-assisted evidence selection. |
| `DATA_MODE`, `TEST_DATASET_PATH`, `SUPPLIED_FILE_PATH` | Default for internal provider selection and input paths. The CLI and dashboard default to `test`; the API requires a `mode`. |
| `DATA_PROVIDER_BASE_URL`, `DATA_PROVIDER_API_KEY`, `DATA_PROVIDER_SEARCH_PATH`, `DATA_PROVIDER_COMMENTS_PATH`, `DATA_PROVIDER_MAX_PAGES`, `DATA_PROVIDER_FIELD_MAPPING` | Licensed provider settings. See the [adapter contract](specs/linkedin-data-adapters.md). |
| `SQLITE_DB_PATH`, `POSTS_PER_RUN`, `RETENTION_DAYS`, `COMMENT_EXCERPT_MAX_CHARS` | SQLite path, post limit (5), purge window (30 days), and maximum stored excerpt length (280). |
| `FRONTEND_ORIGIN`, `NEXT_PUBLIC_API_BASE_URL` | API-allowed browser origin (default `http://127.0.0.1:3000`) and frontend API URL (default `http://127.0.0.1:8000`). |

Remote model and licensed-provider URLs require HTTPS. For local development, those service URLs also accept HTTP on `127.0.0.1` or `localhost`.

## Supplied JSON and CSV

The workspace's optional URL selector accepts HTTPS URLs. Each selected URL must match a post with at least one comment record in the uploaded or pasted JSON. The app does not follow those URLs to retrieve comments.

| Input | Required | Optional |
| --- | --- | --- |
| JSON file | `phrase`, `posts` array, non-empty `comments` array. | Inline and upload API requests may omit the inner `phrase`; the outer run phrase controls discovery. |
| Each post | HTTP(S) `url`, `author_name`, `snippet` (stored up to 300 characters). | `author_headline`, ISO 8601 `posted_at`, `provider_ref`, `comment_count_reported` or `expected_comment_count` (non-negative; omit if unknown). |
| Each comment or reply | `post_url` matching a supplied post URL, `commenter_name`, `comment_text` (stored up to 280 characters). | `commenter_profile_url`, `commenter_provider_id`, `headline`, public `role`, `organization`, `location`, ISO 8601 `commented_at`. |

Fictional example:

```json
{
  "phrase": "school leadership",
  "posts": [
    {
      "url": "https://example.invalid/posts/leadership-workshop",
      "author_name": "Synthetic Workshop Host",
      "snippet": "Notes from a school leadership workshop."
    }
  ],
  "comments": [
    {
      "post_url": "https://example.invalid/posts/leadership-workshop",
      "commenter_name": "Synthetic School Advisor",
      "headline": "I advise schools on enrollment",
      "comment_text": "We discussed enrollment planning across several schools."
    }
  ]
}
```

For CSV input, point `--supplied-file` or `SUPPLIED_FILE_PATH` at a directory containing `posts.csv` and `comments.csv`. Use the record field names as column headers. The supplied adapter rejects `LABELED_TEST_DATASET` input; use `test` for the built-in fixture. See the [schema](../backend/app/schemas/provider.py) and [template](../backend/data/supplied/template.json).

## API and CLI

| API | Purpose |
| --- | --- |
| `GET /health`, `GET /api/providers` | Check liveness and provider configuration. |
| `POST /api/runs`, `POST /api/discover` | Start `{phrase?, mode, posts_per_run?, supplied_data?, use_configured_supplied_file?}`. Returns `202` and `{run_id}`. Supplied mode waits for upload unless you provide inline data or select the configured file. |
| `POST /api/runs/{id}/supplied` | Upload JSON to a run in `awaiting_data`. |
| `GET /api/runs`, `GET /api/runs/{id}` | List runs or read progress and warnings. |
| `GET /api/runs/{id}/posts`, `GET /api/runs/{id}/commenters?min_score=&persona=&limit=` | Read source posts and ranked people with comment links. |
| `GET /api/runs/{id}/export.csv`, `GET /api/runs/{id}/export.json`, `GET /api/runs/{id}/export?format=csv\|json` | Download a ranked snapshot. |
| `DELETE /api/runs/{id}`, `POST /api/purge` | Delete an inactive run or apply retention (`older_than_days` optional). |

Run from `backend/` with the virtual environment active. For offline test or supplied analysis, set `ANALYSIS_MODE=local_only` in the current terminal (`$env:ANALYSIS_MODE = 'local_only'` in PowerShell).

```bash
export ANALYSIS_MODE=local_only
python -m cli run --phrase "K12 B2B Sales" --mode test --posts 5 --export-dir ./exports
python -m cli run --phrase "K12 B2B Sales" --mode supplied --supplied-file PATH
python -m cli export --run-id ID --format both --out ./exports
python -m cli list-runs
```

Use `python -m cli audit` to check the source and configured SQLite database. Use `python -m cli purge --run-id ID` to delete a specific inactive run.

With authorized chat configured and `ANALYSIS_MODE=auto`, `python -m cli run --resume ID --top 50 --export-dir ./exports/resumed` retries pending review rows and retains the stored similarity method. It updates the existing run; choose a new export directory to preserve earlier files.

Live `--mode api` requires a configured licensed provider and uses it for retrieval regardless of analysis mode. An all-`none` run can retain supplied or API records but has no ranked exports.

## Export glossary

| Fields | Meaning |
| --- | --- |
| `run_id`, `phrase`, `data_source`, `data_source_label`, `generated_at` | Run identity, search input, source code and label, and saved completion time (creation time if unavailable). |
| `link_id`, `post_id`, `commenter_id`, `comment_excerpt`, `commented_at` | A retained comment and its parents. Match `link_id` in CSV, JSON `posts[].commenters[].comments[]`, and JSON `commenters[].posts[].comments[]`. |
| `row_type`, `all_post_urls` (CSV) | A `comment_link` row repeats parent fields; a `post` row preserves a post with no links. `all_post_urls` is a JSON array. CSV escapes potential spreadsheet formulas. |
| `phrase_match`, `comments_retrieved`, `comment_count_reported`, `expected_comment_count`, `comment_completeness` | Snippet match, retrieved count, two aliases for the reported total, and comparison status. |
| `rank`, `persona_label`, `persona_fit`, `multi_school_reach`, `engagement_depth`, `total_score`, `explanation` | Stored rank, persona, component points, and explanation. JSON also groups the scores under `score_breakdown` (alias `scores`). |
| `profile_link_missing`, `weak_identity`, `role`, `organization`, `location` | Profile coverage and whether deduplication used the name/headline fallback. Missing role and organization show `Unknown`; missing location and profile links show `not available` in exports. |
| `analysis_method`, `analysis_quality`, `provisional`, `needs_review` | Analysis method and review status. CSV repeats run methods and warnings; JSON keeps the metadata under `run`. |
| `evidence_level` | `supported`, `partial`, `insufficient_evidence`, or `clear_non_match` when recorded. |
