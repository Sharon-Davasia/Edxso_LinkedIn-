# EDXSO AI Intern Assignment: LinkedIn School Influencer Discovery Tool

The [one-page summary](../TECHNICAL_NOTE.md#one-page-summary) opens the submission technical note. Its [appendix](../TECHNICAL_NOTE.md#appendix-test-run-evidence) documents the synthetic runs, aggregate private results, and verification logs.

## 1. Overview

The tool helps EDXSO find people who may be relevant to its work with school networks and decision-makers. A user enters a phrase such as `K12 B2B Sales`. The tool labels up to five posts from the available candidates, lists each resolved commenter once, and ranks commenters by K–12 outreach fit when any selected post matches. The labeled test run returned **5 posts, 76 comment records, and 50 unique commenters**. Those results can be downloaded as CSV or JSON.

## 2. Architecture

```text
1. Phrase input → 2. Post discovery → 3. Commenter extraction
                → 4. AI analysis → 5. Ranking → 6. Results and exports
```

A Next.js web app and a Typer command-line tool use the same Python workflow. The web app calls FastAPI, and SQLite stores the runs, posts, commenters, and links between them. The input stage checks the phrase. Discovery selects posts from the chosen source, labels how closely they match, and records their URL, author, date, and snippet when available. Extraction combines duplicate commenters while keeping their links to each post. The AI stage analyses the text, the ranking stage calculates scores, and the results stage shows the evidence and offers exports. CSV uses one row per comment link; JSON groups the evidence by post and by commenter.

## 3. Data retrieval approach

LinkedIn has no public API for general phrase-based post search or comment retrieval. The public demo uses a clearly labeled fictional dataset (`LABELED_TEST_DATASET`) to test the whole workflow without needing LinkedIn access. The tool also accepts authorized CSV or JSON records and can be configured for a licensed provider. Post URLs alone are not enough: the matching comment records must also be available. The tool does not scrape LinkedIn or bypass login, CAPTCHA, rate limits, or access controls.

The author manually selected five public posts from a private collection before ranking and checked the links and displayed counts on 3 December 2026. The final sample had 55 comment links and 43 unique commenters. Post dates are approximate; comment dates were dropped. Supplied mode retains eligible posts newest first, including partial or no matches. If none match, the run skips analysis, ranking, and ranked exports.

## 4. AI/ML method

The earlier model-backed synthetic run used Gemini `gemini-embedding-001` and Groq `openai/gpt-oss-120b`. Embeddings compare headline and excerpt evidence with school-sector and unrelated anchors. `auto` can fall back independently to rules for chat and TF-IDF for similarity. The verified offline run used `rules+local` and zero model calls.

The classification prompt tells the model to use only the text provided, treat post snippets as context, and leave role, organisation, or location blank when the text does not support them. The model returns structured JSON with a role category, school-sector indicators, confidence, multi-school reach, comment substance, and evidence quotes. Python checks the response format and verifies that quotes appear in the source. The app takes the displayed name and profile link from the source records.

## 5. Ranking logic

| Component | Maximum | How points are assigned |
| --- | ---: | --- |
| Role fit | 50 | Blend 60% role fit and 40% similarity. Local TF-IDF can contribute without a recognized role. |
| Multi-school reach | 30 | Award 0, 12, 22.5, or 30 points based on the evidence of reach. |
| Engagement | 20 | Blend 60% repeat substantive engagement across distinct posts and 40% excerpt substance. |

Python adds the points to give a score from 0 to 100. The project reports a conservative high-confidence gate of ≥75, separate from the assignment and the dashboard’s High ≥80, Moderate 50 to <80, and Low <50 bands. Exports include all ranks. Ties use distinct post count, then name and a stable identity key. Fallback scores are provisional; unusable chat in `auto` also marks affected rows **Needs review**.

## 6. Data protection

The tool stores limited profile fields and supporting evidence. It redacts recognized contact patterns before truncation and caps excerpts at 280 characters. `purge` deletes eligible SQLite runs and their linked records, including model cache. Delete raw and prepared inputs, exports, downloads, and backups separately. Confirm permissions for real-data collection and analysis, and obtain consent when required.

## 7. Limitations

Synthetic checks verify the workflow; the fixture dates do not establish real-world recency. The final private supplied run recorded `llm+embedding` for all 43 rows, with `analysis_quality=full` and none needing review. All five retrieved counts matched the displayed totals, but LinkedIn may count replies differently. The exports remain private. EDXSO did not verify the private sample. There is no labeled real-data accuracy evaluation, and thin evidence can leave profile fields blank or make two people hard to distinguish.

## 8. Compliant path to production

For production, use authorized exports or a licensed LinkedIn data provider after evaluating terms, coverage, and costs. The vendor adapter has been tested only with mocks. Recording of the labeled test demo is pending.

Before production use, confirm permissions for outreach and model processing, check coverage against the source, and have EDXSO review a sample of ranked results. Before shared use, add authentication, access controls, durable jobs, and scheduled deletion. See the [model processing note](../TECHNICAL_NOTE.md#4-privacy-and-data-protection) for the status of the provider terms review.

## 9. Setup and run instructions

Install Python 3.12+ and Node.js 20.9+. Follow the [README setup](../README.md#quick-start) to install dependencies, migrate SQLite, and start FastAPI and Next.js in `local_only`. Open `http://127.0.0.1:3000`, select **Labeled test dataset**, enter `K12 B2B Sales`, and click **Run Discovery**. See the [CLI equivalent](../README.md#cli-equivalent) for the same fixture from the terminal.
