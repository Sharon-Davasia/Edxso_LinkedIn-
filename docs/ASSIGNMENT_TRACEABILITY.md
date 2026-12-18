# Assignment traceability

This map points evaluators to the existing implementation and states its verification boundary. The acceptance status is maintained in [ASSIGNMENT_REPORT.md](ASSIGNMENT_REPORT.md). Do not treat code presence or inherited historical notes as proof of a fresh run.

| Assignment capability | Implementation reference | Evidence/status boundary |
| --- | --- | --- |
| Arbitrary phrase input | [`frontend/app/discovery.ts`](../frontend/app/discovery.ts), [`backend/app/pipeline/runner.py`](../backend/app/pipeline/runner.py), [`backend/cli/__init__.py`](../backend/cli/__init__.py) | UI and CLI accept phrase input; fresh consolidated execution is pending. |
| Recent post records and disclosure | [`providers`](../backend/app/providers), [`schemas/provider.py`](../backend/app/schemas/provider.py), [`pipeline/discovery.py`](../backend/app/pipeline/discovery.py) | Test mode is synthetic; supplied/provider records are source-dependent. No LinkedIn-wide discovery is verified. |
| Comment import, pagination and completeness | [`providers`](../backend/app/providers), [`pipeline/extraction.py`](../backend/app/pipeline/extraction.py), [`schemas/provider.py`](../backend/app/schemas/provider.py) | Completeness is limited by provider and source totals. Never claim all commenters without a verifiable source. |
| Deduplication and many-to-many post links | [`pipeline/dedupe.py`](../backend/app/pipeline/dedupe.py), [`db/models.py`](../backend/app/db/models.py) | Stable identity priority and weak identity flag; automated regression tests are present, fresh run pending. |
| LLM/embedding analysis and validation | [`app/llm`](../backend/app/llm), [`pipeline/analysis.py`](../backend/app/pipeline/analysis.py), [`schemas/analysis.py`](../backend/app/schemas/analysis.py) | Optional model path implemented but live provider/model unverified. `rules+local` is provisional fallback, not AI analysis. |
| Ranking and explanation | [`pipeline/ranking.py`](../backend/app/pipeline/ranking.py), [ranking specification](specs/ranking.md) | Code and inherited tests exist; real-data ranking quality unverified. |
| Traceable CSV/JSON and injection defense | [`pipeline/export.py`](../backend/app/pipeline/export.py), [`tests/test_export.py`](../backend/tests/test_export.py) | Relationships are included in both exports; fresh tests are pending. |
| Responsible handling | [`privacy.py`](../backend/app/privacy.py), [`db/runs.py`](../backend/app/db/runs.py), [README privacy](../README.md#privacy-retention-and-deletion) | Local storage, sanitization and deletion controls exist. Sanitization is not anonymization or a legal-compliance claim. |
| Four required deliverables | [README](../README.md), [technical note](../TECHNICAL_NOTE.md), [demo script](DEMO.md) | Local MVP and note present; recording pending; GitHub push must be confirmed in handover. |
