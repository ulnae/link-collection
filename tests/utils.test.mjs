import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';
import test from 'node:test';
import assert from 'node:assert/strict';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(resolve(root, 'src/utils.ts'), 'utf8');
const { code } = await transform(source, {
  loader: 'ts',
  format: 'esm',
  target: 'es2020'
});
const u = await import(
  `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`
);

test('toHttpUrl 保留 http/https 并按 base 解析相对路径', () => {
  const base = 'https://base.test/dir/page';
  assert.equal(u.toHttpUrl('https://example.com/a.png', base), 'https://example.com/a.png');
  assert.equal(u.toHttpUrl('/img/a.png', base), 'https://base.test/img/a.png');
  assert.equal(u.toHttpUrl('../a.png', base), 'https://base.test/a.png');
  assert.equal(u.toHttpUrl('a.png', base), 'https://base.test/dir/a.png');
});

test('toHttpUrl 排除空值、锚点与非 http(s) 协议', () => {
  const base = 'https://base.test/';
  assert.equal(u.toHttpUrl(null, base), null);
  assert.equal(u.toHttpUrl('', base), null);
  assert.equal(u.toHttpUrl('   ', base), null);
  assert.equal(u.toHttpUrl('#section', base), null);
  assert.equal(u.toHttpUrl('  #top', base), null);
  assert.equal(u.toHttpUrl('data:image/png;base64,abc', base), null);
  assert.equal(u.toHttpUrl('javascript:alert(1)', base), null);
  assert.equal(u.toHttpUrl('http://[invalid', base), null);
});

test('parseSrcset 丢弃宽度与像素密度描述符', () => {
  assert.deepEqual(u.parseSrcset('a.png 1x, b.png 2x, c.png 300w'), [
    'a.png',
    'b.png',
    'c.png'
  ]);
  assert.deepEqual(u.parseSrcset(''), []);
});

test('extractUrls 支持单引号、双引号、无引号与大小写', () => {
  const css = `background: url("a.png"), url('b.woff2'), url(c.svg#x); content: URL( d.png )`;
  assert.deepEqual(u.extractUrls(css), [
    'a.png',
    'b.woff2',
    'c.svg#x',
    'd.png'
  ]);
});

test('matchLinks 支持忽略大小写与多关键词 AND', () => {
  const links = [
    'https://A.com/IMG/photo.png',
    'https://b.com/audio.mp3',
    'https://a.com/img/icon.svg'
  ];
  assert.deepEqual(u.matchLinks(links, ''), links);
  assert.deepEqual(u.matchLinks(links, '   '), links);
  assert.deepEqual(u.matchLinks(links, 'IMG'), [links[0], links[2]]);
  assert.deepEqual(u.matchLinks(links, 'a.com svg'), [links[2]]);
  assert.deepEqual(u.matchLinks(links, 'zzz'), []);
});

test('findRanges 忽略大小写并合并重叠区间', () => {
  assert.deepEqual(u.findRanges('Hello hello', ['hello']), [[0, 5], [6, 11]]);
  assert.deepEqual(u.findRanges('abc', ['a', 'c']), [[0, 1], [2, 3]]);
  assert.deepEqual(u.findRanges('abc', ['a', 'ab']), [[0, 2]]);
  assert.deepEqual(u.findRanges('abcabc', ['abc', 'bca']), [[0, 6]]);
  assert.deepEqual(u.findRanges('abc', ['']), []);
});

test('escapeHtml 转义进入 innerHTML 的特殊字符', () => {
  assert.equal(
    u.escapeHtml('<a href="x">&</a>'),
    '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;'
  );
});

test('dedupe 按首次出现顺序去重', () => {
  assert.deepEqual(u.dedupe(['a', 'b', 'a', 'c', 'b']), ['a', 'b', 'c']);
});

test('clamp 将数值限制在区间内', () => {
  assert.equal(u.clamp(5, 0, 10), 5);
  assert.equal(u.clamp(-1, 0, 10), 0);
  assert.equal(u.clamp(11, 0, 10), 10);
});
