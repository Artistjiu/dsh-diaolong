# Diaolong · Literary Craft (dsh-diaolong)

> Help AI write like literature, not like AI.

[中文](./README.md) · [Plugin details](./docs/DETAIL.en.md) · [License](./LICENSE)

Diaolong is a **literary-craft skill pack** for [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness). It does not teach AI to "imitate a famous author's voice." It breaks the time-tested technical legacies of literature into actionable writing rules: how baimiao works, how the iceberg omits, how images accumulate, where rhythm tightens and where it releases.

The name comes from *Wenxin Diaolong* (《文心雕龙》), the classic of Chinese literary craft — "diaolong" means carving the mind of literature.

## Why dissect technique instead of imitating style

- **Voice imitation carries copyright risk**: pastiching protected expression only yields a counterfeit; dissecting technique is criticism, study, and learning.
- **Imitation only copies the surface**: short sentences and ellipses are symptoms; what actually holds prose up is narrative distance, information gaps, and image structure.
- **Dissection is reusable by AI**: a technique is a checkable, executable rule that enters the writing workflow and review checklist directly.

## Skills and tools

| Skill | What it does |
|-------|--------------|
| `diaolong-style-atlas` | The style atlas: baimiao / synaesthesia / image systems / iceberg omission / narrative distance / stream of consciousness / rhythm / irony / metaphor & metaphor systems / free indirect discourse / point of view & focalization / dialogue & subtext / significant detail / montage & juxtaposition / sound & euphony / parallelism & repetition — each with definition, tell-tale features, use cases, self-check lists, and combination rules |
| `diaolong-style-profiles` | Popular style profiles: 27 mainstream writing styles (wenyi literary-illness / student naivete / gufeng classical / webnovel power-fantasy / sweet romance / cold suspense / rustic idyll / prose-poetic / light-novel translationese / melancholy net-native / Beijing colloquial / Hong Kong urban / Wang Xiaobo-esque rational absurdism / wuxia jianghu martial world / xuanhuan-xianxia cultivation / urban healing / Republican-era Shanghai / cyberpunk / historical power-struggle / officialese / hard sci-fi / western epic fantasy / folk horror / tragic romance / workplace intrigue / military grit / restrained realist baimiao) with portraits, signature lines, use cases, and pitfalls, plus a smart style-matching guide |
| `diaolong-author-studies` | Chinese author technique dossiers: Mao Dun Prize & Nobel laureates and influential writers, with imitation exercises and common failure modes |
| `diaolong-author-studies-en` | World literature technique dossiers (written in English, worldwide writers, zero-quotation via translation) |
| `diaolong-critique` | Literary critique: a seven-layer review plus Chinese/English AI-flavor word lists, output as a P0/P1/P2 issue report; when reviewing a novel it first connects to Cuigengji (cuigengji_* tools) to load character cards, the foreshadowing ledger, and settings, so the character / foreshadowing / spoiler layers are checked against the book instead of running generic |
| `diaolong-gongwen` | Officialese / official-document zone: document-type quick reference, plain-speech-to-officialese conversion, high-frequency terminology, stock sentence patterns and register discipline, with a built-in "truth red lines" section — truthfully reflecting the facts is the first principle; AI drafts need human review |

| Tool | What it does |
|------|--------------|
| `diaolong_lint` | Prose health check: sentence/paragraph stats, adverb density, exclamation/ellipsis counts, AI-flavor hits, parallel constructions — with a P1/P2 issue list and fix suggestions |
| `diaolong_convert` | One-click rewriting: reads the atlas / style-profile / officialese / 49 author dossiers and rewrites text in the chosen style, technique, document type, or author voice; style mode target `auto` picks the best style first; `fusion` mode lets the AI judge style × technique × author (Chinese or world literature, any language) and output its plan before rewriting |

### UI panel

A "Diaolong" panel appears in the Web GUI sidebar, sharing the exact same analysis algorithm as the tool:

- **Prose checkup**: paste text → instant report (stat cards, density bars, AI-flavor hits, P1/P2 issue list); copy the report or take it into a chat for rewriting.
- **Style profiles**: 27 style cards plus an **Auto-match card** (no style in mind — the AI judges nature / audience / mood, picks the best style, then rewrites); type text once, then click a card for an instant in-panel rewrite.
- **Technique atlas**: 16 technique quick-reference cards, same one-click rewriting.
- **Author dossiers**: 64 author cards (28 Chinese masters + 36 world literature), one click to rewrite with that author's techniques.
- **Officialese**: 11 document-type cards with one-click conversion + a truth-red-lines notice.
- One-click rewriting goes through the host remote service `diaolong.convert` (the same dossiers and algorithm as the `diaolong_convert` tool); on older hosts without that service the UI falls back to copying a prompt.
- In-chat `diaolong_lint` tool calls render as a rich report card.

The client UI is generated by `ui-template.js` + `build-client.mjs`: running `node build-client.mjs` produces `client.js`, which inlines the `prose_lint.js` analysis logic into the UI — one algorithm, two surfaces, never out of sync.

