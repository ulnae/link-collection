/**
 * 从 assets/icon.svg 生成插件所需各尺寸 PNG 图标
 * 用法：npm run icons
 */
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url)) + '/..';
const svg = readFileSync(resolve(root, 'assets/icon.svg'), 'utf8');

// 注意：resvg 2.6.2 中传入 shapeRendering: 'geometricPrecision' 会让 fitTo
// 缩放失效（始终输出 SVG 原始 512×512），因此这里只保留 fitTo。
const sizes = [16, 32, 48, 128];
for (const size of sizes) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: size }
  });
  const out = resolve(root, `assets/icon-${size}.png`);
  writeFileSync(out, resvg.render().asPng());
  console.log(`generated assets/icon-${size}.png`);
}
