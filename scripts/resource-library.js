const { parseDocument } = require('htmlparser2');

const groups = [
    { id: 'docs', title: '文档资料', ext: 'pdf doc docx odt rtf txt md epub' },
    { id: 'slides', title: '课件与演示', ext: 'ppt pptx odp' },
    { id: 'sheets', title: '表格与数据', ext: 'xls xlsx csv ods tsv json' },
    { id: 'archives', title: '压缩包', ext: 'zip rar 7z tar gz bz2 xz' },
    { id: 'code', title: '代码文件', ext: 'c h cpp hpp py java cs js ts sql sh bat ipynb' },
    { id: 'media', title: '音视频', ext: 'mp3 wav flac mp4 webm mkv m4a ogg' },
    { id: 'other', title: '其他附件与网盘', ext: '' }
];

const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[ch]));

const decode = value => {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
};

const safeURL = (value, base) => {
    try {
        const url = new URL(value, base);

        return /^https?:$/.test(url.protocol)
            && !url.username
            && !url.password
            ? url : null;
    } catch {
        return null;
    }
};

const dateText = date => {
    if (!date) return '';

    if (typeof date.format === 'function') {
        return date.format('YYYY-MM-DD');
    }

    const d = new Date(date);

    return Number.isNaN(d.getTime())
        ? ''
        : d.toISOString().slice(0, 10);
};

const getText = node => node.type === 'text'
    ? node.data
    : (node.children || []).map(getText).join('');

const getGroup = ext =>
    groups.find(group =>
        ext && group.ext.split(' ').includes(ext)
    ) || groups.at(-1);

function* links(node) {
    if ([
        'pre',
        'code',
        'script',
        'style',
        'template',
        'noscript'
    ].includes(node.name)) return;

    if (node.name === 'a' && node.attribs?.href) {
        yield node;
    }

    for (const child of node.children || []) {
        yield* links(child);
    }
}

const style = `
<style>

/* 星空紫资料库 */

.resource-library {
  --rl-accent: var(--red-1, #6357AE);
  --rl-bg: var(--color-wrap, #fff);
}

.resource-library .rl-summary {
  margin: 0 0 20px;
  color: var(--color-default, #6f6985);
  font-size: .94em;
}

/* 顶部分类导航 */

.resource-library .rl-index {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.resource-library .rl-index a {
  padding: 6px 13px;
  border-radius: 20px;
  border: 1px solid var(--red-4, #C9C2ED);
  background: var(--red-5, #F3F0F9);
  font-size: .86em;
}

.resource-library a {
  text-decoration: none !important;
}

.resource-library a::after {
  display: none !important;
  content: none !important;
}

/* 分类标题 */

.resource-library .rl-heading {
  scroll-margin-top: 100px;
  font-size: 1.15em;
  margin: 24px 0 12px;
  color: var(--rl-accent);
}

.resource-library .rl-count {
  font-size: .8em;
  font-weight: normal;
  margin-left: 8px;
  opacity: .75;
}

/* 卡片排列 */

.resource-library .rl-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

/* 文件卡片 */

.resource-library .rl-card {
  min-width: 0;
  border: 1px solid var(--red-4, #C9C2ED);
  border-radius: 16px;
  background: var(--rl-bg);
  padding: 15px;

  box-shadow:
    0 4px 16px
    var(--star-shadow, rgba(129,118,198,.16));

  transition:
    transform .18s ease,
    box-shadow .18s ease;
}

.resource-library .rl-card:hover {
  transform: translateY(-2px);

  box-shadow:
    0 7px 22px
    var(--star-shadow, rgba(129,118,198,.22));
}

.resource-library .rl-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

/* 文件类型标签 */

.resource-library .rl-badge {
  color: var(--rl-accent);
  border-radius: 7px;
  padding: 3px 8px;
  font-size: 12px;
  font-weight: 700;
  background: var(--red-5, #F3F0F9);
  flex-shrink: 0;
}

.resource-library .rl-title {
  font-weight: 700;
  overflow-wrap: anywhere;
  font-size: .96em;
  line-height: 1.45;
}

/* 文章来源 */

.resource-library .rl-source {
  border-top: 1px solid var(--red-4, #C9C2ED);
  padding-top: 9px;
  font-size: .84em;
  overflow-wrap: anywhere;
  line-height: 1.7;
}

.resource-library .rl-source-label {
  font-size: .86em;
  opacity: .8;
  display: block;
}

.resource-library .rl-date {
  font-size: .85em;
  opacity: .68;
  margin-left: 8px;
  white-space: nowrap;
}

/* 下载按钮 */

.resource-library .rl-action {
  display: inline-block;
  padding: 5px 12px;
  margin-top: 10px;
  border-radius: 8px;
  background: #6357AE;
  color: white !important;
  font-size: .84em;
  font-weight: 600;
}

.resource-library .rl-action:hover {
  background: #51469a;
}

/* 暂无资料 */

.resource-library .rl-empty {
  padding: 24px;
  border-radius: 12px;
  background: var(--red-5, #F3F0F9);
  text-align: center;
}

/* 手机端适配 */

@media (max-width: 760px) {
  .resource-library .rl-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .resource-library .rl-card {
    transition: none;
  }

  .resource-library .rl-card:hover {
    transform: none;
  }
}

</style>
`;

