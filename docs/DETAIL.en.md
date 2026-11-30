# Diaolong · Literary Craft

> Help AI write like literature, not like AI.

Diaolong (dsh-diaolong) is a set of **literary-craft skills** for DeepSeek Harness. It does not teach AI to "imitate a famous author's voice." Instead, it breaks the time-tested **technical legacies** of literature into actionable writing rules: why this passage uses baimiao, why that sentence stays silent, how images form systems, where rhythm tightens and where it releases. The AI learns *why it is written this way* — and what it produces remains its own writing.

## Why dissect technique instead of imitating style

- **Voice imitation carries copyright risk**: pastiching another writer's protected expression only yields a counterfeit; dissecting technique is criticism, study, and learning, protected as fair use.
- **Imitation only copies the surface**: short sentences, ellipses, and stream-of-consciousness fragments are symptoms. What actually makes prose stand is narrative distance, information gaps, and the structure behind imagery.
- **Dissection is reusable by AI**: a technique is a checkable, executable rule that can enter the writing workflow and review checklist directly.

## Skill list

### 1. diaolong-style-atlas · The Style Atlas

Definitions, tell-tale features, use cases, and self-check lists for sixteen core craft techniques: baimiao, synaesthesia, image systems, iceberg omission, narrative distance, stream of consciousness, rhythm, irony, metaphor & metaphor systems, free indirect discourse, point of view & focalization, dialogue & subtext, significant detail, montage & juxtaposition, sound & euphony, and parallelism & repetition — plus combination rules (e.g. "baimiao × iceberg"). Pick a tool from the atlas when stuck; check against the lists when revising.

### 2. diaolong-style-profiles · Popular Style Profiles

Twenty-six mainstream writing styles as ready-made "style packages" (portrait + features + signature lines + use cases + pitfalls + compatible techniques):

wenyi literary-illness ("Zhang Jiajia-style" Jiangnan prose), student naivete, gufeng classical, webnovel power-fantasy, sweet romance, cold suspense, rustic idyll (Shen Congwen / Wang Zengqi school), prose-poetic, light-novel translationese, melancholy net-native, Beijing colloquial, Hong Kong urban, Wang Xiaobo-esque rational absurdism, wuxia jianghu (Jin Yong / Gu Long school), xuanhuan-xianxia cultivation, urban healing (midnight-diner style), Republican Shanghai (Eileen Chang-esque), cyberpunk, historical power-struggle, officialese (solemn, standardized official style), hard sci-fi, western epic fantasy, folk horror, tragic romance, workplace intrigue, military grit.

Division of labor with the atlas: profiles set the tone (one primary style at a time, at most one primary + one auxiliary), the atlas handles execution. Profiles describe style archetypes only and copy no specific work.

### 3. diaolong-author-studies · Author Technique Dossiers (Chinese)

Technique dossiers for **Mao Dun Literature Prize, Nobel Prize laureates, and other influential writers**. Each dossier contains: author positioning, three to five learnable techniques, examples cited under copyright tiers, executable imitation exercises for AI, and common failure modes.

- Shipping dossiers: Lu Xun (Tier A public domain), Lu Yao, Chen Zhongshi and Qian Zhongshu (Tier B deceased, protected), Mo Yan, A Lai, Wang Anyi and Zhang Wei (Tier C living — original analysis only).
- `authors/zh/_roster.md` lists every Mao Dun Literature Prize winner (editions 1–11) with their winning works, as the expansion list for future dossiers.

**Copyright tier discipline** (enforced while writing and quoting):

- **Tier A · Public domain**: short original quotations allowed (e.g. Lu Xun).
- **Tier B · Deceased, still in protection**: technique analysis only, plus minimal commentarial quotation (no longer than necessary).
- **Tier C · Living authors**: original technique analysis only, **no quotations**; all imitation examples are self-written.

### 4. diaolong-author-studies-en · Author Technique Dossiers (English)

The world-literature branch (dossiers written in English), under the same tier discipline: non-English authors enter via translation, so quotations default to zero. Current dossiers: Hemingway (quotations limited to pre-1928 public-domain works only), John Williams, Chekhov, Flaubert, Faulkner, Woolf, García Márquez, Asturias, Borges, Kafka, Camus, Murakami, Higashino, Kawabata and Calvino (all the rest zero-quotation).

### 5. diaolong-critique · Literary Critique

A seven-layer review (language, rhythm, characterization, logic, foreshadowing, spoilers, style) for finished AI text, plus **Chinese and English AI-flavor word lists** with replacements: trimming adverb abuse, empty metaphors, overused "仿佛" ("as if"), parallel-structure overload, idiom stacking, and other machine-sounding habits. Output is a P0/P1/P2-severity issue list with concrete fixes. **When reviewing a novel it connects to Cuigengji first** (cuigengji_* tools): after loading character cards, the foreshadowing ledger, and settings, the characterization layer checks voice/knowledge/behavior/relations against the cards, the foreshadowing layer checks the ledger for unregistered plants and broken threads, and the spoiler layer checks the outline for premature reveals; layers that cannot be verified are marked "not checked" in a dedicated table instead of silently running generic.

### 6. diaolong-gongwen · Officialese / Official-Document Zone

Converts plain speech and work notes into proper officialese, for government clerks, corporate materials writers, and civil-service exam candidates. Core content: a quick reference for 11 common document types (notice / request for instructions / report / official reply / official letter / meeting minutes / circular / decision / speech / work summary / information bulletin), a plain-speech-to-officialese conversion table, 60+ high-frequency terms and stock sentence patterns, register discipline (solemn / accurate / plain / concise / standardized), and the **truth red lines** (no fabricated data or cases; laws and policies must be verified before citing; AI drafts need human review before use).

