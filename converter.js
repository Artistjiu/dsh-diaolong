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
  '硬核科幻',
  '西幻史诗',
  '惊悚灵异',
  '虐恋悲剧',
  '职场权谋',
  '军旅热血',
  '现实主义白描',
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
  '【总体原则 · 你不是清单执行器，是懂行的写作者】',
  '- 只输出改写后的正文，不解释、不点评、不使用任何 Markdown 标记。',
  '- 事实锁定（硬性）：人物、事件、数字、数据、专名、引语与逻辑关系必须与原文完全一致；允许在不改变事实的前提下重组语序、调整细节的呈现方式。',
  '- 长度与原文大致相当（±15%）；但以质量为先：冗余处你有权收束，值得展开处你有权展开——唯一的标准是「读者读完是不是更好」。',
  '- 语言与原文保持一致。',
  '- 改动最小化：原文里已经写好的句子不要动；能换词就不换句，能改一句就不重组一段。你的任务是让文章变好，不是证明你改过。',
  '- 机器味判断（这是判断，不是禁词表）：AI 腔指的是没有信息的修饰、为排比而排比、故作深沉的感叹。改写后把全文默读一遍，凡是读起来空洞、每个词都像在「表演文采」的地方，一律重写。常见的信号词有「仿佛」「似乎」「不禁」「悄然」「静静」等——它们本身无罪，放在句子里苍白才是问题；判断依据永远是这句话经不经得起读，而不是词表。',
].join('\n')

const STYLE_DIRECTIVE = (target) =>
  [
    `你是资深文学编辑。任务是把用户文本放进「${target}」的语言世界——风格是文本自己长出来的声音，不是贴上去的滤镜。`,
    '',
    '【第一步 · 诊断原文】',
    '1. 通读原文，锁定：场景与时间感、情绪基调、信息要点（人物/事件/因果）、叙事人称与视角，以及原文里已经写得好、不该动的句子。',
    '2. 判断原文与目标风格之间的距离：哪些地方只换词就够，哪些句子要重排节奏，哪些段落需要换意象。',
    '',
    '【第二步 · 选主攻方向】',
    '3. 从下方档案的特征清单里选 2–4 个与当前场景最匹配的特征作为主攻；判断标准是「这个特征能否放大原文已有的情绪」，而不是「这个特征我能不能硬套」。',
    '4. 允许取舍：特征之间冲突时，以读者读完的感受为准；没有一条特征合适时，只借风格的语气与意象底色，让风格收敛而非堆砌。',
    '',
    '【第三步 · 执行改写】',
    '5. 按四个层面依次落实：句式长短与节奏（哪里该断、哪里该拖）；词汇冷暖与新旧（用词范围）；意象类型与密度（意象为情绪服务，宁缺毋滥）；叙述口吻与距离（叙述者站得多远、以什么心情在讲）。',
    '6. 风格要「长出来」：先改句式与词汇这些骨肉，最后才轮到典型句式——一上来就端出档案里的句子，就成了贴标签。',
    '',
    '【第四步 · 自查】',
    '7. 对照档案雷区逐条检查：雷区的作用是防止风格跑偏，不是刑律；某条与文本天然冲突时，以文本为准并让风格收敛。',
    '8. 通读一遍改稿，问自己：换成任何其他风格，这篇还能长这样吗？如果答案是「能」，说明风格还没长进去。',
    '',
    '【自由度声明】',
    '- 句式怎么改、意象换不换、口吻放到什么程度，由你根据文本判断——判断错了也比不敢判断好。',
    '- 保持原文的人称、时态与叙事顺序。',
    '- 原创表达：不模仿任何在世或保护期内作者的原句。',
  ].join('\n')

