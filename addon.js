const { addonBuilder, serveHTTP } = require('stremio-addon-sdk');
const axios = require('axios');
const cheerio = require('cheerio');

const BASE_URL = 'https://animedekho.app';

// ─── Manifest ─────────────────────────────────────────────────────────────────
const manifest = {
    id: 'community.animedekho',
    version: '1.0.0',
    name: 'AnimeDekho',
    description: 'Watch Hindi, Tamil & Telugu dubbed anime from AnimeDekho.app — free, no sign-up needed.',
    logo: 'https://animedekho.app/wp-content/uploads/2023/01/animedekho-logo.png',
    catalogs: [
        {
            type: 'anime',
            id: 'animedekho-all',
            name: 'AnimeDekho — All Anime',
            extra: [
                { name: 'search', isRequired: false },
                { name: 'skip', isRequired: false }
            ]
        },
        {
            type: 'anime',
            id: 'animedekho-hindi',
            name: 'AnimeDekho — Hindi Dubbed',
            extra: [{ name: 'skip', isRequired: false }]
        },
        {
            type: 'anime',
            id: 'animedekho-tamil',
            name: 'AnimeDekho — Tamil Dubbed',
            extra: [{ name: 'skip', isRequired: false }]
        },
        {
            type: 'anime',
            id: 'animedekho-telugu',
            name: 'AnimeDekho — Telugu Dubbed',
            extra: [{ name: 'skip', isRequired: false }]
        }
    ],
    resources: ['catalog', 'meta', 'stream'],
    types: ['anime'],
    idPrefixes: ['animedekho:'],
    behaviorHints: { adult: false, configurable: false }
};

const builder = new addonBuilder(manifest);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': BASE_URL
};

async function fetchPage(url) {
    try {
        const res = await axios.get(url, { headers: HEADERS, timeout: 15000 });
        return cheerio.load(res.data);
    } catch (err) {
        console.error(`[AnimeDekho] Failed to fetch ${url}:`, err.message);
        return null;
    }
}

const CATALOG_URLS = {
    'animedekho-all':    `${BASE_URL}/anime/`,
    'animedekho-hindi':  `${BASE_URL}/genre/hindi-dubbed/`,
    'animedekho-tamil':  `${BASE_URL}/genre/tamil-dubbed/`,
    'animedekho-telugu': `${BASE_URL}/genre/telugu-dubbed/`
};

function pageFromSkip(skip) {
    return Math.floor((parseInt(skip) || 0) / 20) + 1;
}

function parseCard($, el) {
    const $el = $(el);
    const link = $el.find('a').first().attr('href') || '';
    const title = $el.find('.film-name, .dynamic-name, h3, h2, .title').first().text().trim()
        || $el.find('a').first().attr('title') || 'Unknown';
    const poster = $el.find('img').first().attr('data-src')
        || $el.find('img').first().attr('src') || '';
    const slug = link.replace(/\/$/, '').split('/').pop();
    if (!link || !slug) return null;
    return {
        id: `animedekho:${slug}`,
        type: 'anime',
        name: title,
        poster,
        posterShape: 'poster'
    };
}

// ─── Catalog Handler ──────────────────────────────────────────────────────────
builder.defineCatalogHandler(async ({ type, id, extra }) => {
    if (type !== 'anime') return { metas: [] };

    // Search
    if (extra && extra.search) {
        const url = `${BASE_URL}/?s=${encodeURIComponent(extra.search)}`;
        const $ = await fetchPage(url);
        if (!$) return { metas: [] };
        const metas = [];
        $('article, .flw-item, .items article').each((_, el) => {
            const meta = parseCard($, el);
            if (meta) metas.push(meta);
        });
        return { metas };
    }

    // Paginated listing
    const page = pageFromSkip(extra && extra.skip);
    const baseUrl = CATALOG_URLS[id] || CATALOG_URLS['animedekho-all'];
    const url = page > 1 ? `${baseUrl}page/${page}/` : baseUrl;

    const $ = await fetchPage(url);
    if (!$) return { metas: [] };

    const metas = [];
    $('article, .flw-item, .film-poster, .post-thumb, .items .item').each((_, el) => {
        const meta = parseCard($, el);
        if (meta) metas.push(meta);
    });
    return { metas };
});

