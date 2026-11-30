// dsh-diaolong — 雕龙 · 文学素养插件（DSH 入口）
//
// 启动时做三件事：
// 1. 把包内 skills/diaolong-* 幂等落盘到 <dshHome>/skills/<name>/（见 skills_install.js）；
// 2. 注册工具：diaolong_lint 文笔体检、diaolong_convert 风格/技法/公文档案调用；
// 3. 注册宿主远程服务 DiaolongService（namespace: diaolong）——面板「一键直用」
//    通过它调用默认模型完成改写；Agent 工具 diaolong_convert 则返回档案与指令，
//    由调用它的 AI 自己完成改写（Agent 本身就是 LLM，不重复计费）。
//
// 本文件 import @deepseek-ai/dsh-tools 与 @deepseek-ai/dsh-typert-protocol：
// 这两个 peer 依赖只在 DSH 运行时由 DSH 的补丁解析器提供（参考 dsh-free-search
// 的静态导入写法），本地单测请用 skills_install.js / prose_lint.js / converter.js
// 这些零依赖模块。

import { defineTool } from '@deepseek-ai/dsh-tools'
import { TypertRemoteService, Remote } from '@deepseek-ai/dsh-typert-protocol'
import { analyzeProse } from './prose_lint.js'
import { installSkills, resolveDshHome, installAllSkills } from './skills_install.js'
import {
  STYLE_NAMES,
  TECHNIQUE_NAMES,
  GONGWEN_NAMES,
  AUTHORS,
  AUTO_TARGET,
  loadSkillSection,
  loadAuthorDossier,
  buildSystemPrompt,
  buildAutoSelectPrompt,
  parseAutoPick,
  convertText,
} from './converter.js'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export { installSkills, resolveDshHome, installAllSkills }

/** 诊断日志：写入 ~/.dsh/logs/dsh-diaolong/diaolong.log（失败不影响插件）。 */
function logLine(message) {
  try {
    const dir = path.join(os.homedir(), '.dsh', 'logs', 'dsh-diaolong')
    fs.mkdirSync(dir, { recursive: true })
    fs.appendFileSync(
      path.join(dir, 'diaolong.log'),
      `[${new Date().toISOString()}] ${message}\n`,
    )
  } catch {
    /* 日志落盘失败不影响插件本身 */
  }
}

logLine('index.js 模块加载完成（dsh-diaolong）')

// ---------------------------------------------------------------------------
// 宿主远程服务 DiaolongService（namespace: diaolong）
// 纯 JS 无法使用 @Remote 装饰器语法；这里用协议公开的 Remote 函数 + 手工
// 装饰器上下文等价注册（与 TypertRemoteService 编译产物走同一条标记路径）。
// ---------------------------------------------------------------------------

const REMOTE_INITIALIZERS = []

function markRemote(methodName) {
  Remote(undefined, {
    name: methodName,
    private: false,
    static: false,
    addInitializer(initializer) {
      REMOTE_INITIALIZERS.push(initializer)
    },
  })
}

markRemote('convert')

class DiaolongService extends TypertRemoteService {
  static inject = ['llm', 'agentDefaultModel']

  constructor(ctx) {
    super(ctx, 'diaolong', { namespace: 'diaolong' })
    for (const initializer of REMOTE_INITIALIZERS) initializer.call(this)
  }

