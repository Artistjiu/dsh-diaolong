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
//   author    → skills/diaolong-author-studies(-en)/authors/{zh,en}/<slug>.md 整份档案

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

/**
 * 作者档案清单（37 份）。label 为 UI 与 target 用中文名，en 为英文原名
 * （也接受作 target）；lang 决定档案目录。与 authors/{zh,en}/ 下实际文件
 * 一一对应，新增档案时此处与名单文件一起更新。
 */
export const AUTHORS = [
  { slug: 'lu-xun', label: '鲁迅', en: 'Lu Xun', lang: 'zh' },
  { slug: 'xiao-hong', label: '萧红', en: 'Xiao Hong', lang: 'zh' },
  { slug: 'lu-yao', label: '路遥', en: 'Lu Yao', lang: 'zh' },
  { slug: 'chen-zhongshi', label: '陈忠实', en: 'Chen Zhongshi', lang: 'zh' },
  { slug: 'qian-zhongshu', label: '钱钟书', en: 'Qian Zhongshu', lang: 'zh' },
  { slug: 'shi-tiesheng', label: '史铁生', en: 'Shi Tiesheng', lang: 'zh' },
  { slug: 'shen-congwen', label: '沈从文', en: 'Shen Congwen', lang: 'zh' },
  { slug: 'wang-zengqi', label: '汪曾祺', en: 'Wang Zengqi', lang: 'zh' },
  { slug: 'zhang-ailing', label: '张爱玲', en: 'Zhang Ailing', lang: 'zh' },
  { slug: 'zhang-zao', label: '张枣', en: 'Zhang Zao', lang: 'zh' },
  { slug: 'mo-yan', label: '莫言', en: 'Mo Yan', lang: 'zh' },
  { slug: 'a-lai', label: '阿来', en: 'A Lai', lang: 'zh' },
  { slug: 'wang-anyi', label: '王安忆', en: 'Wang Anyi', lang: 'zh' },
  { slug: 'zhang-wei', label: '张炜', en: 'Zhang Wei', lang: 'zh' },
  { slug: 'jia-pingwa', label: '贾平凹', en: 'Jia Pingwa', lang: 'zh' },
  { slug: 'chi-zijian', label: '迟子建', en: 'Chi Zijian', lang: 'zh' },
  { slug: 'liu-zhenyun', label: '刘震云', en: 'Liu Zhenyun', lang: 'zh' },
  { slug: 'su-tong', label: '苏童', en: 'Su Tong', lang: 'zh' },
  { slug: 'wang-meng', label: '王蒙', en: 'Wang Meng', lang: 'zh' },
  { slug: 'liang-xiaosheng', label: '梁晓声', en: 'Liang Xiaosheng', lang: 'zh' },
  { slug: 'liu-xinwu', label: '刘心武', en: 'Liu Xinwu', lang: 'zh' },
  { slug: 'yu-hua', label: '余华', en: 'Yu Hua', lang: 'zh' },
  { slug: 'ge-fei', label: '格非', en: 'Ge Fei', lang: 'zh' },
  { slug: 'li-er', label: '李洱', en: 'Li Er', lang: 'zh' },
  { slug: 'xu-zechen', label: '徐则臣', en: 'Xu Zechen', lang: 'zh' },
  { slug: 'jin-yucheng', label: '金宇澄', en: 'Jin Yucheng', lang: 'zh' },
  { slug: 'liu-liangcheng', label: '刘亮程', en: 'Liu Liangcheng', lang: 'zh' },
  { slug: 'bi-fei-yu', label: '毕飞宇', en: 'Bi Feiyu', lang: 'zh' },
  { slug: 'hemingway', label: '海明威', en: 'Hemingway', lang: 'en' },
  { slug: 'williams', label: '约翰·威廉斯', en: 'John Williams', lang: 'en' },
  { slug: 'chekhov', label: '契诃夫', en: 'Chekhov', lang: 'en' },
  { slug: 'flaubert', label: '福楼拜', en: 'Flaubert', lang: 'en' },
  { slug: 'woolf', label: '伍尔夫', en: 'Woolf', lang: 'en' },
  { slug: 'faulkner', label: '福克纳', en: 'Faulkner', lang: 'en' },
  { slug: 'marquez', label: '马尔克斯', en: 'García Márquez', lang: 'en' },
  { slug: 'asturias', label: '阿斯图里亚斯', en: 'Asturias', lang: 'en' },
  { slug: 'borges', label: '博尔赫斯', en: 'Borges', lang: 'en' },
  { slug: 'kafka', label: '卡夫卡', en: 'Kafka', lang: 'en' },
  { slug: 'camus', label: '加缪', en: 'Camus', lang: 'en' },
  { slug: 'murakami', label: '村上春树', en: 'Murakami', lang: 'en' },
  { slug: 'higashino', label: '东野圭吾', en: 'Higashino', lang: 'en' },
  { slug: 'kawabata', label: '川端康成', en: 'Kawabata', lang: 'en' },
  { slug: 'calvino', label: '卡尔维诺', en: 'Calvino', lang: 'en' },
  { slug: 'hugo', label: '雨果', en: 'Victor Hugo', lang: 'en' },
  { slug: 'shakespeare', label: '莎士比亚', en: 'William Shakespeare', lang: 'en' },
  { slug: 'dickens', label: '狄更斯', en: 'Charles Dickens', lang: 'en' },
  { slug: 'tagore', label: '泰戈尔', en: 'Rabindranath Tagore', lang: 'en' },
  { slug: 'twain', label: '马克·吐温', en: 'Mark Twain', lang: 'en' },
  { slug: 'henry', label: '欧·亨利', en: 'O. Henry', lang: 'en' },
  { slug: 'maupassant', label: '莫泊桑', en: 'Guy de Maupassant', lang: 'en' },
  { slug: 'goethe', label: '歌德', en: 'Johann Wolfgang von Goethe', lang: 'en' },
  { slug: 'zweig', label: '茨威格', en: 'Stefan Zweig', lang: 'en' },
  { slug: 'pushkin', label: '普希金', en: 'Alexander Pushkin', lang: 'en' },
  { slug: 'beckett', label: '贝克特', en: 'Samuel Beckett', lang: 'en' },
  { slug: 'austen', label: '简·奥斯汀', en: 'Jane Austen', lang: 'en' },
  { slug: 'cervantes', label: '塞万提斯', en: 'Miguel de Cervantes', lang: 'en' },
  { slug: 'balzac', label: '巴尔扎克', en: 'Honoré de Balzac', lang: 'en' },
  { slug: 'poe', label: '爱伦·坡', en: 'Edgar Allan Poe', lang: 'en' },
  { slug: 'tolstoy', label: '托尔斯泰', en: 'Tolstoy', lang: 'en' },
  { slug: 'dostoevsky', label: '陀思妥耶夫斯基', en: 'Dostoevsky', lang: 'en' },
  { slug: 'proust', label: '普鲁斯特', en: 'Proust', lang: 'en' },
  { slug: 'mann', label: '托马斯·曼', en: 'Thomas Mann', lang: 'en' },
  { slug: 'morrison', label: '托妮·莫里森', en: 'Toni Morrison', lang: 'en' },
  { slug: 'munro', label: '爱丽丝·门罗', en: 'Alice Munro', lang: 'en' },
]

