// dsh-diaolong — converter.js
//
// 「一键直用」的宿主侧纯逻辑：从 ~/.dsh/skills/diaolong-*/SKILL.md 按标题提取
// 目标风格/技法/文种段落，拼装改写指令（system 提示）与用户文本。
// 零 DSH 依赖，可独立单测；index.js 的 DiaolongService（宿主远程服务）与
// diaolong_convert 工具共用本模块。
//
// 命名清单与各 SKILL.md 的标题严格对应（客户端 ui-template.js 里的卡片数据
// 也须与这里保持同步；改标题时两处一起改）：
//   style     → skills/diaolong-style-profiles/SKILL.md 的「### N. 名称｜副标题」
//   technique → skills/diaolong-style-atlas/SKILL.md 的「## N. 名称」
//   gongwen   → skills/diaolong-gongwen/SKILL.md「## 文种速查」下的「### 名称」

import fs from 'node:fs'
import path from 'node:path'

export const STYLE_NAMES = [
  '文青病',
  '学生青涩',
  '古风',
  '爽文体',
  '晋江甜宠',
  '悬疑冷峻',
  '乡土淡泊',
  '散文诗化',
  '轻小说翻译腔',
  '网抑云丧系',
  '京味口语',
  '港风',
  '王小波式',
  '武侠江湖',
  '玄幻仙侠',
  '都市治愈',
  '民国风情',
  '赛博朋克',
  '历史权谋',
  '公文体',
]

export const TECHNIQUE_NAMES = [
  '白描',
  '通感',
  '意象系统',
  '冰山留白',
  '叙事距离',
  '意识流',
  '节奏',
  '反讽',
  '比喻与隐喻系统',
  '自由间接引语',
  '视角与聚焦',
  '对话与潜台词',
  '细节聚焦',
  '蒙太奇与场景并置',
  '声音与音韵',
  '排比与复沓',
]

export const GONGWEN_NAMES = [
  '通知',
  '请示',
  '报告',
  '批复',
  '函',
  '纪要',
  '通报',
  '决定',
  '讲话稿',
  '工作总结',
  '信息简报',
]

const SKILL_FILES = {
  style: 'diaolong-style-profiles',
  technique: 'diaolong-style-atlas',
  gongwen: 'diaolong-gongwen',
}

/** style 模式的智能选型目标名（不在 STYLE_NAMES 里，走「## 选型指南」节）。 */
export const AUTO_TARGET = 'auto'

