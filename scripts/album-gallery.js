const { execFileSync } = require('child_process');

function getAlbumPublishDates() {
    const dates = new Map();
    const file = 'source/_data/album.json';

    const git = args => execFileSync('git', args, {
        cwd: hexo.base_dir,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
    });

    try {
        const history = git([
            'log',
            '--first-parent',
            '--reverse',
            '--format=%H%x09%cI',
            '--',
            file
        ]);

        for (const line of history.trim().split('\n')) {
            if (!line) continue;

            const [hash, timestamp] = line.split('\t');

            try {
                const data = JSON.parse(
                    git(['show', `${hash}:${file}`])
                );

                const date = new Intl.DateTimeFormat('sv-SE', {
                    timeZone: 'Asia/Shanghai',
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit'
                }).format(new Date(timestamp));

                for (const photo of data.photos || []) {
                    if (photo.image && !dates.has(photo.image)) {
                        dates.set(photo.image, date);
                    }
                }
            } catch {
                continue;
            }
        }
    } catch {
        return dates;
    }

    return dates;
}

hexo.extend.tag.register('album_gallery', function () {
    const photos = hexo.locals.get('data')?.album?.photos || [];

    const escape = text => String(text ?? '').replace(/[&<>"']/g, ch =>
        ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]
    );

    if (!photos.length) return '<p>暂时还没有照片~</p>';

    // 按拍摄日期分组
    const groups = new Map();
    const publishDates = getAlbumPublishDates();

    for (const photo of photos) {
        if (!photo.image) continue;

        const date = publishDates.get(photo.image) || '';
        if (!groups.has(date)) groups.set(date, []);
        groups.get(date).push(photo);
    }

    // 日期从新到旧排列
    const dates = [...groups.keys()].sort((a, b) => b.localeCompare(a));

    let html = `<style>
        .album-timeline {
            border-left: 3px solid var(--red-4, #ccc);
            padding-left: 22px;
            margin: 20px 0;
        }

        .album-event {
            position: relative;
            margin-bottom: 35px;
        }

        .album-event::before {
            content: '';
            position: absolute;
            left: -30px;
            top: 8px;
            width: 13px;
            height: 13px;
            border-radius: 50%;
            background: var(--red-1, #8074c0);
        }

        .album-date {
            color: var(--red-1, #8074c0);
            font-size: 20px;
            font-weight: bold;
            margin-bottom: 15px;
        }

        .album-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
            gap: 18px;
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
            margin-top: 8px;
        }

        .album-category {
            font-size: 12px;
            color: var(--red-1, #8074c0);
        }
    </style>

    <div class="album-timeline">`;

    for (const date of dates) {
        html += `
            <section class="album-event">
                <div class="album-date">
                    ${escape(date || '尚无发布记录')}
                </div>
                <div class="album-grid">`;

        for (const photo of groups.get(date)) {
            html += `
                <figure>
                    <img src="${escape(photo.image)}"
                         alt="${escape(photo.caption || '相册照片')}"
                         loading="lazy">

                    <figcaption>
                        <div class="album-category">
                            ${escape(photo.category)}
                        </div>
                        ${escape(photo.caption)}
                    </figcaption>
                </figure>`;
        }

        html += '</div></section>';
    }

    return html + '</div>';
});