// ─── Meta Handler ─────────────────────────────────────────────────────────────
builder.defineMetaHandler(async ({ type, id }) => {
    if (type !== 'anime' || !id.startsWith('animedekho:')) return { meta: null };

    const slug = id.replace('animedekho:', '');
    const possibleUrls = [
        `${BASE_URL}/anime/${slug}/`,
        `${BASE_URL}/${slug}/`,
        `${BASE_URL}/series/${slug}/`
    ];

    let $ = null, pageUrl = '';
    for (const url of possibleUrls) {
        $ = await fetchPage(url);
        if ($ && $('body').length && !$('body').hasClass('error404')) {
            pageUrl = url; break;
        }
    }
    if (!$) return { meta: null };

    const title = $('h1.entry-title, h1.title, .dp-i-content h2, .anime-title').first().text().trim()
        || $('title').text().split('–')[0].trim();
    const poster = $('.dp-i-cover img, .anime-img img, .series-thumb img').first().attr('src')
        || $('meta[property="og:image"]').attr('content') || '';
    const description = $('.synopsis p, .anime-desc p, .entry-content p').first().text().trim()
        || $('meta[name="description"]').attr('content') || '';

    const genres = [];
    $('.genres a, .cat-item a, .genre-tag').each((_, el) => genres.push($(el).text().trim()));

    // Episode list
    const videos = [];
    let epNum = 1;
    $('a[href*="episode"], .ep-item a, .episodios li a, .listing-episodes a, .episode-list a')
        .each((_, el) => {
            const $ep = $(el);
            const epHref = $ep.attr('href') || '';
            const epSlug = epHref.replace(/\/$/, '').split('/').pop();
            if (epHref) {
                videos.push({
                    id: `animedekho:${epSlug}`,
                    title: $ep.text().trim() || `Episode ${epNum}`,
                    season: 1,
                    episode: epNum++,
                    released: new Date().toISOString(),
                    thumbnail: poster
                });
            }
        });

    return {
        meta: {
            id,
            type: 'anime',
            name: title,
            poster,
            background: $('meta[property="og:image"]').attr('content') || poster,
            description,
            genres: genres.length ? genres : ['Anime'],
            website: pageUrl,
            videos: videos.length ? videos : undefined
        }
    };
});

// ─── Stream Handler ───────────────────────────────────────────────────────────
builder.defineStreamHandler(async ({ type, id }) => {
    if (type !== 'anime' || !id.startsWith('animedekho:')) return { streams: [] };

    const slug = id.replace('animedekho:', '');
    const possibleUrls = [
        `${BASE_URL}/${slug}/`,
        `${BASE_URL}/episode/${slug}/`,
        `${BASE_URL}/anime/${slug}/`
    ];

    let $ = null, pageUrl = '';
    for (const url of possibleUrls) {
        $ = await fetchPage(url);
        if ($ && $('body').length) { pageUrl = url; break; }
    }
    if (!$) return { streams: [] };

    const streams = [];

    // 1. Direct <video> sources
    $('video source, video').each((_, el) => {
        const src = $(el).attr('src') || $(el).attr('data-src');
        if (src && (src.includes('.mp4') || src.includes('.m3u8'))) {
            streams.push({ url: src, title: '▶ AnimeDekho Direct',
                behaviorHints: { notWebReady: false } });
        }
    });

    // 2. Iframe embeds
    $('iframe').each((_, el) => {
        const src = $(el).attr('src') || $(el).attr('data-src') || '';
        if (!src) return;

        if (src.includes('dailymotion.com') || src.includes('dai.ly')) {
            const dmId = src.match(/\/video\/([a-zA-Z0-9]+)/)?.[1];
            if (dmId) streams.push({
                externalUrl: `https://www.dailymotion.com/video/${dmId}`,
                title: '▶ Dailymotion', behaviorHints: { notWebReady: true }
            });
        } else if (src.includes('drive.google.com')) {
            const fileId = src.match(/\/d\/([^/]+)/)?.[1] || src.match(/id=([^&]+)/)?.[1];
            if (fileId) streams.push({
                url: `https://drive.google.com/uc?export=download&id=${fileId}`,
                title: '▶ Google Drive', behaviorHints: { notWebReady: false }
            });
        } else if (src.includes('youtube.com') || src.includes('youtu.be')) {
            const ytId = src.match(/embed\/([^?]+)/)?.[1];
            if (ytId) streams.push({
                externalUrl: `https://www.youtube.com/watch?v=${ytId}`,
                title: '▶ YouTube', behaviorHints: { notWebReady: true }
            });
        } else if (src.startsWith('http')) {
            streams.push({
                externalUrl: src,
                title: '▶ Embedded Player', behaviorHints: { notWebReady: true }
            });
        }
    });

    // 3. Fallback: open page in browser
    if (streams.length === 0 && pageUrl) {
        streams.push({
            externalUrl: pageUrl,
            title: '🌐 Open in Browser — AnimeDekho',
            behaviorHints: { notWebReady: true }
        });
    }

    return { streams };
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 7000;
serveHTTP(builder.getInterface(), { port: PORT });
console.log(`\n✅ AnimeDekho Stremio Addon running!`);
console.log(`📦 Manifest: http://127.0.0.1:${PORT}/manifest.json`);
console.log(`🔗 Install:  stremio://install?url=http://127.0.0.1:${PORT}/manifest.json\n`);
