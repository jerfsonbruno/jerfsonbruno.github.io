// ONE-SHOT migration of _legacy/<folder>/index.md into src/content/blog/<slug>.md.
// It OVERWRITES src/content/blog/<slug>.md: do NOT re-run it after hand edits.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { POST_SLUGS } from './legacy-map.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LEG = path.join(ROOT, '_legacy');
const TAGS = {
  'primeiro-post': ['R', 'Saúde', 'Visualização'],
  'segundo-post': ['R', 'Visualização'],
  'terceiro-post': ['R', 'Estatística'],
  'quatro-post': ['R', 'IA', 'Saúde'],
  'quinto-post': ['R', 'Estatística'],
  'sexto-post': ['R', 'Estatística'],
  'setimo-post': ['Estatística'],
  'oitavo-post': ['R', 'Estatística'],
  'nove-post': ['R', 'Estatística'],
  'dez-post': ['R', 'Séries temporais', 'Saúde'],
  curva: ['R', 'Estatística'],
  openia: ['R', 'IA'],
};

const unescapeHtml = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'");

function findFile(folder, ref) {
  const clean = decodeURIComponent(ref.split(/[?#]/)[0]);
  const cands = [path.join(LEG, folder, clean), path.join(LEG, clean.replace(/^\//, ''))];
  for (const c of cands) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  return null;
}

function summaryOf(body) {
  for (const para of body.split(/\n\s*\n/)) {
    const lines = para.trim().split('\n');
    if (!para.trim() || /^(#|!\[|<|```|\$\$|[-=]{3,}$)/.test(lines[0]) || (lines[1] && /^[=-]{3,}\s*$/.test(lines[1]))) continue;
    let t = para.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '')
      .replace(/[`*_]/g, '').replace(/\$/g, '').replace(/\s+/g, ' ').trim();
    if (!t) continue;
    if (t.length > 200) t = t.slice(0, 197).replace(/\s+\S*$/, '') + '...';
    return t;
  }
  return '';
}

// remark-math needs the closing $$ of a multi-line display block on its own line,
// and bare \begin{..}\end{..} blocks (outside $$) need a $$ fence to render.
function fixMath(body, problems) {
  const out = [];
  let inBlock = false, inBare = false, fixed = 0;
  for (const line of body.split('\n')) {
    if (inBlock) {
      const m = line.match(/^(.*\S)\s*\$\$\s*$/);
      if (m) { out.push(m[1], '$$'); inBlock = false; fixed++; }
      else { out.push(line); if (/^\s*\$\$\s*$/.test(line)) inBlock = false; }
      continue;
    }
    if (inBare) {
      out.push(line);
      if (/\\end\{/.test(line)) { out.push('$$'); inBare = false; }
      continue;
    }
    if (/^\$\$/.test(line) && !/^\$\$.+\$\$\s*$/.test(line) && line.trim() !== '$$') { inBlock = true; out.push('$$', line.slice(2)); fixed++; continue; }
    if (line.trim() === '$$') { inBlock = true; out.push(line); continue; }
    if (/^\\begin\{/.test(line)) {
      out.push('$$'); fixed++;
      out.push(line);
      if (/\\end\{/.test(line)) out.push('$$'); else inBare = true;
      continue;
    }
    out.push(line);
  }
  if (fixed) problems.push(`math normalized in ${fixed} display block(s) (opening/closing $$ moved to own line / bare \\begin wrapped)`);
  return out.join('\n');
}

const report = [];
for (const [folder, slug] of Object.entries(POST_SLUGS)) {
  const problems = [];
  const dir = path.join(LEG, folder);
  let body = fs.readFileSync(path.join(dir, 'index.md'), 'utf8').replace(/\r\n/g, '\n');
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');

  let title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  title = title ? unescapeHtml(title).replace(/\s*-\s*Jerfson Bruno\s*$/, '').trim() : '';
  const h1 = body.match(/^# (.+)$/m);
  if (!title && h1) title = h1[1].trim();
  if (!title) problems.push('missing title');

  let date = (html.match(/article:published_time" content="(\d{4}-\d{2}-\d{2})/) || [])[1];
  if (!date) {
    const m = html.match(/published on\s*(\d{2})-(\d{2})-(\d{4})/) || html.match(/datetime="(\d{2})-(\d{2})-(\d{4})"/);
    if (m) date = `${m[3]}-${m[2]}-${m[1]}`;
  }
  if (!date) { problems.push('missing date'); date = '2020-01-01'; }

  // drop duplicated leading h1
  body = body.replace(/^\s*# .+\n/, '').replace(/^\s+/, '');

  // images
  const dest = path.join(ROOT, 'public/blog', slug);
  fs.mkdirSync(dest, { recursive: true });
  const seen = new Map();
  const rewrite = (ref) => {
    if (/^https?:\/\//.test(ref)) return ref;
    if (seen.has(ref)) return seen.get(ref);
    const src = findFile(folder, ref);
    if (!src) { problems.push(`image not found: ${ref}`); return ref; }
    const name = path.basename(src).replace(/=/g, '-').replace(/[^A-Za-z0-9._-]/g, '-');
    fs.copyFileSync(src, path.join(dest, name));
    const out = `/blog/${slug}/${name}`;
    seen.set(ref, out);
    return out;
  };
  body = body.replace(/(!\[[^\]]*\]\()([^)\s]+)(\s+"[^"]*")?\)/g, (_, a, ref, t) => `${a}${rewrite(ref)}${t || ''})`);
  body = body.replace(/(<img\b[^>]*?\bsrc=["'])([^"']+)(["'])/g, (_, a, ref, c) => `${a}${rewrite(ref)}${c}`);

  if (/<script|<iframe|<style/i.test(body)) problems.push('raw script/iframe/style in body');
  if (/<(div|table|center|span)\b/i.test(body)) problems.push('raw HTML blocks in body (check rendering)');

  body = fixMath(body, problems);
  const summary = summaryOf(body);
  if (!summary) problems.push('missing summary');
  const q = (s) => JSON.stringify(s);
  const fm = ['---', `title: ${q(title)}`, `date: ${date}`, `tags: [${TAGS[folder].map(q).join(', ')}]`, 'lang: pt',
    `translationKey: ${slug}`, 'draft: false', `summary: ${q(summary)}`, '---', ''].join('\n');
  fs.writeFileSync(path.join(ROOT, 'src/content/blog', `${slug}.md`), fm + '\n' + body.trimEnd() + '\n');
  report.push({ folder, slug, title, date, images: seen.size, problems });
}
for (const r of report) {
  console.log(`${r.slug}\n  from: _legacy/${r.folder}\n  title: ${r.title}\n  date: ${r.date}\n  images: ${r.images}\n  problems: ${r.problems.join('; ') || 'none'}`);
}
