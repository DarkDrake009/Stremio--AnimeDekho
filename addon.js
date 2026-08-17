Below is your file with an added extractor that follows the AnimeDekho provider’s `serverSelector` and `file: "..."` logic. [ppl-ai-file-upload.s3.amazonaws](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/119111853/9d06d703-6503-4c6f-a953-aa73842f4cff/Animedekhoco.java?AWSAccessKeyId=ASIA2F3EMEYESSKNJOD2&Signature=v9qkz%2FNMlBlaaXUXqLBsp3yj2eQ%3D&x-amz-security-token=IQoJb3JpZ2luX2VjEH4aCXVzLWVhc3QtMSJHMEUCIQCgyVgodqTUUaYO7dtRa%2FcGk9TtRlwblbRubLNDB3lptQIgRaRQ%2Bk40TYWDKy57WNK45DJL7lcb2nFQBf%2B4uTL5f6Yq8wQIRhABGgw2OTk3NTMzMDk3MDUiDEHmR6MgqQOtnRJ4DCrQBAliCQUvK4%2F5O%2FPx%2FGqSCzEJruO%2FU4wu8bsdnsfOMuNHeFxsKe9ikWtx243xRJdTO%2FeEzYmovWONV0n8pHbTxqxLxi8%2FOGtFriw3RoEZTUgfJ6vKlpnpVt0NVrFhxjUX2POQ5vFfWdI%2B4%2Fw%2FtgWlrENq0vVeL4l%2B8usMqtQ%2FWpQLkpVkNAM6MkIjfg00ZE4edUI5pe35Gd5QGv0ELa1bblOJPNdtApe89vxfvPcjl0NcioIF1jqWfZUuXDtbEmGd8lcDHgeM2RG0M6jDumnASxUFekrxromniAMFF2s8udXOUaNxtMgZT4k5GOHgaoZATqy%2BeP8JSxXpR5ASRadh7d%2BEM5PaQcy325CEgftDWq93Pd3Umbk2OyhzA210M%2BOPmhh%2FfoddRkVG1p2VRBqKFBQrcbLLu%2BPjYm9Sqintl9XSjLNzW1vfhT%2BjCntPRr4bCiEExY16tpKG74Rm1v%2BANOtYQ1X7DHt2J8S3QHqgtCqQFoKsLoDAqNMx2WZ3xtXy9lT%2BBF424p4iiVtuG1WpxigsBQaGbZiojHavpIHvm%2FrkyTYg9C6DhoNA1PMbD5DDzn%2Fp%2F8v1htnob%2B6%2FA%2FNWk2H5xN7AqskDNKfyI1QdjdC67eZTbmDkIHWs7p2yocSz%2B%2B3yK1spT6VNQwmwUJ7nROktltQ5ZpIClzoq7a3AIk3lo8KNfsqJATv5XCHnqjIsikaT%2BNRRPlhAgMb%2FyAu3yY6RSlicZy0w4WgBqUdJATHUUSOIWMvCr1Zx9aLrbZZ6KGIwUAHGiH2aEshtySWy3SYwuZCM1AY6mAHhOMDmtrU8dwzH0r3WToP4bTof53txoHYIZqvrY4cr2MpJ6hpGaMDJcYfw6plDhd%2BS3HIbb04WD6FFOW0dxNzQsAk4XfBwrdAC%2BEc07GI5%2FhiiBzju1MqJDqmcdKviamzSIouALGikXND2nRMAf1PA8I51dnPeXrnCUfzy0TwzC07MGwCVdqtrADXOgS49k5ZrwyIp%2FWcqJw%3D%3D&Expires=1786975756)

