"use client";

import { useContext, useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Fingerprint, ImagePlus, ShieldCheck, X } from "lucide-react";
import { dateLabel, httpsUrl, relativeDate, sourceLabels, type Person, type Post, type Source } from "./api-client";
import { CommenterAvatar, ProfilePhotos } from "./CommenterAvatar";
import { evidenceLabels, fitTier, human, isProvisional } from "./discovery";

const timeOrder = (value: string | null) => {
  const time = Date.parse(value ?? "");
  return Number.isFinite(time) ? time : Infinity;
};
const reachLabels: Record<number, string> = { 0: "Single school or no reach", 12: "Multiple schools at one org", 22.5: "School network", 30: "Cross-school advisor" };
const tiers = { high: "High fit", moderate: "Moderate fit", low: "Low fit", review: "Needs review" };
const photoTypes = ["image/jpeg", "image/png", "image/webp"];
const maxPhotoBytes = 10 * 1024 * 1024;

async function photoThumbnail(file: File) {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const size = 144;
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image rendering unavailable");
    const side = Math.min(image.width, image.height);
    context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size);
    // Keep only the thumbnail pixels in the tab, without the original photo metadata.
    return canvas.toDataURL("image/webp", 0.88);
  } finally {
    image.close();
  }
}

function ProfilePhotoPicker({ personId, onChange }: { personId: string; onChange: (photo: string | null) => void }) {
  const hasPhoto = useContext(ProfilePhotos).has(personId);
  const inputRef = useRef<HTMLInputElement>(null);
  const chooseRef = useRef<HTMLButtonElement>(null);
  const selection = useRef(0);
  const helpId = useId();
  const [error, setError] = useState("");

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    const current = ++selection.current;
    setError("");
    if (!photoTypes.includes(file.type) || file.size > maxPhotoBytes) {
      setError("Choose a JPEG, PNG, or WebP image up to 10 MB.");
      return;
    }

    const photo = await photoThumbnail(file).catch(() => null);
    if (!input.isConnected || current !== selection.current) return;
    if (photo) onChange(photo);
    else setError("Could not open that image. Choose a different photo.");
  }

  function removePhoto() {
    selection.current++;
    setError("");
    chooseRef.current?.focus({ preventScroll: true });
    onChange(null);
  }

  return <div className="trace-photo">
    <input ref={inputRef} type="file" hidden accept={photoTypes.join(",")} aria-label="Profile photo file" onChange={choosePhoto} />
    <div className="trace-photo-actions">
      <button ref={chooseRef} className="button button-outline" type="button" aria-describedby={helpId} onClick={() => inputRef.current?.click()}>
        <ImagePlus size={15} aria-hidden="true" />{hasPhoto ? "Replace photo" : "Add photo"}
      </button>
      {hasPhoto && <button className="button button-outline" type="button" onClick={removePhoto}>Remove photo</button>}
      <p id={helpId} className="trace-note">Photos stay in this tab until you reload.</p>
    </div>
    {error && <p className="trace-photo-error" role="alert">{error}</p>}
  </div>;
}