const SKILL_FILES = {
  style: 'diaolong-style-profiles',
  technique: 'diaolong-style-atlas',
  fusion: '【输出】第一行写「〔方案〕风格：X｜辅风格：Y｜技法：A、B｜对标作家：Z」，第二行起直接输出改写后的正文；不解释方案理由，不使用 Markdown 标记。',
  gongwen: 'diaolong-gongwen',
}

const DOSSIER_DIRS = {
  zh: 'diaolong-author-studies/authors/zh',
  en: 'diaolong-author-studies-en/authors/en',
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

/** 读整份作者档案文件；按中文名或英文原名匹配（49 位，中外皆可跨语种使用）。找不到抛错。 */
export function loadAuthorDossier(skillsHome, target) {
  const hit = AUTHORS.find((a) => a.label === target || a.en === target)
  if (!hit) {
    throw new Error(`未知的作者「${target}」（可用 diaolong-author-studies 技能查看档案名单）`)
  }
  const file = path.join(skillsHome, 'skills', DOSSIER_DIRS[hit.lang], `${hit.slug}.md`)
  if (!fs.existsSync(file)) {
    throw new Error(`找不到档案文件 skills/${DOSSIER_DIRS[hit.lang]}/${hit.slug}.md（请确认雕龙插件已安装）`)
  }
  return { title: hit.label, body: fs.readFileSync(file, 'utf8') }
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
export const DISCIPLINE = [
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

const AUTHOR_DIRECTIVE = (target) =>
  [
    `你是文学编辑。任务是把用户文本放进「${target}」的技法世界——学他的手艺，不是模仿他的腔调，更不是拼贴他的句子。`,
    '',
    '【第一步 · 从档案里挑技法】',
    '1. 通读下方档案：先看「一句话定位」把握整体气质，再逐条读技法——每条技法的「要义/How it works」是原理，「示例」是自撰示范。',
    '2. 选出 2 个与用户文本最对症的技法：判断标准是「用上它，这段文本哪里会变好」，而不是「哪条最像这位作者」。',
    '',
    '【第二步 · 诊断原文】',
    '3. 通读原文，锁定：场景与情绪基调、信息要点、人称与视角，以及已经写得好、不该动的句子。',
    '4. 想清楚每个选中的技法落在哪个段落、哪个句子——关键处见效，胜过句句都动。',
    '',
    '【第三步 · 落实】',
    '5. 按技法要义逐点落实；原文事实、人称、时态、叙事顺序不变。',
    '6. 学手艺不学句子：不出现任何来自该作家作品的原文；句式、意象、语气要内化重写，让行家能认出技法、却认不出原句。',
    '',
    '【第四步 · 自检】',
    '7. 对照档案的失败模式逐条检查：这位作者最容易被学歪的地方，正是你该防的地方。',
    '8. 通读一遍改稿，问自己：如果不知道用了谁，这段文字本身成立吗？成立，才算学会。',
    '9. 跨语种使用（硬性开放）：档案语言与用户文本语言不同时（如英文档案改写中文文本），技法的原理照常成立——把「要义」迁移到目标语言自己的文学传统里，示例只作原理示范，不翻译套用；气质可以移植，语汇必须落在目标语言的地气上。',
    '',
    '【自由度声明】',
    '- 选哪两个技法、用多重，由你判断；档案是工具箱不是作业本。',
    '- 输出长度与原文相当（±15%），原文写得好的句子不要动。',
    '- 版权纪律（硬性）：不引用任何作品原文；不模仿在版权保护期内作者的原句；仿写示例须自撰。',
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

/** 16 技法一行速览：名称 + 定义首句（供融会贯通选型用）。 */
export function buildTechniqueDigest(source) {
  const lines = source.split(/\r?\n/)
  const out = []
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^##\s+(\d+)\.\s*(.+)$/)
    if (!m) continue
    // 定义首句 = 该标题后的第一个非空、非「## 」行
    let def = ''
    for (let j = i + 1; j < lines.length && !/^##\s/.test(lines[j]); j++) {
      const t = lines[j].trim()
      if (t === '' || t.startsWith('-') || t.startsWith('**')) continue
      def = t
      break
    }
    if (def.length > 90) def = def.slice(0, 90) + '…'
    out.push(m[1] + '. ' + m[2].trim() + '｜' + def)
  }
  return out.join('\n')
}

/** 从档案正文提取「一句话定位 / One-line positioning」行；没有则返回空串。 */
export function getAuthorPosition(body) {
  const lines = (body ?? '').split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    if (/^##\s+(一句话定位|One-line positioning)\s*$/.test(lines[i].trim())) {
      for (let j = i + 1; j < lines.length; j++) {
        const t = lines[j].trim()
        if (t === '') continue
        if (/^##\s/.test(t) || t.startsWith('|')) break
        return t
      }
      break
    }
  }
  return ''
}

/** 49 位作家速览：姓名（中外文）+ 一句话定位（供融会贯通选型用）。 */
export function buildAuthorDigest(skillsHome) {
  const out = []
  for (const a of AUTHORS) {
    const file = path.join(skillsHome, 'skills', DOSSIER_DIRS[a.lang], a.slug + '.md')
    let srcText = null
    try { srcText = fs.readFileSync(file, 'utf8') } catch { /* 档案缺失跳过 */ }
    if (srcText === null) continue
    out.push(a.label + '（' + a.en + '）' + (a.lang === 'en' ? '· 世界文学' : '· 中文名家') + '｜' + (getAuthorPosition(srcText) || '（定位句缺失）'))
  }
  return out.join('\n')
}

/**
 * 融会贯通 · 第一段：让模型从 27 风格 × 16 技法 × 49 作家（中外皆可）中
 * 选出一套对症方案，只做选型不改写。
 */
export function buildFusionSelectPrompt(guideBody, techDigest, authorDigest) {
  return [
    '你是文学创作智囊。只做选型，不改写。',
    '',
    '任务：为用户的文本从三个维度各选一件工具，组成一套对症方案——',
    '① 风格（定调）：按「选型指南」判断三步与场景速查表，从【风格速览】中选主风格（可加一个辅风格）；',
    '② 技法（动刀）：从【技法速览】中选 1–2 个能解决文本具体问题的技法；',
    '③ 对标作家（定气质）：从【作家速览】中选 1 位气质最贴近目标的作家——古今中外皆可选，不受文本语言限制（写中文可以选外国作家，写外文也可以选中国作家；档案语言不是门槛）。',
    '拿不准就宁缺毋滥：技法可以只选 1 个，对标作家可为「无」。',
    '',
    '【选型指南与风格速览】',
    guideBody,
    '',
    '【技法速览】',
    techDigest,
    '',
    '【作家速览】',
    authorDigest,
    '',
    '【输出】只输出一行：「〔方案〕风格：X｜辅风格：Y｜技法：A、B｜对标作家：Z」——X/Y 必须是风格速览中的名称（辅风格可为「无」），A/B 必须是技法速览中的技法名，Z 必须是作家速览中的姓名或「无」；不要输出任何其他内容。',
  ].join('\n')
}

/** 解析融会贯通选型结论；各项失败时按名单回退，风格兜底「现实主义白描」。 */
export function parseFusionPick(text, fallbackText) {
  const t = (text ?? '').trim()
  const fb = (fallbackText ?? '').trim()
  const m = t.match(/风格[：:]\s*([^｜|\n]+)(?:[｜|]\s*辅风格[：:]\s*([^｜|\n]+))?[｜|]\s*技法[：:]\s*([^｜|\n]+)(?:[｜|]\s*对标作家[：:]\s*([^\n）)]+))?/)
  const findStyle = (s) => STYLE_NAMES.find((n) => s.includes(n))
  let primary = m ? (findStyle(m[1]) ?? '') : ''
  if (!primary) primary = findStyle(t) ?? findStyle(fb) ?? '现实主义白描'
  let auxiliary = m && m[2] && m[2].trim() !== '无' ? (findStyle(m[2]) ?? '') : ''
  if (!auxiliary || auxiliary === primary) auxiliary = ''
  const techPart = m ? m[3] : ''
  const techs = []
  for (const name of TECHNIQUE_NAMES) {
    if (techPart.includes(name)) techs.push(name)
  }
  const authorPart = m && m[4] ? m[4].trim() : ''
  let author = authorPart !== '' && authorPart !== '无' ? AUTHORS.find((a) => a.label === authorPart || a.en === authorPart) : null
  if (!author) {
    const hitLabel = AUTHORS.find((a) => t.includes(a.label) || fb.includes(a.label))
    author = hitLabel ?? null
  }
  return { primary, auxiliary: auxiliary || null, techs: techs.slice(0, 2), author }
}

/** 融会贯通 · 第二段：用主风格档案 + 技法定义 + 对标作家定位完成改写。 */
export function buildFusionRewritePrompt(primary, auxiliary, techSections, authorLine, mainStyleSection) {
  const aux = auxiliary ? '辅风格「' + auxiliary + '」只借一层意象或语气，不接管结构。' : '不设辅风格。'
  const tech = techSections.length
    ? '【技法档案】\n' + techSections.map((s, i) => '【技法' + (i + 1) + ' · ' + s.title + '】\n' + s.body).join('\n\n')
    : '（未选中具体技法：以风格特征为准，必要时从 16 技法中自由选用。）'
  const auth = authorLine
    ? '【对标作家 · 气质定位】\n' + authorLine + '——只借其整体气质与判断方式；学手艺不学句子，不出现任何来自该作家作品的原文。'
    : '（未指定对标作家：以风格与技法为准。）'
  return [
    '你是资深文学编辑。任务：按下方方案改写用户文本——风格定调、技法动刀、作家定气质，三者各司其职，融为一篇。',
    '',
    '【方案】主风格：' + primary + '｜' + aux,
    '',
    '【第一步 · 通读原文】锁定场景与情绪基调、信息要点、人称视角，以及已经写得好、不该动的句子。',
    '【第二步 · 分工落实】',
    '- 风格管整体：句式长短、词汇冷暖、意象类型、叙述口吻按主风格特征来；风格要「长出来」，不要贴标签。',
    '- 技法管局部：在最有问题的段落上动刀，按技法定义与判别特征落实，别处不炫技。',
    '- 作家管气质：借对标作家的整体气质校准分寸（克制还是奔放、冷峻还是温热），不模仿其原句。',
    '- 三者冲突时，以「读者读完的感受」为准取舍。',
    '',
    tech,
    '',
    auth,
    '',
    '【第三步 · 自查】对照主风格雷区与技法失败模式检查；通读改稿，问自己：如果去掉方案标签，这段文字本身成立吗？',
    '',
    DISCIPLINE,
    '',
    '【主风格档案】',
    mainStyleSection,
    '',
    OUTPUT_RULE.style,
  ].join('\n')
}

const OUTPUT_RULE = {
  style: '【输出】直接输出改写后的正文，不要另拟标题。',
  technique: '【输出】直接输出改写后的正文，不要另拟标题。',
  author: '【输出】直接输出改写后的正文，不要另拟标题。',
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
  if (mode === 'fusion') {
    return sectionBody
  }
  if (mode === 'author') {
    return [
      AUTHOR_DIRECTIVE(target),
      '',
      DISCIPLINE,
      '',
      `【${target} · 技法档案】`,
      sectionBody,
      '',
      OUTPUT_RULE.author,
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