/** 在正文中定位「标题行」：跳过前缀编号与符号，比较标题主体。 */
function titleBody(line, prefix) {
  const trimmed = line.trim()
  if (!trimmed.startsWith(prefix)) return null
  return trimmed.slice(prefix.length).replace(/^[\s\d.、]+/, '').split(/[｜|（(·]/)[0].trim()
}

/**
 * 从 SKILL.md 原文里截取目标段落。
 * 规则：
 *   - style/technique/gongwen 条目一律取「标题行 → 下一个同级标题」之间；
 *   - gongwen 只在「## 文种速查」区域内查找（术语表里也有 ### 标题，须避开）；
 *   - 找不到返回 null，调用方给出可排查的错误提示。
 */
export function extractSection(source, mode, target) {
  const lines = source.split(/\r?\n/)
  const isStyle = mode === 'style'
  const isGongwen = mode === 'gongwen'
  const titlePrefix = isStyle || isGongwen ? '###' : '##'
  let inRegion = !isGongwen
  let capture = null
  const out = []
  for (const line of lines) {
    if (isGongwen && /^##\s/.test(line.trim())) {
      inRegion = line.trim().replace(/^##\s*/, '') === '文种速查'
      continue
    }
    if (capture !== null) {
      const trimmed = line.trim()
      const isSameLevel = isStyle || isGongwen
        ? trimmed.startsWith('###')
        : trimmed.startsWith('##')
      if (isSameLevel && !isStyle && !isGongwen) {
        break
      }
      if (isSameLevel && (isStyle || isGongwen)) {
        break
      }
      out.push(line)
      continue
    }
    const body = titleBody(line, titlePrefix)
    if (body !== null) {
      // style 条目允许「学生青涩风格」「古风文」这类带后缀的标题
      const matched = body === target || (isStyle && (body === `${target}风格` || body === `${target}文`))
      if (matched) capture = line
    }
  }
  if (capture === null) return null
  return { title: capture.trim(), body: out.join('\n').trim() }
}

/**
 * 提取顶层「## <heading>」节（捕获到下一个 ## 标题）。
 * 用于「选型指南」这类不在条目清单里的知识节。
 */
export function extractTopSection(source, heading) {
  const lines = source.split(/\r?\n/)
  let capture = null
  const out = []
  for (const line of lines) {
    const trimmed = line.trim()
    if (capture !== null) {
      if (/^##\s/.test(trimmed)) break
      out.push(line)
      continue
    }
    if (titleBody(line, '##') === heading) capture = line
  }
  if (capture === null) return null
  return { title: capture.trim(), body: out.join('\n').trim() }
}

/**
 * 为 20 个风格条目生成一行式速览（标题 + 条目第一句定位语）。
 * 供选型阶段快速对照，避免把整份 SKILL.md 塞进提示。
 */
export function buildStyleDigest(source) {
  const out = []
  for (const name of STYLE_NAMES) {
    const section = extractSection(source, 'style', name)
    if (section === null) continue
    const firstLine = section.body.split(/\r?\n/).find((l) => l.trim() !== '' && !l.trim().startsWith('**'))
    out.push(`- **${name}**：${firstLine ? firstLine.trim() : '（无定位语）'}`)
  }
  return out.join('\n')
}

/** 读技能文件（技能目录可配置，默认 ~/.dsh/skills）。 */
export function readSkillSource(skillsHome, mode) {
  const dir = SKILL_FILES[mode]
  const file = path.join(skillsHome, 'skills', dir, 'SKILL.md')
  if (!fs.existsSync(file)) return null
  return fs.readFileSync(file, 'utf8')
}

/** 提取目标段落；找不到时抛出带排查信息的 Error。 */
export function loadSkillSection(skillsHome, mode, target) {
  const source = readSkillSource(skillsHome, mode)
  if (source === null) {
    throw new Error(`找不到技能文件 skills/${SKILL_FILES[mode]}/SKILL.md（请确认雕龙插件已安装）`)
  }
  // style 模式的智能选型：返回「选型指南」节 + 20 风格速览
  if (mode === 'style' && target === AUTO_TARGET) {
    const guide = extractTopSection(source, '选型指南')
    if (guide === null) {
      throw new Error('技能文件中没有找到「选型指南」节（标题格式可能已变更）')
    }
    return { title: '选型指南', body: `${guide.body}\n\n【风格速览】\n${buildStyleDigest(source)}` }
  }
  const names = mode === 'style' ? STYLE_NAMES : mode === 'technique' ? TECHNIQUE_NAMES : GONGWEN_NAMES
  if (!names.includes(target)) {
    throw new Error(`未知的${mode === 'style' ? '风格' : mode === 'technique' ? '技法' : '文种'}「${target}」`)
  }
  const section = extractSection(source, mode, target)
  if (section === null) {
    throw new Error(`技能文件中没有找到「${target}」的条目（标题格式可能已变更）`)
  }
  return section
}

/**
 * 拼装改写指令（system 提示）。指令分四层，全部服务于「输出像样、可读、
 * 可用的改写」这一件事：
 *   1. 模式指令（style/technique/gongwen）：角色定位 + 四步工作流 + 该模式
 *      的原则（风格要"长出来"而不是贴标签；技法服务于表达而不是炫技；
 *      公文要重组逻辑而不是逐句换词）；
 *   2. 通用输出纪律：只出正文、事实锁定、不扩写缩写、AI 腔自检；
 *   3. 目标档案原文（从 SKILL.md 提取的画像/特征/雷区或技法定义或文种结构）；
 *   4. 输出规则：style/technique 只出正文，gongwen 附〔待补信息〕清单。
 */
const DISCIPLINE = [
  '【输出纪律】',
  '- 只输出改写后的正文：不解释、不点评、不使用任何 Markdown 标记。',
  '- 事实锁定：人物、事件、数字、数据、专名与逻辑关系与原文完全一致，不得新增、删改或虚构。',
  '- 不扩写、不缩写：原文有多少信息，输出就有多少信息。',
  '- 语言与原文保持一致。',
  '- AI 腔自检：不用「仿佛」「似乎」「不禁」「悄然」「静静」等高频 AI 腔词；不堆排比、不写车轱辘套话；副词克制。',
].join('\n')

const STYLE_DIRECTIVE = (target) =>
  [
    `你是资深文学编辑。任务是把用户文本放进「${target}」风格的语言世界，而不是往文字上贴风格标签。`,
    '',
    '【工作步骤】',
    '1. 通读原文，锁定它的场景、情绪与信息要点——这些必须原样保留。',
    '2. 从下方档案里挑 2–3 个与当前场景最匹配的核心特征作为主攻方向；不要把所有特征都堆上去。',
    '3. 用所选特征指导语言选择：句式长短、词汇冷暖、意象类型、叙述口吻。',
    '4. 对照档案雷区逐条自查，凡命中的写法一律改掉。',
    '',
    '【原则】',
    '- 风格要从文本里长出来，不是硬套句式；宁可含蓄一点，不要用力过猛。',
    '- 保持原文的人称、时态与叙事顺序；输出长度与原文相当（±15%）。',
    '- 原创表达：不模仿任何在世或保护期内作者的原句。',
  ].join('\n')

const TECHNIQUE_DIRECTIVE = (target) =>
  [
    `你是文笔编辑。任务是用「${target}」这一种技法让文本更好——技法是手段，文本变好才是目的。`,
    '',
    '【工作步骤】',
    '1. 通读原文，诊断它的弱点：哪里平、哪里缺画面、哪里太直白、哪里节奏不对。',
    '2. 只在该技法能解决的那个问题上动刀；问题不匹配就不要硬用。',
    '3. 按档案中的定义与判别特征落实，让懂行的人能读出这一技法在起作用。',
    '4. 自检：技法的判别特征是否可辨识？是否混入了档案之外的技法？原意是否未变？',
    '',
    '【原则】',
    '- 一次只用这一种技法；关键处见效即可，不必句句都动。',
    '- 保持原文的人称、时态、题材与叙事顺序；输出长度与原文相当（±15%）。',
  ].join('\n')

const GONGWEN_DIRECTIVE = (target) =>
  [
    `你是资深机关文秘。任务是把用户提供的信息转写成一篇真实、规范、能直接送审的「${target}」。`,
    '',
    '【工作步骤】',
    '1. 从用户信息里分离两类内容：已给出的事实（谁、何时、何地、何事、结果），以及待补信息（数字、日期、人名、文件号）。',
    '2. 按档案中该文种的结构骨架组织：标题、主送机关、缘由、事项、要求、落款。',
    '3. 官话转化：把白话信息重组为公文逻辑（缘由→事项→要求、成绩→做法→经验），不是逐句换词。',
    '4. 措辞纪律：庄重、准确、朴实、精炼；不用形容词堆砌；不写空话套话；一段一意，层次分明。',
    '',
    '【真实性红线 · 强制执行】',
    '- 不虚构任何数据、数字、人名、地名、案例、引文与政策文号。',
    '- 用户没给的信息一律写「××」，并在文末「〔待补信息〕」里逐项列出。',
    '- 政策法规的名称与文号不得编造；拿不准就写「××〔请核实〕」。',
    '- 不越权承诺、不替领导表态、不写「必将」「坚决」这类空表态。',
  ].join('\n')

const AUTO_DIRECTIVE = [
  '你是文学风格选型师。任务：先判断用户文本最适合哪种风格，再用该风格完成改写。',
  '',
  '【第一步 · 选型】',
  '1. 按「选型指南」的判断三步，确定文本性质、读者场景与情绪基调。',
  '2. 对照「场景 → 风格速查表」定主风格；需要时按主辅搭配规则加一个辅风格（最多一主一辅；拿不准就不要辅）。',
  '3. 用下方【风格速览】对照所选风格的一行定位，确认没有选偏。',
  '',
  '【第二步 · 改写】',
  '1. 用所选主风格的特征要点指导语言选择：句式长短、词汇冷暖、意象类型、叙述口吻。',
  '2. 辅风格只借一层意象或语气，不接管结构。',
  '3. 避开所选风格的雷区；保持原文事实、人称、时态与叙事顺序。',
  '',
  '【输出】',
  '第一行写「〔选型〕主：X｜辅：Y（或无）」，第二行起直接输出改写后的正文；不解释选型理由，不使用 Markdown 标记。',
].join('\n')

/**
 * 宿主两段式转换的第一段：只让模型做选型，返回可解析的选型结论。
 * （两段式比一段式质量高：第二段能拿到所选风格的完整档案。）
 */
export function buildAutoSelectPrompt(guideBody) {
  return [
    '你是文学风格选型师。只做选型，不改写。',
    '',
    '按「选型指南」的判断三步与场景速查表，结合【风格速览】，判断用户文本最适合的主风格与辅风格（辅风格可为「无」）。',
    '',
    guideBody,
    '',
    '【输出】只输出一行：「〔选型〕主：X｜辅：Y」，X 必须是风格速览中的名称之一，Y 为风格名或「无」；不要输出任何其他内容。',
  ].join('\n')
}

/** 从选型阶段输出里解析主/辅风格名；解析失败回退为从文本里找第一个已知风格名。 */
export function parseAutoPick(text, fallbackText) {
  const clean = (s) => (s ?? '').trim()
  const m = clean(text).match(/主[：:]\s*([^｜|\n]+)(?:[｜|]\s*辅[：:]\s*([^）)\n]+))?/)
  let primary = m ? clean(m[1]) : ''
  let auxiliary = m && m[2] ? clean(m[2]) : ''
  if (!STYLE_NAMES.includes(primary)) {
    const hit = STYLE_NAMES.find((n) => clean(text).includes(n)) ?? STYLE_NAMES.find((n) => (fallbackText ?? '').includes(n))
    primary = hit ?? STYLE_NAMES[0]
    auxiliary = ''
  }
  if (auxiliary !== '' && auxiliary !== '无' && !STYLE_NAMES.includes(auxiliary)) auxiliary = ''
  return { primary, auxiliary: auxiliary === '无' || auxiliary === '' ? null : auxiliary }
}

const OUTPUT_RULE = {
  style: '【输出】直接输出改写后的正文，不要另拟标题。',
  technique: '【输出】直接输出改写后的正文，不要另拟标题。',
  gongwen:
    '【输出】直接输出公文全文（含标题与落款位）；另起一行附「〔待补信息〕」，逐项列出所有「××」；如无待补项则不附。',
}

export function buildSystemPrompt(mode, target, sectionBody) {
  if (mode === 'style' && target === AUTO_TARGET) {
    return [
      AUTO_DIRECTIVE,
      '',
      DISCIPLINE,
      '',
      '【选型依据】',
      sectionBody,
    ].join('\n')
  }
  const kind = mode === 'style' ? '风格' : mode === 'technique' ? '技法' : '文种'
  const directive =
    mode === 'style'
      ? STYLE_DIRECTIVE(target)
      : mode === 'technique'
        ? TECHNIQUE_DIRECTIVE(target)
        : GONGWEN_DIRECTIVE(target)
  return [
    directive,
    '',
    DISCIPLINE,
    '',
    `【${target} · ${kind}档案】`,
    sectionBody,
    '',
    OUTPUT_RULE[mode],
  ].join('\n')
}

/**
 * 消费 ctx.llm 的流式分块并拼成正文（含 reasoning 之外的 text-delta）。
 * 返回 {ok:true,text} 或 {ok:false,error}；任何异常都折叠成 error，不向外抛。
 */
export async function convertText(llm, selection, system, userText, signal) {
  try {
    const { provider, model, reasoningEffort } = selection ?? {}
    if (!provider || !model) {
      return { ok: false, error: '未找到默认模型（请先在 DSH 中配置模型）' }
    }
    const prepared = await llm.prepareCall(
      { provider, model, ...(reasoningEffort === undefined ? {} : { reasoningEffort }) },
      signal,
    )
    const options = {
      provider,
      model,
      ...(reasoningEffort === undefined ? {} : { reasoningEffort }),
      system,
      messages: [{ role: 'user', content: [{ type: 'text', text: userText }] }],
      signal,
    }
    let text = ''
    for await (const chunk of prepared.stream(options)) {
      if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') text += chunk.text
    }
    if (text.trim() === '') return { ok: false, error: '模型没有返回正文（可能已被中止或余额不足）' }
    return { ok: true, text }
  } catch (err) {
    return { ok: false, error: err?.message ?? String(err) }
  }
}
