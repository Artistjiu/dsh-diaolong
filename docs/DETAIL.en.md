# Diaolong · Literary Craft

> Help AI write like literature, not like AI.

Diaolong (dsh-diaolong) is a set of **literary-craft skills** for DeepSeek Harness. It does not teach AI to "imitate a famous author's voice." Instead, it breaks the time-tested **technical legacies** of literature into actionable writing rules: why this passage uses baimiao, why that sentence stays silent, how images form systems, where rhythm tightens and where it releases. The AI learns *why it is written this way* — and what it produces remains its own writing.

## Why dissect technique instead of imitating style

- **Voice imitation carries copyright risk**: pastiching another writer's protected expression only yields a counterfeit; dissecting technique is criticism, study, and learning, protected as fair use.
- **Imitation only copies the surface**: short sentences, ellipses, and stream-of-consciousness fragments are symptoms. What actually makes prose stand is narrative distance, information gaps, and the structure behind imagery.
- **Dissection is reusable by AI**: a technique is a checkable, executable rule that can enter the writing workflow and review checklist directly.

## Skill list

### 1. diaolong-style-atlas · The Style Atlas

Definitions, tell-tale features, use cases, and self-check lists for eight core craft techniques: baimiao, synaesthesia, image systems, iceberg omission, narrative distance, stream of consciousness, rhythm, and irony — plus combination rules (e.g. "baimiao × iceberg"). Pick a tool from the atlas when stuck; check against the lists when revising.

### 2. diaolong-author-studies · Author Technique Dossiers (Chinese)

Technique dossiers for **Mao Dun Literature Prize, Nobel Prize laureates, and other influential writers**. Each dossier contains: author positioning, three to five learnable techniques, examples cited under copyright tiers, executable imitation exercises for AI, and common failure modes.

- First-batch dossiers ship with the package: Lu Xun (public domain), Mo Yan (living author — original analysis only).
- `authors/zh/_roster.md` lists every Mao Dun Literature Prize winner (editions 1–11) with their winning works, as the expansion list for future dossiers.

**Copyright tier discipline** (enforced while writing and quoting):

- **Tier A · Public domain**: short original quotations allowed (e.g. Lu Xun).
- **Tier B · Deceased, still in protection**: technique analysis only, plus minimal commentarial quotation (no longer than necessary).
- **Tier C · Living authors**: original technique analysis only, **no quotations**; all imitation examples are self-written.

### 3. diaolong-author-studies-en · Author Technique Dossiers (English)

The English branch, under the same tier discipline. First-batch dossier: Hemingway (quotations limited to pre-1928 public-domain works only).

### 4. diaolong-critique · Literary Critique

A seven-layer review (language, rhythm, characterization, logic, foreshadowing, spoilers, style) for finished AI text, plus **Chinese and English AI-flavor word lists** with replacements: trimming adverb abuse, empty metaphors, overused "仿佛" ("as if"), parallel-structure overload, idiom stacking, and other machine-sounding habits. Output is a P0/P1/P2-severity issue list with concrete fixes.

## Design principles

- **Complements existing plugins**: Cuigengji handles the novel workspace, Maoying the web-novel methodology; Diaolong owns exactly one layer — prose and literariness.
- **Zero copyright risk**: the three-tier discipline is built into the skills themselves; classify before quoting.
- **Skills are the plugin**: install and use, no panel to open. A future release adds the `prose_lint` prose-health tool (adverb density, AI-flavor frequency, etc.).

## Usage examples

1. Tell the agent: "Rewrite this passage with the Diaolong style atlas — baimiao × iceberg, cut half the adjectives."
2. Tell the agent: "Run three imitation exercises following Lu Xun's 'baimiao' dossier, then check failure modes against the Mo Yan dossier."
3. Tell the agent: "Critique chapter 3 with Diaolong, focusing on AI flavor and rhythm."

## Collection roadmap

The first batch is **quality-first**: a dossier that thoroughly explains three to five techniques beats a list of a hundred names. Later batches follow the `_roster.md` list, prioritizing Mao Dun Prize editions 1–5 and Nobel laureates writing in Chinese.

## License & contribution

MIT License. PRs welcome: read the relevant `_template` before adding a dossier, and follow the copyright tier discipline strictly; quotations must note the source and the tier determination.
