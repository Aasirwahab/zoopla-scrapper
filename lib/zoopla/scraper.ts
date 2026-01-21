export interface Property {
    id: string;
    title: string;
    price: string;
    bedrooms: string | null;
    bathrooms: string | null;
    address: string;
    description: string;
    image: string | null;
    propertyType: string;
    link: string;
}

export interface SearchFilters {
    minPrice?: string;
    maxPrice?: string;
    bedrooms?: string;
}

/**
 * Parse Zoopla HTML to extract properties
 */
export function parseZooplaHtml(html: string): Property[] {
    const properties: Property[] = [];

    // Strategy 1: Look for JSON-LD structured data (most reliable)
    try {
        const jsonLdMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi);
        if (jsonLdMatch) {
            for (const match of jsonLdMatch) {
                const jsonContent = match.replace(/<script[^>]*>|<\/script>/gi, '');
                try {
                    const data = JSON.parse(jsonContent);
                    if (data['@type'] === 'ItemList' && data.itemListElement) {
                        for (const item of data.itemListElement) {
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
                } catch (e) { /* Skip invalid JSON */ }
            }
        }
    } catch (e: any) { console.log('JSON-LD parsing failed:', e.message); }

    // Strategy 1.5: Parse Next.js hydration data (Found in Zoopla source)
    if (properties.length === 0) {
        try {
            const nextDataMatch = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);

            if (nextDataMatch && nextDataMatch[1]) {
                const nextData = JSON.parse(nextDataMatch[1]);

                const regularListings = nextData?.props?.pageProps?.initialProps?.listingResults?.listings
                    || nextData?.props?.pageProps?.searchResults?.listings
                    || nextData?.props?.pageProps?.regularListings
                    || [];

                const featuredListings = nextData?.props?.pageProps?.initialProps?.listingResults?.featuredListings
                    || nextData?.props?.pageProps?.searchResults?.featuredListings
                    || [];

                const listings = [...regularListings, ...featuredListings];

                if (listings.length > 0) {
                    for (const listing of listings) {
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
                        } catch (err: any) { console.log('Error parsing listing:', err.message); }
                    }
                }
            }
        } catch (e: any) { console.log('Next.js data parsing failed:', e.message); }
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

        const ids = new Set<string>();
        for (const pattern of idPatterns) {
            let match;
            pattern.lastIndex = 0;
            while ((match = pattern.exec(html)) !== null) {
                if (match[1]) ids.add(match[1]);
            }
        }

        const uniqueIds = Array.from(ids).sort();

        for (const id of uniqueIds) {
            let idIndex = html.indexOf(`id="listing_${id}"`);
            if (idIndex === -1) idIndex = html.indexOf(`/details/${id}`);
            if (idIndex === -1) idIndex = html.indexOf(`listingId":"${id}"`);

            if (idIndex === -1) continue;

            const section = html.substring(idIndex, idIndex + 4000);

            const priceMatches = section.match(/£([0-9]{1,3}(?:,[0-9]{3})*)/g) || [];
            let price = null;
            for (const pm of priceMatches) {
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
            for (const pattern of imagePatterns) {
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

            for (const pattern of addressPatterns) {
                const matches = section.matchAll(pattern);
                for (const match of matches) {
                    if (match[1] && match[1].length > 8 && match[1].length < 100) {
                        let addr = match[1].trim()
                            .replace(/^\s*,\s*/, '')
                            .replace(/\s+/g, ' ')
                            .replace(/^(in|at|,)\s+/i, '');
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

            for (const pattern of descPatterns) {
                const match = section.match(pattern);
                if (match && match[1]) {
                    description = match[1].trim()
                        .replace(/\\n/g, ' ')
                        .replace(/\\"/g, '"')
                        .replace(/\s+/g, ' ')
                        .substring(0, 200);
                    if (description.length > 20) break;
                }
            }

            let propertyType = 'Property';
            if (/\bflat\b/i.test(section)) propertyType = 'Flat';
            else if (/\bapartment\b/i.test(section)) propertyType = 'Apartment';
            else if (/\bhouse\b/i.test(section)) propertyType = 'House';

            const title = beds
                ? `${beds} bed ${propertyType.toLowerCase()} for sale`
                : `${propertyType} for sale`;

            if (!properties.find(p => p.id === id)) {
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
    const uniqueProperties: Property[] = [];
    const seen = new Set<string>();

    for (const p of properties) {
        const key = `${p.address.toLowerCase().replace(/[^a-z0-9]/g, '')}-${p.price}`;
        if (!seen.has(key)) {
            seen.add(key);
            uniqueProperties.push(p);
        }
    }

    return uniqueProperties.slice(0, 25);
}

/**
 * Filter properties by price and bedrooms
 */
export function filterProperties(properties: Property[], filters: SearchFilters): Property[] {
    const { minPrice, maxPrice, bedrooms } = filters;

    return properties.filter(prop => {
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

/**
 * Demo data for testing
 */
export function getDemoData(postcode: string): Property[] {
    return [
        { id: '1', title: 'The Blythswood', price: '£244,995', bedrooms: '2', bathrooms: '4', address: `Sighthill Circus, Glasgow G4`, propertyType: 'Property', description: 'A beautiful new home in Glasgow.', image: null, link: 'https://www.zoopla.co.uk/new-homes/details/71293620/' },
        { id: '2', title: 'The Hawthorn', price: '£254,995', bedrooms: '2', bathrooms: '2', address: `Sighthill Circus, Glasgow G4`, propertyType: 'Property', description: 'Modern living at its best.', image: null, link: 'https://www.zoopla.co.uk/new-homes/details/71484027/' },
        { id: '3', title: 'The Berkeley', price: '£261,995', bedrooms: '2', bathrooms: '2', address: `Sighthill Circus, Glasgow G4`, propertyType: 'Property', description: 'Spacious apartment with great views.', image: null, link: 'https://www.zoopla.co.uk/new-homes/details/71484023/' },
    ];
}

export interface PropertyDetails extends Property {
    images: string[];
    features: string[];
    agentName?: string;
    agentPhone?: string;
    floorplan?: string;
}

/**
 * Scrape full details for a specific property
 */
export async function getPropertyDetails(id: string): Promise<PropertyDetails | null> {
    const url = `https://www.zoopla.co.uk/for-sale/details/${id}/`;
    console.log(`Scraping details: ${url}`);

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        if (!response.ok) return null;
        const html = await response.text();

        // 1. Try extracting NEXT_DATA (Rich data)
        const nextDataMatch = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
        if (nextDataMatch && nextDataMatch[1]) {
            try {
                const nextData = JSON.parse(nextDataMatch[1]);
                const listing = nextData?.props?.pageProps?.initialProps?.listingDetails
                    || nextData?.props?.pageProps?.listingDetails;

                if (listing) {
                    const images = listing.analyticsListing?.images?.map((img: any) => img.url)
                        || listing.images?.map((img: any) => img.original)
                        || [];

                    return {
                        id: listing.listingId,
                        title: listing.analyticsListing?.category || listing.title || 'Property',
                        // Handle price being potentially null or an object
                        price: typeof listing.pricing?.label === 'string' ? listing.pricing.label :
                            typeof listing.price === 'string' ? listing.price :
                                'Price on request',
                        bedrooms: listing.numBedrooms?.toString(),
                        bathrooms: listing.numBathrooms?.toString(),
                        address: listing.address || listing.displayAddress,
                        description: listing.detailedDescription || listing.description,
                        image: images[0] || null,
                        images: images,
                        link: url,
                        propertyType: listing.propertyType || 'Property',
                        features: listing.features?.map((f: any) => f.content || f) || [],
                        agentName: listing.branch?.name,
                        agentPhone: listing.branch?.phone,
                        floorplan: listing.floorPlan?.image?.filename || null
                    };
                }
            } catch (e) { console.log('NEXT_DATA parse error for details', e); }
        }

        // 2. Fallback to Regex Parsing if NEXT_DATA fails or is absent
        // (Simplified for this key info)

        // Extract Title
        const titleMatch = html.match(/<h1[^>]*>([^<]*)<\/h1>/);
        const title = titleMatch ? titleMatch[1].trim() : 'Property';

        // Extract Price
        const priceMatch = html.match(/data-testid="price"[^>]*>([^<]*)<\/p>/);
        const price = priceMatch ? priceMatch[1] : 'Price on request';

        // Extract Images (look for src inside gallery)
        const images: string[] = [];
        const imgMatches = html.matchAll(/"(https:\/\/[^"]*zoopla[^"]*\.jpg)"/g);
        for (const m of imgMatches) {
            if (!images.includes(m[1]) && images.length < 10) images.push(m[1]);
        }

        // Features
        const features: string[] = [];
        const featureMatches = html.matchAll(/<li[^>]*data-testid="feature"[^>]*>([^<]*)<\/li>/g);
        for (const m of featureMatches) {
            features.push(m[1]);
        }

        return {
            id,
            title,
            price,
            bedrooms: null,
            bathrooms: null,
            address: 'See map',
            description: 'Full details available on original listing.',
            image: images[0] || null,
            images,
            link: url,
            propertyType: 'Property',
            features,
            agentName: 'Zoopla Agent'
        };

    } catch (e) {
        console.error('Error in getPropertyDetails', e);
        return null;
    }
}
