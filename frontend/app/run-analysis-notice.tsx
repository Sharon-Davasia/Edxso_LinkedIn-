import { Fingerprint } from "lucide-react";
import type { Run } from "./api-client";
import { runAnalysisLabel } from "./discovery";

export function RunAnalysisNotice({ run }: { run: Run | null }) {
  const label = runAnalysisLabel(run);
  if (!label) return null;

  const local = run?.analysis_method === "rules+local";
  const reduced = run?.analysis_quality === "reduced";
  return <div className={`source-note analysis-note${local || reduced ? " provisional-note" : ""}`} role={local || reduced ? "status" : undefined}>
    <Fingerprint size={15} aria-hidden="true" />
    <div><p>Analysis method: <code>{label}</code></p>
      {local && <p>Rules and local text similarity (TF-IDF) produced provisional scores. Check the source evidence before using them.</p>}
      {reduced && !local && <p>A model step used a fallback. Affected scores are provisional.</p>}
    </div>
  </div>;
}