  /**
   * 一键改写：读技能档案 → 调默认模型 → 返回正文。
   * target 为 'auto'（仅 style 模式）时走两段式智能选型：
   * 第一段只选型，第二段用所选主风格的完整档案改写。
   * SRC 网关按参数名映射（signal 必须是最后一个参数）。
   * 返回 {ok:true, text} 或 {ok:false, error}，不向客户端抛错。
   */
  async convert(mode, target, text, lang, signal) {
    try {
      const safeMode = ['style', 'technique', 'gongwen', 'author'].includes(mode) ? mode : 'style'
      const targetText = typeof target === 'string' && target !== '' ? target : ''
      const userText = typeof text === 'string' ? text.trim() : ''
      if (targetText === '') return { ok: false, error: '未指定目标（风格/技法/文种）' }
      if (userText === '') return { ok: false, error: '请先输入要改写的文本' }
      let selection = null
      try {
        selection = await this.ctx.agentDefaultModel.currentSelection()
      } catch {
        selection = null
      }
      const isAuto = safeMode === 'style' && targetText === AUTO_TARGET
      if (isAuto) {
        // 第一段：选型
        const guide = loadSkillSection(resolveDshHome(), 'style', AUTO_TARGET)
        const pick = await convertText(this.ctx.llm, selection, buildAutoSelectPrompt(guide.body), userText, signal)
        if (!pick.ok) {
          logLine(`convert(auto/选型) 失败: ${pick.error}`)
          return pick
        }
        const { primary, auxiliary } = parseAutoPick(pick.text, userText)
        // 第二段：用主风格完整档案改写（辅风格只作一层意象/语气提示）
        const primarySection = loadSkillSection(resolveDshHome(), 'style', primary)
        const system =
          buildSystemPrompt('style', primary, primarySection.body) +
          (auxiliary
            ? `\n【辅风格】${auxiliary}：只借一层意象或语气，不接管结构。`
            : '')
        const result = await convertText(this.ctx.llm, selection, system, userText, signal)
        logLine(`convert(auto → 主:${primary}${auxiliary ? ` 辅:${auxiliary}` : ''}) → ${result.ok ? `ok ${result.text.length} 字` : `失败: ${result.error}`}`)
        if (!result.ok) return result
        return { ok: true, text: `〔选型〕主：${primary}｜辅：${auxiliary ?? '无'}\n${result.text}` }
      }
      const section = safeMode === 'author'
        ? loadAuthorDossier(resolveDshHome(), targetText)
        : loadSkillSection(resolveDshHome(), safeMode, targetText)
      const system = buildSystemPrompt(safeMode, targetText, section.body)
      const result = await convertText(this.ctx.llm, selection, system, userText, signal)
      logLine(`convert(${safeMode}/${targetText}/${lang ?? '-'}) → ${result.ok ? `ok ${result.text.length} 字` : `失败: ${result.error}`}`)
      return result
    } catch (err) {
      const message = err?.message ?? String(err)
      logLine(`convert 异常: ${err?.stack ?? err}`)
      return { ok: false, error: message }
    }
  }
}

// ---------------------------------------------------------------------------
// 工具定义
// ---------------------------------------------------------------------------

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
  lines.push('', '> 本工具只查表面指标；逻辑、叙事与人设请配合 diaolong-critique 七层审校（审小说时它会接催更姬核对人物卡与伏笔台账）。')
  return [{ type: 'text', text: lines.join('\n') }]
}

const CONVERT_PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  properties: {
    mode: {
      type: 'string',
      enum: ['style', 'technique', 'gongwen', 'author'],
      description:
        '选用的档案类别：style=热门文风（27 种），technique=文笔技法（16 种），gongwen=公文文种（11 种），author=名家技法档案（37 位作家，按作家技法改写文本）',
    },
    target: {
      type: 'string',
      description: `档案名称。style 可选：${STYLE_NAMES.join('、')}，或 auto（按文本自动选型：先判断最适合的风格再改写，适合用户没有指定风格时）；technique 可选：${TECHNIQUE_NAMES.join('、')}；gongwen 可选：${GONGWEN_NAMES.join('、')}；author 可选：${AUTHORS.map((a) => a.label).join('、')}（共 ${AUTHORS.length} 位，中文名或英文原名均可）`,
    },
    text: {
      type: 'string',
      description: '待改写的用户文本；省略时使用对话中用户最近提供的文本',
    },
  },
  required: ['mode', 'target'],
}

const CONVERT_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean' },
    mode: { type: 'string' },
    target: { type: 'string' },
    guide: { type: 'string' },
    error: { type: 'string' },
  },
  required: ['ok', 'mode', 'target'],
}

