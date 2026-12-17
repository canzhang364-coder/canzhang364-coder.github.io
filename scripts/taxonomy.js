hexo.extend.tag.register('taxonomy_list', function (args) {
    const type = args[0] === 'tags' ? 'tags' : 'categories';
    const items = hexo.locals.get(type);
    const escape = text => String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    let html = '<ul>';

    items.each(item => {
        html += `<li><a href="/${escape(item.path)}">${escape(item.name)}</a>（${item.length}篇）</li>`;
    });

    html += '</ul>';

    return items.length ? html : '<p>暂无内容</p>';
});