// ui-template.js — 雕龙客户端 UI 模板
// 由 build-client.mjs 注入 prose_lint.js 的体检逻辑后生成 client.js。
// 不要直接改 client.js：改这个文件（UI/数据）或 prose_lint.js（算法），
// 然后运行 `node build-client.mjs` 重新生成。
//
// 注册契约（与文渊阁 AI Team 同款）：
//   sidebar.panellist id='diaolong' → 侧栏入口
//   main key='diaolong'            → 主面板（体检 / 风格谱系 / 技法地图）
//   tool.call.toolview key='diaolong_lint' → 会话里的工具报告卡
window.__ModuleLoader__.load({
  id: 'dsh-diaolong',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'diaolong';
    const PKG = 'dsh-diaolong';
    const { useState } = React;

    // ===== 体检逻辑（内联自 prose_lint.js，改动需同步）=====
    const ProseLint = (() => {
      /** 中文程度/高频副词（用于密度统计） */
const ZH_ADVERBS = [
  '非常', '十分', '极其', '特别', '颇为', '异常', '无比', '相当', '过于',
  '格外', '分外', '多么', '愈发', '越发', '极度', '极致', '几乎', '简直',
  '完全', '彻底', '全然', '出奇', '惊人', '万分', '十二分',
  '突然', '忽然', '猛地', '顿时', '瞬间', '刹那', '刹那间',
  '渐渐地', '慢慢地', '轻轻地', '深深地', '紧紧地', '默默地', '静静地',
  '悄悄地', '缓缓地', '淡淡地', '微微', '轻轻', '隐隐', '久久',
  '不由自主', '小心翼翼', '情不自禁', '毫不犹豫', '不禁', '不由得',
  '忍不住', '差点', '险些', '连忙', '赶紧', '匆匆', '徐徐', '娓娓',
]

/** 中文 AI 腔 / 陈词滥调（命中即计） */
const ZH_AI_FLAVOR = [
  '仿佛', '宛如', '似乎', '仿佛在诉说', '诉说着', '空气中弥漫', '弥漫着',
  '时光荏苒', '岁月如梭', '弹指一挥间', '白驹过隙',
  '目光深邃', '深邃的目光', '嘴角勾起', '勾起一抹', '眼底闪过', '闪过一丝',
  '这一刻', '他明白了', '她明白了', '一切似乎', '仿佛一切',
  '宁静而', '美好而', '温馨而', '显得', '透露出', '流露出',
  '岁月静好', '现世安稳', '心灵深处', '灵魂深处', '内心深处',
  '字里行间', '娓娓道来', '徐徐展开', '扑面而来', '映入眼帘',
  '历历在目', '恍如隔世', '物是人非', '光阴似箭', '灯火阑珊', '岁月如歌',
  '心有戚戚', '会心一笑', '微微一笑', '若有所思', '意味深长', '心领神会',
  '不约而同', '异口同声', '面面相觑',
  '热泪盈眶', '泪流满面', '泣不成声', '声嘶力竭', '撕心裂肺',
  '刻骨铭心', '魂牵梦萦', '朝思暮想', '百感交集', '思绪万千',
  '心潮澎湃', '热血沸腾', '义无反顾', '奋不顾身', '毅然决然', '毫不犹豫',
  '一如既往', '不管不顾', '无声无息', '不知不觉', '不期而至', '悄然无声',
  '若隐若现', '虚无缥缈', '亦真亦幻', '恍然如梦',
  '时间的河流', '岁月的长河', '历史的车轮', '时代的洪流', '命运的齿轮',
]

/** 英文高频副词 */
const EN_ADVERBS = [
  'very', 'really', 'quite', 'extremely', 'absolutely', 'totally', 'completely',
  'incredibly', 'remarkably', 'exceedingly', 'utterly', 'deeply', 'profoundly',
  'truly', 'basically', 'literally', 'actually', 'definitely', 'certainly',
  'undoubtedly', 'obviously', 'clearly', 'surely', 'perfectly', 'beautifully',
  'vividly', 'richly', 'meticulously', 'painstakingly',
]

/** 英文 AI flavor */
const EN_AI_FLAVOR = [
  'a testament to', 'testament to', 'symphony of', 'tapestry of',
  'not just', 'delved', 'delve into', 'dive into', 'dives into',
  'more than the sum', 'however', 'moreover', 'indeed',
  'seemed to', 'almost as if', 'the air was thick', 'dance of light',
  'weight of', 'silence of', 'whisper of', 'echoes of',
  'gaze that', 'eyes that held', 'in the quiet moments',
  'kaleidoscope', 'labyrinth of', 'a journey of',
  'palpable', 'poignant', 'bittersweet', 'breathtaking',
  'unspoken', 'undeniable', 'a tapestry',
]

const ZH_PRONOUNS = ['他', '她', '它', '我', '你', '我们', '你们', '他们', '她们', '它们']

function countOccurrences(text, phrase) {
  let count = 0
  let idx = text.indexOf(phrase)
  while (idx !== -1) {
    count += 1
    idx = text.indexOf(phrase, idx + phrase.length)
  }
  return count
}

function round1(n) {
  return Math.round(n * 10) / 10
}

function detectLang(text) {
  const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length
  const visible = (text.match(/[^\s]/g) ?? []).length
  return visible > 0 && cjk / visible > 0.15 ? 'zh' : 'en'
}

function splitSentences(text, lang) {
  let source = text
  if (lang === 'en') {

    source = source.replace(/\.\.\.+/g, '…')
    return source
      .split(/[.!?]+(?=\s|$)/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
  }
  return source
    .split(/[。！？!?；;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

function sentenceStart(sentence) {
  return sentence.replace(/^[\s「」『』“”"']+/, '')
}

function stddev(values) {
  if (values.length < 2) return 0
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length
  return Math.sqrt(variance)
}

function perThousand(count, chars) {
  return chars > 0 ? (count / chars) * 1000 : 0
}

/**
 * 统计短语命中，重叠位置只计较长短语一次
 * （如 "a testament to" 内的 "testament to" 不再重复计）。
 */
function countFlavorHits(text, phraseList) {
  const hits = []
  for (const phrase of phraseList) {
    let idx = text.indexOf(phrase)
    while (idx !== -1) {
      hits.push({ start: idx, end: idx + phrase.length, phrase })
      idx = text.indexOf(phrase, idx + phrase.length)
    }
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end)
  const counts = new Map()
  let lastEnd = -1
  for (const h of hits) {
    if (h.start < lastEnd) continue
    counts.set(h.phrase, (counts.get(h.phrase) ?? 0) + 1)
    lastEnd = h.end
  }
  return [...counts.entries()]
    .map(([phrase, count]) => ({ phrase, count }))
    .sort((a, b) => b.count - a.count)
}

/**
 * 文笔体检主函数。
 * @param {string} text 待分析文本
 * @param {{lang?: 'zh'|'en'|'auto'}} [options]
 * @returns {object} 报告对象，字段与工具 output.schema 一一对应
 */
function analyzeProse(text, options = {}) {
  const empty = typeof text !== 'string' || text.trim() === ''
  if (empty) {
    return {
      lang: 'zh',
      stats: { charCount: 0, paragraphCount: 0, sentenceCount: 0, avgSentenceLen: 0, sentenceLenStdDev: 0, longestSentenceLen: 0, longestParagraphChars: 0, longParagraphCount: 0 },
      density: { adverbPerThousand: 0, exclamationPerThousand: 0, ellipsisPerThousand: 0, dePerThousand: 0, zhePerThousand: 0 },
      aiFlavor: [],
      parallelRuns: 0,
      pronounStarts: { top: '', ratio: 0 },
      issues: [{ severity: 'P2', rule: 'empty', detail: '未提供文本', suggestion: '传入待体检的正文段落后重试。' }],
      summary: '文本为空，无法体检。',
    }
  }

  const lang = options.lang === 'zh' || options.lang === 'en' ? options.lang : detectLang(text)
  const visibleChars = (text.match(/[^\s]/g) ?? []).length
  const shortSample = visibleChars < 100

  const paragraphs = text.split(/\n{1,}/).map((p) => p.trim()).filter((p) => p.length > 0)
  const sentences = splitSentences(text, lang)
  const lens = sentences.map((s) => s.length)
  const avgLen = lens.length > 0 ? lens.reduce((a, b) => a + b, 0) / lens.length : 0
  const lenStd = stddev(lens)

  const adverbs = lang === 'zh' ? ZH_ADVERBS : EN_ADVERBS
  const flavorList = lang === 'zh' ? ZH_AI_FLAVOR : EN_AI_FLAVOR
  const adverbCount = adverbs.reduce((n, w) => n + countOccurrences(text, w), 0)
  const exclamationCount = (text.match(/[!！]/g) ?? []).length
  const ellipsisCount = (text.match(/…/g) ?? []).length + (text.match(/\.\.\./g) ?? []).length
  const deCount = countOccurrences(text, '的')
  const zheCount = countOccurrences(text, '着')

  const aiFlavor = countFlavorHits(text, flavorList).slice(0, 12)


  let parallelRuns = 0
  let run = 1
  let prevPrefix = ''
  for (const s of sentences) {
    const prefix = sentenceStart(s).slice(0, 2)
    if (prefix.length >= 2 && prefix === prevPrefix) {
      run += 1
      if (run === 3) parallelRuns += 1
    } else {
      run = 1
    }
    prevPrefix = prefix
  }


  let topPronoun = ''
  let topRatio = 0
  if (lang === 'zh') {
    const counts = {}
    for (const s of sentences) {
      const start = sentenceStart(s)
      for (const p of ZH_PRONOUNS) {
        if (start.startsWith(p)) {
          counts[p] = (counts[p] ?? 0) + 1
          break
        }
      }
    }
    for (const [p, c] of Object.entries(counts)) {
      const ratio = c / sentences.length
      if (ratio > topRatio) {
        topRatio = ratio
        topPronoun = p
      }
    }
  }

  const longestSentenceLen = Math.max(0, ...lens)
  const longestParagraphChars = Math.max(0, ...paragraphs.map((p) => p.length))
  const longParagraphCount = paragraphs.filter((p) => p.length > 200).length


  const issues = []
  const density = {
    adverbPerThousand: round1(perThousand(adverbCount, visibleChars)),
    exclamationPerThousand: round1(perThousand(exclamationCount, visibleChars)),
    ellipsisPerThousand: round1(perThousand(ellipsisCount, visibleChars)),
    dePerThousand: round1(perThousand(deCount, visibleChars)),
    zhePerThousand: round1(perThousand(zheCount, visibleChars)),
  }

  if (density.adverbPerThousand > 18) {
    issues.push({ severity: 'P1', rule: 'adverb-density', detail: `副词密度 ${density.adverbPerThousand}/千字，明显偏高`, suggestion: '删掉一半程度副词，改用具象动词承担强度（「非常生气」→ 写摔门的动作）。' })
  } else if (density.adverbPerThousand > 10) {
    issues.push({ severity: 'P2', rule: 'adverb-density', detail: `副词密度 ${density.adverbPerThousand}/千字，偏高`, suggestion: '逐个替换测试：删掉该副词后句意不变就删。' })
  }

  const flavorTotal = aiFlavor.reduce((n, x) => n + x.count, 0)
  if (flavorTotal >= 8) {
    issues.push({ severity: 'P1', rule: 'ai-flavor', detail: `AI 腔/陈词命中 ${flavorTotal} 次`, suggestion: `优先处理高频词：${aiFlavor.slice(0, 3).map((x) => `「${x.phrase}」×${x.count}`).join('、')}。对照 diaolong-critique 的 AI 腔词表逐条替换。` })
  } else if (flavorTotal >= 3) {
    issues.push({ severity: 'P2', rule: 'ai-flavor', detail: `AI 腔/陈词命中 ${flavorTotal} 次`, suggestion: `检查：${aiFlavor.slice(0, 3).map((x) => `「${x.phrase}」×${x.count}`).join('、')}。` })
  }

  if (parallelRuns > 0) {
    issues.push({ severity: 'P1', rule: 'parallel-runs', detail: `检测到 ${parallelRuns} 处连续 3 句以上同开头句式（排比/同构）`, suggestion: '排比最多三连；同构句拆散句式，变换主语与句长。' })
  }

  if (topRatio > 0.45) {
    issues.push({ severity: 'P1', rule: 'pronoun-starts', detail: `${(topRatio * 100).toFixed(0)}% 的句子以「${topPronoun}」开头，主语高度重复`, suggestion: '变换主语与句式：用动作开头、物象开头或把人物藏进从句。' })
  } else if (topRatio > 0.3) {
    issues.push({ severity: 'P2', rule: 'pronoun-starts', detail: `${(topRatio * 100).toFixed(0)}% 的句子以「${topPronoun}」开头`, suggestion: '连续三段同主语开头时，至少一段改换起手方式。' })
  }

  if (avgLen > 35) {
    issues.push({ severity: 'P2', rule: 'sentence-length', detail: `平均句长 ${round1(avgLen)} 字，偏长`, suggestion: '长句之后必接短句；把最长的从句拆成两拍，关键信息放短句里。' })
  }
  if (lenStd < 3 && lens.length >= 10 && avgLen <= 14) {
    issues.push({ severity: 'P2', rule: 'rhythm-flat', detail: `句长标准差 ${round1(lenStd)}，短句过于均匀（电报腔）`, suggestion: '插一句长句做呼吸；节奏需要一收一放，不是匀速切分。' })
  }
  if (lens.length >= 10 && avgLen < 6) {
    issues.push({ severity: 'P2', rule: 'staccato', detail: `平均句长 ${round1(avgLen)} 字，全文碎句`, suggestion: '碎句流只适合动作高潮；把次要信息并进中长句。' })
  }

  if (density.exclamationPerThousand > 20) {
    issues.push({ severity: 'P1', rule: 'exclamation', detail: `感叹号密度 ${density.exclamationPerThousand}/千字，情绪全靠吼`, suggestion: '每段至多一个感叹号；把情绪写进动作与细节。' })
  } else if (density.exclamationPerThousand > 8) {
    issues.push({ severity: 'P2', rule: 'exclamation', detail: `感叹号密度 ${density.exclamationPerThousand}/千字，偏高`, suggestion: '删掉一半感叹号，句号更有力量。' })
  }

  if (density.ellipsisPerThousand > 10) {
    issues.push({ severity: 'P2', rule: 'ellipsis', detail: `省略号密度 ${density.ellipsisPerThousand}/千字，滥用停顿`, suggestion: '省略号是留白的懒人版；真留白用冰山技法（见 diaolong-style-atlas）。' })
  }

  if (lang === 'zh' && density.dePerThousand > 90) {
    issues.push({ severity: 'P1', rule: 'de-density', detail: `「的」字密度 ${density.dePerThousand}/千字，翻译腔明显`, suggestion: '删定语链：名词前的双修饰词砍一半，长定语拆成短句。' })
  } else if (lang === 'zh' && density.dePerThousand > 60) {
    issues.push({ severity: 'P2', rule: 'de-density', detail: `「的」字密度 ${density.dePerThousand}/千字，偏高`, suggestion: '检查「形容词+的+名词」结构，把定语改成动词或从句。' })
  }

  if (longParagraphCount >= 2) {
    issues.push({ severity: 'P2', rule: 'paragraph-wall', detail: `${longParagraphCount} 个段落超过 200 字（最长 ${longestParagraphChars} 字）`, suggestion: '按情绪节点与镜头切换切段；手机阅读段宽 80–150 字为宜。' })
  }

  if (shortSample) {
    issues.unshift({ severity: 'P2', rule: 'short-sample', detail: `样本仅 ${visibleChars} 字，统计指标仅供参考`, suggestion: '建议提供 ≥500 字的连续正文再体检。' })
  }

  const severityRank = { P1: 2, P2: 1 }
  issues.sort((a, b) => (severityRank[b.severity] ?? 0) - (severityRank[a.severity] ?? 0))

  let summary
  if (issues.length === 0) {
    summary = `共 ${visibleChars} 字 / ${paragraphs.length} 段 / ${sentences.length} 句，表面指标干净：副词、感叹号、AI 腔均未超标。建议再跑一遍 diaolong-critique 的七层审校（本工具只查表面，不查逻辑与叙事）。`
  } else {
    const p1 = issues.filter((i) => i.severity === 'P1')
    const first = p1[0] ?? issues[0]
    summary = `共 ${visibleChars} 字 / ${paragraphs.length} 段 / ${sentences.length} 句，检出 ${issues.length} 个问题（P1 ${p1.length} 个）。最该先改：${first.rule === 'ai-flavor' ? 'AI 腔命中' : first.rule}（${first.detail}）。完整清单见 issues。`
  }

  return {
    lang,
    stats: {
      charCount: visibleChars,
      paragraphCount: paragraphs.length,
      sentenceCount: sentences.length,
      avgSentenceLen: round1(avgLen),
      sentenceLenStdDev: round1(lenStd),
      longestSentenceLen,
      longestParagraphChars,
      longParagraphCount,
    },
    density,
    aiFlavor,
    parallelRuns,
    pronounStarts: { top: topPronoun, ratio: round1(topRatio) },
    issues,
    summary,
  }
}
      return { analyzeProse };
    })();
    const analyzeProse = ProseLint.analyzeProse;

    // ===== 风格谱系数据（与 skills/diaolong-style-profiles 同步维护）=====
    const STYLES = [
      {
        name: '文青病 · 青春疼痛', key: '文青病', sub: '张嘉佳式江南文笔',
        tagline: '金句化短句包裹的精致感伤——把告别与成长写成一场雨，少年人用中年口吻怀念青春。',
        feats: ['短句成段，一段一句，句句直奔金句', '万物拟人：雨、路灯、旧城、时光都有心事', '时间词偏爱「那年」「后来」「很多年后」', '意象固定：雨天、路灯、便利店、绿皮火车、旧城街角', '比喻密集，宁可漂亮不肯平庸', '情绪故作沧桑，小事也写成大事'],
        risks: ['金句接龙：每句都想出圈，结果句句不出圈', '只写雨写灯不写人，情绪悬空', '二十岁写「历尽千帆」，沧桑感与年龄错位', '雨天路灯用到烂，意象失去新鲜度'],
        tech: '节奏 · 意象系统 · 通感',
        src: '张嘉佳（在世作者，仅作风格标签）',
      },
      {
        name: '学生青涩', sub: '初写者的直白纯情',
        tagline: '词汇不多、胆子不小——想什么写什么，青涩得理直气壮，真诚是唯一武器。',
        feats: ['词汇量小：反复用「好」「很」「真的」，却因真诚不显乏味', '直抒胸臆不拐弯', '青涩比喻：拿身边熟悉事物硬比（教室吊扇、食堂的菜）', '口语化感叹：「哇」「天哪」「真的真的」', '情绪大于情节，一件小事写满两页', '视角贴脸，心里话全倒出来，不会留白'],
        risks: ['把「青涩」写成「文盲」：错别字、语病不是风格', '通篇感叹号，情绪全靠喊', '比喻刻意装傻，真青涩是不自觉的', '直白变流水账，什么都写等于什么都没写'],
        tech: '叙事距离 · 通感 · 节奏',
        src: '校园网文与新人练笔的共性原型',
      },
      {
        name: '古风文', key: '古风', sub: '半文半白的古典腔',
        tagline: '把白话装进旧衣裳——半文半白、四字成阵、用典取意，靠韵律与雅词撑起画面。',
        feats: ['半文半白：文言虚词点缀白话', '四字格密集：成语与自造四字排比，节奏铿锵', '用典取意：借诗词史事压缩表达', '词汇雅化：雨称「烟雨」，风称「朔风」', '骈散交替：对仗与散句错落', '意象古典：梅兰竹菊、宫灯、长亭、折柳'],
        risks: ['文言密度过高，读三行要查字典', '用典不通，典与情节两张皮', '四字格堆满，无长短变化，读来像敲木鱼', '只换词不换骨：白话逻辑穿古装，文白不谐'],
        tech: '白描 · 意象系统 · 节奏',
        src: '网络古风与古典白话传统的共性原型',
      },
      {
        name: '爽文体', sub: '网文快节奏的即时满足',
        tagline: '三句一钩子、十章一打脸——情绪永远向上走，读者追更追得停不下来。',
        feats: ['章末钩子：每章结尾留悬念或期待', '打脸节拍：压抑 → 蓄势 → 反转 → 爽点，循环推进', '短段落、短句、对话为主，描写从简', '主角视角为主，情绪直给', '反派脸谱化，装逼必被打脸', '升级可视化：数值、称号、排名具象呈现'],
        risks: ['全程打脸无压抑，爽点通货膨胀', '钩子乱挂不回收，期待感透支', '反派降智，胜利来得廉价', '只爽无逻辑，读者爽完即弃'],
        tech: '节奏 · 反讽 · 叙事距离',
        src: '网络文学商业写作的共性原型',
      },
      {
        name: '晋江甜宠', sub: '细腻心理织成的糖',
        tagline: '两个人心动、试探、拉扯——甜蜜细节拆到毫厘，读者全程姨母笑。',
        feats: ['心理描写极细：一个眼神拆成三段心理活动', '甜蜜细节：指尖相碰、耳尖发红、偷看被抓包', '拉扯节奏：靠近 → 误会/犹豫 → 再靠近，糖分渐升', '视角多在女主，男主言行留白供读者脑补', '口语化内心独白，吐槽与心动并存', '场景生活化：咖啡馆、地铁、出租屋'],
        risks: ['糖撒太密：每章都在心动，读者麻木', '心理描写冗长，一个吻前奏三页', '男主只负责帅和宠，人设空心', '拉扯变注水，误会反复横跳'],
        tech: '叙事距离 · 节奏 · 通感',
        src: '晋江文学城甜宠文的共性原型',
      },
      {
        name: '悬疑冷峻', sub: '面无表情的叙事',
        tagline: '短句白描与信息控制的冷感叙事——叙述者越平静，读者的心越被攥紧。',
        feats: ['短句白描，动词当先，形容词克制', '信息控制：只给线索不给解释，真相层层剥', '冷感：死亡、暴力用平静语调写', '环境烘托：雨夜、旧楼、昏灯、无人街道', '细节伏笔：看似闲笔，后文必回收', '视角受限，读者与侦探同视角猜谜'],
        risks: ['为冷而冷，装深沉却无信息量', '信息藏得太死，读者无路可猜', '短句通篇到底，节奏反而平', '悬念当谜语，谜底揭晓无铺垫'],
        tech: '白描 · 冰山留白 · 叙事距离',
        src: '悬疑类型写作的共性原型',
      },
      {
        name: '乡土淡泊', sub: '风俗画里的深情',
        tagline: '写乡土人物与吃食风物，深情藏在平淡里——苦也不哭，淡而不寡。',
        feats: ['平实白描，口语入文，不煽情', '写风物：山水、集市、吃食、手艺，画面感强', '人物温厚，写小人物的生计与悲欢', '淡泊中有深情，痛苦一笔带过，余味悠长', '地方风味：方言、习俗、节气、物产', '节奏舒缓，像散文，不赶情节'],
        risks: ['淡泊写成寡淡，无细节无画面', '堆方言，注释比正文还长', '美化苦难，把乡土写成田园广告', '抄名家的边城渡口、高邮鸭蛋，不写自己的乡土'],
        tech: '白描 · 冰山留白 · 节奏',
        src: '沈从文、汪曾祺系（B 类·已故保护期内，仅提名字）',
      },
      {
        name: '散文诗化', sub: '长句与意象的抒情织体',
        tagline: '把散文写成诗——长句连绵、意象密集、抒情直给，节奏慢而密度高。',
        feats: ['长句为主，从句绵延，一段只有两三句', '意象密度高：一句里堆两三个意象', '抒情直给，情绪大于情节', '排比与回环多，音乐性强', '弱化人物行动，放大内心与景物', '词语雅致，多用书面语'],
        risks: ['意象过密，读者喘不过气', '长句失控，主谓宾散架', '通篇抒情无叙事，情绪悬浮', '排比连绵，读来像机器写诗'],
        tech: '意象系统 · 通感 · 节奏',
        src: '散文诗化写作的共性原型',
      },
      {
        name: '轻小说翻译腔', sub: '「呢、哟」的日常感',
        tagline: '日系轻小说的柔软语气——语气词加省略号，把大事件也说得轻飘飘，日常感是底色。',
        feats: ['语气助词密集：「呢」「哟」「嘛」「啦」句尾高频', '省略号多：话说到一半，留心理余韵', '日常感：战斗前先聊晚饭，大事小事同温', '心理碎碎念：第一人称内心戏直出', '称谓日系：「学长」「前辈」等直译痕迹', '短对话多，场景生活化：便利店、天台、放学路'],
        risks: ['语气词滥用：每句都「呢」，像复读机', '省略号当万金油，该说的不说', '翻译腔连语法一起翻：病句不是腔调', '日常感写成流水账，无事件无钩子'],
        tech: '叙事距离 · 意识流 · 节奏',
        src: '日本轻小说中文译本的翻译腔原型',
      },
      {
        name: '网抑云丧系', sub: '深夜自嘲的 emo 金句',
        tagline: '用最丧的话包装最真实的疲惫——自嘲是最后一点体面，深夜是唯一诚实的时间。',
        feats: ['金句化：一句一梗，适合当签名', '自嘲：「我」「废物」「大概」「也就这样了」', '深夜意象：凌晨四点、月亮、烟、泡面、耳机', '反讽式乐观：用「没事，问题不大」说最丧的事', '第一人称，语气平静到近乎麻木', '短句断句，句号多，叹息感'],
        risks: ['丧到无意义，只有情绪没有观察', '自嘲变卖惨，读者只觉廉价', '金句批发，丧成流水线', '为赋新词强说愁，无真实细节支撑'],
        tech: '反讽 · 意象系统 · 节奏',
        src: '网易云音乐评论区风格的网络原型',
      },
      {
        name: '京味口语', sub: '胡同里的脆生与幽默',
        tagline: '北京话的脆与损——油盐酱醋里全是世故，损人也损得亲切，市井气里有厚道。',
        feats: ['口语入文：「您」「得嘞」「甭」、儿化音落笔', '对话推动，人物靠嘴皮子立起来', '市井场景：胡同、茶馆、早点铺、大杂院', '幽默带刺：自嘲与损人并重，话里有机锋', '白描市井百态，写小人物', '节奏脆快：短句接短句，像说相声'],
        risks: ['儿化音乱加，不合语音规律', '只堆方言词，人物没有性格', '幽默写成贫嘴，通篇抖机灵', '市井气变油滑，失了厚道'],
        tech: '白描 · 节奏 · 反讽',
        src: '老舍（A 类可提名字）；王朔（在世作者，仅作风格标签）',
      },
      {
        name: '港风', sub: '霓虹与冷感的都市腔',
        tagline: '都市冷感的港味——霓虹、电梯、便利店里的孤寂，把爱情与漂泊写成都市的注脚。',
        feats: ['冷白描：克制短句写都市场景', '都市意象：霓虹、电梯、便利店、天桥、香烟', '距离感：叙述者冷静旁观，情绪不直给', '港味用语：粤语零星入文，或中文直译腔', '金句收尾：段尾一句冷冽的总结', '人物疏离，关系暧昧不明'],
        risks: ['只放粤语词撑港味，人物情节空心', '冷感写成装酷，信息量为零', '都市意象堆砌：霓虹、雨夜、香烟三件套循环', '金句过剩，通篇都是句号都是戏'],
        tech: '白描 · 意象系统 · 叙事距离',
        src: '王家卫、亦舒（在世作者，仅作风格标签）',
      },
      {
        name: '王小波式', sub: '理性荒诞与黑色幽默',
        tagline: '一本正经地胡说八道——用最讲理的口气讲最荒诞的事，玩笑讲完，认真才浮上来。',
        feats: ['冷静的痞子叙述者：满口「我」，却句句在讲道理', '荒诞当日常写：反常识逻辑一步步推到尽头', '黑色幽默：苦难、愚昧、权力都用玩笑拆解', '思辨杂文腔：议论随时插进叙事', '数学科学意象：证明、定理、概率、悖论拿来比喻人生', '结尾常收一句诗性的轻'],
        risks: ['只学脏话与荤段子，丢了思辨内核，痞而不智', '荒诞没有逻辑链：胡扯不是荒诞，是乱写', '议论过量：把小说写成论文，故事停摆', '冷嘲变成刻薄，幽默变质'],
        tech: '反讽 · 意象系统 · 叙事距离 · 白描',
        src: '王小波（1997 年逝世，B 类·已故保护期内，仅作风格标签）',
      },
      {
        name: '武侠江湖', sub: '快意恩仇与招式美学',
        tagline: '一剑一酒一江湖——恩仇分明、义气当先，招式写出诗意，江湖即人情。',
        feats: ['招式具名具象：剑法掌法有名字、有来历、有画面', '打斗拆招过招：攻守往来看得清，一招一式有节奏', '义气立身：结拜、托付、以命相酬，江湖规矩比武功更重', '快意恩仇：有仇必报、有恩必还，行事干脆不拖泥带水', '江湖生态：门派、客栈、镖局、武林大会，自成一方世界', '人物反差：高手隐于市井，大恶或藏大义'],
        risks: ['打斗写成招式名流水账，只有名字没有画面', '义气喊成口号，人物没付过真代价', '门派设定贪多，读者记不住谁是谁', '半文半白串味：白话里硬塞文言，读来夹生'],
        tech: '白描 · 节奏 · 意象系统',
        src: '金庸、古龙（均 B 类·已故保护期内，仅作风格标签）',
      },
      {
        name: '玄幻仙侠', sub: '境界体系与逆天改命',
        tagline: '修仙问道、层层登天——机缘与危机并重，主角以凡躯逆天改命，爽感与世界并进。',
        feats: ['境界体系清晰：从炼气到飞升，每层有差距感与突破仪式', '机缘奇遇：秘境、传承、天材地宝，奇遇必伴随风险', '逆天改命：出身低微的主角，一步步撼动天命与门阀', '功法法宝具名：功法、法宝、灵药有名有级，来历可考', '斗法场面：神通对轰、法宝相克，斗智斗法并重', '升级可视化：突破即蜕变，实力提升立竿见影'],
        risks: ['境界沦为数字游戏：只会堆等级，没有剧情推动', '机缘全靠捡：无风险无代价，得来全不费工夫', '功法名轰炸：名词堆砌，打斗画面空白', '世界观失控：设定名词淹没了故事本身'],
        tech: '节奏 · 意象系统 · 白描',
        src: '网络玄幻仙侠文学的共性原型',
      },
      {
        name: '都市治愈', sub: '深夜食堂式的烟火气',
        tagline: '深夜一盏灯、一碗热汤——写平凡人的微光，慢节奏里全是生活本身的温柔。',
        feats: ['烟火气场景：小饭馆、深夜便利店、旧居民楼、菜市场', '平凡人微光：主角是小人物，困境普通，温暖也普通', '吃食入文：一碗面、一锅汤、一盘菜，滋味里有人情', '慢节奏：情节淡、细节足，一段饭可以写满一章', '对话清淡：话不多，句句有温度', '治愈内核：不解决大问题，只给一个喘息的夜晚'],
        risks: ['治愈变鸡汤：道理讲得太多，故事讲得太少', '烟火气堆砌：只写吃食不写人，店是暖的，客是空的', '慢节奏拖成流水账，一章下来无事发生', '温情泛滥：人人皆善，世界失真'],
        tech: '白描 · 冰山留白 · 节奏',
        src: '「深夜食堂」式治愈叙事的共性原型',
      },
      {
        name: '民国风情', sub: '华丽苍凉的海派质感',
        tagline: '旗袍、电车、石库门——繁华里透着苍凉，细节密到发亮，世故人心都在琐碎处。',
        feats: ['华丽与苍凉并置：衣料、宴席、胭脂写尽繁华，底色是人生悲凉', '细节传神：一枚戒指、一扇屏风、半旧窗帘，物比人先开口', '世故人心：姑嫂、主仆、夫妻间的算计与体面，句句有潜台词', '旧上海质感：电车、石库门、弄堂、戏院、咖啡馆', '语言精致：书面与口语交融，比喻刁钻而准确', '荒凉收尾：热闹散场，各人回到各人的寂寞里'],
        risks: ['只堆旗袍电车石库门，细节空转，没有世故人心', '苍凉装腔：为冷而冷，故事没有热度', '比喻密度过高，句句都要刁钻，读来累', '把旧上海写成明信片，繁华失真'],
        tech: '意象系统 · 反讽 · 叙事距离',
        src: '张爱玲（B 类·已故保护期内，仅作风格标签）',
      },
      {
        name: '赛博朋克', sub: '霓虹废土的高科技低生活',
        tagline: '义体、霓虹、雨夜贫民窟——科技越发达，人越廉价，反乌托邦的冷冽是底色。',
        feats: ['高科技低生活：天上悬浮广告，地上污水横流，反差即主题', '义体改造：机械臂、植入体、义眼，身体成为商品', '巨头垄断：巨型企业控制一切，政府与法律沦为背景板', '霓虹废土意象：霓虹、酸雨、全息广告、贫民窟、数据流', '边缘主角：黑客、雇佣兵、底层跑腿人，游走于数据与暴力之间', '冷硬语言：硬朗、克制、带金属质感，术语自然入文'],
        risks: ['霓虹、雨夜、义体三件套循环，意象堆砌无叙事', '设定轰炸：术语解释淹没人物与情节', '只顾炫技不写人：主角成了义体展示架', '反乌托邦写成中二宣言，口号多于世界'],
        tech: '意象系统 · 白描 · 反讽',
        src: '赛博朋克科幻流派的共性原型',
      },
      {
        name: '历史权谋', sub: '朝堂庙算的一步三算',
        tagline: '一句话里三重心机——君臣博弈、派系倾轧，隐忍是刀，谋略见血不见光。',
        feats: ['博弈思维：每句话都带筹码，每个动作都有后手', '隐忍为常态：藏锋、示弱、伏低，忍到时机成熟一击致命', '一步三算：布局长远，明棋诱敌，暗棋决胜', '朝堂生态：党争、站队、联姻、门阀，权力网络错综', '对话机锋：表面客套，底下刀光剑影', '信息差驱动：谁先看破，谁占先机'],
        risks: ['谋略全靠事后解释：布局无过程，翻盘靠嘴说', '人人皆老谋深算，世界失去真实感', '权谋变阴谋堆砌，没有利益逻辑支撑', '隐忍拖沓：只铺垫不爆发，读者先行退场'],
        tech: '冰山留白 · 反讽 · 叙事距离',
        src: '历史权谋题材的共性原型',
      },
      {
        name: '硬核科幻', sub: '技术推演的硬朗文风',
        tagline: '把科幻写得像工程图纸与观测记录——冷静的术语、可推导的技术逻辑与宏大尺度，让想象读起来像真的。',
        feats: ['术语入文且参与情节：轨道、燃料、光秒，技术名词是剧情零件', '数字与尺度撑真实感：距离、时间、代价都给出可感的数量级', '任务报告式叙述：冷静克制，情绪藏在动作与系统提示里', '推演式危机：麻烦源于物理规律与技术漏洞，而非巧合与阴谋', '工程细节搭景：舱内空气、设备噪音、系统日志，用细节写可信', '宇宙尺度下的人：孤独、渺小、牺牲都是算出来的代价'],
        risks: ['术语轰炸：名词堆砌却不推动情节，写成说明书', '解释癖：事无巨细科普，节奏拖死', '人物工具化：主角沦为技术展示架', '硬设定软执行：危机一来就开挂，逻辑崩盘'],
        tech: '白描 · 冰山留白 · 叙事距离 · 节奏',
        src: '类型原型（无单一作者）',
      },
      {
        name: '西幻史诗', sub: '西方奇幻的史诗腔',
        tagline: '用编年史与歌谣的口气讲述剑与魔法的世界——长句庄重、名号响亮，个人命运系于王国与诸神。',
        feats: ['编年史视角：人物是王国、种族与战争的一环，开篇即时代', '名号庄严：封号、世系、古名、地名，念出口自带分量', '长句庄重：从句绵延、节奏如史书朗读', '歌谣与预言入文：谚语、誓词、预言成为情节的注脚与伏笔', '仪式感场面：加冕、誓约、拔剑、送葬，写足庄重', '荣耀与牺牲并存：庄严之下埋着代价'],
        risks: ['名词轰炸：精灵矮人巨龙齐上阵，世界未立先乱', '史诗腔空转：长句庄重却无事发生，庄严变空洞', '设定失控：魔法随意开挂，代价与边界消失', '翻译腔当史诗腔：英文语序直译，读来夹生'],
        tech: '意象系统 · 节奏 · 叙事距离 · 排比与复沓',
        src: '类型原型（无单一作者）',
      },
      {
        name: '惊悚灵异', sub: '民俗怪谈的中式惊悚',
        tagline: '用最日常的物件与最平常的规矩吓人——老宅、纸钱、土办法，恐惧从熟悉里长出来，越克制越冷。',
        feats: ['熟悉即恐怖：老宅、祠堂、纸钱、老井、槐树，日常物件染上寒意', '规矩即逻辑：夜路莫回头、别应陌生的喊，禁忌当规则用', '克制白描：越吓人的地方越平静，形容词收着写', '信息错位：人物所见与常理不符，读者先于人物察觉不对', '听觉先行：怪声、童谣、滴水、磨牙，声音比画面先到', '收尾反转：闹鬼的尽头常是人祸，人心比鬼更冷'],
        risks: ['音效式惊吓：尖叫黑影齐上阵，吓完即忘', '迷信万能：遇事烧纸请神，恐惧被仪式消解', '符号堆砌：纸钱寿材灯笼循环，恐怖成展览', '解释过度：鬼怪来历交代到滴水不漏，恐惧归零'],
        tech: '冰山留白 · 白描 · 节奏 · 细节聚焦',
        src: '类型原型（无单一作者）',
      },
      {
        name: '虐恋悲剧', sub: 'BE 美学的遗憾书写',
        tagline: '把最好的东西当面摔碎——爱得越深，错得越准，遗憾比圆满更用力，读者明知要哭还往下看。',
        feats: ['前置美好：把甜写足，「本来可以」的瞬间放大到刺眼', '错位生遗憾：误会、时机、家世、生死，一步之差便是一生', '情绪克制：最痛处不哭喊，用动作与沉默写崩溃', '宿命逼近：伏笔早埋，读者眼睁睁看着悲剧走近', '追忆闪回：失去后回放美好镜头，一帧比一帧疼', '旧物即刀：一个约定、一件信物、一句没说完的话，后文全是刀'],
        risks: ['为虐而虐：车祸绝症天降横祸，悲剧靠概率不靠必然', '低级误会：一句话能说清的事拖三十章', '嚎啕式煽情：哭喊与感叹号堆砌，情绪外放反而廉价', '配角工具化：全员只为拆散主角而活，世界失真'],
        tech: '意象系统 · 节奏 · 冰山留白 · 叙事距离',
        src: '类型原型（无单一作者）',
      },
      {
        name: '职场权谋', sub: '都市职场的暗流博弈',
        tagline: '会议室里的刀光剑影——一句话捧杀、一份邮件甩锅，权力与利益在体面话术下流转，谁天真谁出局。',
        feats: ['话里有话：表扬是坑、客套是刀，台词底下全是潜台词', '利益算账：站队、功劳、背锅、晋升，人人心里一本账', '信息即权力：预算、人事、风评，谁先知道谁占先手', '体面即武器：表面合规客气，底下使绊子，规则当枪使', '细节见博弈：抄送名单、会议座位、汇报顺序都是信号', '外松内紧：茶水间闲聊与深夜加班同样暗藏杀机'],
        risks: ['宫斗平移：把后宫话术照搬进写字楼，职场失真', '全员算计：同事全是反派，办公室写成丛林', '复盘式阴谋：布局无过程，翻盘靠旁白解释', '黑话空转：赋能、抓手、闭环当枪使，术语不落地'],
        tech: '反讽 · 冰山留白 · 叙事距离 · 对话与潜台词',
        src: '类型原型（无单一作者）',
      },
      {
        name: '军旅热血', sub: '军人骨血的硬朗风',
        tagline: '硬朗直给的军人气——口令、番号、生死相托，汗水与硝烟里见血性，兄弟情比话语更重。',
        feats: ['口语直硬：短句、口令、军语入文，不绕弯子', '行动立人：不喊口号，训练、任务、受伤、掩护，靠动作写人', '战友情淬火：托付、断后、抢重担，情义在生死里立住', '纪律为底、血性为色：服从是常态，亮剑是底色', '硬朗环境：靶场、营房、演训场、边境线，场景自带金属与泥土味', '仪式感庄重：授衔、点名、告别、祭奠，庄重处不煽情'],
        risks: ['口号式热血：通篇空喊，没有具体的人与事', '爽文化战争：主角无敌开挂，牺牲廉价，战争失真', '面瘫硬汉：只有硬没有温度，人物空心', '装备堆砌：枪械型号术语轰炸，情节停摆'],
        tech: '白描 · 节奏 · 冰山留白 · 细节聚焦',
        src: '类型原型（无单一作者）',
      },
      {
        name: '现实主义白描', sub: '克制·冰山的冷叙述',
        tagline: '冷叙述的现实主义——白描勾勒、冰山留白，情感靠细节与省略承载，不靠形容词与内心直陈；文学投稿与严肃小说的主用档。',
        feats: ['白描为主：动作、物件、环境如实直陈，不做心理旁白与价值判断', '冰山原则：只写水面上的八分之一，情感与动机留给读者补全', '细节聚焦：一个具体物象压过一段抒情', '节奏克制：短句为主、句号多，形容词与副词省着用', '情感延迟引爆：铺垫长、爆发短，最痛处反而最平静', '现实质感：写生计、账目、天气、劳作，贴着日常'],
        risks: ['克制≠干瘪：冷叙述仍要细节有支点，通篇空镜头只是干写', '冰山≠信息不全：藏到无迹可寻就是故弄玄虚', '抒情不可直给但可借物：把情感删干净同样失败', '白描≠记账：无取舍罗列，现实感写成流水账'],
        tech: '白描 · 冰山留白 · 叙事距离 · 细节聚焦',
        src: '类型原型（文学传统，无单一作者）',
      },
    ];

    // ===== 技法地图数据（速查版，完整自检清单见 diaolong-style-atlas 技能）=====
    const TECHNIQUES = [
      { name: '白描', def: '不加修饰的动作直陈与物象勾画——「看见什么写什么」，让事实自己说话。', when: '场景交代、动作场面、冷感叙事、市井风物。' },
      { name: '通感', def: '打通感官的比喻焊接——用触觉写声音、用味觉写颜色，制造陌生又准确的感受。', when: '写情绪、写氛围，需要一句点亮全段的比喻时。' },
      { name: '意象系统', def: '选一个核心意象贯穿全篇，三现变奏——同一意象在不同情节里负载不同情绪。', when: '想给全文一条隐秘的情感暗线时。' },
      { name: '冰山留白', def: '只写八分之一——删掉解释与总结，把关键信息藏进潜台词与未说出口的话。', when: '写告别、冲突、悬念，想让读者自己补全时。' },
      { name: '叙事距离', def: '调整镜头与人物内心的距离——贴脸近距写心理，旁观远距写冷感。', when: '定全篇视角基调，或单场戏的情绪强度时。' },
      { name: '意识流', def: '随人物思绪自由流转——记忆、联想、独白穿插，时间线打乱但情绪线不断。', when: '写回忆、崩溃、发呆，把内心戏写出流动性时。' },
      { name: '节奏', def: '长短句交替形成呼吸——短句提速、长句沉缓，段落长短即情绪节拍。', when: '每一段都适用；战斗加速、抒情放缓、结尾收束。' },
      { name: '反讽', def: '表面与实情的落差——正话反说、装傻充愣、黑色幽默，让读者会心一笑后发凉。', when: '讽刺、荒诞、自嘲，想给文字加一层智性时。' },
      { name: '比喻与隐喻系统', def: '用另一物照亮此物——句内比喻是一次性焊接，隐喻系统让同一套喻体在全文反复出现、层层加深，把「像」经营成「是」。', when: '把抽象之物写具体、给人物配专属喻体、用隐喻链串起主题时。' },
      { name: '自由间接引语', def: '让人物的心声渗入叙述——第三人称外壳承载人物口吻，不加引号、不写「他想」，读者不知不觉滑进人物内心。', when: '贴着人物写内心戏而不打断叙述节奏，第三人称限知视角的标配。' },
      { name: '视角与聚焦', def: '谁在看、谁在说、谁知道多少——全知、限知与不可靠叙述的选择与切换纪律，信息差决定悬念与共情。', when: '限知造悬念与代入，全知造史诗与命运感，不可靠叙述写记忆与欺骗时。' },
      { name: '对话与潜台词', def: '让人物在说出来的话之下携带没说出来的话——对话的功能不是传递信息，而是演关系。', when: '关系转折（争吵、试探、告别）、用说话方式塑造人物时。' },
      { name: '细节聚焦', def: '从万千细节中只写「这一个」——以一当十的 significant detail，同时承担叙事、人物与情感，一滴水见整条河。', when: '重场景的情感落点、用细节完成人物小传时。' },
      { name: '蒙太奇与场景并置', def: '把两个或多个场景硬剪在一起，让并置本身产生对照、暗示与情绪共振，省去过渡与解释。', when: '多线叙事高潮交汇、今昔对照、群像快速转场时。' },
      { name: '声音与音韵', def: '让文字本身发出声音——音节长短、双声叠韵、平仄起伏共同制造音乐性，意义先于逻辑、通过声音抵达。', when: '抒情段落与景物描写、章节收束的「余音」、诗歌化段落。' },
      { name: '排比与复沓', def: '以结构性重复制造气势——排比是同构句式并列，复沓是同一语句在关键位置反复；重复中有变奏，情绪递进登顶。', when: '情绪登顶的咏叹、大场面与群像、主题句的首尾复沓时。' },
    ];

    // ===== 公文专区数据（与 skills/diaolong-gongwen 同步维护）=====
    const DOC_TYPES = [
      { name: '通知', use: '向下级或相关单位发布事项、传达要求、部署工作，要求遵照执行。' },
      { name: '请示', use: '向上级机关请求指示、批准事项，一文一事、事前请示。' },
      { name: '报告', use: '向上级汇报工作、反映情况、答复询问，不夹带请示事项。' },
      { name: '批复', use: '上级答复下级请示事项，明确同意与否及执行要求。' },
      { name: '函', use: '不相隶属机关之间商洽工作、询问答复问题、请求批准。' },
      { name: '纪要', use: '记载会议主要情况和议定事项，供参会单位遵守执行。' },
      { name: '通报', use: '表彰先进、批评错误、传达重要精神和重要情况。' },
      { name: '决定', use: '对重要事项作出决策部署、奖惩或变更撤销下级不适当决定。' },
      { name: '讲话稿', use: '会议、活动上的口头表达文稿，兼顾政策表述与现场感染力。' },
      { name: '工作总结', use: '回顾一段时期工作，梳理做法成效与问题，谋划下一步安排。' },
      { name: '信息简报', use: '向上级或平级简要反映工作动态、经验做法与重要情况。' },
    ];

    // ===== 语言包 =====
    // 64 份名家技法档案卡（与 converter.js 的 AUTHORS 同步；label 是 convert 的 target）
    const AUTHORS = [
    { label: '鲁迅', en: 'Lu Xun', lang: 'zh', pos: "白描传神第一人：用最少的话，写最重的事。", techs: ["白描传神","反讽的落差结构","意象的重复与变形","炼字：动词的选择"] },
    { label: '萧红', en: 'Xiao Hong', lang: 'zh', pos: "北中国大地的女儿：用孩子的眼睛，写下大人不敢看的残酷与荒凉。", techs: ["童年视角的散文化叙事","众生相的并置铺排","北地风物与残酷并置","越轨的女性书写"] },
    { label: '路遥', en: 'Lu Yao', lang: 'zh', pos: "黄土地的苦难尊严书写者：让受苦成为人物站直的姿态。", techs: ["苦难兑换成劳动","时代进程写进一张指标","夹缝人的两套坐标","黄土地意象的朴素互文"] },
    { label: '陈忠实', en: 'Chen Zhongshi', lang: 'zh', pos: "关中大地的民族秘史书写者：以一家一族写尽一方水土。", techs: ["家族编年承载民族史","方言与物产织出地域质感","传说意象立价值标尺","地方志式的沉稳史笔"] },
    { label: '钱钟书', en: 'Qian Zhongshu', lang: 'zh', pos: "学院小说传统的源头：用学者的冷峭把人情世故写成一串漂亮的比喻。", techs: ["冷峭讽刺：不带火气的讥诮","博喻与通感：把抽象写成可触摸","知识分子腔的还原：语言即身份","对话机锋：人人话里有话"] },
    { label: '史铁生', en: 'Shi Tiesheng', lang: 'zh', pos: "轮椅上的哲思者：把苦难写成风景，把风景写成命运。", techs: ["风景作为心象：地坛的四季是心境的投影","哲思与叙事的交替节奏","配角的白描：以母亲为例","轮椅视角的静观"] },
    { label: '沈从文', en: 'Shen Congwen', lang: 'zh', pos: "湘西的歌者：用最温柔的笔，写最深最静的悲剧。", techs: ["抒情风景与人事互映","克制的悲剧：不渲染，只呈现","湘西方言与民歌入文","叙事者的温柔距离"] },
    { label: '汪曾祺', en: 'Wang Zengqi', lang: 'zh', pos: "京派最后一位大家：把日子写回日子本身，烟火气里藏着一股温润的文气。", techs: ["烟火细节：把日子写具体","口语雅化：短句与方言入文","散文化结构：情节淡化的从容","日常仪式感：一顿饭的郑重"] },
    { label: '张爱玲', en: 'Zhang Ailing', lang: 'zh', pos: "都市经验的冷眼书写者：用月亮、镜子与电车声，把人情的底子照成一片苍凉。", techs: ["都市意象系统：让物件说话","心理白描：用动作写心思","反高潮：该炸的地方轻轻放下","冷峭比喻与反讽：漂亮的话说残酷的事"] },
    { label: '张枣', en: 'Zhang Zao', lang: 'zh', pos: "现代汉语诗性标杆：让古典意象在当代汉语里重新醒来，诗可朗读，也可回味。", techs: ["陌生化搭配：让词语重新相遇","古典意象转生：镜、鹤、梅的当代用法","音韵经营：让诗句可朗读","抒情克制：话说一半的留白"] },
    { label: '莫言', en: 'Mo Yan', lang: 'zh', pos: "感觉的爆炸者：把不可见的世界写成可以摸、可以闻、可以尝的。", techs: ["感觉轰炸与通感扩张","魔幻现实与民间叙事的缝合","肉体化的苦难书写","多声部叙事与视角轮转"] },
    { label: '阿来', en: 'A Lai', lang: 'zh', pos: "以傻子之眼写历史尘埃：用最干净的眼睛看最复杂的权力。", techs: ["傻子视角的陌生化","诗性意象链","神性长在日常里","权力的缓慢漏风"] },
    { label: '王安忆', en: 'Wang Anyi', lang: 'zh', pos: "把城市写进一粥一饭：日常细节里藏着整座城的命运。", techs: ["日常细节的生活流","城市与女性命运的互文","弄堂讲闲话的叙事腔","时间的慢镜头与空间的器物史"] },
    { label: '张炜', en: 'Zhang Wei', lang: 'zh', pos: "大地上的长卷叙述者：用田野般的耐心铺陈苦难与诗性。", techs: ["长卷式叙述的呼吸感","土地意象系统：高原、海与林子","克制的抒情：让风物承载苦难","精神坚守主题的复调表达"] },
    { label: '贾平凹', en: 'Jia Pingwa', lang: 'zh', pos: "秦岭商州的记传者：让方言、民俗与神秘在日常琐碎里落地生根。", techs: ["方言与乡土肌理","细节写实的生活流","神秘意象与民俗","文白夹杂的语感"] },
    { label: '迟子建', en: 'Chi Zijian', lang: 'zh', pos: "北国风雪里的温情书记员：把死亡写得干净，把离别写得暖和。", techs: ["北国风物与死亡书写","温情克制","时间的大跨度叙事","意象的洁净感"] },
    { label: '刘震云', en: 'Liu Zhenyun', lang: 'zh', pos: "把话绕成圈、把日子掰成理的说书人：在市井闲谈里挖出中国人的孤独与荒诞。", techs: ["绕：话术的循环与荒诞","一句话的复沓结构","市井对话的冷幽默","琐碎日常里的哲学"] },
    { label: '苏童', en: 'Su Tong', lang: 'zh', pos: "南方水汽里的残酷抒情诗人：把美丽和腐朽放在同一张照片里冲洗。", techs: ["南方阴柔意象","残酷抒情：美丽与毁灭并置","第一人称的幽暗视角","场景的镜头感"] },
    { label: '王蒙', en: 'Wang Meng', lang: 'zh', pos: "语言的狂欢者：把意识流嫁接进本土经验，用笑声与排比化解历史的沉重。", techs: ["意识流的本土化运用","语言的风趣与排比轰炸","政治抒情与讽喻的平衡","时间跳跃的蒙太奇"] },
    { label: '梁晓声', en: 'Liang Xiaosheng', lang: 'zh', pos: "平民中国的书记员：用近乎笨拙的诚实，记下普通人在时代碾压下的体面与温情。", techs: ["平民史诗的长线结构","苦难中的温情细节","知青与城乡二元书写","朴素直接的叙事伦理"] },
    { label: '刘心武', en: 'Liu Xinwu', lang: 'zh', pos: "市井北京的切片师：在一座四合院的一天里，切出整座城市的人情冷暖。", techs: ["北京胡同的市井群像","一天结构的横断面叙事","平民视角的世态人心","白描式的风俗画"] },
    { label: '余华', en: 'Yu Hua', lang: 'zh', pos: "极简的酷吏：用最冷最省的句子，写最烫最疼的人生。", techs: ["极简冷峻的语言：动词精准，形容词极俭","平静语调写极端事件","重复与变奏的结构","细节的残酷聚焦"] },
    { label: '格非', en: 'Ge Fei', lang: 'zh', pos: "江南水汽里的梦境织造者：让历史、梦幻与诗在迷宫里互相寻找。", techs: ["梦境入史的织法","谜面式叙事","博物细节的知识肌理","理想主义者的反讽"] },
    { label: '李洱', en: 'Li Er', lang: 'zh', pos: "知识分子的杂语采风官：让整个时代的学问、闲话与尴尬在一部书里开会。", techs: ["知识杂语织网","反讽与自我拆解","闲话铺陈大信息","场景并置的全景感"] },
    { label: '徐则臣', en: 'Xu Zechen', lang: 'zh', pos: "运河上的时间摆渡人：让一条河同时流着一百年的家国与人心。", techs: ["运河意象系统","历史与当代的双线蒙太奇","节奏的收与放","物件里的历史分量"] },
    { label: '金宇澄', en: 'Jin Yucheng', lang: 'zh', pos: "弄堂口听壁脚的记录员：让几十张嘴把一座城的几十年讲给你听。", techs: ["沪语腔调的对话叙事","对话撑起故事","淡笔写浓情","场景并置的城市史"] },
    { label: '刘亮程', en: 'Liu Liangcheng', lang: 'zh', pos: "村庄里的万物通灵者：让风、草、驴和梦都开口讲同一件事。", techs: ["万物有灵的视角","梦境为门的叙事","风一样的声音与韵律","大与小并置的透视"] },
    { label: '毕飞宇', en: 'Bi Feiyu', lang: 'zh', pos: "黑暗里的感官翻译官：把看不见的世界翻译成指尖、耳膜与呼吸。", techs: ["触觉优先的感知世界","自由间接引语的内心贴合","精准细节里的刀锋","平常场景里的暗涌"] },
    { label: '海明威', en: 'Hemingway', lang: 'en', pos: "The iceberg: seven-eighths of the story under the water.", techs: ["Omission (the iceberg theory)","Short declarative sentences, varied by cadence","Dialogue as action","Concrete nouns, no abstractions"] },
    { label: '约翰·威廉斯', en: 'John Williams', lang: 'en', pos: "The quiet grandeur of an ordinary life, told at a distance without a single raised voice.", techs: ["Distanced third-person reportage","Emotion through action","The dignity of the unremarkable","Anti-climax structure"] },
    { label: '契诃夫', en: 'Chekhov', lang: 'en', pos: "The quiet witness: nothing happens, everything is at stake.", techs: ["Everydayness (the uneventful as material)","Objective narration (no judgment from the narrator)","Implication over statement (the iceberg before the iceberg)","Open endings"] },
    { label: '福楼拜', en: 'Flaubert', lang: 'en', pos: "Le mot juste: the search for the one exact word, pursued until the sentence has the hardness of a law.", techs: ["Le mot juste (the exact word)","Free indirect discourse, used sparingly","Impassibilité (the narrator's level voice)","Realism of the exact, unadorned detail"] },
    { label: '伍尔夫', en: 'Woolf', lang: 'en', pos: "Consciousness itself as plot: a day's time, a mind's tide, and everything decided before anyone speaks.", techs: ["The rhythmic stream of consciousness","Sensory detail and synaesthesia","Elastic time (clock time vs. mind time)","Two-voice counterpoint"] },
    { label: '福克纳', en: 'Faulkner', lang: 'en', pos: "The past is never dead; Faulkner's novels are built so that the reader feels that sentence instead of hearing it.", techs: ["Multi-perspective juxtaposition","The image system of a place","Collapsed, nonlinear time","The long sentence as breath control"] },
    { label: '马尔克斯', en: 'García Márquez', lang: 'en', pos: "The impossible told in the plainest tone, priced and dated like produce.", techs: ["The matter-of-fact fantastic","Prolepsis: the end announced before the beginning","The multigenerational family as one organism","Sensory feast under a level voice"] },
    { label: '阿斯图里亚斯', en: 'Asturias', lang: 'en', pos: "Myth and reality superposed: the cosmos behind the market stall.", techs: ["Superposition of myth and present reality","Incantatory, cadenced prose","Allegorized political satire","The word as substance (naming and re-naming)"] },
    { label: '博尔赫斯', en: 'Borges', lang: 'en', pos: "Fiction wearing the face of scholarship: the labyrinth that contains itself.", techs: ["The story as thought experiment","The invented source (pseudo-scholarship)","The mirror and the double","Compression to the essential"] },
    { label: '卡夫卡', en: 'Kafka', lang: 'en', pos: "The dream recorded like a deposition: exact detail, impossible premise.", techs: ["The bureaucratic sublime","The literalized metaphor, developed with rigor","Dream logic: meticulous detail inside an unanchored frame","The reasonable man, cooperating with the absurd"] },
    { label: '加缪', en: 'Camus', lang: 'en', pos: "Sun, sea, and the act: ethics with no word of doctrine.", techs: ["The neutral sentence","The sun-and-sea image system","The ethical crisis staged, not argued","The confession that indicts the listener"] },
    { label: '村上春树', en: 'Murakami', lang: 'en', pos: "The ordinary told so calmly that the surreal enters without knocking.", techs: ["The flat register for impossible events","The object-and-music image system","Urban loneliness as a matter-of-fact tone","Dual-track structure"] },
    { label: '东野圭吾', en: 'Higashino', lang: 'en', pos: "The whodunit told as a study of why, not who.", techs: ["Split information streams","Layered motive reversal","The crime as human study","The ordinary detail as suspense engine"] },
    { label: '川端康成', en: 'Kawabata', lang: 'en', pos: "Beauty perceived as loss, in sentences that barely touch the page.", techs: ["Mono no aware: the pathos of things","Minimalist sensory rendering","Restrained death aesthetics","Nature mirroring the heart"] },
    { label: '卡尔维诺', en: 'Calvino', lang: 'en', pos: "The weight of the world lifted into pattern, play, and fable.", techs: ["Lightness as method","The frame and the variation","Metafictional play","The idea made visible: cities and cosmos"] },
    { label: '雨果', en: 'Victor Hugo', lang: 'en', pos: "The novel as cathedral: one huge idea built stone by stone with panoramic montage and cosmic antithesis.", techs: ["imagery system","montage & juxtaposition","parallelism & refrain","metaphor system"] },
    { label: '莎士比亚', en: 'William Shakespeare', lang: 'en', pos: "The playwright of everyone's interior: verse that turns thought, doubt, and desire into audible music.", techs: ["metaphor system","dialogue & subtext","sound & musicality","irony"] },
    { label: '狄更斯', en: 'Charles Dickens', lang: 'en', pos: "The city as body: streets, fogs, and institutions made alive by one telling detail after another.", techs: ["selective detail","dialogue & subtext","imagery system","parallelism & refrain"] },
    { label: '泰戈尔', en: 'Rabindranath Tagore', lang: 'en', pos: "Mystic lyric turned to English prose-poetry: a lantern of imagery lighting the road to the infinite.", techs: ["imagery system","rhythm","metaphor system","sound & musicality"] },
    { label: '马克·吐温', en: 'Mark Twain', lang: 'en', pos: "America's deadpan ironist: a boy's vernacular voice carrying the whole moral weight of the Mississippi.", techs: ["irony","dialogue & subtext","point of view & focalization","selective detail"] },
    { label: '欧·亨利', en: 'O. Henry', lang: 'en', pos: "The city-story engineer: small exact objects, warm irony, and a reversal timed to the last sentence.", techs: ["selective detail","irony","narrative distance","rhythm"] },
    { label: '莫泊桑', en: 'Guy de Maupassant', lang: 'en', pos: "The objective eye: one significant detail chosen instead of a hundred, then a twist to pay it off.", techs: ["baimiao","selective detail","irony","narrative distance"] },
    { label: '歌德', en: 'Johann Wolfgang von Goethe', lang: 'en', pos: "The complete poet of striving: verse that sings, a devil who quips, a soul that splits in two.", techs: ["metaphor system","sound & musicality","irony","point of view & focalization"] },
    { label: '茨威格', en: 'Stefan Zweig', lang: 'en', pos: "A soul pushed to its limit, told by a listener who cannot save it.", techs: ["Narrative distance","Stream of consciousness","Rhythm","Metaphor system"] },
    { label: '普希金', en: 'Alexander Pushkin', lang: 'en', pos: "A poet's discipline applied to prose: plain nouns, bare verbs, not one word wasted.", techs: ["Baimiao","Irony","Dialogue & subtext","Rhythm"] },
    { label: '贝克特', en: 'Samuel Beckett', lang: 'en', pos: "Reduction as expression: the less there is, the more it says.", techs: ["Parallelism & refrain","Dialogue & subtext","Rhythm","Baimiao"] },
    { label: '简·奥斯汀', en: 'Jane Austen', lang: 'en', pos: "The marriage market observed with a scalpel and a smile.", techs: ["Free indirect discourse","Irony","Dialogue & subtext","Selective detail"] },
    { label: '塞万提斯', en: 'Miguel de Cervantes', lang: 'en', pos: "The first modern novel: an idealist and a realist on the same road.", techs: ["Narrative distance","Irony","Dialogue & subtext","Montage & juxtaposition"] },
    { label: '巴尔扎克', en: 'Honoré de Balzac', lang: 'en', pos: "The novelist as clerk of the modern age, writing the inventory of everything.", techs: ["Selective detail","Metaphor system","Narrative distance","Rhythm"] },
    { label: '爱伦·坡', en: 'Edgar Allan Poe', lang: 'en', pos: "Every word chosen for one effect, and the effect is dread.", techs: ["Sound & musicality","Rhythm","Stream of consciousness","Imagery system"] },
    { label: '托尔斯泰', en: 'Tolstoy', lang: 'en', pos: "The mind made visible: conscience written into the body.", techs: ["Defamiliarization: the familiar seen for the first time","The refracted event: one scene, several minds","The body as the courtroom of conscience","History and household in one breath"] },
    { label: '陀思妥耶夫斯基', en: 'Dostoevsky', lang: 'en', pos: "Ideas with pulses: every character argues at full strength.", techs: ["The polyphonic argument: ideas that bleed","Thought as dialogue: the mind arguing with itself","The scandal scene: pressure until someone breaks","Thresholds and cramped rooms: the city as the soul's corridor"] },
    { label: '普鲁斯特', en: 'Proust', lang: 'en', pos: "Memory as plot: time recovered through the senses.", techs: ["Involuntary memory: the trigger that opens a world","The periodic sentence: thought unfolding as syntax","The salon under a microscope","One person, many selves: identity as a series across time"] },
    { label: '托马斯·曼', en: 'Thomas Mann', lang: 'en', pos: "Irony as climate: the narrator's distance at every temperature.", techs: ["Irony as climate: affection and mockery in one breath","The leitmotif: small returns that accrue","The debate as drama: ideas given a temperature","Suspended time: the tempo of the mountain"] },
    { label: '托妮·莫里森', en: 'Toni Morrison', lang: 'en', pos: "Memory that will not behave: the past made present.", techs: ["The chorus: a community's voice as narrator","The past as presence: memory that occupies the room","Speech rhythms as prose engine: the sentence as the voice","Myth and song as the story's spine"] },
    { label: '爱丽丝·门罗', en: 'Alice Munro', lang: 'en', pos: "A whole life in thirty pages: time folded.", techs: ["The time-leap: decades inside a sentence","The small town as a total world","The deferred disclosure: endings that re-open the story","Unheroic interiority: the ordinary woman's consciousness"] },
    ];
    const zh = {
      panel: '雕龙',
      subtitle: '让 AI 写得更像文学，更不像 AI',
      tabLint: '文笔体检',
      tabStyles: '风格谱系',
      tabAtlas: '技法地图',
      tabAuthors: '名家档案',
      tabGongwen: '公文专区',
      auSecZh: '中文名家（28 位）',
      auSecEn: '世界文学（36 位）',
      auTech: '代表技法',
      auHint: '点卡片可一键按该作家的技法改写文本（档案仅拆解可学技法，不模仿在版权保护期内的文风表达）。',
      inputPlaceholder: '把要体检的文字粘进来（建议 300 字以上，最多 2 万字）…',
      langLabel: '语言',
      langAuto: '自动',
      langZh: '中文',
      langEn: '英文',
      run: '开始体检',
      runAgain: '重新体检',
      charCount: '共 {n} 字',
      emptyTitle: '贴进一段文字，测一测机器味',
      emptyBody: '体检会给出：句长节奏、副词与感叹号密度、AI 腔词命中、排比与主语重复，以及 P1/P2 分级问题清单。',
      conclusion: '体检结论',
      clean: '整体干净，未触发阈值',
      p1Count: 'P1 问题 {n} 处',
      p2Count: 'P2 提示 {n} 处',
      stats: '基础统计',
      stChars: '字数',
      stParagraphs: '段落',
      stSentences: '句子',
      stAvgLen: '句均长',
      stStd: '句长波动',
      stLongest: '最长句',
      density: '密度指标（每千字）',
      dAdverb: '副词',
      dExclaim: '感叹号',
      dEllipsis: '省略号',
      dDe: '「的」字',
      aiFlavor: 'AI 腔词命中',
      aiFlavorNone: '未命中常见 AI 腔词',
      parallel: '排比同构',
      parallelHits: '发现 {n} 处连续同开头句式',
      parallelNone: '未发现连续排比开头',
      pronoun: '主语重复',
      pronounHits: '高频开头「{c}」占 {p}%',
      issues: '问题清单',
      issuesNone: '没有触发阈值的问题，文字挺干净。',
      sevP1: 'P1 · 需处理',
      sevP2: 'P2 · 可优化',
      suggestion: '建议',
      copyReport: '复制体检报告',
      copyPrompt: '复制改写提示',
      copied: '已复制',
      copyFailed: '复制失败，请手动复制',
      reportTitle: '雕龙文笔体检报告',
      reportSummary: '结论',
      toolTitle: '雕龙 · 文笔体检',
      toolNoData: '未读取到体检数据',
      toolIssues: '问题摘要',
      goChat: '带着报告去对话',
      goChatPrompt: '请根据下面的体检报告帮我改写这段文字：先逐条处理 P1 问题，再酌情优化 P2；保持原意与情节不变，只提升文笔、去机器味。\n\n【体检报告】\n{report}\n\n【原文】\n{text}',
      styleFeats: '风格画像',
      styleRisks: '雷区',
      styleTech: '可配技法',
      styleSrc: '标签出处',
      atlasHint: '速查版：每个技法的判别特征、自检清单与组合规则，见 diaolong-style-atlas 技能。',
      shortSample: '样本较短，指标仅供参考。',
      gwSecDocs: '文种卡',
      gwDocUse: '用途',
      gwSecPlain: '白话转官话',
      gwPlainPh: '把白话内容粘进来，如「我们打算搞一次检查」…',
      gwPlainBtn: '复制转写提示',
      gwRedline: '真实性红线',
      gwRedlineBody: '不虚构数据案例、政策法规须核验、AI 稿需人工复核后方可使用',
      gwCardPrompt: '你是资深机关文秘。请把以下材料写成一篇真实、规范、能直接送审的【{type}】。\n先清点材料：已给出的事实（谁、何时、何地、何事、结果）、材料暗示但没明说的要素（发文目的、主送对象）、待补信息（数字、日期、人名、文件号）。\n再搭骨架：按该文种结构组织（标题/主送机关/缘由/事项/要求/落款），材料里有的部分写足，没有的不硬凑；一段一意，结论放段首。\n官话转化：不是逐句换词，而是把白话重组为公文逻辑——点明目的、支撑理由、提出要求、给出依据，再落笔；措辞庄重、准确、朴实、精炼，形容词与程度副词克制，让事实自己说话。\n真实性红线（这是文秘的分寸）：不虚构任何数据、数字、人名、地名、案例、引文与政策文号；材料没给的写「××」并在文末「〔待补信息〕」逐项列出；拿不准的政策依据写「××〔请核实〕」；不越权承诺、不替领导表态。\n输出：公文全文（含标题与落款位）+ 文末「〔待补信息〕」清单（无「××」则省）。\n\n材料如下：\n\n',
      gwPlainPrompt: '你是资深机关文秘。请把下面这段白话信息转化为规范的公文表达。\n先判断信息性质：是汇报成绩、请示事项、部署工作，还是通报情况？这决定逻辑骨架。\n再重组：不是逐句换词，而是先想清楚每句话在公文里该承担什么职能——点明目的、支撑理由、提出要求、给出依据，再落笔；措辞庄重、准确、朴实、精炼，句式长短跟着职能走，短句传要求、长句载依据。\n真实性红线（这是文秘的分寸）：不虚构任何数据与事实，未知信息用「××」占位；政策依据不得编造，拿不准写「××〔请核实〕」。\n只输出转化后的正文。\n\n白话原文：\n\n{text}',
      convertPlaceholder: '把要改写的文字粘进来，点一张卡片立即改写…',
      convertBtn: '改写',
      converting: '正在改写…',
      convertFailed: '改写失败：{msg}',
      convertEmpty: '请先粘贴要改写的文字',
      copyResult: '复制结果',
      addToChat: '在对话中继续',
      remoteMissing: '未连上宿主改写服务（重启 DSH 后生效），已回退为复制提示词。',
      autoPick: '智能选型',
      autoPickSub: '让 AI 判断最合适的风格',
      autoPickTag: '不指定风格：先按文本性质、读者场景与情绪基调选型，再用所选主风格改写（最多一主一辅）。',
      autoPickBtn: '自动选型并改写',
      fusionPick: '融会贯通',
      fusionPickSub: '风格 × 技法 × 作家，古今中外不限',
      fusionPickTag: '不指定任何工具：AI 从 27 风格、16 技法、64 位中外作家档案中自行选型（写中文也能用外国作家技法），输出方案并改写。',
      fusionPickBtn: '融会贯通改写',
    };
    const en = {
      panel: 'Diaolong',
      subtitle: 'Make AI write like literature, not like AI',
      tabLint: 'Prose checkup',
      tabStyles: 'Style profiles',
      tabAtlas: 'Technique atlas',
      tabAuthors: 'Authors',
      tabGongwen: 'Officialese',
      auSecZh: 'Chinese authors (28)',
      auSecEn: 'World literature (36)',
      auTech: 'Signature techniques',
      auHint: 'Click a card to rewrite with that author\'s techniques. Dossiers dissect learnable craft only.',
      inputPlaceholder: 'Paste the text to check (300+ chars recommended, 20k max)…',
      langLabel: 'Language',
      langAuto: 'Auto',
      langZh: 'Chinese',
      langEn: 'English',
      run: 'Run checkup',
      runAgain: 'Run again',
      charCount: '{n} chars',
      emptyTitle: 'Paste some text and find the machine-flavor',
      emptyBody: 'The checkup reports: sentence rhythm, adverb/exclamation density, AI-flavor phrases, parallel openings, subject repetition, and P1/P2 issues.',
      conclusion: 'Conclusion',
      clean: 'Clean overall, no thresholds hit',
      p1Count: '{n} P1 issue(s)',
      p2Count: '{n} P2 note(s)',
      stats: 'Basic stats',
      stChars: 'Chars',
      stParagraphs: 'Paragraphs',
      stSentences: 'Sentences',
      stAvgLen: 'Avg sentence',
      stStd: 'Len spread',
      stLongest: 'Longest',
      density: 'Density (per 1k chars)',
      dAdverb: 'Adverbs',
      dExclaim: 'Exclaim',
      dEllipsis: 'Ellipsis',
      dDe: '「的」',
      aiFlavor: 'AI-flavor hits',
      aiFlavorNone: 'No common AI-flavor phrases',
      parallel: 'Parallel openings',
      parallelHits: '{n} run(s) of same-start sentences',
      parallelNone: 'No parallel openings',
      pronoun: 'Subject repetition',
      pronounHits: 'Top opening "{c}" at {p}%',
      issues: 'Issues',
      issuesNone: 'No thresholds hit. The text is fairly clean.',
      sevP1: 'P1 · fix',
      sevP2: 'P2 · optional',
      suggestion: 'Suggestion',
      copyReport: 'Copy report',
      copyPrompt: 'Copy rewrite prompt',
      copied: 'Copied',
      copyFailed: 'Copy failed, copy manually',
      reportTitle: 'Diaolong prose checkup',
      reportSummary: 'Summary',
      toolTitle: 'Diaolong · prose checkup',
      toolNoData: 'No checkup data found',
      toolIssues: 'Issue summary',
      goChat: 'Take report to chat',
      goChatPrompt: 'Rewrite the passage below according to the checkup report: fix every P1 first, then improve P2 where sensible; keep the meaning and plot intact, only raise the prose and remove the machine flavor.\n\n[Report]\n{report}\n\n[Original text]\n{text}',
      styleFeats: 'Profile',
      styleRisks: 'Pitfalls',
      styleTech: 'Techniques',
      styleSrc: 'Origin',
      atlasHint: 'Quick reference. For discriminators, checklists and combos see the diaolong-style-atlas skill.',
      shortSample: 'Short sample, treat the metrics as rough hints.',
      gwSecDocs: 'Document types',
      gwDocUse: 'Use',
      gwSecPlain: 'Plain speech → officialese',
      gwPlainPh: 'Paste plain speech here, e.g. "we plan to run a check-up"…',
      gwPlainBtn: 'Convert now',
      gwRedline: 'Truth red lines',
      gwRedlineBody: 'No fabricated data or cases; laws and policies must be verified; AI drafts need human review before use',
      gwCardPrompt: 'You are a senior government clerk. Draft the material below into a factual, proper, submission-ready {type}.\nFirst take stock: given facts (who / when / where / what / outcome), elements implied but unstated (purpose of the document, addressee), and missing information (figures, dates, names, document numbers).\nThen build the skeleton: follow the document structure (title / addressee / grounds / matters / requirements / signature block); write fully the parts the material supports and do not pad the rest; one idea per paragraph, conclusion first.\nOfficialese conversion: do not translate word by word — first decide what each sentence must do in the document (state the purpose, support the grounds, issue the requirement, cite the basis), then write; solemn, accurate, plain, concise; keep adjectives and intensifiers restrained and let the facts speak.\nTruth red line (this is a clerk\'s discretion, not a rulebook): fabricate no data, figures, names, places, cases, quotations or document numbers; mark anything the material does not give with "××" and list every "××" in a final "[To be filled]" section; cite uncertain policy grounds as "×× [verify]"; make no unauthorized commitments and do not speak for the leadership.\nOutput: the full document (title and signature block included) plus the "[To be filled]" list — omit the list when there are none.\n\nMaterial:\n\n',
      gwPlainPrompt: 'You are a senior government clerk. Convert the plain speech below into proper official prose.\nFirst judge what the information is: reporting results, requesting approval, deploying work, or circulating a situation? That decides the logical skeleton.\nThen reorganize: do not translate word by word — first decide what each sentence must do in official prose (state the purpose, support the grounds, issue the requirement, cite the basis), then write; solemn, accurate, plain, concise; sentence length follows function — short sentences carry requirements, long ones carry grounds and background.\nTruth red line (this is a clerk\'s discretion, not a rulebook): fabricate no data or facts; mark unknown information with "××"; invent no policy grounds — cite uncertain ones as "×× [verify]".\nOutput only the converted text.\n\nPlain speech:\n\n{text}',
      convertPlaceholder: 'Paste the text to rewrite, then click a card to convert…',
      convertBtn: 'Convert',
      converting: 'Converting…',
      convertFailed: 'Conversion failed: {msg}',
      convertEmpty: 'Paste some text first',
      copyResult: 'Copy result',
      addToChat: 'Continue in chat',
      remoteMissing: 'Host conversion service unavailable (restart DSH to enable); fell back to copying the prompt.',
      autoPick: 'Auto match',
      autoPickSub: 'Let AI pick the right style',
      autoPickTag: 'No style in mind: judge the text (nature, audience, mood), pick a primary style (optionally one auxiliary), then rewrite.',
      autoPickBtn: 'Auto-match & rewrite',
      fusionPick: 'Fusion',
      fusionPickSub: 'Style × technique × author, any language',
      fusionPickTag: 'No tool in mind: the AI picks from 27 styles, 16 techniques and 49 Chinese & world author dossiers on its own (Chinese prose may use a Western writer\u2019s craft and vice versa), then rewrites with a plan line.',
      fusionPickBtn: 'Fuse & rewrite',
    };

    // ===== 样式 =====
    const CSS = [
      '.dl-root{display:flex;flex-direction:column;height:100%;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);overflow:hidden}',
      '.dl-head{padding:20px 24px 0;flex:none}',
      '.dl-title{font-size:18px;font-weight:600;line-height:1.3}',
      '.dl-sub{color:var(--dsw-alias-label-tertiary);font-size:12px;margin-top:4px}',
      '.dl-tabs{display:flex;gap:2px;padding:14px 24px 0;border-bottom:1px solid var(--dsw-alias-border-l1);flex:none}',
      '.dl-tab{padding:8px 14px;font-size:13px;color:var(--dsw-alias-label-secondary);background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;font-family:inherit}',
      '.dl-tab:hover{color:var(--dsw-alias-label-primary)}',
      '.dl-tab-on{color:var(--dsw-alias-label-primary);border-bottom-color:var(--dsw-alias-brand-primary);font-weight:600}',
      '.dl-body{flex:1;min-height:0;overflow:auto}',
      '.dl-lint{display:flex;gap:14px;padding:16px 24px;min-height:100%;box-sizing:border-box}',
      '.dl-lint-left{flex:0 0 42%;display:flex;flex-direction:column;gap:10px;min-width:280px}',
      '.dl-lint-right{flex:1;min-width:0}',
      '.dl-textarea{flex:1;resize:none;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:12px;font-size:13px;line-height:1.7;color:var(--dsw-alias-label-primary);font-family:inherit;outline:none}',
      '.dl-textarea:focus{border-color:var(--dsw-alias-brand-primary)}',
      '.dl-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.dl-char-count{font-size:12px;color:var(--dsw-alias-label-tertiary);margin-right:auto}',
      '.dl-lang-label{font-size:12px;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;gap:6px}',
      '.dl-select{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:6px 8px;color:var(--dsw-alias-label-primary);font-size:13px;font-family:inherit;outline:none}',
      '.dl-btn{background:var(--dsw-alias-brand-primary);color:#fff;border:none;border-radius:6px;padding:8px 16px;font-size:13px;cursor:pointer;font-family:inherit}',
      '.dl-btn:disabled{opacity:.45;cursor:not-allowed}',
      '.dl-btn-ghost{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:6px 12px;font-size:12px;cursor:pointer;font-family:inherit}',
      '.dl-btn-ghost:hover{border-color:var(--dsw-alias-border-l2)}',
      '.dl-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;min-height:260px;gap:8px;color:var(--dsw-alias-label-tertiary)}',
      '.dl-empty-title{font-size:15px;color:var(--dsw-alias-label-secondary);font-weight:600}',
      '.dl-empty-body{font-size:12px;max-width:420px;text-align:center;line-height:1.7}',
      '.dl-report{display:flex;flex-direction:column;gap:14px;padding-bottom:24px}',
      '.dl-report-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.dl-chip{display:inline-block;margin:3px 4px 3px 0;padding:2px 9px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);font-size:12px;color:var(--dsw-alias-label-secondary)}',
      '.dl-chip-ok{color:var(--dsw-alias-state-success-primary);border-color:transparent;background:var(--dsw-alias-bg-layer-2)}',
      '.dl-chip-err{background:var(--dsw-alias-state-error-primary);color:#fff;border-color:transparent}',
      '.dl-chip-warn{background:var(--dsw-alias-state-warn-primary);color:#fff;border-color:transparent}',
      '.dl-sec-title{font-size:13px;font-weight:600;margin:6px 0 8px;color:var(--dsw-alias-label-secondary)}',
      '.dl-kv-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
      '.dl-kv{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:8px 12px}',
      '.dl-kv-n{font-size:15px;font-weight:600}',
      '.dl-kv-l{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-top:2px}',
      '.dl-bar-row{display:flex;align-items:center;gap:10px;margin:7px 0;font-size:12px}',
      '.dl-bar-name{width:70px;color:var(--dsw-alias-label-secondary);flex:none}',
      '.dl-bar-track{flex:1;height:8px;border-radius:4px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}',
      '.dl-bar-fill{height:100%;border-radius:4px;background:var(--dsw-alias-brand-primary);min-width:2px}',
      '.dl-bar-fill-warn{background:var(--dsw-alias-state-warn-primary)}',
      '.dl-bar-fill-err{background:var(--dsw-alias-state-error-primary)}',
      '.dl-bar-num{width:64px;text-align:right;color:var(--dsw-alias-label-tertiary);flex:none}',
      '.dl-note{font-size:12px;color:var(--dsw-alias-label-tertiary)}',
      '.dl-issue{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:10px 12px;margin:8px 0;background:var(--dsw-alias-bg-layer-1)}',
      '.dl-issue-p1{border-left:3px solid var(--dsw-alias-state-error-primary)}',
      '.dl-issue-p2{border-left:3px solid var(--dsw-alias-state-warn-primary)}',
      '.dl-sev{display:inline-block;font-size:11px;font-weight:600;padding:1px 8px;border-radius:999px;margin-right:8px}',
      '.dl-sev-p1{background:var(--dsw-alias-state-error-primary);color:#fff}',
      '.dl-sev-p2{background:var(--dsw-alias-state-warn-primary);color:#fff}',
      '.dl-rule{font-size:13px;font-weight:600;display:inline}',
      '.dl-detail{font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:4px;line-height:1.6}',
      '.dl-sugg{font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:4px;line-height:1.6}',
      '.dl-sugg b{color:var(--dsw-alias-label-primary)}',
      '.dl-actions{display:flex;gap:8px;flex-wrap:wrap}',
      '.dl-styles{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;padding:16px 24px 24px}',
      '.dl-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:14px;display:flex;flex-direction:column}',
      '.dl-card-auto{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2)}',
      '.dl-style-name{font-size:14px;font-weight:600}',
      '.dl-style-sub{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-left:6px;font-weight:400}',
      '.dl-style-tag{font-size:12px;color:var(--dsw-alias-label-secondary);margin:6px 0 10px;line-height:1.7}',
      '.dl-ul{margin:0 0 8px;padding-left:16px;font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.8}',
      '.dl-style-meta{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-top:4px;line-height:1.7}',
      '.dl-style-foot{display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:10px}',
      '.dl-atlas{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;padding:16px 24px 24px}',
      '.dl-atlas-def{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.8;margin:6px 0}',
      '.dl-atlas-when{font-size:11px;color:var(--dsw-alias-label-tertiary);line-height:1.7}',
      '.dl-gongwen{padding:16px 24px 24px}',
      '.dl-gw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-bottom:22px}',
      '.dl-gw-doc{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:12px;display:flex;flex-direction:column}',
      '.dl-gw-doc-name{font-size:13px;font-weight:600}',
      '.dl-gw-doc-use{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.7;margin:6px 0 10px;flex:1}',
      '.dl-gw-doc-foot{display:flex;justify-content:flex-end}',
      '.dl-gongwen-plain{display:flex;flex-direction:column;gap:10px;margin-bottom:22px}',
      '.dl-gw-textarea{min-height:120px;flex:none}',
      '.dl-gw-redline{border:1px solid var(--dsw-alias-state-warn-primary);background:var(--dsw-alias-bg-layer-1);border-radius:8px;padding:10px 14px;font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.7}',
      '.dl-gw-redline b{color:var(--dsw-alias-label-primary)}',
      '.dl-gw-hint{font-size:12px;color:var(--dsw-alias-label-tertiary);margin:0 0 8px;line-height:1.6}',
      '.dl-convert{padding:16px 24px 0;display:flex;flex-direction:column;gap:10px}',
      '.dl-convert-textarea{min-height:96px}',
      '.dl-convert-out{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:12px}',
      '.dl-convert-text{white-space:pre-wrap;font-size:13px;line-height:1.8;color:var(--dsw-alias-label-primary);max-height:340px;overflow:auto}',
      '.dl-convert-err{color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:1.7}',
      '.dlt-card{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:14px;background:var(--dsw-alias-bg-layer-1);font-size:13px;max-width:640px}',
      '.dlt-title{font-weight:600;font-size:14px;margin-bottom:6px}',
      '.dlt-sum{font-size:13px;color:var(--dsw-alias-label-secondary);line-height:1.7;margin-bottom:8px}',
    ].join('\n');

    // ===== 报告构建 =====
    function buildMarkdownReport(t, report) {
      const lines = [];
      lines.push('# ' + t('reportTitle'));
      lines.push('');
      lines.push('**' + t('reportSummary') + '**：' + report.summary);
      lines.push('');
      lines.push('**' + t('stats') + '**：' + t('stChars') + ' ' + report.stats.charCount + ' · ' + t('stParagraphs') + ' ' + report.stats.paragraphCount + ' · ' + t('stSentences') + ' ' + report.stats.sentenceCount + ' · ' + t('stAvgLen') + ' ' + report.stats.avgSentenceLen + ' · ' + t('stLongest') + ' ' + report.stats.longestSentenceLen);
      lines.push('');
      lines.push('**' + t('density') + '**：' + t('dAdverb') + ' ' + report.density.adverbPerThousand + ' · ' + t('dExclaim') + ' ' + report.density.exclamationPerThousand + ' · ' + t('dEllipsis') + ' ' + report.density.ellipsisPerThousand + (report.lang === 'zh' ? ' · ' + t('dDe') + ' ' + report.density.dePerThousand : ''));
      if (report.aiFlavor && report.aiFlavor.length) {
        lines.push('');
        lines.push('**' + t('aiFlavor') + '**：' + report.aiFlavor.map(function (f) { return f.phrase + ' ×' + f.count; }).join('、'));
      }
      if (report.issues && report.issues.length) {
        lines.push('');
        lines.push('**' + t('issues') + '**');
        report.issues.forEach(function (it) {
          lines.push('- [' + it.severity + '] ' + it.rule + '——' + it.detail + ' ' + t('suggestion') + '：' + it.suggestion);
        });
      }
      return lines.join('\n');
    }

    function copyText(text, key, setCopied) {
      const done = function (ok) {
        setCopied(ok ? key : 'copyFailed');
        setTimeout(function () { setCopied(''); }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          done(true);
        } catch (e) { done(false); }
      }
    }

    // ===== 组件 =====
    function PanelIcon() {
      return h('svg', {
        width: 18, height: 18, viewBox: '0 0 64 64', 'aria-hidden': true,
        style: { display: 'block' },
      },
        h('path', { d: 'M12 50 C 24 32, 38 20, 52 12', stroke: 'currentColor', strokeWidth: 7, fill: 'none', strokeLinecap: 'round' }),
        h('rect', { x: 44, y: 42, width: 10, height: 10, rx: 1.5, fill: '#c34b4b' }));
    }

    function DensityBar({ t, labelKey, value, p2, p1 }) {
      const cls = value >= (p1 || Infinity) ? 'dl-bar-fill dl-bar-fill-err' : value >= p2 ? 'dl-bar-fill dl-bar-fill-warn' : 'dl-bar-fill';
      const max = Math.max(p2, value);
      return h('div', { className: 'dl-bar-row' },
        h('span', { className: 'dl-bar-name' }, t(labelKey)),
        h('div', { className: 'dl-bar-track' }, h('div', { className: cls, style: { width: Math.max(2, Math.round(100 * value / max)) + '%' } })),
        h('span', { className: 'dl-bar-num' }, String(value)));
    }

    function ReportView({ t, report, copied, setCopied }) {
      const issues = report.issues || [];
      const p1 = issues.filter(function (i) { return i.severity === 'P1'; }).length;
      const p2 = issues.filter(function (i) { return i.severity === 'P2'; }).length;
      const densityRules = [
        { key: 'adverbPerThousand', label: 'dAdverb', p2: 10, p1: 18 },
        { key: 'exclamationPerThousand', label: 'dExclaim', p2: 8, p1: 20 },
        { key: 'ellipsisPerThousand', label: 'dEllipsis', p2: 10, p1: 20 },
      ];
      if (report.lang === 'zh') densityRules.push({ key: 'dePerThousand', label: 'dDe', p2: 60, p1: 90 });
      return h('div', { className: 'dl-report' },
        h('div', { className: 'dl-report-head' },
          p1 ? h('span', { className: 'dl-chip dl-chip-err' }, t('p1Count').replace('{n}', String(p1))) : null,
          p2 ? h('span', { className: 'dl-chip dl-chip-warn' }, t('p2Count').replace('{n}', String(p2))) : null,
          (!p1 && !p2) ? h('span', { className: 'dl-chip dl-chip-ok' }, t('clean')) : null,
          report.stats.charCount < 100 ? h('span', { className: 'dl-note' }, t('shortSample')) : null),
        h('div', null,
          h('div', { className: 'dl-sec-title' }, t('stats')),
          h('div', { className: 'dl-kv-grid' },
            h('div', { className: 'dl-kv' }, h('div', { className: 'dl-kv-n' }, String(report.stats.charCount)), h('div', { className: 'dl-kv-l' }, t('stChars'))),
            h('div', { className: 'dl-kv' }, h('div', { className: 'dl-kv-n' }, String(report.stats.paragraphCount)), h('div', { className: 'dl-kv-l' }, t('stParagraphs'))),
            h('div', { className: 'dl-kv' }, h('div', { className: 'dl-kv-n' }, String(report.stats.sentenceCount)), h('div', { className: 'dl-kv-l' }, t('stSentences'))),
            h('div', { className: 'dl-kv' }, h('div', { className: 'dl-kv-n' }, String(report.stats.avgSentenceLen)), h('div', { className: 'dl-kv-l' }, t('stAvgLen'))),
            h('div', { className: 'dl-kv' }, h('div', { className: 'dl-kv-n' }, String(report.stats.sentenceLenStdDev)), h('div', { className: 'dl-kv-l' }, t('stStd'))),
            h('div', { className: 'dl-kv' }, h('div', { className: 'dl-kv-n' }, String(report.stats.longestSentenceLen)), h('div', { className: 'dl-kv-l' }, t('stLongest')))),
          h('div', { className: 'dl-sec-title' }, t('density')),
          densityRules.map(function (r) { return h(DensityBar, { key: r.key, t: t, labelKey: r.label, value: report.density[r.key], p2: r.p2, p1: r.p1 }); }),
          h('div', { className: 'dl-sec-title' }, t('aiFlavor')),
          (report.aiFlavor && report.aiFlavor.length)
            ? h('div', null, report.aiFlavor.map(function (f) { return h('span', { key: f.phrase, className: 'dl-chip' }, f.phrase + ' ×' + f.count); }))
            : h('div', { className: 'dl-note' }, t('aiFlavorNone')),
          h('div', { className: 'dl-sec-title' }, t('parallel')),
          report.parallelRuns > 0
            ? h('div', { className: 'dl-note' }, t('parallelHits').replace('{n}', String(report.parallelRuns)))
            : h('div', { className: 'dl-note' }, t('parallelNone')),
          h('div', { className: 'dl-sec-title' }, t('pronoun')),
          report.pronounStarts && report.pronounStarts.ratio > 0
            ? h('div', { className: 'dl-note' }, t('pronounHits').replace('{c}', report.pronounStarts.top).replace('{p}', String(report.pronounStarts.ratio)))
            : h('div', { className: 'dl-note' }, t('parallelNone'))),
        h('div', null,
          h('div', { className: 'dl-sec-title' }, t('issues')),
          issues.length
            ? h('div', null, issues.map(function (it, idx) {
              return h('div', { key: idx, className: 'dl-issue' + (it.severity === 'P1' ? ' dl-issue-p1' : ' dl-issue-p2') },
                h('div', null,
                  h('span', { className: 'dl-sev' + (it.severity === 'P1' ? ' dl-sev-p1' : ' dl-sev-p2') }, it.severity === 'P1' ? t('sevP1') : t('sevP2')),
                  h('span', { className: 'dl-rule' }, it.rule)),
                h('div', { className: 'dl-detail' }, it.detail),
                h('div', { className: 'dl-sugg' }, h('b', null, t('suggestion') + '：'), it.suggestion));
            }))
            : h('div', { className: 'dl-note' }, t('issuesNone'))),
        h('div', { className: 'dl-actions' },
          h('button', { className: 'dl-btn-ghost', onClick: function () { copyText(buildMarkdownReport(t, report), 'report', setCopied); } }, copied === 'report' ? t('copied') : t('copyReport')),
          h('button', { className: 'dl-btn-ghost', onClick: function () { copyText(t('goChatPrompt').replace('{report}', buildMarkdownReport(t, report)).replace('{text}', '（在这里粘贴原文）'), 'chat', setCopied); } }, copied === 'chat' ? t('copied') : t('goChat'))),
        copied === 'copyFailed' ? h('div', { className: 'dl-note' }, t('copyFailed')) : null);
    }

    function LintTab({ t }) {
      const [text, setText] = useState('');
      const [lang, setLang] = useState('auto');
      const [report, setReport] = useState(null);
      const [copied, setCopied] = useState('');
      return h('div', { className: 'dl-lint' },
        h('div', { className: 'dl-lint-left' },
          h('textarea', {
            className: 'dl-textarea', placeholder: t('inputPlaceholder'), value: text,
            onChange: function (e) { setText(e.target.value.slice(0, 20000)); },
          }),
          h('div', { className: 'dl-row' },
            h('span', { className: 'dl-char-count' }, t('charCount').replace('{n}', String(text.length))),
            h('label', { className: 'dl-lang-label' }, t('langLabel'),
              h('select', { className: 'dl-select', value: lang, onChange: function (e) { setLang(e.target.value); } },
                h('option', { value: 'auto' }, t('langAuto')),
                h('option', { value: 'zh' }, t('langZh')),
                h('option', { value: 'en' }, t('langEn')))),
            h('button', {
              className: 'dl-btn', disabled: !text.trim(),
              onClick: function () { setReport(analyzeProse(text, { lang: lang })); },
            }, report ? t('runAgain') : t('run')))),
        h('div', { className: 'dl-lint-right' },
          report
            ? h(ReportView, { t: t, report: report, copied: copied, setCopied: setCopied })
            : h('div', { className: 'dl-empty' },
              h('div', { className: 'dl-empty-title' }, t('emptyTitle')),
              h('div', { className: 'dl-empty-body' }, t('emptyBody')))));
    }

    // ===== 一键直用：宿主远程服务（namespace: diaolong）=====
    // 宿主插件 v0.3+ 注册 DiaolongService；旧版宿主没有该服务时 hasRemote=false，
    // UI 降级为「复制提示词」。命名空间在 Gateway 握手完成后挂到 ctx.remote 上，
    // 每次渲染都会重新探测，输入文字即可触发刷新。
    function makeConvertRunner(ctx) {
      const hub = ctx && ctx.remote;
      if (!hub || !hub.diaolong || typeof hub.diaolong.convert !== 'function') return null;
      return function runConvert(mode, target, text) {
        return Promise.resolve(hub.diaolong.convert({ mode: mode, target: target, text: text, lang: 'auto' }))
          .then(function (r) {
            if (r && r.ok === true && typeof r.text === 'string') return { ok: true, text: r.text };
            return { ok: false, error: (r && r.error) || 'unknown response' };
          });
      };
    }

    function useConverter(t, ctx, mode) {
      const [text, setText] = useState('');
      const [busy, setBusy] = useState(false);
      const [result, setResult] = useState(null);
      const [copied, setCopied] = useState('');
      const run = makeConvertRunner(ctx);
      const convert = function (target, modeOverride) {
        if (!text.trim()) { setResult({ ok: false, error: t('convertEmpty') }); return; }
        if (!run) { setResult({ ok: false, error: t('remoteMissing') }); return; }
        setBusy(true);
        setResult(null);
        run(modeOverride || mode, target, text).then(function (r) {
          setBusy(false);
          setResult(r);
        }, function (e) {
          setBusy(false);
          setResult({ ok: false, error: (e && e.message) || String(e) });
        });
      };
      return {
        text: text, setText: setText, busy: busy, result: result,
        copied: copied, setCopied: setCopied, convert: convert, hasRemote: !!run,
      };
    }

    function ConvertStrip({ t, cv }) {
      return h('div', { className: 'dl-convert' },
        h('textarea', {
          className: 'dl-textarea dl-convert-textarea', placeholder: t('convertPlaceholder'), value: cv.text,
          onChange: function (e) { cv.setText(e.target.value.slice(0, 20000)); },
        }),
        h('div', { className: 'dl-row' },
          h('span', { className: 'dl-char-count' }, t('charCount').replace('{n}', String(cv.text.length))),
          cv.busy ? h('span', { className: 'dl-note' }, t('converting')) : null),
        cv.result && cv.result.ok
          ? h('div', { className: 'dl-convert-out' },
            h('div', { className: 'dl-convert-text' }, cv.result.text),
            h('div', { className: 'dl-actions', style: { marginTop: 8 } },
              h('button', { className: 'dl-btn-ghost', onClick: function () { copyText(cv.result.text, 'conv', cv.setCopied); } }, cv.copied === 'conv' ? t('copied') : t('copyResult')),
              h('button', { className: 'dl-btn-ghost', onClick: function () { copyText(cv.result.text + '\n\n（如需继续调整，请把这段结果粘贴到对话里交给 AI。）', 'chat2', cv.setCopied); } }, cv.copied === 'chat2' ? t('copied') : t('addToChat'))))
          : cv.result
            ? h('div', { className: 'dl-convert-err' }, t('convertFailed').replace('{msg}', cv.result.error))
            : null);
    }

    function StylesTab({ t, ctx }) {
      const cv = useConverter(t, ctx, 'style');
      const [copied, setCopied] = useState('');
      const autoPrompt = '你是文学风格选型师。请先判断下面文字最适合哪种风格：按文本性质（叙事/抒情/议论/娱乐/公务）、读者场景、情绪基调三步判断，从雕龙文风谱系 27 种风格中选一个主风格（最多再加一个气质互补的辅风格，拿不准就不要辅），再用主风格完成改写：特征挑 2–4 个落实、雷区避开、事实与情节不变、长度与原文相当（±15%）、原文写得好的句子不动、机器味是判断不是禁词表、原创表达。\n输出格式：第一行「〔选型〕主：X｜辅：Y（或无）」，第二行起只输出改写正文。\n\n待改写文字：\n' + (cv.text || '（在此粘贴）');
      const fusionPrompt = '你是文学创作智囊。请融会贯通地改写下面这段文字。\n第一步 · 选型（三个维度各选一件）：① 风格：从雕龙文风谱系 27 种中按文本性质、读者场景、情绪基调选一个主风格（可加一个辅风格）；② 技法：从 16 种文笔技法（白描、通感、意象系统、冰山留白、叙事距离、意识流、节奏、反讽、比喻与隐喻系统、自由间接引语、视角与聚焦、对话与潜台词、细节聚焦、蒙太奇与场景并置、声音与音韵、排比与复沓）中选 1–2 个对症的；③ 对标作家：从雕龙 64 位中外名家档案中选 1 位气质最贴近的——古今中外皆可选，不受文本语言限制（写中文可用外国作家，反之亦然）。\n第二步 · 改写：风格管整体语感（句式、词汇、意象、口吻，风格要长出来不贴标签）；技法在最有问题的段落动刀；对标作家只借整体气质校准分寸。学手艺不学句子：不出现任何来自作家作品的原文。事实与情节不变；长度与原文相当（±15%）；原文写得好的句子不动；机器味是判断不是禁词表。\n输出格式：第一行「〔方案〕风格：X｜辅风格：Y｜技法：A、B｜对标作家：Z」，第二行起只输出改写正文。\n\n待改写文字：\n' + (cv.text || '（在此粘贴）');
      return h('div', null,
        h(ConvertStrip, { t: t, cv: cv }),
        h('div', { className: 'dl-card dl-card-auto' },
          h('div', null,
            h('span', { className: 'dl-style-name' }, t('autoPick')),
            h('span', { className: 'dl-style-sub' }, t('autoPickSub'))),
          h('div', { className: 'dl-style-tag' }, t('autoPickTag')),
          h('div', { className: 'dl-style-foot' },
            h('span', null),
            h('button', {
              className: 'dl-btn-ghost', disabled: cv.busy,
              onClick: function () {
                if (cv.hasRemote) { cv.convert('auto'); } else { copyText(autoPrompt, 'auto', setCopied); }
              },
            }, cv.hasRemote ? (cv.busy ? t('converting') : t('autoPickBtn')) : (copied === 'auto' ? t('copied') : t('autoPickBtn'))))),
        h('div', { className: 'dl-card dl-card-auto' },
          h('div', null,
            h('span', { className: 'dl-style-name' }, t('fusionPick')),
            h('span', { className: 'dl-style-sub' }, t('fusionPickSub'))),
          h('div', { className: 'dl-style-tag' }, t('fusionPickTag')),
          h('div', { className: 'dl-style-foot' },
            h('span', null),
            h('button', {
              className: 'dl-btn-ghost', disabled: cv.busy,
              onClick: function () {
                if (cv.hasRemote) { cv.convert('fusion', 'fusion'); } else { copyText(fusionPrompt, 'fusion', setCopied); }
              },
            }, cv.hasRemote ? (cv.busy ? t('converting') : t('fusionPickBtn')) : (copied === 'fusion' ? t('copied') : t('fusionPickBtn'))))),
        h('div', { className: 'dl-styles' },
          STYLES.map(function (s) {
            const target = s.key || s.name;
            const prompt = '你是资深文学编辑。请把下面这段文字放进「' + s.name + '」风格的语言世界——风格是文本自己长出来的声音，不是贴上去的滤镜。\n先诊断原文：场景、情绪、信息要点、已经写好的句子（不要动它）。\n风格画像：' + s.tagline + '\n核心特征（选 2–4 个与场景最匹配的作主攻，判断标准是「能否放大原文已有的情绪」）：' + s.feats.join('；') + '\n雷区（防止风格跑偏，不是刑律）：' + s.risks.join('；') + '\n分寸：事实与情节不变；长度与原文相当（±15%），冗余处可收束、值得展开处可展开；改动最小化，原文写得好的句子不动；机器味是判断不是禁词表——读起来空洞、像在「表演文采」的地方才重写；原创表达，不模仿任何作者原句；只输出改写后的正文。\n\n待改写文字：\n' + (cv.text || '（在此粘贴）');
            return h('div', { key: s.name, className: 'dl-card' },
              h('div', null,
                h('span', { className: 'dl-style-name' }, s.name),
                h('span', { className: 'dl-style-sub' }, s.sub)),
              h('div', { className: 'dl-style-tag' }, s.tagline),
              h('div', { className: 'dl-sec-title' }, t('styleFeats')),
              h('ul', { className: 'dl-ul' }, s.feats.map(function (f, i) { return h('li', { key: i }, f); })),
              h('div', { className: 'dl-sec-title' }, t('styleRisks')),
              h('ul', { className: 'dl-ul' }, s.risks.map(function (r, i) { return h('li', { key: i }, r); })),
              h('div', { className: 'dl-style-meta' }, t('styleTech') + '：' + s.tech),
              h('div', { className: 'dl-style-meta' }, t('styleSrc') + '：' + s.src),
              h('div', { className: 'dl-style-foot' },
                h('span', null),
                h('button', {
                  className: 'dl-btn-ghost', disabled: cv.busy,
                  onClick: function () {
                    if (cv.hasRemote) { cv.convert(target); } else { copyText(prompt, s.name, setCopied); }
                  },
                }, cv.hasRemote ? (cv.busy ? t('converting') : t('convertBtn')) : (copied === s.name ? t('copied') : t('copyPrompt')))));
          })),
        copied === 'copyFailed' ? h('div', { className: 'dl-note', style: { padding: '0 24px 16px' } }, t('copyFailed')) : null);
    }

    function AtlasTab({ t, ctx }) {
      const cv = useConverter(t, ctx, 'technique');
      const [copied, setCopied] = useState('');
      return h('div', null,
        h(ConvertStrip, { t: t, cv: cv }),
        h('div', { className: 'dl-atlas' },
          TECHNIQUES.map(function (x) {
            const prompt = '你是文笔编辑。请只用「' + x.name + '」这一种技法改写下面的文字：先诊断原文弱点（哪里平、哪里缺画面、哪里太直白、哪里节奏不对），再判断这技法是否对症——对症就动手，不对症宁可少动，不硬用、不炫技。\n技法定义：' + x.def + '\n适用场景：' + x.when + '\n分寸：一次只用这一种技法；选 1–2 个最能见效的段落作切入点，关键处见效胜过句句都动；原意、人称、题材不变；长度与原文相当；只输出改写后的正文。\n\n待改写文字：\n' + (cv.text || '（在此粘贴）');
            return h('div', { key: x.name, className: 'dl-card' },
              h('span', { className: 'dl-style-name' }, x.name),
              h('div', { className: 'dl-atlas-def' }, x.def),
              h('div', { className: 'dl-atlas-when' }, x.when),
              h('div', { className: 'dl-style-foot' },
                h('span', null),
                h('button', {
                  className: 'dl-btn-ghost', disabled: cv.busy,
                  onClick: function () {
                    if (cv.hasRemote) { cv.convert(x.name); } else { copyText(prompt, x.name, setCopied); }
                  },
                }, cv.hasRemote ? (cv.busy ? t('converting') : t('convertBtn')) : (copied === x.name ? t('copied') : t('copyPrompt')))));
          })),
        h('div', { className: 'dl-note', style: { padding: '0 24px 16px' } }, t('atlasHint')),
        copied === 'copyFailed' ? h('div', { className: 'dl-note', style: { padding: '0 24px 16px' } }, t('copyFailed')) : null);
    }

    function GongwenTab({ t, ctx }) {
      const cv = useConverter(t, ctx, 'gongwen');
      const [copied, setCopied] = useState('');
      return h('div', { className: 'dl-gongwen' },
        h(ConvertStrip, { t: t, cv: cv }),
        h('div', { className: 'dl-sec-title' }, t('gwSecDocs')),
        h('div', { className: 'dl-gw-grid' },
          DOC_TYPES.map(function (d) {
            const prompt = t('gwCardPrompt').replace('{type}', d.name) + (cv.text || '（在此粘贴）');
            return h('div', { key: d.name, className: 'dl-gw-doc' },
              h('span', { className: 'dl-gw-doc-name' }, d.name),
              h('div', { className: 'dl-gw-doc-use' }, d.use),
              h('div', { className: 'dl-gw-doc-foot' },
                h('button', {
                  className: 'dl-btn-ghost', disabled: cv.busy,
                  onClick: function () {
                    if (cv.hasRemote) { cv.convert(d.name); } else { copyText(prompt, d.name, setCopied); }
                  },
                }, cv.hasRemote ? (cv.busy ? t('converting') : t('convertBtn')) : (copied === d.name ? t('copied') : t('copyPrompt')))));
          })),
        h('div', { className: 'dl-gw-redline' }, h('b', null, t('gwRedline') + '：'), t('gwRedlineBody')),
        copied === 'copyFailed' ? h('div', { className: 'dl-note', style: { marginTop: 10 } }, t('copyFailed')) : null);
    }

    function AuthorsTab({ t, ctx }) {
      const cv = useConverter(t, ctx, 'author');
      const [copied, setCopied] = useState('');
      const renderGroup = function (title, lang) {
        return h('div', null,
          h('div', { className: 'dl-sec-title' }, title),
          h('div', { className: 'dl-styles' },
            AUTHORS.filter(function (a) { return a.lang === lang; }).map(function (a) {
              const prompt = '你是文学编辑。请把下面这段文字放进「' + a.label + '」的技法世界——学他的手艺，不是模仿他的腔调，更不是拼贴他的句子。\n一句话定位：' + a.pos + '\n代表技法：' + a.techs.join('；') + '\n工作法：从上面技法里选 2 个与文本最对症的（判断标准是「用上它，这段文字哪里会变好」）；逐点落实，原文事实、人称、时态、叙事顺序不变；不出现任何来自该作者作品的原文，句式意象内化重写；对照档案失败模式自查；输出长度与原文相当（±15%），原文写得好的句子不动；只输出改写后的正文。\n\n待改写文字：\n' + (cv.text || '（在此粘贴）');
              return h('div', { key: a.label, className: 'dl-card' },
                h('div', null,
                  h('span', { className: 'dl-style-name' }, a.label),
                  a.en ? h('span', { className: 'dl-style-sub' }, a.en) : null),
                h('div', { className: 'dl-style-tag' }, a.pos),
                h('div', { className: 'dl-sec-title' }, t('auTech')),
                h('ul', { className: 'dl-ul' }, a.techs.map(function (x, i) { return h('li', { key: i }, x); })),
                h('div', { className: 'dl-style-foot' },
                  h('span', null),
                  h('button', {
                    className: 'dl-btn-ghost', disabled: cv.busy,
                    onClick: function () {
                      if (cv.hasRemote) { cv.convert(a.label); } else { copyText(prompt, a.label, setCopied); }
                    },
                  }, cv.hasRemote ? (cv.busy ? t('converting') : t('convertBtn')) : (copied === a.label ? t('copied') : t('copyPrompt')))));
            })));
      };
      return h('div', null,
        h(ConvertStrip, { t: t, cv: cv }),
        h('div', { className: 'dl-note', style: { padding: '0 24px 8px' } }, t('auHint')),
        renderGroup(t('auSecZh'), 'zh'),
        renderGroup(t('auSecEn'), 'en'),
        copied === 'copyFailed' ? h('div', { className: 'dl-note', style: { padding: '0 24px 16px' } }, t('copyFailed')) : null);
    }

    function Panel({ t, ctx }) {
      const [tab, setTab] = useState('lint');
      return h('div', { className: 'dl-root' },
        h('div', { className: 'dl-head' },
          h('div', { className: 'dl-title' }, t('panel')),
          h('div', { className: 'dl-sub' }, t('subtitle'))),
        h('div', { className: 'dl-tabs', role: 'tablist' },
          h('button', { className: tab === 'lint' ? 'dl-tab dl-tab-on' : 'dl-tab', role: 'tab', 'aria-selected': tab === 'lint', onClick: function () { setTab('lint'); } }, t('tabLint')),
          h('button', { className: tab === 'styles' ? 'dl-tab dl-tab-on' : 'dl-tab', role: 'tab', 'aria-selected': tab === 'styles', onClick: function () { setTab('styles'); } }, t('tabStyles')),
          h('button', { className: tab === 'atlas' ? 'dl-tab dl-tab-on' : 'dl-tab', role: 'tab', 'aria-selected': tab === 'atlas', onClick: function () { setTab('atlas'); } }, t('tabAtlas')),
          h('button', { className: tab === 'authors' ? 'dl-tab dl-tab-on' : 'dl-tab', role: 'tab', 'aria-selected': tab === 'authors', onClick: function () { setTab('authors'); } }, t('tabAuthors')),
          h('button', { className: tab === 'gongwen' ? 'dl-tab dl-tab-on' : 'dl-tab', role: 'tab', 'aria-selected': tab === 'gongwen', onClick: function () { setTab('gongwen'); } }, t('tabGongwen'))),
        h('div', { className: 'dl-body' },
          tab === 'lint' ? h(LintTab, { t: t }) : tab === 'styles' ? h(StylesTab, { t: t, ctx: ctx }) : tab === 'atlas' ? h(AtlasTab, { t: t, ctx: ctx }) : tab === 'authors' ? h(AuthorsTab, { t: t, ctx: ctx }) : h(GongwenTab, { t: t, ctx: ctx })));
    }

    function extractReport(props) {
      if (!props) return null;
      const v = props.value || props.result || props.data;
      if (v && typeof v === 'object' && Array.isArray(v.issues) && v.stats) return v;
      const a = props.args;
      if (a && typeof a === 'object' && Array.isArray(a.issues) && a.stats) return a;
      return null;
    }

    function LintToolView({ t, props }) {
      const report = extractReport(props);
      const [copied, setCopied] = useState('');
      if (!report) {
        return h('div', { className: 'dlt-card' },
          h('div', { className: 'dlt-title' }, t('toolTitle')),
          h('div', { className: 'dlt-sum' }, t('toolNoData')));
      }
      const issues = report.issues || [];
      const p1 = issues.filter(function (i) { return i.severity === 'P1'; }).length;
      const p2 = issues.filter(function (i) { return i.severity === 'P2'; }).length;
      return h('div', { className: 'dlt-card' },
        h('div', { className: 'dlt-title' }, t('toolTitle')),
        h('div', { className: 'dlt-sum' }, report.summary),
        h('div', null,
          p1 ? h('span', { className: 'dl-chip dl-chip-err' }, t('p1Count').replace('{n}', String(p1))) : null,
          p2 ? h('span', { className: 'dl-chip dl-chip-warn' }, t('p2Count').replace('{n}', String(p2))) : null,
          (!p1 && !p2) ? h('span', { className: 'dl-chip dl-chip-ok' }, t('clean')) : null),
        issues.length
          ? h('div', null,
            h('div', { className: 'dl-sec-title' }, t('toolIssues')),
            issues.slice(0, 5).map(function (it, idx) {
              return h('div', { key: idx, className: 'dl-issue' + (it.severity === 'P1' ? ' dl-issue-p1' : ' dl-issue-p2') },
                h('div', null,
                  h('span', { className: 'dl-sev' + (it.severity === 'P1' ? ' dl-sev-p1' : ' dl-sev-p2') }, it.severity === 'P1' ? t('sevP1') : t('sevP2')),
                  h('span', { className: 'dl-rule' }, it.rule)),
                h('div', { className: 'dl-sugg' }, h('b', null, t('suggestion') + '：'), it.suggestion));
            }))
          : null,
        h('div', { className: 'dl-actions', style: { marginTop: 10 } },
          h('button', { className: 'dl-btn-ghost', onClick: function () { copyText(buildMarkdownReport(t, report), 'tool', setCopied); } }, copied === 'tool' ? t('copied') : t('copyReport'))));
    }

    // ===== 入口 =====
    function apply(ctx) {
      ctx.effect(function () {
        const tag = document.createElement('style');
        tag.dataset.plugin = PKG;
        tag.textContent = CSS;
        document.head.append(tag);
        return function () { tag.remove(); };
      }, PKG + ': styles');
      ctx.effect(function () { return ctx.locale.register(NS, { zh: zh, en: en }); }, PKG + ': locale');
      const t = ctx.locale.bind(NS);
      ctx.slots.inject('sidebar.panellist', function () {
        return ctx.slots.register({
          name: 'sidebar.panellist', id: 'diaolong', order: 26,
          label: function () { return t('panel'); },
        }, PanelIcon);
      });
      ctx.slots.inject('main', function () {
        return ctx.slots.register({ name: 'main', key: 'diaolong' }, function () { return h(Panel, { t: t, ctx: ctx }); });
      });
      ctx.slots.inject('tool.call.toolview', function () {
        return ctx.slots.register({ name: 'tool.call.toolview', key: 'diaolong_lint' }, function (props) { return h(LintToolView, { t: t, props: props }); });
      });
    }

    return { inject: ['slots', 'locale', 'remote'], apply: apply };
  },
});
