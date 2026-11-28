// dsh-diaolong — 雕龙 · 文学素养插件（DSH 入口）
//
// 启动时做两件事：
// 1. 把包内 skills/diaolong-* 幂等落盘到 <dshHome>/skills/<name>/（见 skills_install.js）；
// 2. 注册 diaolong_lint 文笔体检工具（ctx.tools，DSH 工具协议）。
//
// 本文件是唯一 import @deepseek-ai/dsh-tools 的模块：该 peer 依赖只在 DSH
// 运行时由 DSH 的补丁解析器提供（参考 dsh-free-search 的静态导入写法），
// 本地单测请用 skills_install.js / prose_lint.js 这两个零依赖模块。

import { defineTool } from '@deepseek-ai/dsh-tools'
import { analyzeProse } from './prose_lint.js'
import { installSkills, resolveDshHome, installAllSkills } from './skills_install.js'

export { installSkills, resolveDshHome, installAllSkills }

const LINT_PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  properties: {
    text: {
      type: 'string',
      description: '待体检的正文段落；≥500 字时统计指标才可靠',
    },
    lang: {
      type: 'string',
      enum: ['zh', 'en', 'auto'],
      description: '文本语言；zh/en 强制指定，auto 自动识别（默认）',
    },
  },
  required: ['text'],
}

const LINT_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    lang: { type: 'string', enum: ['zh', 'en'] },
    stats: {
      type: 'object',
      additionalProperties: false,
      properties: {
        charCount: { type: 'number' },
        paragraphCount: { type: 'number' },
        sentenceCount: { type: 'number' },
        avgSentenceLen: { type: 'number' },
        sentenceLenStdDev: { type: 'number' },
        longestSentenceLen: { type: 'number' },
        longestParagraphChars: { type: 'number' },
        longParagraphCount: { type: 'number' },
      },
      required: [
        'charCount',
        'paragraphCount',
        'sentenceCount',
        'avgSentenceLen',
        'sentenceLenStdDev',
        'longestSentenceLen',
        'longestParagraphChars',
        'longParagraphCount',
      ],
    },
    density: {
      type: 'object',
      additionalProperties: false,
      properties: {
        adverbPerThousand: { type: 'number' },
        exclamationPerThousand: { type: 'number' },
        ellipsisPerThousand: { type: 'number' },
        dePerThousand: { type: 'number' },
        zhePerThousand: { type: 'number' },
      },
      required: [
        'adverbPerThousand',
        'exclamationPerThousand',
        'ellipsisPerThousand',
        'dePerThousand',
        'zhePerThousand',
      ],
    },
    aiFlavor: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          phrase: { type: 'string' },
          count: { type: 'number' },
        },
        required: ['phrase', 'count'],
      },
    },
    parallelRuns: { type: 'number' },
    pronounStarts: {
      type: 'object',
      additionalProperties: false,
      properties: {
        top: { type: 'string' },
        ratio: { type: 'number' },
      },
      required: ['top', 'ratio'],
    },
    issues: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          severity: { type: 'string', enum: ['P1', 'P2'] },
          rule: { type: 'string' },
          detail: { type: 'string' },
          suggestion: { type: 'string' },
        },
        required: ['severity', 'rule', 'detail', 'suggestion'],
      },
    },
    summary: { type: 'string' },
  },
  required: [
    'lang',
    'stats',
    'density',
    'aiFlavor',
    'parallelRuns',
    'pronounStarts',
    'issues',
    'summary',
  ],
}

/** 把体检结果渲染成 Markdown 报告（ContentBlock[] 契约）。 */
function renderLintReport(args, value) {
  if (!value || typeof value !== 'object') {
    return [{ type: 'text', text: '体检没有产出结果。' }]
  }
  const { lang, stats, density, aiFlavor, parallelRuns, pronounStarts, issues, summary } = value
  const lines = [`# 雕龙文笔体检（${lang === 'zh' ? '中文' : '英文'}）`, '', summary, '', '## 统计']
  lines.push(`- 正文 ${stats.charCount} 字 / ${stats.paragraphCount} 段 / ${stats.sentenceCount} 句`)
  lines.push(
    `- 平均句长 ${stats.avgSentenceLen} 字（标准差 ${stats.sentenceLenStdDev}，最长 ${stats.longestSentenceLen} 字）`,
  )
  lines.push(
    `- 密度：副词 ${density.adverbPerThousand}/千字 · 感叹号 ${density.exclamationPerThousand}/千字 · 省略号 ${density.ellipsisPerThousand}/千字`,
  )
  if (lang === 'zh') {
    lines.push(`- 「的」 ${density.dePerThousand}/千字 · 「着」 ${density.zhePerThousand}/千字`)
  }
  if (aiFlavor.length > 0) {
    const total = aiFlavor.reduce((n, x) => n + x.count, 0)
    const top = aiFlavor
      .slice(0, 6)
      .map((x) => `「${x.phrase}」×${x.count}`)
      .join('、')
    lines.push(`- AI 腔词命中 ${total} 次：${top}`)
  }
  if (parallelRuns > 0) lines.push(`- 排比/同构句式 ${parallelRuns} 处`)
  if (pronounStarts.ratio > 0) {
    lines.push(
      `- 主语开头重复：${Math.round(pronounStarts.ratio * 100)}% 的句子以「${pronounStarts.top}」开头`,
    )
  }
  lines.push('', '## 问题清单')
  if (issues.length === 0) {
    lines.push('表面指标干净，未检出 P1/P2 问题。')
  } else {
    for (const issue of issues) {
      lines.push(`- **[${issue.severity}] ${issue.rule}**：${issue.detail}`)
      lines.push(`  - 建议：${issue.suggestion}`)
    }
  }
  lines.push('', '> 本工具只查表面指标；逻辑、叙事与人设请配合 diaolong-critique 七层审校。')
  return [{ type: 'text', text: lines.join('\n') }]
}

/** DSH 插件入口：安装技能 + 注册 diaolong_lint 工具，任何失败都不影响插件本身。 */
export function apply(ctx = {}) {
  const logger = ctx?.logger ?? console
  try {
    const home = resolveDshHome()
    const copied = installAllSkills(home, { logger })
    if (copied.length > 0) {
      logger.info?.(`diaolong: 技能已更新：${copied.join(', ')}`)
    }
  } catch (err) {
    logger.warn?.(
      `diaolong: 技能落盘失败（已跳过，不影响插件本身）: ${err?.message ?? err}`,
    )
  }

  try {
    ctx?.inject?.(
      ['tools'],
      (sctx) => {
        sctx.tools.register(
          defineTool({
            name: 'diaolong_lint',
            description:
              '雕龙文笔体检：统计句长/段落/副词密度/感叹号/省略号/AI 腔词与排比句式，输出 P1/P2 分级问题清单与修改建议。只查表面文笔指标，不查逻辑与叙事。',
            parameters: LINT_PARAMETERS,
            output: { schema: LINT_OUTPUT_SCHEMA, render: renderLintReport },
            async execute(args) {
              const text = typeof args?.text === 'string' ? args.text : ''
              const lang = args?.lang === 'zh' || args?.lang === 'en' ? args.lang : 'auto'
              return analyzeProse(text, { lang })
            },
          }),
        )
      },
    )
  } catch (err) {
    logger.warn?.(
      `diaolong: diaolong_lint 工具注册失败（已跳过，技能不受影响）: ${err?.message ?? err}`,
    )
  }
}