function renderConvertGuide(args, value) {
  if (!value || value.ok !== true) {
    return [{ type: 'text', text: `档案调用失败：${value?.error ?? '未知错误'}` }]
  }
  return [{ type: 'text', text: value.guide }]
}

// ---------------------------------------------------------------------------
// DSH 插件入口
// ---------------------------------------------------------------------------

export function apply(ctx = {}) {
  const logger = ctx?.logger ?? console
  logLine(`apply() 开始执行（logger: ${typeof ctx?.logger === 'object' ? 'ok' : 'fallback'}）`)

  // 1. 技能落盘
  try {
    const home = resolveDshHome()
    const copied = installAllSkills(home, { logger })
    logLine(`apply() 技能落盘完成：home=${home}，本次更新 ${copied.length} 个`)
    if (copied.length > 0) {
      logger.info?.(`diaolong: 技能已更新：${copied.join(', ')}`)
    }
  } catch (err) {
    logLine(`apply() 技能落盘失败: ${err?.stack ?? err}`)
    logger.warn?.(
      `diaolong: 技能落盘失败（已跳过，不影响插件本身）: ${err?.message ?? err}`,
    )
  }

  // 2. 宿主远程服务（面板一键直用走这里）
  try {
    ctx?.plugin?.(DiaolongService)
    logLine('apply() DiaolongService 宿主远程服务注册成功')
  } catch (err) {
    logLine(`apply() DiaolongService 注册失败: ${err?.stack ?? err}`)
    logger.warn?.(
      `diaolong: 宿主远程服务注册失败（面板将降级为复制提示词）: ${err?.message ?? err}`,
    )
  }

  // 3. 工具注册（Agent 调用路径）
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
        logLine('apply() diaolong_lint 工具注册成功')

        sctx.tools.register(
          defineTool({
            name: 'diaolong_convert',
            description:
              '雕龙写作档案调用：按 mode 与 target 取回对应写作档案和改写指令，你（AI）据此完成改写。mode：style=文风（27 种，用户没指定时 target 传 auto 先自动选型）、technique=文笔技法（16 种）、gongwen=公文文种（11 种）、author=名家技法档案（37 位中外作家，按该作家的技法改写文本）。用户要求“用某风格/某技法/某文种/某作家的技法改写”时选择本工具。改写某部小说片段时，先调用催更姬工具（cuigengji_project/cuigengji_memory/cuigengji_plan）加载人物卡、设定与伏笔，把相关约束并入改写要求，避免改写后人物声口与设定漂移。',
            parameters: CONVERT_PARAMETERS,
            output: { schema: CONVERT_OUTPUT_SCHEMA, render: renderConvertGuide },
            async execute(args) {
              const mode = args?.mode ?? 'style'
              const target = args?.target ?? ''
              const text = typeof args?.text === 'string' ? args.text.trim() : ''
              try {
                const section =
                  mode === 'author'
                    ? loadAuthorDossier(resolveDshHome(), target)
                    : loadSkillSection(resolveDshHome(), mode, target)
                const system = buildSystemPrompt(mode, target, section.body)
                const guide = [
                  system,
                  '',
                  '【用户文本】',
                  text === '' ? '（对话中用户最近提供的文本，如无则先向用户索取）' : text,
                ].join('\n')
                logLine(`convert 工具(${mode}/${target}) 档案已返回，${guide.length} 字`)
                return { ok: true, mode, target, guide }
              } catch (err) {
                const message = err?.message ?? String(err)
                logLine(`convert 工具失败: ${message}`)
                return { ok: false, mode, target, error: message }
              }
            },
          }),
        )
        logLine('apply() diaolong_convert 工具注册成功')
      },
    )
  } catch (err) {
    logLine(`apply() 工具注册失败: ${err?.stack ?? err}`)
    logger.warn?.(
      `diaolong: 工具注册失败（已跳过，技能不受影响）: ${err?.message ?? err}`,
    )
  }
}
