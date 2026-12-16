# Interview notes

### Why 50 / 30 / 20?

Persona fit gets the largest share because the brief asks for K–12 outreach candidates. Reach gives separate credit for evidence that someone works across schools. Engagement is a smaller signal because commenting can show attention without showing fit. The [scoring code](../backend/app/pipeline/ranking.py) applies these caps and uses separate persona-fit formulas for embeddings and local TF-IDF. The weights have not been calibrated on real outcomes. See the [ranking specification](specs/ranking.md).

### Why report a gate of 75?

The project uses ≥75 as a conservative reporting convention. The assignment does not set a cutoff, and the threshold has no measured precision on real data. The [dashboard bands](../frontend/app/discovery.ts) start High at 80; neither threshold restricts the full ranking or exports. No one in the [final private run](../TECHNICAL_NOTE.md#final-model-backed-supplied-run) reached 75.

### What happens when a model fails?

In `auto`, the [model client](../backend/app/llm/client.py) retries eligible errors, can switch to a configured fallback chat service on unavailability, and requests one repair after invalid structured output. If it still has no usable chat classification, [analysis](../backend/app/pipeline/analysis.py) uses rules and marks the row `needs_review`. When embeddings are unavailable, the run uses local TF-IDF for similarity. [CLI resume](../backend/cli/__init__.py) retries flagged classifications and reuses stored similarity. In `local_only`, rules and TF-IDF are deliberate, calls are disabled, and scores are provisional. See [analysis modes](../README.md#analysis-modes).

### What would you improve first with labeled data?

Agree with EDXSO on what counts as a useful candidate and have reviewers label an authorized sample. Split development examples from a held-out set, then measure precision near the top of the list, missed fits, and false positives at proposed gates. Compare model and local methods separately. Use the results to prioritize evidence gaps and decide whether 75 is useful.

### What are the weak points?

Source coverage, reply counts, and recency are limited by the selected input. Missing identifiers make deduplication weaker, and incomplete headlines or comments can hide a fit. A quoted phrase can be genuine without establishing the inferred role. Contact redaction removes recognized patterns, but free text can still identify a person. The [synthetic ordering check](ASSIGNMENT_REPORT.md#fixture-sanity-check-not-an-accuracy-evaluation) uses designed cases; no labeled real-data accuracy evaluation exists. The [path to production](../TECHNICAL_NOTE.md#path-to-production) lists the gaps for shared use.
