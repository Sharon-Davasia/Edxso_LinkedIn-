import Image from "next/image";
import { createContext, useContext } from "react";
import type { Person, Source } from "./api-client";
import { initials } from "./discovery";

export const ProfilePhotos = createContext<ReadonlyMap<string, string>>(new Map());

const backgrounds = ["#dbeafe", "#d1fae5", "#fee2e2", "#fef0c7", "#e1e8ff", "#fce7f3", "#d5ecf0", "#ffead7"];
const hairColors = ["#22202a", "#38241d", "#583622", "#8c4529", "#71322b", "#af7a42", "#444957", "#6c7078"];
// Each skin color is paired with linework that stays visible on it.
const skinTones = [
  ["#f8d8bd", "#432b25"],
  ["#efbb92", "#432b25"],
  ["#d8996f", "#38221e"],
  ["#bc7b56", "#321e1a"],
  ["#9d5e41", "#241612"],
  ["#794832", "#fff5e7"],
  ["#5e3729", "#fff5e7"],
  ["#452a22", "#fff5e7"],
];
const hairStyles = [
  "M8 14v-2a8 8 0 0 1 16 0v2c-4-.5-7-2-9-5-1.5 2.5-4 4-7 5Z", // Side sweep
  "M7 20v-7a9 9 0 0 1 18 0v7h-2v-8H9v8Z", // Blunt bob
  "M8 14Q5 13 7 10Q6 7 10 6Q10 3 14 4Q16 2 19 4Q23 3 24 7Q27 8 25 11Q26 14 23 14L22 11Q20 12 18 10Q16 12 14 10Q12 12 10 11L9 14Z", // Curls
  "M8.5 12.5V11a7.5 6 0 0 1 15 0v1.5l-2-3h-11Z", // Close crop
  "M7.5 22v-9a8.5 8.5 0 0 1 17 0v9h-3v-8q-4-1-5.5-5-1.5 4-5.5 5v8Z", // Center part
  "M12 6a4 4 0 1 1 8 0Z M8 14v-2a8 8 0 0 1 16 0v2q-5-.8-8-4-3 3.2-8 4Z", // Bun
  "M8 14v-2a8 8 0 0 1 16 0v3l-2-2-2 1-2-2.5-2 1.5-2-2-2 1.5-2-1Z", // Choppy fringe
  "M8 15v-3c0-3 2-6 5-7l2-2 1.5 2 3-1 1.5 2c2.2 1.3 3 3.4 3 6v2.5l-2.2-3.5c-3.6 1.5-7.3 1.1-10.2-.4Z", // Quiff
];

function hashId(id: string): number {
  // FNV-1a keeps the same ID stable across views and reloads.
  let hash = 2166136261;
  for (let index = 0; index < id.length; index++) {
    hash = Math.imul(hash ^ id.charCodeAt(index), 16777619);
  }
  return hash >>> 0;
}

export function CommenterAvatar({ person, source, size = 28, decorative = false }: {
  person: Pick<Person, "id" | "display_name">;
  source: Source;
  size?: number;
  decorative?: boolean;
}) {
  const photo = useContext(ProfilePhotos).get(person.id);
  const illustrated = source === "LABELED_TEST_DATASET";

  if (!illustrated && photo) {
    return <Image className="commenter-avatar commenter-photo" src={photo} width={size} height={size}
      alt={decorative ? "" : `Profile photo of ${person.display_name}`} aria-hidden={decorative || undefined}
      data-source="client" data-subject={person.display_name} unoptimized />;
  }

  const label = illustrated ? "Illustrated placeholder avatar" : `Initials avatar for ${person.display_name}`;
  const hash = illustrated ? hashId(person.id) : 0;
  // Use separate groups of hash bits for the feature choices.
  const [skin, ink] = skinTones[hash & 7];
  const hair = hairStyles[(hash >>> 3) & 7];
  const hairColor = hairColors[(hash >>> 6) & 7];
  const background = illustrated ? backgrounds[(hash >>> 9) & 7] : "#334155";
  const glasses = ((hash >>> 12) & 3) === 0;

  return (
    <svg
      className="commenter-avatar"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      focusable="false"
    >
      {illustrated && !decorative && <title>Illustrated placeholder</title>}
      <circle cx="16" cy="16" r="16" fill={background} />
      {illustrated ? (
        <g>
          <path d="M5 27.6c2.8-3.5 6.5-5.3 11-5.3s8.2 1.8 11 5.3a16 16 0 0 1-22 0Z" fill="#40566b" />
          <path d="M13 20h6v3.5a3 3 0 0 1-6 0Z" fill={skin} />
          <rect x="8.5" y="6" width="15" height="17.5" rx="7.5" fill={skin} />
          <path d={hair} fill={hairColor} />
          <circle cx="12.5" cy="16" r="1" fill={ink} />
          <circle cx="19.5" cy="16" r="1" fill={ink} />
          <path d="M13.8 20q2.2 2 4.4 0" fill="none" stroke={ink} strokeWidth="1.15" strokeLinecap="round" />
          {glasses && <g fill="none" stroke={ink} strokeWidth="0.85">
            <circle cx="12.5" cy="16" r="2.3" />
            <circle cx="19.5" cy="16" r="2.3" />
            <path d="M14.8 16h2.4" />
          </g>}
        </g>
      ) : (
        <text x="16" y="16" textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="750" fill="#fff" aria-hidden="true">
          {initials(person.display_name)}
        </text>
      )}
    </svg>
  );
}
