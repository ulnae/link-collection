/**
 * Link Collection 纯函数集合：不依赖 DOM，便于单元测试与二次开发。
 */

/** 仅保留 http/https 绝对链接（排除空值、纯锚点等无效引用） */
export function toHttpUrl(
  raw: string | null | undefined,
  base: string
): string | null {
  if (!raw || !raw.trim()) return null;
  if (raw.trimStart().startsWith('#')) return null;
  try {
    const u = new URL(raw, base);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
}

/** 解析 srcset：取每个候选项的 URL，丢弃宽度/像素密度描述符 */
export function parseSrcset(srcset: string): string[] {
  return srcset
    .split(',')
    .map((part) => part.trim().split(/\s+/)[0])
    .filter(Boolean);
}

/** 按首次出现顺序去重 */
export function dedupe(arr: string[]): string[] {
  return Array.from(new Set(arr));
}

/** 从 CSS 文本中提取所有 url(...) 引用 */
export function extractUrls(cssText: string): string[] {
  const out: string[] = [];
  const re = /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(cssText))) out.push(m[2].trim());
  return out;
}

/** 模糊检索：忽略大小写的子串匹配，支持空格分隔多个关键词（需全部命中） */
export function matchLinks(links: string[], query: string): string[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return links;
  return links.filter((url) => {
    const lower = url.toLowerCase();
    return tokens.every((t) => lower.includes(t));
  });
}

/** 计算所有关键词在文本中的高亮区间（忽略大小写，合并重叠） */
export function findRanges(
  text: string,
  tokens: string[]
): Array<[number, number]> {
  const lower = text.toLowerCase();
  const ranges: Array<[number, number]> = [];
  for (const t of tokens) {
    if (!t) continue;
    const lt = t.toLowerCase();
    let i = lower.indexOf(lt);
    while (i !== -1) {
      ranges.push([i, i + lt.length]);
      i = lower.indexOf(lt, i + lt.length);
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) {
      last[1] = Math.max(last[1], r[1]);
    } else {
      merged.push([r[0], r[1]]);
    }
  }
  return merged;
}

/** 转义 HTML 特殊字符，避免搜索词进入 innerHTML 时注入 */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 将数值限制在 [min, max] 区间内 */
export function clamp(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max);
}
