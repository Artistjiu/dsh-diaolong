# Diaolong · Literary Craft (dsh-diaolong)

> Help AI write like literature, not like AI.

[中文](./README.md) · [Plugin details](./docs/DETAIL.en.md) · [License](./LICENSE)

Diaolong is a **literary-craft skill pack** for [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness). It does not teach AI to "imitate a famous author's voice." It breaks the time-tested technical legacies of literature into actionable writing rules: how baimiao works, how the iceberg omits, how images accumulate, where rhythm tightens and where it releases.

The name comes from *Wenxin Diaolong* (《文心雕龙》), the classic of Chinese literary craft — "diaolong" means carving the mind of literature.

## Why dissect technique instead of imitating style

- **Voice imitation carries copyright risk**: pastiching protected expression only yields a counterfeit; dissecting technique is criticism, study, and learning.
- **Imitation only copies the surface**: short sentences and ellipses are symptoms; what actually holds prose up is narrative distance, information gaps, and image structure.
- **Dissection is reusable by AI**: a technique is a checkable, executable rule that enters the writing workflow and review checklist directly.

## Skill list

| Skill | What it does |
|-------|--------------|
| `diaolong-style-atlas` | The style atlas: baimiao / synaesthesia / image systems / iceberg omission / narrative distance / stream of consciousness / rhythm / irony — each with definition, tell-tale features, use cases, self-check lists, and combination rules |
| `diaolong-author-studies` | Chinese author technique dossiers: Mao Dun Prize & Nobel laureates and influential writers, with imitation exercises and common failure modes |
| `diaolong-author-studies-en` | English author technique dossiers (same structure, English branch) |
| `diaolong-critique` | Literary critique: a seven-layer review plus Chinese/English AI-flavor word lists, output as a P0/P1/P2 issue report |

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

After installation, four `diaolong-*` skills appear in the agent's skill catalog — just talk to the agent:

- "Rewrite this passage with the Diaolong style atlas: baimiao × iceberg, cut half the adjectives."
- "Run three imitation exercises following the Lu Xun dossier, then check failure modes against the Mo Yan dossier."
- "Critique this chapter with Diaolong, focusing on AI flavor and rhythm."

## Collection roadmap

The first batch is **quality-first**: shipping dossiers are Lu Xun (Tier A), Mo Yan (Tier C), and Hemingway (quotations limited to pre-1928 public-domain works). `authors/zh/_roster.md` lists every Mao Dun Literature Prize winner (editions 1–11) with their winning works as the expansion queue; later batches add other awards and influential writers.

## Roadmap

- [x] v0.1 complete plugin skeleton + first-batch skills and dossiers
- [ ] `prose_lint` prose-health tool (adverb density, AI-flavor frequency, rhythm metrics)
- [ ] Dossier expansion batches (Mao Dun Prize editions 1–5 first, then Nobel laureates writing in Chinese)
- [ ] UI panel (visual prose reports)

## Contributing

PRs welcome. Before adding an author dossier, read the relevant `_template` and follow the copyright tier discipline strictly; quotations must note the source and the tier determination. Discussions go in Issues.

## License

[MIT](./LICENSE) © 2025 dsh-diaolong contributors
