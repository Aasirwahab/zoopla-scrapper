module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/lib/zoopla/scraper.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "filterProperties",
    ()=>filterProperties,
    "getDemoData",
    ()=>getDemoData,
    "parseZooplaHtml",
    ()=>parseZooplaHtml
]);
function parseZooplaHtml(html) {
    const properties = [];
    // Strategy 1: Look for JSON-LD structured data (most reliable)
    try {
        const jsonLdMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi);
        if (jsonLdMatch) {
            for (const match of jsonLdMatch){
                const jsonContent = match.replace(/<script[^>]*>|<\/script>/gi, '');
                try {
                    const data = JSON.parse(jsonContent);
                    if (data['@type'] === 'ItemList' && data.itemListElement) {
                        for (const item of data.itemListElement){
                            if (item.item && item.item['@type'] === 'Product') {
                                const prop = item.item;
                                properties.push({
                                    id: prop.url?.match(/\/(\d+)\/?$/)?.[1] || `json_${properties.length}`,
                                    title: prop.name || 'New Home',
                                    price: prop.offers?.price ? `£${Number(prop.offers.price).toLocaleString()}` : 'Price on request',
                                    bedrooms: null,
                                    bathrooms: null,
                                    address: prop.name || 'See listing',
                                    description: prop.description || '',
                                    image: prop.image || null,
                                    link: prop.url || '#',
                                    propertyType: 'Property'
                                });
                            }
                        }
                    }
                } catch (e) {}
            }
        }
    } catch (e) {
        console.log('JSON-LD parsing failed:', e.message);
    }
    // Strategy 1.5: Parse Next.js hydration data (Found in Zoopla source)
    if (properties.length === 0) {
        try {
            const nextDataMatch = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
            if (nextDataMatch && nextDataMatch[1]) {
                const nextData = JSON.parse(nextDataMatch[1]);
                const regularListings = nextData?.props?.pageProps?.initialProps?.listingResults?.listings || nextData?.props?.pageProps?.searchResults?.listings || nextData?.props?.pageProps?.regularListings || [];
                const featuredListings = nextData?.props?.pageProps?.initialProps?.listingResults?.featuredListings || nextData?.props?.pageProps?.searchResults?.featuredListings || [];
                const listings = [
                    ...regularListings,
                    ...featuredListings
                ];
                if (listings.length > 0) {
                    for (const listing of listings){
                        try {
                            let imageUrl = null;
                            if (listing.image) {
                                imageUrl = listing.image.src || listing.image.url || listing.image.filename;
                            } else if (listing.images && listing.images.length > 0) {
                                imageUrl = listing.images[0].src || listing.images[0].url || listing.images[0].filename;
                            }
                            properties.push({
                                id: listing.listingId,
                                title: listing.title || `${listing.numBedrooms || '?'} bed property`,
                                price: listing.pricing?.label || listing.price || 'Price on request',
                                bedrooms: listing.numBedrooms?.toString() || null,
                                bathrooms: listing.numBathrooms?.toString() || null,
                                address: listing.address || listing.displayAddress,
                                description: listing.detailedDescription || listing.description || '',
                                image: imageUrl,
                                link: `https://www.zoopla.co.uk${listing.detailsUrl || '/new-homes/details/' + listing.listingId}`,
                                propertyType: listing.category || 'Property'
                            });
                        } catch (err) {
                            console.log('Error parsing listing:', err.message);
                        }
                    }
                }
            }
        } catch (e) {
            console.log('Next.js data parsing failed:', e.message);
        }
    }
    // Strategy 2: Parse listing cards from HTML structure (Regex fallback)
    if (properties.length === 0) {
        const idPatterns = [
            /(?:new-homes|for-sale)\/details\/(\d+)/gi,
            /property\/(\d+)/gi,
            /listing\/(\d+)/gi,
            /data-testid="listing-(\d+)"/gi,
            /"listingId":"(\d+)"/gi,
            /id="listing_(\d+)"/gi
        ];
        const ids = new Set();
        for (const pattern of idPatterns){
            let match;
            pattern.lastIndex = 0;
            while((match = pattern.exec(html)) !== null){
                if (match[1]) ids.add(match[1]);
            }
        }
        const uniqueIds = Array.from(ids).sort();
        for (const id of uniqueIds){
            let idIndex = html.indexOf(`id="listing_${id}"`);
            if (idIndex === -1) idIndex = html.indexOf(`/details/${id}`);
            if (idIndex === -1) idIndex = html.indexOf(`listingId":"${id}"`);
            if (idIndex === -1) continue;
            const section = html.substring(idIndex, idIndex + 4000);
            const priceMatches = section.match(/£([0-9]{1,3}(?:,[0-9]{3})*)/g) || [];
            let price = null;
            for (const pm of priceMatches){
                const priceNum = parseInt(pm.replace(/[£,]/g, ''), 10);
                if (priceNum >= 50000 && priceNum <= 50000000) {
                    price = pm;
                    break;
                }
            }
            if (!price) continue;
            const bedsMatch = section.match(/(\d+)\s*beds?/i);
            const beds = bedsMatch ? bedsMatch[1] : null;
            const bathsMatch = section.match(/(\d+)\s*baths?/i);
            const baths = bathsMatch ? bathsMatch[1] : null;
            const imagePatterns = [
                /(?:src|data-src)="(https?:\/\/[^"]*lc\.zoocdn\.com[^"]*\.(?:jpg|jpeg|png|webp)[^"]*)"/i,
                /(?:src|data-src)="(https?:\/\/[^"]*zoopla[^"]*\.(?:jpg|jpeg|png|webp)[^"]*)"/i,
                /"image(?:Url)?"\s*:\s*"(https?:[^"]+)"/i
            ];
            let image = null;
            for (const pattern of imagePatterns){
                const match = section.match(pattern);
                if (match) {
                    image = match[1].replace(/\\u002F/g, '/');
                    break;
                }
            }
            let address = 'See listing for details';
            const addressPatterns = [
                /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*(?:,\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)*\s+[A-Z]{1,2}\d{1,2}[A-Z]?\s*\d?[A-Z]{0,2})/g,
                /(?:"|>)([A-Z][a-zA-Z\s]+(?:Road|Street|Lane|Drive|Close|Gardens|Square|Crescent|Avenue|Way|Court|Terrace|Park|Hill|Grove|Place|Building|Tower)[^<"]{0,50}?(?:[A-Z]{1,2}\d{1,2}|London|Edinburgh|Manchester|Glasgow|Birmingham))[<"]/gi
            ];
            for (const pattern of addressPatterns){
                const matches = section.matchAll(pattern);
                for (const match of matches){
                    if (match[1] && match[1].length > 8 && match[1].length < 100) {
                        let addr = match[1].trim().replace(/^\s*,\s*/, '').replace(/\s+/g, ' ').replace(/^(in|at|,)\s+/i, '');
                        if (addr.length > 8 && !addr.includes('beds') && !addr.includes('bath')) {
                            address = addr;
                            break;
                        }
                    }
                }
                if (address !== 'See listing for details') break;
            }
            let description = '';
            const descPatterns = [
                /"description"\s*:\s*"([^"]{20,300})"/i,
                />([A-Z][^<]{30,200}(?:bedroom|apartment|flat|house|property|development|luxury|modern|spacious)[^<]{0,100})</gi
            ];
            for (const pattern of descPatterns){
                const match = section.match(pattern);
                if (match && match[1]) {
                    description = match[1].trim().replace(/\\n/g, ' ').replace(/\\"/g, '"').replace(/\s+/g, ' ').substring(0, 200);
                    if (description.length > 20) break;
                }
            }
            let propertyType = 'Property';
            if (/\bflat\b/i.test(section)) propertyType = 'Flat';
            else if (/\bapartment\b/i.test(section)) propertyType = 'Apartment';
            else if (/\bhouse\b/i.test(section)) propertyType = 'House';
            const title = beds ? `${beds} bed ${propertyType.toLowerCase()} for sale` : `${propertyType} for sale`;
            if (!properties.find((p)=>p.id === id)) {
                properties.push({
                    id,
                    title,
                    price,
                    bedrooms: beds,
                    bathrooms: baths,
                    address,
                    description,
                    image,
                    propertyType,
                    link: `https://www.zoopla.co.uk/new-homes/details/${id}/`
                });
            }
        }
    }
    // Deduplicate
    const uniqueProperties = [];
    const seen = new Set();
    for (const p of properties){
        const key = `${p.address.toLowerCase().replace(/[^a-z0-9]/g, '')}-${p.price}`;
        if (!seen.has(key)) {
            seen.add(key);
            uniqueProperties.push(p);
        }
    }
    return uniqueProperties.slice(0, 25);
}
function filterProperties(properties, filters) {
    const { minPrice, maxPrice, bedrooms } = filters;
    return properties.filter((prop)=>{
        const priceStr = prop.price || '';
        const priceNum = parseInt(priceStr.replace(/[£,]/g, ''), 10);
        if (isNaN(priceNum)) return true;
        if (minPrice) {
            const min = parseInt(minPrice, 10);
            if (!isNaN(min) && priceNum < min) return false;
        }
        if (maxPrice) {
            const max = parseInt(maxPrice, 10);
            if (!isNaN(max) && priceNum > max) return false;
        }
        if (bedrooms) {
            const propBeds = parseInt(prop.bedrooms || '0', 10);
            const minBeds = parseInt(bedrooms, 10);
            if (!isNaN(propBeds) && !isNaN(minBeds) && propBeds < minBeds) return false;
        }
        return true;
    });
}
function getDemoData(postcode) {
    return [
        {
            id: '1',
            title: 'The Blythswood',
            price: '£244,995',
            bedrooms: '2',
            bathrooms: '4',
            address: `Sighthill Circus, Glasgow G4`,
            propertyType: 'Property',
            description: 'A beautiful new home in Glasgow.',
            image: null,
            link: 'https://www.zoopla.co.uk/new-homes/details/71293620/'
        },
        {
            id: '2',
            title: 'The Hawthorn',
            price: '£254,995',
            bedrooms: '2',
            bathrooms: '2',
            address: `Sighthill Circus, Glasgow G4`,
            propertyType: 'Property',
            description: 'Modern living at its best.',
            image: null,
            link: 'https://www.zoopla.co.uk/new-homes/details/71484027/'
        },
        {
            id: '3',
            title: 'The Berkeley',
            price: '£261,995',
            bedrooms: '2',
            bathrooms: '2',
            address: `Sighthill Circus, Glasgow G4`,
            propertyType: 'Property',
            description: 'Spacious apartment with great views.',
            image: null,
            link: 'https://www.zoopla.co.uk/new-homes/details/71484023/'
        }
    ];
}
}),
"[project]/app/api/search/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$zoopla$2f$scraper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/zoopla/scraper.ts [app-route] (ecmascript)");
;
;
async function POST(req) {
    try {
        const body = await req.json();
        const { postcode, radius = '1', minPrice, maxPrice, bedrooms } = body;
        if (!postcode) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                error: 'Postcode is required'
            }, {
                status: 400
            });
        }
        const BRIGHT_DATA_API_KEY = process.env.BRIGHT_DATA_API_KEY || '';
        const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY || '';
        if (!BRIGHT_DATA_API_KEY && !FIRECRAWL_API_KEY) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                error: 'API keys not configured.'
            }, {
                status: 400
            });
        }
        // Format postcode for URL
        const formattedPostcode = postcode.trim().toLowerCase().replace(/\s+/g, '-');
        // Build Zoopla URL
        const params = new URLSearchParams();
        params.set('q', postcode.trim());
        params.set('radius', radius);
        if (minPrice) params.set('price_min', minPrice);
        if (maxPrice) params.set('price_max', maxPrice);
        if (bedrooms) params.set('beds_min', bedrooms);
        const zooplaUrl = `https://www.zoopla.co.uk/new-homes/property/${formattedPostcode}/?${params.toString()}`;
        console.log(`🔍 Searching: ${zooplaUrl}`);
        let html = '';
        let method = 'unknown';
        // 1. Try Firecrawl
        if (FIRECRAWL_API_KEY) {
            try {
                console.log('📡 Trying Firecrawl API...');
                const response = await fetch('https://api.firecrawl.dev/v1/scrape', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${FIRECRAWL_API_KEY}`
                    },
                    body: JSON.stringify({
                        url: zooplaUrl,
                        formats: [
                            'html'
                        ],
                        onlyMainContent: false
                    })
                });
                if (response.ok) {
                    const data = await response.json();
                    if (data.success && data.data?.html) {
                        html = data.data.html;
                        method = 'firecrawl';
                    }
                }
            } catch (e) {
                console.log('⚠️ Firecrawl exception:', e.message);
            }
        }
        // 2. Try Bright Data fallback
        if (!html && BRIGHT_DATA_API_KEY) {
            try {
                console.log('📡 Trying Bright Data API...');
                const response = await fetch('https://api.brightdata.com/request', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${BRIGHT_DATA_API_KEY}`
                    },
                    body: JSON.stringify({
                        zone: 'mcp_unlocker',
                        url: zooplaUrl,
                        format: 'raw'
                    })
                });
                if (response.ok) {
                    html = await response.text();
                    method = 'brightdata';
                } else {
                    // Alternative Bright Data fetch
                    const altResponse = await fetch(zooplaUrl, {
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                        }
                    });
                    if (altResponse.ok) {
                        html = await altResponse.text();
                        method = 'direct';
                    }
                }
            } catch (e) {
                console.log('⚠️ Bright Data exception:', e.message);
            }
        }
        if (html) {
            let properties = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$zoopla$2f$scraper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["parseZooplaHtml"])(html);
            properties = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$zoopla$2f$scraper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["filterProperties"])(properties, {
                minPrice,
                maxPrice,
                bedrooms
            });
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: true,
                count: properties.length,
                url: zooplaUrl,
                properties,
                method
            });
        }
        // Fallback to demo data if nothing worked
        const demoData = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$zoopla$2f$scraper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDemoData"])(postcode);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: true,
            count: demoData.length,
            properties: demoData,
            demo: true,
            message: 'Showing demo data - check API key configuration'
        });
    } catch (error) {
        console.error('❌ Search error:', error.message);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: false,
            error: error.message
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__f97a4e58._.js.map