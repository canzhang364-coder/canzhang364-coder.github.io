hexo.extend.tag.register('taxonomy_list', function (args) {
    const type = args[0] === 'tags' ? 'tags' : 'categories';
    const items = hexo.locals.get(type);

    const escape = text => String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    if (!items.length) {
        return '<p>暂无内容</p>';
    }

    let html = `
    <style>
        .taxonomy-pills {
            display: flex;
            flex-wrap: wrap;
            gap: 14px;
            padding: 12px 0;
        }

        .taxonomy-pills .taxonomy-pill {
            display: inline-flex;
            align-items: center;
            gap: 12px;
            padding: 9px 20px;
            border-radius: 30px;
            background: rgba(255, 100, 120, 0.12);
            border: 1px solid rgba(255, 100, 120, 0.3);
            color: #e85c69 !important;
            text-decoration: none !important;
            font-weight: bold;
            box-shadow: 0 3px 8px rgba(255, 100, 120, 0.12);
            transition: 0.25s;
        }

        .taxonomy-pill::after {
            display: none !important;
            content: none !important;
        }

        .taxonomy-pill:hover {
            background: rgba(255, 100, 120, 0.24);
            transform: translateY(-3px);
        }

        .taxonomy-pill-count {
            padding: 2px 9px;
            border-radius: 20px;
            background: rgba(255, 100, 120, 0.18);
            font-size: 13px;
        }
    </style>

    <div class="taxonomy-pills">
    `;

    items.each(item => {
        html += `
        <a class="taxonomy-pill" href="/${escape(item.path)}">
            <span>${escape(item.name)}</span>
            <span class="taxonomy-pill-count">${item.length}</span>
        </a>
        `;
    });

    return html + '</div>';
});