## Complete Writing Workflow

1. **Set the tone** — `diaolong-style-profiles`: pick a style with the selection guide; no preference → `auto` smart style-matching (`diaolong_convert` target `auto`, or the panel's Auto-match card); fuse everything → `fusion` mode (style × technique × author, any language).
2. **Pick techniques** — `diaolong-style-atlas`: match techniques to symptoms; draw from the 16 techniques, 1–2 at a time.
3. **Write** — draft or imitate; rewrite via `diaolong_convert`, or the panel's one-click cards.
4. **Critique** — `diaolong-critique`: the seven-layer review; for novels, connect Cuigengji (cuigengji_* tools) first to check character cards, the foreshadowing ledger, and settings.
5. **Practice** — `diaolong-author-studies` (English texts: `diaolong-author-studies-en`): close reading + three-step practice + practice review — a review-and-rewrite loop.

For official documents, go through `diaolong-gongwen` (document-type reference → plain-speech conversion → register and truth-red-line self-checks).

The five stages work standalone; strung together they form a complete literary-craft training loop.

## Copyright tier discipline

Every dossier obeys a three-tier discipline built into the skills themselves:

- **Tier A · Public domain**: short original quotations allowed (e.g. Lu Xun).
- **Tier B · Deceased, protected**: technique analysis only, plus minimal commentarial quotation.
- **Tier C · Living authors**: original technique analysis only, no quotations; all examples self-written.

Classify before quoting; when in doubt, apply the stricter tier.

## Install

Install as a DSH plugin:

```bash
# from npm
npm install dsh-diaolong
```

Or search "Diaolong" in the DSH plugin market / Discover tab.

After installation, six `diaolong-*` skills appear in the agent's skill catalog and the `diaolong_lint` and `diaolong_convert` tools become available — just talk to the agent:

- "Rewrite this passage with the Diaolong style atlas: baimiao × iceberg, cut half the adjectives."
- "Write a farewell scene in the wenyi literary-illness style, avoiding its pitfalls."
- "Run three imitation exercises following the Lu Xun dossier, then check failure modes against the Mo Yan dossier."
- "Critique this chapter with Diaolong, focusing on AI flavor and rhythm."
- "Rewrite this work note as a proper request-for-instructions document, minding the truth red lines."
- "Run diaolong_lint on this passage."
- "Use diaolong_convert to rewrite this in Wang Xiaobo-esque style."
- "Use diaolong_convert with mode=technique, target=baimiao."

## Collection roadmap

The first batch is **quality-first**: shipping dossiers are Lu Xun and Xiao Hong (Tier A), Lu Yao, Chen Zhongshi, Qian Zhongshu, Shi Tiesheng, Shen Congwen, Wang Zengqi, Zhang Ailing and Zhang Zao (Tier B), Mo Yan, A Lai, Wang Anyi, Zhang Wei, Jia Pingwa, Chi Zijian, Liu Zhenyun, Su Tong, Wang Meng, Liang Xiaosheng, Liu Xinwu, Yu Hua, Ge Fei, Li Er, Xu Zechen, Jin Yucheng, Liu Liangcheng and Bi Feiyu (Tier C), plus Hemingway (quotations limited to pre-1928 public-domain works), John Williams, Chekhov, Flaubert, Faulkner, Woolf, García Márquez, Asturias, Borges, Kafka, Camus, Murakami, Higashino, Kawabata, Calvino, Tolstoy, Dostoevsky, Proust, Thomas Mann, Toni Morrison, Alice Munro, Victor Hugo, Shakespeare, Dickens, Tagore, Mark Twain, O. Henry, Maupassant, Goethe, Zweig, Pushkin, Beckett, Jane Austen, Cervantes, Balzac and Poe (world-literature branch, dossiers in English, zero quotation or public-domain short example) — 64 dossiers in all. A five-category booklist index `authors/zh/_booklist.md` maps 40+ handpicked books to their learnable points for self-study. `authors/zh/_roster.md` lists every Mao Dun Literature Prize winner (editions 1–11) with their winning works as the expansion queue; later batches add other awards and influential writers.

## Roadmap

- [x] v0.1 complete plugin skeleton + first-batch skills and dossiers
- [x] `diaolong_lint` prose-health tool (adverb density, AI-flavor frequency, rhythm metrics)
- [x] Popular style profiles skill (27 styles, incl. wenyi literary-illness, student naivete, Wang Xiaobo-esque, and restrained realist baimiao)
- [x] Officialese skill `diaolong-gongwen` (document-type reference, plain-speech conversion, truth red lines)
- [x] Diaolong UI panel (checkup / style profiles / technique atlas / author dossiers / officialese tabs + tool report card)
- [ ] Dossier expansion batches (remaining Mao Dun Prize editions, then Nobel laureates writing in Chinese)

## Contributing

PRs welcome. Before adding an author dossier, read the relevant `_template` and follow the copyright tier discipline strictly; quotations must note the source and the tier determination. Discussions go in Issues.

## License

[MIT](./LICENSE) © 2025 dsh-diaolong contributors