export function InfluencerTraceabilityDrawer({ person, posts, source, postId, close, previous, next, onPhotoChange }: {
  person: Person; posts: Post[]; source: Source; postId?: string; close: () => void; previous?: () => void; next?: () => void;
  onPhotoChange: (id: string, photo: string | null) => void;
}) {
  const [now] = useState(Date.now);
  const header = useRef<HTMLElement>(null);
  const targetPost = useRef<HTMLLIElement>(null);
  const profile = httpsUrl(person.profile_url);
  const tier = fitTier(person);
  const timeline = person.posts.map(post => ({
    post, comments: [...post.comments].sort((a, b) => timeOrder(a.commented_at) - timeOrder(b.commented_at)),
  })).sort((a, b) => timeOrder(a.comments[0]?.commented_at ?? null) - timeOrder(b.comments[0]?.commented_at ?? null));

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (postId) targetPost.current?.focus();
      else header.current?.closest(".drawer-surface")?.scrollTo({ top: 0 });
    });
    return () => cancelAnimationFrame(frame);
  }, [person.id, postId]);

  return <article className="traceability">
    <div className="trace-topline"><span className="eyebrow"><Fingerprint size={14} /> Commenter profile</span>
      <div className="trace-stepper" role="group" aria-label="Browse ranked influencers"><button className="icon-button" type="button" aria-label="Previous influencer" title="Previous influencer" disabled={!previous} onClick={previous}><ChevronLeft size={17} /></button><button className="icon-button" type="button" aria-label="Next influencer" title="Next influencer" disabled={!next} onClick={next}><ChevronRight size={17} /></button><button className="icon-button" type="button" onClick={close} aria-label="Close profile" data-drawer-focus><X size={19} /></button></div>
    </div>
    <header className="trace-header" ref={header}>
      <div className="trace-profile"><CommenterAvatar person={person} source={source} size={48} /><div><span className="trace-caption">Current role / ecosystem fit</span><h2 id="trace-title" aria-live="polite">{person.display_name}</h2><p>{person.role || human(person.persona_label || "Not stated")}</p></div>
        {profile ? <a className="button primary profile-cta" href={profile} target="_blank" rel="noreferrer">{person.is_test_record ? "Synthetic profile link" : "View LinkedIn profile"} <ArrowUpRight size={14} /></a> : <span className="tag profile-cta">{person.profile_url ? "profile link unavailable" : "profile link missing"}</span>}
      </div>
      {person.headline && <p className="trace-headline">{person.headline}</p>}
      <p className="trace-source"><ShieldCheck size={13} /><code>DATA_SOURCE: {source}</code><span>{sourceLabels[source]}</span></p>
      {person.is_test_record && <p className="trace-note">Links on <code>example.invalid</code> are placeholders and do not resolve.</p>}
      {source !== "LABELED_TEST_DATASET" && <ProfilePhotoPicker key={person.id} personId={person.id} onChange={photo => onPhotoChange(person.id, photo)} />}
    </header>

    <section className="trace-section" aria-labelledby="trace-overview"><h3 id="trace-overview">Relevance overview</h3>
      <p className="trace-note">Analysis method: <code>{person.analysis_method ?? "Not recorded"}</code>{isProvisional(person) && " · Provisional score"}{person.needs_review && " · Needs review"}</p>
      <dl className="trace-grid">
        <div><dt>Relevance score</dt><dd><strong>{Number(person.total_score.toFixed(2))}</strong><span> / 100</span></dd><span className={`trace-tier ${tier}`}><i />{tiers[tier]}</span></div>
        <div><dt>Persona fit</dt><dd><strong>{tier === "review" ? "—" : `${Math.round(person.persona_fit * 2)}%`}</strong></dd><span>Of 50 possible persona points</span></div>
        <div><dt>Posts engaged</dt><dd><strong>{timeline.length}</strong> <span>of {posts.length} posts</span></dd></div>
        <div><dt>Ecosystem reach</dt><dd className="reach-value">{tier === "review" ? "Needs review" : reachLabels[person.multi_school_reach] ?? "Not stated"}</dd></div>
      </dl>
      <details className="trace-breakdown"><summary>Score breakdown</summary>
        {([ ["Persona fit", person.persona_fit, 50], ["Multi-school reach", person.multi_school_reach, 30], ["Engagement depth", person.engagement_depth, 20] ] as const).map(([label, value, max]) => <div className="factor" key={label}><div><span>{label}</span><code>{value.toFixed(1)} / {max}</code></div><meter aria-label={label} min={0} max={max} value={value} /></div>)}
      </details>
    </section>

    <section className="trace-section" aria-labelledby="trace-context"><h3 id="trace-context">Profile signals</h3>
      <div className="trace-grid">
        <div><h4>Organization &amp; location</h4><strong className="context-value">{person.organization || "Not stated"}</strong><p>{person.location || "Unknown"}</p></div>
        <div><h4>Ecosystem indicators</h4><div className="signal-list"><span className="tag persona-tag">{human(person.persona_label || "Not stated")}</span>{person.evidence_level && <span className="tag">{evidenceLabels[person.evidence_level]}</span>}{[...new Set(person.signals?.school_ecosystem_signals ?? [])].map(value => <span key={value} className="tag">{value}</span>)}</div></div>
      </div>
      <div className="trace-rationale"><Fingerprint size={16} /><div><strong>How this profile was scored</strong><p>{person.explanation || "Explanation unavailable."}</p></div></div>
    </section>

    <section className="trace-section" aria-labelledby="trace-timeline"><h3 id="trace-timeline">Post engagement &amp; comment timeline</h3><p className="trace-note">Stored source excerpts may be shortened or redacted.</p>
      {timeline.length ? <ol className="trace-timeline">{timeline.map(({ post, comments }) => {
        const index = posts.findIndex(item => item.id === post.id);
        const label = index >= 0 ? `P${index + 1}` : "source";
        const href = httpsUrl(post.url);
        const first = comments[0]?.commented_at ?? null;
        return <li key={post.id} ref={post.id === postId ? targetPost : undefined} tabIndex={post.id === postId ? -1 : undefined} className={post.id === postId ? "trace-selected" : undefined}>
          <div className="trace-post-heading"><strong>Commented on {index >= 0 ? `Post ${label}` : "a source post"}</strong>{href && <a className="text-button" href={href} target="_blank" rel="noreferrer">Open post <ArrowUpRight size={13} /></a>}</div>
          <p className="trace-note">{post.author_name} · <time dateTime={first ?? undefined} title={dateLabel(first)}>{relativeDate(first, now)}</time></p>
          {comments.map(comment => <figure className="trace-quote" key={comment.link_id}><blockquote>{comment.comment_excerpt || "Excerpt unavailable"}</blockquote>{comments.length > 1 && <figcaption><time dateTime={comment.commented_at ?? undefined}>{dateLabel(comment.commented_at)}</time></figcaption>}</figure>)}
        </li>;
      })}</ol> : <p className="trace-note">No linked posts for this profile.</p>}
    </section>
  </article>;
}
