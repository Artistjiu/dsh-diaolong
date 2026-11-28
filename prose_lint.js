// prose_lint.js — 雕龙文笔体检（纯函数分析，无 DSH 依赖，可独立单测）
//
// analyzeProse(text, { lang }) 返回一份结构化体检报告：
// 统计指标（句长/段落）、密度指标（副词/感叹号/省略号/的字）、
// AI 腔词命中、排比同构检测、主语重复率，以及 P1/P2 分级问题清单。
//
// 阈值是按「网文与严肃文学之间」的常识基线调的启发式，报告结论供参考，
// 不替代 diaolong-critique 的人工七层审校。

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
    // 先把省略号替换掉，避免 . 切开 "..."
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
export function analyzeProse(text, options = {}) {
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

  // 排比/同构句检测：连续 3 句以上共享同样的开头（前 2 字）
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

  // 主语开头重复率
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

  // 问题清单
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
