// dsh-diaolong — 雕龙 · 文学素养插件
//
// 职责：启动时把包内 skills/diaolong-* 幂等落盘到 <dshHome>/skills/<name>/，
// 由 DSH 技能加载器从用户技能目录发现。
//
// 约定：
// - 只触碰 diaolong-* 前缀的技能目录，绝不覆盖用户自己的技能；
// - 逐字节比较，内容一致不写（保住 mtime，二次启动零写盘）；
// - 每个技能目录写 .installed-version 版本标记；
// - 单个技能失败只 warn，不影响插件本身与其余技能；
// - DSH_HOME 环境变量可覆盖默认的 ~/.dsh。

import {
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  existsSync,
} from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PLUGIN_ROOT = path.dirname(fileURLToPath(import.meta.url))
const SKILLS_SOURCE_DIR = path.join(PLUGIN_ROOT, 'skills')
const SKILL_DIR_PREFIX = 'diaolong-'
const VERSION_MARKER = '.installed-version'

/** 解析 DSH 家目录：DSH_HOME 环境变量优先，缺省 ~/.dsh。 */
export function resolveDshHome(env = process.env) {
  const fromEnv = typeof env.DSH_HOME === 'string' ? env.DSH_HOME.trim() : ''
  if (fromEnv === '') return path.join(homedir(), '.dsh')
  if (fromEnv === '~' || fromEnv.startsWith('~/')) {
    return path.join(homedir(), fromEnv.slice(1))
  }
  return fromEnv
}

function pluginVersion() {
  try {
    const pkg = JSON.parse(
      readFileSync(path.join(PLUGIN_ROOT, 'package.json'), 'utf8'),
    )
    return pkg.version ?? '0.0.0'
  } catch {
    return '0.0.0'
  }
}

/**
 * 递归收集目录下全部文件的相对路径（POSIX 分隔）。
 * 目录打不开/不存在返回 null——与「空目录返回 []」严格区分：
 * 源目录读失败时调用方必须跳过版本标记，避免标记谎报导致下次启动误判。
 */
function listSkillFiles(dir, relBase = '') {
  const files = []
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return null
  }
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const rel = relBase === '' ? entry.name : `${relBase}/${entry.name}`
    if (entry.isDirectory()) {
      const sub = listSkillFiles(path.join(dir, entry.name), rel)
      if (sub === null) return null
      files.push(...sub)
    } else if (entry.isFile()) files.push(rel)
  }
  return files
}

/** 内容不同才写文件；返回是否发生了写入。父目录自动创建。 */
function syncFileIfChanged(src, dst) {
  let srcBuf = null
  try {
    srcBuf = readFileSync(src)
  } catch {
    return false
  }
  if (existsSync(dst)) {
    try {
      if (readFileSync(dst).equals(srcBuf)) return false
    } catch {
      // 目标读失败按「需重写」处理
    }
  }
  mkdirSync(path.dirname(dst), { recursive: true })
  writeFileSync(dst, srcBuf)
  return true
}

/** 版本标记内容一致不重写；返回是否发生了写入。 */
function writeMarkerIfChanged(dstDir, version) {
  const marker = path.join(dstDir, VERSION_MARKER)
  const content = Buffer.from(String(version), 'utf8')
  if (existsSync(marker)) {
    try {
      if (readFileSync(marker).equals(content)) return false
    } catch {
      // 标记读失败按「需重写」处理
    }
  }
  writeFileSync(marker, content)
  return true
}

/**
 * 把包内 skills/ 的 diaolong-* 技能目录复制到 <dshHome>/skills/<name>/。
 * 返回本次有复制动作的技能目录名列表。单个技能失败只 warn 不拖累其余。
 */
export function installSkills(dshHome, { version, logger = console } = {}) {
  const copied = []
  let entries
  try {
    entries = readdirSync(SKILLS_SOURCE_DIR, { withFileTypes: true })
  } catch (err) {
    logger.warn?.(
      `diaolong: 读取包内技能目录 ${SKILLS_SOURCE_DIR} 失败（已跳过技能落盘）: ${
        err?.message ?? err
      }`,
    )
    return copied
  }
  const skillsHome = path.join(dshHome, 'skills')
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory() || !entry.name.startsWith(SKILL_DIR_PREFIX)) {
      continue
    }
    const srcDir = path.join(SKILLS_SOURCE_DIR, entry.name)
    const dstDir = path.join(skillsHome, entry.name)
    let touched = false
    try {
      const files = listSkillFiles(srcDir)
      if (files === null) {
        throw new Error('包内技能源目录不可读')
      }
      for (const rel of files) {
        if (syncFileIfChanged(path.join(srcDir, rel), path.join(dstDir, rel))) {
          touched = true
        }
      }
      try {
        writeMarkerIfChanged(dstDir, version)
      } catch (err) {
        logger.warn?.(
          `diaolong: 技能 ${entry.name} 版本标记写入失败（不影响技能本体）: ${
            err?.message ?? err
          }`,
        )
      }
    } catch (err) {
      logger.warn?.(
        `diaolong: 技能 ${entry.name} 落盘失败（已跳过，不影响其余技能）: ${
          err?.message ?? err
        }`,
      )
    }
    if (touched) copied.push(entry.name)
  }
  return copied
}

/** DSH 插件入口：启动时幂等安装技能，任何失败都不影响插件本身。 */
export function apply(ctx = {}) {
  const logger = ctx?.logger ?? console
  try {
    const home = resolveDshHome()
    const copied = installSkills(home, { version: pluginVersion(), logger })
    if (copied.length > 0) {
      logger.info?.(`diaolong: 技能已更新：${copied.join(', ')}`)
    }
  } catch (err) {
    logger.warn?.(
      `diaolong: 技能落盘失败（已跳过，不影响插件本身）: ${err?.message ?? err}`,
    )
  }
}
