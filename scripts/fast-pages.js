// Speed up Reimu pages without replacing original uploads or editing node_modules.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const manifest = require('./fast-images.json');
const images = new Map();
hexo.extend.filter.register('before_generate', () => {
  images.clear();
  for (const [url, entry] of Object.entries(manifest)) {
    const relative = url.startsWith('/avatar/') ? '_data' + url : url.slice(1);
    const file = path.join(hexo.source_dir, relative);
    if (!fs.existsSync(file)) continue;
    // Never show an outdated preview when an author replaces a photo.
    if (crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== entry.hash) continue;
    if (entry.variants.every(v => fs.existsSync(path.join(hexo.source_dir, v.src)))) {
      images.set(url, entry.variants);
    }
  }
});

function optimizeImage(tag) {
  if (tag.includes('srcset=') || tag.includes('data-fast-bg')) return tag;
  if (tag.includes('class="reimu-bg"') && tag.includes('src="/images/reimu.png"')) {
    const bg = images.get('/images/search-character.png')?.[0]?.src || '/images/search-character.png';
    return tag.replace('src="/images/reimu.png"', 'data-fast-bg="' + bg + '" alt=""');
  }
  const m = tag.match(/\s(data-src|src)="([^"]+)"/);
  if (!m) return tag;
  let url;
  try { url = decodeURIComponent(m[2]); } catch { return tag; }
  const variants = images.get(url);
  const cover = m[1] === 'data-src' && tag.includes('class="lazyload"');
  const banner = tag.includes('fetchpriority="high"');
  if (url === '/avatar/1.jpg' && !cover && variants) {
    return tag.replace(m[0], ' class="lazyload lazyloaded" decoding="async" src="' + variants[0].src + '"');
  }
  if (tag.includes('class="no-lightbox"')) {
    return tag.replace('class="no-lightbox"', 'class="no-lightbox lazyload lazyloaded" loading="lazy" decoding="async"');
  }
  if (cover) {
    // Native loading also works if a CDN is unreachable.
    const src = variants?.[0]?.src || m[2];
    return tag.replace(m[0], ' src="' + src + '" loading="lazy" decoding="async"')
      .replace('data-sizes="auto"', '').replace('class="lazyload"', 'class="lazyloaded"');
  }
  if (banner && variants) {
    const set = variants.map(v => v.src + ' ' + v.w + 'w').join(', ');
    return tag.replace(m[0], ' src="' + variants.at(-1).src + '" srcset="' + set + '" sizes="100vw"');
  }
  if (m[1] !== 'src' || !url.startsWith('/images/') || banner || /\bclass=/.test(tag)) return tag;
  // Reimu reads img.src for PhotoSwipe. Keep the original there; use srcset for display.
  // The lazyload flag prevents Reimu from removing src a second time.
  let attrs = ' class="lazyload lazyloaded"';
  if (!/\sloading=/.test(tag)) attrs += ' loading="lazy"';
  if (!/\sdecoding=/.test(tag)) attrs += ' decoding="async"';
  if (variants) {
    const set = variants.map(v => v.src + ' ' + v.w + 'w').join(', ');
    attrs += ' srcset="' + set + '" sizes="(max-width: 959px) 95vw, 860px"';
    const v = variants.at(-1);
    if (!/\s(width|height)=/.test(tag)) attrs += ' width="' + v.w + '" height="' + v.h + '"';
  }
  return tag.replace('<img', '<img' + attrs);
}

const search = '<script>document.addEventListener("click",function showArt(e){if(!e.target.closest(".popup-trigger"))return;const img=document.querySelector(".site-search [data-fast-bg]");if(img){img.src=img.dataset.fastBg;document.removeEventListener("click",showArt,true)}},true);</script>';
hexo.extend.filter.register('after_render:html', html => {
  if (!html.includes('id="header-nav"')) return html;
  html = html.replace(/<img\b[^>]*>/gi, optimizeImage);
  if (html.includes('data-fast-bg=')) html = html.replace('</body>', search + '</body>');
  if (!html.includes(' data-src=') && !html.includes(' data-srcset=') &&
      !html.includes('class="article-entry')) {
    html = html.replace(/<script src="https:\/\/npm\.webcache\.cn\/lazysizes@[^>]*><\/script>/g, '');
  }
  if (!html.includes('insert_highlight.js') && !html.includes('class="highlight')) {
    html = html.replace(/<script src="https:\/\/npm\.webcache\.cn\/clipboard@[^>]*><\/script>/g, '');
  }
  if (!html.includes('waline-comment') && !html.includes('waline.mjs')) {
    html = html.replace(/<link [^>]*href="[^"]+\/@waline\/client@[^"]+\.css"[^>]*>/g, '');
  }
  if (!html.includes('PhotoSwipeLightbox')) {
    html = html.replace(/<link [^>]*href="[^"]+\/photoswipe@[^"]+\.css"[^>]*>/g, '');
  }
  // Keep the progress indicator, but don't make it block parsing.
  return html.replace('onload="setupFirework()" defer', 'onload="setupFirework()" async')
    .replace('<script src="https://npm.webcache.cn/lazysizes@', '<script async src="https://npm.webcache.cn/lazysizes@')
    .replace('<script src="https://npm.webcache.cn/pace-js@', '<script async src="https://npm.webcache.cn/pace-js@')
    .replace(/<link rel="stylesheet" href="https:\/\/npm\.webcache\.cn\/@reimujs\/aos@[^>]*>/g,
      '<link rel="stylesheet" href="/css/star-motion.css">');
}, 25);
