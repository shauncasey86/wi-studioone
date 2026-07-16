// Registry of the front-page sections the owner can park (hide) and bring back.
// Hidden keys live in SiteSettings.sectionsHidden; the public page reads it to
// decide what to render, the topbar drops nav links that point at a hidden
// section, and the admin "Front-page sections" settings list toggles them.
//
// Edge-safe + pure (no imports): the topbar, the page and the settings form all
// use it. Only editorial sections are listed — the hero, diary (the booking
// calendar) and footer are structural and always render.

export type SectionKey =
  "manifesto" | "days" | "roomStatement" | "how" | "practical" | "cta";

export type SectionMeta = {
  key: SectionKey;
  label: string; // shown in the admin toggle list
  blurb: string; // the "idea" — what the section is, so a parked one is legible
  anchors: string[]; // nav anchors this section owns (so nav can match visibility)
};

export const TOGGLEABLE_SECTIONS: readonly SectionMeta[] = [
  {
    key: "manifesto",
    label: "§01 — One room, on purpose",
    blurb: "The opening manifesto: one room, many uses.",
    anchors: [],
  },
  {
    key: "days",
    label: "§02 — Five kinds of day",
    blurb:
      "A grid of example uses — classes, parties, baby showers, photo shoots. Parked; turn on to feature it again.",
    anchors: ["#days"],
  },
  {
    key: "roomStatement",
    label: "Bare. Daylit. Looked after.",
    blurb: "The full-bleed room statement band with the room photos.",
    anchors: ["#room"],
  },
  {
    key: "how",
    label: "§03 — How it works",
    blurb: "The three-step how-to-book explainer.",
    anchors: [],
  },
  {
    key: "practical",
    label: "§05 — Before you book",
    blurb: "Room facts, changeover record, rates and the policies.",
    anchors: ["#terms", "#care"],
  },
  {
    key: "cta",
    label: "“An hour is plenty” — closing call to action",
    blurb: "The closing marigold CTA strip.",
    anchors: [],
  },
];

export function isSectionHidden(
  hidden: readonly string[] | undefined,
  key: SectionKey,
): boolean {
  return Array.isArray(hidden) && hidden.includes(key);
}

// The set of nav anchors that belong to currently-hidden sections, so the
// topbar can drop nav links that would scroll to nothing.
export function hiddenAnchors(
  hidden: readonly string[] | undefined,
): Set<string> {
  const set = new Set<string>();
  for (const s of TOGGLEABLE_SECTIONS) {
    if (isSectionHidden(hidden, s.key)) s.anchors.forEach((a) => set.add(a));
  }
  return set;
}
