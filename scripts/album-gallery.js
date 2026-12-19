hexo.extend.tag.register('album_gallery', function () {
    const photos = hexo.locals.get('data')?.album?.photos || [];
    const escape = text => String(text ?? '').replace(/[&<>"']/g, ch =>
        ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]
    );

    if (!photos.length) return '<p>暂时还没有照片~</p>';

    const groups = new Map();

    for (const photo of photos) {
        if (!photo.image) continue;
        const category = photo.category || '日常生活';

        if (!groups.has(category)) groups.set(category, []);
        groups.get(category).push(photo);
    }

    let html = `<style>
        .album-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
            gap: 20px;
        }

        .album-grid figure {
            margin: 0;
        }

        .album-grid img {
            display: block;
            width: 100%;
            aspect-ratio: 4 / 3;
            object-fit: cover;
            border-radius: 12px;
        }

        .album-grid figcaption {
            text-align: center;
            margin: 8px 0;
        }
    </style>`;

    for (const [category, items] of groups) {
        html += `<h2>${escape(category)}</h2><div class="album-grid">`;

        for (const photo of items) {
            html += `<figure>
                <img src="${escape(photo.image)}" alt="${escape(photo.caption || '相册照片')}" loading="lazy">
                <figcaption>${escape(photo.caption)}</figcaption>
            </figure>`;
        }

        html += '</div>';
    }

    return html;
});