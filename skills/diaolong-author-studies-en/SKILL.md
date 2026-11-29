---
name: diaolong-author-studies-en
description: English author technique dossiers — look up technique files for Nobel laureates and influential English-language writers (stored in authors/en/), run imitation exercises, or rewrite a passage using one writer's specific technique. Dossiers dissect learnable craft only and never reproduce protected expression.
---

# Diaolong · English Author Technique Dossiers

Translate "write like X" into "use two of X's techniques." Dossiers contain only **learnable craft** (how to think, how to write, why it works) — never protected textual expression.

## Where the dossiers live

Files live under `authors/en/` in this skill directory:

- `_roster-en.md` — the master list (Nobel laureates and influential English-language writers; expansion queue)
- `_template-en.md` — the standard template with filling instructions
- `<author-slug>.md` — individual dossiers (e.g. `hemingway.md`)

## Usage

1. **Look up**: `ls authors/en/`, then read the dossier. If missing, check `_roster-en.md` and tell the user the dossier isn't built yet (the first batch is quality-first).
2. **Imitation exercises**: use the dossier's exercise section to generate 3 short original pieces, then self-check against the failure modes.
3. **Technique rewrite**: given a passage + one named technique, rewrite using the dossier's rules and explain what changed and why.
4. **New dossiers** (only on explicit user request): follow `_template-en.md`, obey the tier discipline below, save to `authors/en/<slug>.md`, and mark the roster.

## Close Reading Workflow (the "reading" input)

Given a passage worth learning from (user-supplied or recommended), dissect it into reusable techniques and file the findings. Five steps:

1. **Select a passage**: 100–500 words; pick dialogue, plain description, or a turning point — not summarizing passages.
2. **Read through and mark**: read the whole passage first, then circle the sentences that make you pause. A pause is a dissection point — you don't need a reason yet.
3. **Dissect each point**: answer three questions — **who is writing** (point of view and narrative distance), **what is being written** (which information is kept or dropped), **how it is written** (sentence length, word freshness, pacing, imagery, omission, punctuation).
4. **Classify against the atlas**: map each point to one of the 16 techniques in diaolong-style-atlas; if nothing fits, mark it as a "new technique candidate" and describe it.
5. **File it**: output the close-reading card below. If the author already has a dossier, merge the card into the matching technique entry; otherwise keep it as material for a future dossier.

Close-reading card template:

```text
Source: (author · work · location)
Original line: 〔place the target sentence here〕(apply the copyright tiers to any quotation)
Technique:
Dissection: (2–4 sentences: what it does, where the effect comes from)
Transferable use: (1 sentence: when you could use it)
```

Discipline:

- 3–5 dissection points per close read; more gets shallow.
- Quotations follow the copyright tiers above (A-tier allows short quotes; B/C tiers paraphrase only, no original text).
- Dissections explain *where the effect comes from* — never write empty praise like "it's well written."

## Three-Step Practice (dissect → imitate → one training point per round)

- **Step 1 — Dissective reading**: run the Close Reading Workflow above on one model passage; produce 3–5 cards.
- **Step 2 — Imitate**: pick only 1 of those techniques for an imitation exercise (format per the dossier's exercise section); don't imitate all of them at once.
- **Step 3 — One training point per chapter/round**: practice one point at a time. After the exercise, hand it to diaolong-critique's practice-review mode for feedback, and let its "next training point" decide the next round; repeat review → rewrite until the gap narrows.
- The three steps form a loop, not a one-time process; the same passage supports multiple rounds of dissection, each focusing on a different technique.

## Copyright tier discipline (mandatory)

Classify the author before quoting anything:

| Tier | Test | Allowed |
|------|------|---------|
| A · Public domain | Work published before 1928 (US) / author long deceased | Short original quotations (1–2 sentences, ≤3 per dossier) |
| B · Deceased, protected | Author deceased but works still protected | Technique analysis only; minimal commentarial quotation |
| C · Living | Author alive | Original analysis only; **no quotations**; all examples self-written |

Execution rules:

- Every quotation notes its source and tier determination.
- When in doubt, apply the stricter tier (unsure about public domain → treat as B; unsure about living → treat as C).
- "Imitate X's voice" requests get converted into "dissect X's techniques": deliver the technique list and original exercises, not identifiable pastiche.
- Prefer self-written examples in dossiers; A-tier quotations are capped at 3 per dossier.

## Dossier structure (see _template-en.md)

1. Header: name, dates, tier, major works, awards
2. One-line positioning
3. Techniques 1–5: name / how it works / example / when to use
4. Imitation exercises (3)
5. Common failure modes
6. Copyright note (tier determination + quoting discipline)

## Discipline

- One or two techniques at a time — cramming every feature of a writer into one passage produces cosplay, not learning.
- Every rewrite ends with a check against diaolong-style-atlas self-check lists.
- Dossiers are living documents: user-approved insights (e.g. where a technique fails) get written back with a note.
