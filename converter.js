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

/** 在正文中定位「标题行」：跳过前缀编号与符号，比较标题主体。 */
function titleBody(line, prefix) {
  const trimmed = line.trim()
  if (!trimmed.startsWith(prefix)) return null
  return trimmed.slice(prefix.length).replace(/^[\s\d.、]+/, '').split(/[｜|（(]/)[0].trim()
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
    if (body !== null && body === target) capture = line
  }
  if (capture === null) return null
  return { title: capture.trim(), body: out.join('\n').trim() }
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
  const names = mode === 'style' ? STYLE_NAMES : mode === 'technique' ? TECHNIQUE_NAMES : GONGWEN_NAMES
  if (!names.includes(target)) {
    throw new Error(`未知的${mode === 'style' ? '风格' : mode === 'technique' ? '技法' : '文种'}「${target}」`)
  }
  const source = readSkillSource(skillsHome, mode)
  if (source === null) {
    throw new Error(`找不到技能文件 skills/${SKILL_FILES[mode]}/SKILL.md（请确认雕龙插件已安装）`)
  }
  const section = extractSection(source, mode, target)
  if (section === null) {
    throw new Error(`技能文件中没有找到「${target}」的条目（标题格式可能已变更）`)
  }
  return section
}

/**
 * 拼装改写指令（system 提示）。模式不同，指令不同：
 *   - style：以该风格的画像与特征改写文本，避开雷区；
 *   - technique：只运用该技法重写，不改变原意与题材；
 *   - gongwen：转写成符合文种的公文，严格执行真实性红线（不虚构数据/
 *     数字/人名/案例，未知项用「××」占位，禁止越权承诺）。
 */
export function buildSystemPrompt(mode, target, sectionBody) {
  const kind = mode === 'style' ? '风格' : mode === 'technique' ? '技法' : '文种'
  const intro = {
    style: `你是雕龙文学改写引擎。请严格按以下「${target}」风格档案改写用户文本：完整保留原文事实与情节，只改语言与叙述方式；画像、特征要落实到位，明确列入雷区的写法一律不用。`,
    technique: `你是雕龙文学改写引擎。请只运用「${target}」这一种技法重写用户文本：定义与判别特征必须可辨识，其余照原文；不要混入档案之外的技法，不要改变原意、人称与题材。`,
    gongwen: `你是雕龙公文转写引擎。请把用户提供的信息转写成一篇符合「${target}」文种要求的公文。铁律：真实反映情况——不得虚构数据、数字、人名、案例与引文；没有的信息用「××」占位并提示补填；政策法规表述须保守；不越权承诺、不写官话套话空转。语气庄重、结构规范。`,
  }[mode]
  const outputRule = {
    style: '只输出改写后的正文，不要解释、不要标题。',
    technique: '只输出改写后的正文，不要解释、不要标题。',
    gongwen: '直接输出公文全文（含标题与落款位），不要解释。',
  }[mode]
  const gongwenSafety =
    mode === 'gongwen'
      ? '\n\n〔真实性红线〕不虚构数据/数字/人名/案例；未知项写「××」并提示补填；不编造政策依据；不越权承诺。\n'
      : '\n'
  return `${intro}${gongwenSafety}\n【${target} · ${kind}档案】\n${sectionBody}\n\n${outputRule}`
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