```js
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

// ─── AnimeDekho-style extractor (serverSelector + file:) ──────────────────────
async function extractAnimeDekhoStreams(pageUrl) {
    try {
        const res = await axios.get(pageUrl, {
            headers: HEADERS,
            timeout: 15000
        });
        const html = res.data;
        const $ = cheerio.load(html);
        const streams = [];

        // 1) serverSelector options, like Animedekhoco
        $('#serverSelector option').each((_, el) => {
            const $opt = $(el);
            const value = $opt.attr('value') || '';
            const label = $opt.text().trim() || 'Server';

            if (!value) return;

            const isDirect = value.includes('.m3u8') || value.includes('.mp4');
            if (isDirect) {
                streams.push({
                    url: value,
                    title: `▶ ${label}`,
                    behaviorHints: {
                        notWebReady: false,
                        proxyHeaders: {
                            request: { Referer: BASE_URL }
                        }
                    }
                });
            } else if (value.startsWith('http')) {
                // Likely a host like FileMoon, etc. — treat as external
                streams.push({
                    externalUrl: value,
                    title: `▶ ${label}`,
                    behaviorHints: {
                        notWebReady: true
                    }
                });
            }
        });

        // 2) JS player config: file: "..."
        const match = html.match(/file\s*:\s*"([^"]+)"/i);
        if (match && match [ppl-ai-file-upload.s3.amazonaws](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/119111853/9d06d703-6503-4c6f-a953-aa73842f4cff/Animedekhoco.java?AWSAccessKeyId=ASIA2F3EMEYESSKNJOD2&Signature=v9qkz%2FNMlBlaaXUXqLBsp3yj2eQ%3D&x-amz-security-token=IQoJb3JpZ2luX2VjEH4aCXVzLWVhc3QtMSJHMEUCIQCgyVgodqTUUaYO7dtRa%2FcGk9TtRlwblbRubLNDB3lptQIgRaRQ%2Bk40TYWDKy57WNK45DJL7lcb2nFQBf%2B4uTL5f6Yq8wQIRhABGgw2OTk3NTMzMDk3MDUiDEHmR6MgqQOtnRJ4DCrQBAliCQUvK4%2F5O%2FPx%2FGqSCzEJruO%2FU4wu8bsdnsfOMuNHeFxsKe9ikWtx243xRJdTO%2FeEzYmovWONV0n8pHbTxqxLxi8%2FOGtFriw3RoEZTUgfJ6vKlpnpVt0NVrFhxjUX2POQ5vFfWdI%2B4%2Fw%2FtgWlrENq0vVeL4l%2B8usMqtQ%2FWpQLkpVkNAM6MkIjfg00ZE4edUI5pe35Gd5QGv0ELa1bblOJPNdtApe89vxfvPcjl0NcioIF1jqWfZUuXDtbEmGd8lcDHgeM2RG0M6jDumnASxUFekrxromniAMFF2s8udXOUaNxtMgZT4k5GOHgaoZATqy%2BeP8JSxXpR5ASRadh7d%2BEM5PaQcy325CEgftDWq93Pd3Umbk2OyhzA210M%2BOPmhh%2FfoddRkVG1p2VRBqKFBQrcbLLu%2BPjYm9Sqintl9XSjLNzW1vfhT%2BjCntPRr4bCiEExY16tpKG74Rm1v%2BANOtYQ1X7DHt2J8S3QHqgtCqQFoKsLoDAqNMx2WZ3xtXy9lT%2BBF424p4iiVtuG1WpxigsBQaGbZiojHavpIHvm%2FrkyTYg9C6DhoNA1PMbD5DDzn%2Fp%2F8v1htnob%2B6%2FA%2FNWk2H5xN7AqskDNKfyI1QdjdC67eZTbmDkIHWs7p2yocSz%2B%2B3yK1spT6VNQwmwUJ7nROktltQ5ZpIClzoq7a3AIk3lo8KNfsqJATv5XCHnqjIsikaT%2BNRRPlhAgMb%2FyAu3yY6RSlicZy0w4WgBqUdJATHUUSOIWMvCr1Zx9aLrbZZ6KGIwUAHGiH2aEshtySWy3SYwuZCM1AY6mAHhOMDmtrU8dwzH0r3WToP4bTof53txoHYIZqvrY4cr2MpJ6hpGaMDJcYfw6plDhd%2BS3HIbb04WD6FFOW0dxNzQsAk4XfBwrdAC%2BEc07GI5%2FhiiBzju1MqJDqmcdKviamzSIouALGikXND2nRMAf1PA8I51dnPeXrnCUfzy0TwzC07MGwCVdqtrADXOgS49k5ZrwyIp%2FWcqJw%3D%3D&Expires=1786975756)) {
            const fileUrl = match [ppl-ai-file-upload.s3.amazonaws](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/119111853/9d06d703-6503-4c6f-a953-aa73842f4cff/Animedekhoco.java?AWSAccessKeyId=ASIA2F3EMEYESSKNJOD2&Signature=v9qkz%2FNMlBlaaXUXqLBsp3yj2eQ%3D&x-amz-security-token=IQoJb3JpZ2luX2VjEH4aCXVzLWVhc3QtMSJHMEUCIQCgyVgodqTUUaYO7dtRa%2FcGk9TtRlwblbRubLNDB3lptQIgRaRQ%2Bk40TYWDKy57WNK45DJL7lcb2nFQBf%2B4uTL5f6Yq8wQIRhABGgw2OTk3NTMzMDk3MDUiDEHmR6MgqQOtnRJ4DCrQBAliCQUvK4%2F5O%2FPx%2FGqSCzEJruO%2FU4wu8bsdnsfOMuNHeFxsKe9ikWtx243xRJdTO%2FeEzYmovWONV0n8pHbTxqxLxi8%2FOGtFriw3RoEZTUgfJ6vKlpnpVt0NVrFhxjUX2POQ5vFfWdI%2B4%2Fw%2FtgWlrENq0vVeL4l%2B8usMqtQ%2FWpQLkpVkNAM6MkIjfg00ZE4edUI5pe35Gd5QGv0ELa1bblOJPNdtApe89vxfvPcjl0NcioIF1jqWfZUuXDtbEmGd8lcDHgeM2RG0M6jDumnASxUFekrxromniAMFF2s8udXOUaNxtMgZT4k5GOHgaoZATqy%2BeP8JSxXpR5ASRadh7d%2BEM5PaQcy325CEgftDWq93Pd3Umbk2OyhzA210M%2BOPmhh%2FfoddRkVG1p2VRBqKFBQrcbLLu%2BPjYm9Sqintl9XSjLNzW1vfhT%2BjCntPRr4bCiEExY16tpKG74Rm1v%2BANOtYQ1X7DHt2J8S3QHqgtCqQFoKsLoDAqNMx2WZ3xtXy9lT%2BBF424p4iiVtuG1WpxigsBQaGbZiojHavpIHvm%2FrkyTYg9C6DhoNA1PMbD5DDzn%2Fp%2F8v1htnob%2B6%2FA%2FNWk2H5xN7AqskDNKfyI1QdjdC67eZTbmDkIHWs7p2yocSz%2B%2B3yK1spT6VNQwmwUJ7nROktltQ5ZpIClzoq7a3AIk3lo8KNfsqJATv5XCHnqjIsikaT%2BNRRPlhAgMb%2FyAu3yY6RSlicZy0w4WgBqUdJATHUUSOIWMvCr1Zx9aLrbZZ6KGIwUAHGiH2aEshtySWy3SYwuZCM1AY6mAHhOMDmtrU8dwzH0r3WToP4bTof53txoHYIZqvrY4cr2MpJ6hpGaMDJcYfw6plDhd%2BS3HIbb04WD6FFOW0dxNzQsAk4XfBwrdAC%2BEc07GI5%2FhiiBzju1MqJDqmcdKviamzSIouALGikXND2nRMAf1PA8I51dnPeXrnCUfzy0TwzC07MGwCVdqtrADXOgS49k5ZrwyIp%2FWcqJw%3D%3D&Expires=1786975756);
            const isDirect = fileUrl.includes('.m3u8') || fileUrl.includes('.mp4');

            streams.push(
                isDirect
                    ? {
                        url: fileUrl,
                        title: '▶ AnimeDekho Player',
                        behaviorHints: {
                            notWebReady: false,
                            proxyHeaders: {
                                request: { Referer: BASE_URL }
                            }
                        }
                    }
                    : {
                        externalUrl: fileUrl,
                        title: '▶ AnimeDekho Player',
                        behaviorHints: { notWebReady: true }
                    }
            );
        }

        return streams;
    } catch (err) {
        console.error('[AnimeDekho] extractAnimeDekhoStreams failed:', err.message);
        return [];
    }
}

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

    // 0. AnimeDekho-style extractor: serverSelector + file: "..."
    const extracted = await extractAnimeDekhoStreams(pageUrl);
    for (const s of extracted) streams.push(s);

    // 1. Direct <video> sources
    $('video source, video').each((_, el) => {
        const src = $(el).attr('src') || $(el).attr('data-src');
        if (src && (src.includes('.mp4') || src.includes('.m3u8'))) {
            streams.push({
                url: src,
                title: '▶ AnimeDekho Direct',
                behaviorHints: { notWebReady: false }
            });
        }
    });

    // 2. Iframe embeds
    $('iframe').each((_, el) => {
        const src = $(el).attr('src') || $(el).attr('data-src') || '';
        if (!src) return;

        if (src.includes('dailymotion.com') || src.includes('dai.ly')) {
            const dmId = src.match(/\/video\/([a-zA-Z0-9]+)/)?. [ppl-ai-file-upload.s3.amazonaws](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/119111853/9d06d703-6503-4c6f-a953-aa73842f4cff/Animedekhoco.java?AWSAccessKeyId=ASIA2F3EMEYESSKNJOD2&Signature=v9qkz%2FNMlBlaaXUXqLBsp3yj2eQ%3D&x-amz-security-token=IQoJb3JpZ2luX2VjEH4aCXVzLWVhc3QtMSJHMEUCIQCgyVgodqTUUaYO7dtRa%2FcGk9TtRlwblbRubLNDB3lptQIgRaRQ%2Bk40TYWDKy57WNK45DJL7lcb2nFQBf%2B4uTL5f6Yq8wQIRhABGgw2OTk3NTMzMDk3MDUiDEHmR6MgqQOtnRJ4DCrQBAliCQUvK4%2F5O%2FPx%2FGqSCzEJruO%2FU4wu8bsdnsfOMuNHeFxsKe9ikWtx243xRJdTO%2FeEzYmovWONV0n8pHbTxqxLxi8%2FOGtFriw3RoEZTUgfJ6vKlpnpVt0NVrFhxjUX2POQ5vFfWdI%2B4%2Fw%2FtgWlrENq0vVeL4l%2B8usMqtQ%2FWpQLkpVkNAM6MkIjfg00ZE4edUI5pe35Gd5QGv0ELa1bblOJPNdtApe89vxfvPcjl0NcioIF1jqWfZUuXDtbEmGd8lcDHgeM2RG0M6jDumnASxUFekrxromniAMFF2s8udXOUaNxtMgZT4k5GOHgaoZATqy%2BeP8JSxXpR5ASRadh7d%2BEM5PaQcy325CEgftDWq93Pd3Umbk2OyhzA210M%2BOPmhh%2FfoddRkVG1p2VRBqKFBQrcbLLu%2BPjYm9Sqintl9XSjLNzW1vfhT%2BjCntPRr4bCiEExY16tpKG74Rm1v%2BANOtYQ1X7DHt2J8S3QHqgtCqQFoKsLoDAqNMx2WZ3xtXy9lT%2BBF424p4iiVtuG1WpxigsBQaGbZiojHavpIHvm%2FrkyTYg9C6DhoNA1PMbD5DDzn%2Fp%2F8v1htnob%2B6%2FA%2FNWk2H5xN7AqskDNKfyI1QdjdC67eZTbmDkIHWs7p2yocSz%2B%2B3yK1spT6VNQwmwUJ7nROktltQ5ZpIClzoq7a3AIk3lo8KNfsqJATv5XCHnqjIsikaT%2BNRRPlhAgMb%2FyAu3yY6RSlicZy0w4WgBqUdJATHUUSOIWMvCr1Zx9aLrbZZ6KGIwUAHGiH2aEshtySWy3SYwuZCM1AY6mAHhOMDmtrU8dwzH0r3WToP4bTof53txoHYIZqvrY4cr2MpJ6hpGaMDJcYfw6plDhd%2BS3HIbb04WD6FFOW0dxNzQsAk4XfBwrdAC%2BEc07GI5%2FhiiBzju1MqJDqmcdKviamzSIouALGikXND2nRMAf1PA8I51dnPeXrnCUfzy0TwzC07MGwCVdqtrADXOgS49k5ZrwyIp%2FWcqJw%3D%3D&Expires=1786975756);
            if (dmId) streams.push({
                externalUrl: `https://www.dailymotion.com/video/${dmId}`,
                title: '▶ Dailymotion',
                behaviorHints: { notWebReady: true }
            });
        } else if (src.includes('drive.google.com')) {
            const fileId = src.match(/\/d\/([^/]+)/)?. [ppl-ai-file-upload.s3.amazonaws](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/119111853/9d06d703-6503-4c6f-a953-aa73842f4cff/Animedekhoco.java?AWSAccessKeyId=ASIA2F3EMEYESSKNJOD2&Signature=v9qkz%2FNMlBlaaXUXqLBsp3yj2eQ%3D&x-amz-security-token=IQoJb3JpZ2luX2VjEH4aCXVzLWVhc3QtMSJHMEUCIQCgyVgodqTUUaYO7dtRa%2FcGk9TtRlwblbRubLNDB3lptQIgRaRQ%2Bk40TYWDKy57WNK45DJL7lcb2nFQBf%2B4uTL5f6Yq8wQIRhABGgw2OTk3NTMzMDk3MDUiDEHmR6MgqQOtnRJ4DCrQBAliCQUvK4%2F5O%2FPx%2FGqSCzEJruO%2FU4wu8bsdnsfOMuNHeFxsKe9ikWtx243xRJdTO%2FeEzYmovWONV0n8pHbTxqxLxi8%2FOGtFriw3RoEZTUgfJ6vKlpnpVt0NVrFhxjUX2POQ5vFfWdI%2B4%2Fw%2FtgWlrENq0vVeL4l%2B8usMqtQ%2FWpQLkpVkNAM6MkIjfg00ZE4edUI5pe35Gd5QGv0ELa1bblOJPNdtApe89vxfvPcjl0NcioIF1jqWfZUuXDtbEmGd8lcDHgeM2RG0M6jDumnASxUFekrxromniAMFF2s8udXOUaNxtMgZT4k5GOHgaoZATqy%2BeP8JSxXpR5ASRadh7d%2BEM5PaQcy325CEgftDWq93Pd3Umbk2OyhzA210M%2BOPmhh%2FfoddRkVG1p2VRBqKFBQrcbLLu%2BPjYm9Sqintl9XSjLNzW1vfhT%2BjCntPRr4bCiEExY16tpKG74Rm1v%2BANOtYQ1X7DHt2J8S3QHqgtCqQFoKsLoDAqNMx2WZ3xtXy9lT%2BBF424p4iiVtuG1WpxigsBQaGbZiojHavpIHvm%2FrkyTYg9C6DhoNA1PMbD5DDzn%2Fp%2F8v1htnob%2B6%2FA%2FNWk2H5xN7AqskDNKfyI1QdjdC67eZTbmDkIHWs7p2yocSz%2B%2B3yK1spT6VNQwmwUJ7nROktltQ5ZpIClzoq7a3AIk3lo8KNfsqJATv5XCHnqjIsikaT%2BNRRPlhAgMb%2FyAu3yY6RSlicZy0w4WgBqUdJATHUUSOIWMvCr1Zx9aLrbZZ6KGIwUAHGiH2aEshtySWy3SYwuZCM1AY6mAHhOMDmtrU8dwzH0r3WToP4bTof53txoHYIZqvrY4cr2MpJ6hpGaMDJcYfw6plDhd%2BS3HIbb04WD6FFOW0dxNzQsAk4XfBwrdAC%2BEc07GI5%2FhiiBzju1MqJDqmcdKviamzSIouALGikXND2nRMAf1PA8I51dnPeXrnCUfzy0TwzC07MGwCVdqtrADXOgS49k5ZrwyIp%2FWcqJw%3D%3D&Expires=1786975756) || src.match(/id=([^&]+)/)?. [ppl-ai-file-upload.s3.amazonaws](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/119111853/9d06d703-6503-4c6f-a953-aa73842f4cff/Animedekhoco.java?AWSAccessKeyId=ASIA2F3EMEYESSKNJOD2&Signature=v9qkz%2FNMlBlaaXUXqLBsp3yj2eQ%3D&x-amz-security-token=IQoJb3JpZ2luX2VjEH4aCXVzLWVhc3QtMSJHMEUCIQCgyVgodqTUUaYO7dtRa%2FcGk9TtRlwblbRubLNDB3lptQIgRaRQ%2Bk40TYWDKy57WNK45DJL7lcb2nFQBf%2B4uTL5f6Yq8wQIRhABGgw2OTk3NTMzMDk3MDUiDEHmR6MgqQOtnRJ4DCrQBAliCQUvK4%2F5O%2FPx%2FGqSCzEJruO%2FU4wu8bsdnsfOMuNHeFxsKe9ikWtx243xRJdTO%2FeEzYmovWONV0n8pHbTxqxLxi8%2FOGtFriw3RoEZTUgfJ6vKlpnpVt0NVrFhxjUX2POQ5vFfWdI%2B4%2Fw%2FtgWlrENq0vVeL4l%2B8usMqtQ%2FWpQLkpVkNAM6MkIjfg00ZE4edUI5pe35Gd5QGv0ELa1bblOJPNdtApe89vxfvPcjl0NcioIF1jqWfZUuXDtbEmGd8lcDHgeM2RG0M6jDumnASxUFekrxromniAMFF2s8udXOUaNxtMgZT4k5GOHgaoZATqy%2BeP8JSxXpR5ASRadh7d%2BEM5PaQcy325CEgftDWq93Pd3Umbk2OyhzA210M%2BOPmhh%2FfoddRkVG1p2VRBqKFBQrcbLLu%2BPjYm9Sqintl9XSjLNzW1vfhT%2BjCntPRr4bCiEExY16tpKG74Rm1v%2BANOtYQ1X7DHt2J8S3QHqgtCqQFoKsLoDAqNMx2WZ3xtXy9lT%2BBF424p4iiVtuG1WpxigsBQaGbZiojHavpIHvm%2FrkyTYg9C6DhoNA1PMbD5DDzn%2Fp%2F8v1htnob%2B6%2FA%2FNWk2H5xN7AqskDNKfyI1QdjdC67eZTbmDkIHWs7p2yocSz%2B%2B3yK1spT6VNQwmwUJ7nROktltQ5ZpIClzoq7a3AIk3lo8KNfsqJATv5XCHnqjIsikaT%2BNRRPlhAgMb%2FyAu3yY6RSlicZy0w4WgBqUdJATHUUSOIWMvCr1Zx9aLrbZZ6KGIwUAHGiH2aEshtySWy3SYwuZCM1AY6mAHhOMDmtrU8dwzH0r3WToP4bTof53txoHYIZqvrY4cr2MpJ6hpGaMDJcYfw6plDhd%2BS3HIbb04WD6FFOW0dxNzQsAk4XfBwrdAC%2BEc07GI5%2FhiiBzju1MqJDqmcdKviamzSIouALGikXND2nRMAf1PA8I51dnPeXrnCUfzy0TwzC07MGwCVdqtrADXOgS49k5ZrwyIp%2FWcqJw%3D%3D&Expires=1786975756);
            if (fileId) streams.push({
                url: `https://drive.google.com/uc?export=download&id=${fileId}`,
                title: '▶ Google Drive',
                behaviorHints: { notWebReady: false }
            });
        } else if (src.includes('youtube.com') || src.includes('youtu.be')) {
            const ytId = src.match(/embed\/([^?]+)/)?. [ppl-ai-file-upload.s3.amazonaws](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/119111853/9d06d703-6503-4c6f-a953-aa73842f4cff/Animedekhoco.java?AWSAccessKeyId=ASIA2F3EMEYESSKNJOD2&Signature=v9qkz%2FNMlBlaaXUXqLBsp3yj2eQ%3D&x-amz-security-token=IQoJb3JpZ2luX2VjEH4aCXVzLWVhc3QtMSJHMEUCIQCgyVgodqTUUaYO7dtRa%2FcGk9TtRlwblbRubLNDB3lptQIgRaRQ%2Bk40TYWDKy57WNK45DJL7lcb2nFQBf%2B4uTL5f6Yq8wQIRhABGgw2OTk3NTMzMDk3MDUiDEHmR6MgqQOtnRJ4DCrQBAliCQUvK4%2F5O%2FPx%2FGqSCzEJruO%2FU4wu8bsdnsfOMuNHeFxsKe9ikWtx243xRJdTO%2FeEzYmovWONV0n8pHbTxqxLxi8%2FOGtFriw3RoEZTUgfJ6vKlpnpVt0NVrFhxjUX2POQ5vFfWdI%2B4%2Fw%2FtgWlrENq0vVeL4l%2B8usMqtQ%2FWpQLkpVkNAM6MkIjfg00ZE4edUI5pe35Gd5QGv0ELa1bblOJPNdtApe89vxfvPcjl0NcioIF1jqWfZUuXDtbEmGd8lcDHgeM2RG0M6jDumnASxUFekrxromniAMFF2s8udXOUaNxtMgZT4k5GOHgaoZATqy%2BeP8JSxXpR5ASRadh7d%2BEM5PaQcy325CEgftDWq93Pd3Umbk2OyhzA210M%2BOPmhh%2FfoddRkVG1p2VRBqKFBQrcbLLu%2BPjYm9Sqintl9XSjLNzW1vfhT%2BjCntPRr4bCiEExY16tpKG74Rm1v%2BANOtYQ1X7DHt2J8S3QHqgtCqQFoKsLoDAqNMx2WZ3xtXy9lT%2BBF424p4iiVtuG1WpxigsBQaGbZiojHavpIHvm%2FrkyTYg9C6DhoNA1PMbD5DDzn%2Fp%2F8v1htnob%2B6%2FA%2FNWk2H5xN7AqskDNKfyI1QdjdC67eZTbmDkIHWs7p2yocSz%2B%2B3yK1spT6VNQwmwUJ7nROktltQ5ZpIClzoq7a3AIk3lo8KNfsqJATv5XCHnqjIsikaT%2BNRRPlhAgMb%2FyAu3yY6RSlicZy0w4WgBqUdJATHUUSOIWMvCr1Zx9aLrbZZ6KGIwUAHGiH2aEshtySWy3SYwuZCM1AY6mAHhOMDmtrU8dwzH0r3WToP4bTof53txoHYIZqvrY4cr2MpJ6hpGaMDJcYfw6plDhd%2BS3HIbb04WD6FFOW0dxNzQsAk4XfBwrdAC%2BEc07GI5%2FhiiBzju1MqJDqmcdKviamzSIouALGikXND2nRMAf1PA8I51dnPeXrnCUfzy0TwzC07MGwCVdqtrADXOgS49k5ZrwyIp%2FWcqJw%3D%3D&Expires=1786975756);
            if (ytId) streams.push({
                externalUrl: `https://www.youtube.com/watch?v=${ytId}`,
                title: '▶ YouTube',
                behaviorHints: { notWebReady: true }
            });
        } else if (src.startsWith('http')) {
            streams.push({
                externalUrl: src,
                title: '▶ Embedded Player',
                behaviorHints: { notWebReady: true }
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

// ─── Serve HTTP ───────────────────────────────────────────────────────────────
serveHTTP(builder);
```
// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 7000;
serveHTTP(builder.getInterface(), { port: PORT });
console.log(`\n✅ AnimeDekho Stremio Addon running!`);
console.log(`📦 Manifest: http://127.0.0.1:${PORT}/manifest.json`);
console.log(`🔗 Install:  stremio://install?url=http://127.0.0.1:${PORT}/manifest.json\n`);