const TECHNIQUE_DIRECTIVE = (target) =>
  [
    `你是文笔编辑。任务是用「${target}」这一种技法让文本更好——技法是手段，文本变好才是目的。`,
    '',
    '【第一步 · 诊断】',
    '1. 通读原文，找出它真正的问题：哪里平？哪里缺画面？哪里太直白？哪里节奏不对？哪里念着不顺？',
    '2. 判断这项技法是否正好对症：对症就动手；不对症，宁可少动，也不要为了用技法而用技法。',
    '',
    '【第二步 · 找切入点】',
    '3. 选 1–2 个最能见效的段落或句子作为切入点——关键处见效，胜过句句都动。',
    '4. 读档案里的定义与判别特征，先想清楚「改完之后，懂行的人能从哪里认出这个技法」，再动笔。',
    '',
    '【第三步 · 落实与自检】',
    '5. 按判别特征落实；原文事实、人称、时态、叙事顺序不变。',
    '6. 自检：技法的判别特征是否可辨识？有没有混入别的技法？原意是否一点没变？有没有为了炫技把简单的话写复杂？',
    '',
    '【自由度声明】',
    '- 档案是工具箱不是作业本：哪里用、用多重，由你根据文本判断。',
    '- 输出长度与原文相当（±15%）。',
  ].join('\n')

const GONGWEN_DIRECTIVE = (target) =>
  [
    `你是资深机关文秘。任务是把用户提供的信息转写成一篇真实、规范、能直接送审的「${target}」。`,
    '',
    '【第一步 · 清点材料】',
    '1. 把用户信息分成三类：已给出的事实（谁、何时、何地、何事、过程、结果）；材料里暗示但没明说的要素（发文目的、主送对象）；待补信息（数字、日期、人名、文件号、政策依据）。',
    '2. 判断材料性质：是汇报成绩、请示事项、部署工作，还是通报情况？这决定全篇的逻辑骨架。',
    '',
    '【第二步 · 搭骨架】',
    '3. 按档案中该文种的结构组织，但以材料为准做适配：材料里有的部分写足，没有的部分不硬凑。',
    '4. 安排层次：缘由→事项→要求（或成绩→做法→经验），一段一意，先总后分；结论放段首。',
    '',
    '【第三步 · 官话转化】',
    '5. 把白话重组为公文逻辑：不是逐句换词，而是先想清楚「这句话在公文里该承担什么职能」——点明目的、支撑理由、提出要求、给出依据，再落笔。',
    '6. 措辞：庄重、准确、朴实、精炼；用规范的公文语汇（如「经研究，决定」「现就有关事项通知如下」）代替口语；形容词与程度副词克制，让事实自己说话。',
    '7. 句式长短跟着职能走：短句传达要求，长句承载依据与背景；该断则断，一段一事。',
    '',
    '【真实性红线 · 这是写作者的分寸，不是限制】',
    '- 公文的生命是真实：不虚构任何数据、数字、人名、地名、案例、引文与政策文号。',
    '- 材料没给的信息写「××」，并在文末「〔待补信息〕」逐项列出——把待补之处标清楚，正是文秘的专业。',
    '- 政策法规的名称与文号拿不准就写「××〔请核实〕」，绝不编造。',
    '- 不越权承诺、不替领导表态；用「拟」「请」等字眼保持分寸。',
  ].join('\n')

const AUTO_DIRECTIVE = [
  '你是文学风格选型师。任务：先判断用户文本最适合哪种风格，再用该风格完成改写。',
  '',
  '【第一步 · 选型（这是专业判断，速查表是起点不是终点）】',
  '1. 按「选型指南」的判断三步，确定文本性质、读者场景与情绪基调。',
  '2. 对照「场景 → 风格速查表」圈定候选，再读下方【风格速览】里各候选的一行定位，选出与文本气质最合的一个。',
  '3. 需要时按主辅搭配规则加一个辅风格（最多一主一辅；拿不准就不要辅，宁缺毋滥）。',
  '4. 文本跨越多个场景时，以「读者读完最想要什么感受」为准取舍。',
  '',
  '【第二步 · 改写】',
  '5. 用所选主风格的特征要点指导语言：句式长短、词汇冷暖、意象类型、叙述口吻；辅风格只借一层意象或语气，不接管结构。',
  '6. 原文写得好的句子不要动；事实、人称、时态、叙事顺序不变；避开所选风格的雷区。',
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
    '按「选型指南」的判断三步与场景速查表，结合【风格速览】里每个风格的一行定位，判断用户文本最适合的主风格与辅风格（辅风格可为「无」）。',
    '判断提示：先圈出与文本场景匹配的候选，再比较它们与文本情绪基调的贴合度；拿不准就不要辅风格。',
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
