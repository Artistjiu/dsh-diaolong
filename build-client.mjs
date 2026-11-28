// build-client.mjs — 生成 client.js
// 用法：node build-client.mjs（系统 node 即可，无依赖）
// 原理：把 prose_lint.js 的体检逻辑内联进 ui-template.js 的标记位，
// 让浏览器端面板与宿主 diaolong_lint 工具永远共用同一套算法。
import { readFileSync, writeFileSync } from 'node:fs';

const lint = readFileSync(new URL('./prose_lint.js', import.meta.url), 'utf8');
const lintBody = lint
  .replace(/^\/\*[\s\S]*?\*\/\n?/, '')        // 头部块注释
  .replace(/^[ \t]*\/\/.*$/gm, '')             // 行注释
  .replace(/export\s+function\s+analyzeProse/, 'function analyzeProse')
  .trim();

const tpl = readFileSync(new URL('./ui-template.js', import.meta.url), 'utf8');
const MARK = '/* ::LINT_INLINE:: */';
if (!tpl.includes(MARK)) throw new Error('ui-template.js 缺少注入标记 ' + MARK);

const out = tpl.replace(MARK, lintBody);
writeFileSync(new URL('./client.js', import.meta.url), out);
console.log('client.js 已生成：', out.length, 'chars（体检逻辑', lintBody.length, 'chars）');