/* 自动生成资料库 */

hexo.extend.generator.register(
    'resource_library',
    function (locals) {

        const siteURL = new URL(hexo.config.url);
        const files = new Map();

        let latestDate = null;

        /* 遍历所有已发布文章 */

        locals.posts.each(post => {

            if (
                post.published === false ||
                post.resources === false
            ) return;

            const postURL = safeURL(
                post.permalink || post.path,
                siteURL
            );

            if (!postURL) return;

            if (
                post.date &&
                (!latestDate || +post.date > +latestDate)
            ) {
                latestDate = post.date;
            }

            const doc = parseDocument(
                String(post.content || '')
            );

            /* 提取附件链接 */

            for (const link of links(doc)) {

                const attrs = link.attribs;
                const href = attrs.href.trim();

                if (!href || href.startsWith('#')) continue;

                const url = safeURL(href, postURL);

                if (!url) continue;

                const pathname = decode(url.pathname);
                const basename = pathname.split('/').pop();

                const ext = (
                    basename.match(/\.([a-zA-Z0-9]+)$/)?.[1]
                    || ''
                ).toLowerCase();

                const group = getGroup(ext);

                const localFile =
                    url.origin === siteURL.origin &&
                    pathname.startsWith('/files/');

                const explicit =
                    Object.hasOwn(attrs, 'data-resource') ||
                    Object.hasOwn(attrs, 'download');

                /* 排除普通网页和图片链接 */

                if (
                    !localFile &&
                    !explicit &&
                    group.id === 'other'
                ) continue;

                if (
                    localFile &&
                    pathname.endsWith('/')
                ) continue;

                /* 文件去重 */

                if (
                    group.id !== 'other' ||
                    localFile
                ) {
                    url.hash = '';
                }

                if (localFile) {
                    url.search = '';
                    url.pathname = pathname
                        .split('/')
                        .map(encodeURIComponent)
                        .join('/');
                }

                const key = url.href;

                const caption = getText(link)
                    .replace(/\s+/g, ' ')
                    .trim();

                const name =
                    attrs.download ||
                    (basename && ext ? basename : caption) ||
                    basename ||
                    url.hostname;

                if (!files.has(key)) {

                    files.set(key, {
                        name,
                        url: key,
                        ext: ext || '链接',
                        group: group.id,
                        local: url.origin === siteURL.origin,
                        sources: new Map()
                    });

                }

                /* 记录所有文章来源 */

                files.get(key).sources.set(postURL.href, {
                    title: post.title || '未命名文章',
                    url: postURL.href,
                    date: dateText(post.date)
                });

            }

        });

        // 自动扫描独立上传的资料
        const fs = require('node:fs');
        const path = require('node:path');

        const root = path.join(
            hexo.source_dir, 'files', 'standalone'
        );

        function scanStandalone(dir) {
            if (!fs.existsSync(dir)) return;

            for (const entry of fs.readdirSync(dir, {
                withFileTypes: true
            })) {

                if (
                    entry.name.startsWith('.') ||
                    ['thumbs.db', 'desktop.ini'].includes(
                        entry.name.toLowerCase()
                    )
                ) continue;

                const fullPath = path.join(dir, entry.name);

                if (entry.isDirectory()) {
                    scanStandalone(fullPath);
                    continue;
                }

                if (!entry.isFile()) continue;

                const ext = path.extname(entry.name)
                    .slice(1)
                    .toLowerCase();

                const relative = path.relative(root, fullPath)
                    .split(path.sep)
                    .map(encodeURIComponent)
                    .join('/');

                const url = new URL(
                    '/files/standalone/' + relative,
                    siteURL
                ).href;

                if (!files.has(url)) {
                    files.set(url, {
                        name: entry.name,
                        url,
                        ext: ext || '文件',
                        group: getGroup(ext).id,
                        local: true,
                        sources: new Map()
                    });
                }
            }
        }

        scanStandalone(root);

        const resources = [...files.values()];

        /* 按发布日期排序 */

        for (const item of resources) {

            item.sources = [...item.sources.values()]
                .sort((a, b) => b.date.localeCompare(a.date));

        }

        resources.sort((a, b) =>
            (b.sources[0]?.date || '')
                .localeCompare(a.sources[0]?.date || '') ||
            a.name.localeCompare(b.name, 'zh-CN')
        );

        /* 按文件类型分类 */

        const available = groups.map(group => ({
            ...group,

            items: resources.filter(
                item => item.group === group.id
            )

        })).filter(group => group.items.length);

        const totalPosts = new Set(
            resources.flatMap(
                item => item.sources.map(source => source.url)
            )
        ).size;

        /* 生成文件卡片 */

        const sections = available.map(group => `
      <section>

        <h2 id="rl-${group.id}" class="rl-heading">

          ${group.title}

          <span class="rl-count">
            （${group.items.length}）
          </span>

        </h2>

        <div class="rl-grid">

          ${group.items.map(item => `

            <div class="rl-card">

              <div class="rl-top">

                <span class="rl-badge">
                  ${escape(item.ext.toUpperCase())}
                </span>

                <span class="rl-title">
                  ${escape(item.name)}
                </span>

              </div>

              <div class="rl-source">

                <span class="rl-source-label">
                  ${item.sources.length ? '文章来源' : '独立上传'}
                </span>

                ${item.sources.map(source => `

                  <div>

                    <a href="${escape(source.url)}">
                      ${escape(source.title)}
                    </a>

                    <span class="rl-date">
                      ${escape(source.date)}
                    </span>

                  </div>

                `).join('')}

              </div>

              <a
                class="rl-action"
                href="${escape(item.url)}"
                ${item.local
                ? 'download'
                : 'target="_blank" rel="noopener noreferrer"'}
              >
                ${item.local
                ? '下载文件'
                : '打开附件'}
              </a>

            </div>

          `).join('')}

        </div>

      </section>

    `).join('');

        /* 生成资料库页面 */

        const content = `

      ${style}

      <div class="resource-library">

        <p class="rl-summary">
          共 ${resources.length} 份资料，
          关联 ${totalPosts} 篇文章，
          独立资料 ${resources.filter(item => !item.sources.length).length} 份。
          点击文章来源可查看完整正文。
        </p>

        ${available.length

                ? '<div class="rl-index">' +

                available.map(group =>

                    '<a href="#rl-' +
                    group.id + '">' +
                    group.title + ' ' +
                    group.items.length +
                    '</a>'

                ).join('') +

                '</div>' + sections

                : '<div class="rl-empty">暂无可下载资料。文章添加附件后，这里会自动更新。</div>'

            }

      </div>

    `;

        const date = latestDate || new Date();

        return {

            path: 'resources/index.html',

            layout: ['page', 'post', 'index'],

            data: {

                title: '资料库',
                slug: 'resources',
                layout: 'page',
                __page: true,

                path: 'resources/index.html',

                permalink: new URL(
                    '/resources/',
                    siteURL
                ).href,

                date,
                updated: date,
                content,
                excerpt: '',
                lang: hexo.config.language,

                comments: false,
                copyright: false,
                sponsor: false,
                outdated: false,

                categories: [],
                tags: []

            }

        };

    }
);