"Truthfully reflecting the facts" is the first principle: however polished the wording, a draft with distorted facts is worthless. Layout and GB/T 9704-2012 format checking are out of scope for Diaolong; the skill points to linhut/gongwen-skill and hehecat/gongwen (both MIT, with credit and a note on complementarity).

## Tools: diaolong_lint · Prose Health Check & diaolong_convert · One-click Rewriting

### diaolong_lint

An automatic surface-level prose check for a passage (language-agnostic; zh/en/auto detection):

- **Stats**: character count, paragraphs, sentences, mean sentence length and deviation, longest sentence, oversized paragraphs.
- **Density**: adverbs / exclamation marks / ellipses / "的" (Chinese) per thousand characters.
- **AI flavor**: frequency ranking of hits against built-in Chinese/English AI-flavor phrase lists (~150 phrases).
- **Sentence patterns**: runs of 3+ consecutive sentences with identical openings (parallel constructions), sentence-initial pronoun repetition ratio.
- **Report**: a P1 (must-fix) / P2 (should-fix) issue list, each with a fix suggestion; rendered as a Markdown health report.

Clear division of labor with diaolong-critique: lint checks surface metrics only (fast, automatic, zero cost); critique examines narrative and character (slow, layer by layer). Use both: run lint first to clear the surface, then critique for a deep review.

### diaolong_convert

One-click rewriting of a passage toward a chosen target; when the AI calls it, any target may be picked:

- Parameters: `mode` (style / technique / gongwen), `target` (a dossier name such as "王小波式", "白描", or "请示"; style mode also accepts `auto` for smart style matching), and `text` (the passage to rewrite).
- Implementation: reads the matching section from `~/.dsh/skills/diaolong-*/SKILL.md` (style / technique / document-type sections), uses it as system context, and rewrites with the default model; `gongwen` mode additionally injects the truth red lines.
- **Smart matching (`target=auto`, style mode only)**: first judges the text in three steps (nature / audience / mood) per the style-selection guide, picks a primary style (optionally one complementary auxiliary), then rewrites with the primary style's full dossier; the first line of the result is tagged 「〔选型〕主：X｜辅：Y」. The host path runs it as two passes (selection, then rewrite — higher quality); the tool path returns the selection guide plus a 27-style digest for the calling AI to use.
- The tool path returns a structured guide (no double billing) and the calling AI performs the rewrite itself; the UI panel's one-click path goes through the host remote service `diaolong.convert` — the same dossiers and algorithm.

## UI panel

After installation a "Diaolong" panel appears in the Web GUI sidebar, with five tabs:

- **Prose checkup**: paste text (20k chars max; zh/en/auto), one click → a report with stat cards, density bars (yellow/red above thresholds), AI-flavor chips, and a P1/P2 issue list; copy the Markdown report or copy a "rewrite prompt" to bring into a chat and have the AI rewrite accordingly.
- **Style profiles / Technique atlas**: type text once at the top, then click any style card (27) or technique card (16) for an instant in-panel rewrite; the Style profiles tab also has an **Auto-match card** at the top — with no style in mind, the AI first picks the best-fitting style, then rewrites; on older hosts without the remote service the UI falls back to copying a rewrite prompt.
- **Author dossiers**: 64 author cards (28 Chinese masters / 36 world literature), each with a one-line position and signature techniques; type text, click a card, and the panel rewrites with that author's techniques (dossiers dissect learnable craft only, never reproducing protected expression).
- **Officialese**: 11 document-type cards (notice / request / report / reply / letter / minutes / circular / decision / speech / work summary / brief report, each with a one-line use case) + one-click conversion + a truth-red-lines notice.

In-chat `diaolong_lint` tool calls render as a rich report card (issue summary + copy report).

Panel and tool **share the same analysis algorithm**: `client.js` is generated by `build-client.mjs` from `ui-template.js`, which inlines the `prose_lint.js` algorithm at build time. To change the algorithm, edit `prose_lint.js` and run `node build-client.mjs` — the two surfaces can never drift apart.

## Design principles

- **Complements existing plugins**: Cuigengji handles the novel workspace, Maoying the web-novel methodology; Diaolong owns exactly one layer — prose and literariness.
- **Zero copyright risk**: the three-tier discipline is built into the skills themselves; classify before quoting.
- **Skills are the plugin**: install and use, no panel to open; the panel is just an extra entrance.

## Usage examples

1. Tell the agent: "Rewrite this passage with the Diaolong style atlas — baimiao × iceberg, cut half the adjectives."
2. Tell the agent: "Write a farewell scene in the wenyi literary-illness style, avoiding its pitfalls."
3. Tell the agent: "Run three imitation exercises following Lu Xun's 'baimiao' dossier, then check failure modes against the Mo Yan dossier."
4. Tell the agent: "Critique chapter 3 with Diaolong, focusing on AI flavor and rhythm."
5. Tell the agent: "Rewrite this work note as a proper request-for-instructions document, minding the truth red lines."
6. Tell the agent: "Run diaolong_lint on this passage."
7. Tell the agent: "Use diaolong_convert to rewrite this in Wang Xiaobo-esque style" or "… with mode=technique, target=baimiao."
6. Tell the agent: "Run diaolong_lint on this passage."

## Collection roadmap

The first batch is **quality-first**: a dossier that thoroughly explains three to five techniques beats a list of a hundred names. Shipping dossiers now number 49 (28 Chinese, 21 English). Later batches follow the `_roster.md` list, prioritizing the remaining Mao Dun Prize editions and Nobel laureates writing in Chinese.

## License & contribution

MIT License. PRs welcome: read the relevant `_template` before adding a dossier, and follow the copyright tier discipline strictly; quotations must note the source and the tier determination.
