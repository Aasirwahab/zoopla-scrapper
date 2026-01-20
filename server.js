/**
 * ============================================
 * ZOOPLA NEW HOMES DASHBOARD - BACKEND SERVER
 * ============================================
 * 
 * This server connects to Bright Data to scrape Zoopla
 * 
 * SETUP:
 * 1. npm install
 * 2. Create .env file with: BRIGHT_DATA_API_KEY=your_key_here
 * 3. npm start
 * 4. Open http://localhost:3000
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Get API key from environment
let BRIGHT_DATA_API_KEY = process.env.BRIGHT_DATA_API_KEY || '';

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        apiConfigured: BRIGHT_DATA_API_KEY.length > 10,
        timestamp: new Date().toISOString()
    });
});

// Set API key endpoint (for runtime configuration)
app.post('/api/config', (req, res) => {
    const { apiKey } = req.body;
    if (apiKey && apiKey.length > 10) {
        BRIGHT_DATA_API_KEY = apiKey;
        res.json({ success: true, message: 'API key configured' });
    } else {
        res.status(400).json({ success: false, message: 'Invalid API key' });
    }
});

// Main search endpoint
app.post('/api/search', async (req, res) => {
    try {
        const { postcode, radius = '1', minPrice, maxPrice, bedrooms } = req.body;

        if (!postcode) {
            return res.status(400).json({ success: false, error: 'Postcode is required' });
        }

        if (!BRIGHT_DATA_API_KEY) {
            return res.status(400).json({
                success: false,
                error: 'API key not configured. Set BRIGHT_DATA_API_KEY in .env file or use /api/config endpoint'
            });
        }

        // Format postcode for URL
        const formattedPostcode = postcode.trim().toLowerCase().replace(/\s+/g, '-');

        // Build Zoopla URL
        const params = new URLSearchParams();
        params.set('q', postcode.trim());
        params.set('radius', radius);
        // Default sort causes issues with some listings hiding. Removing to match user view.
        // params.set('results_sort', 'newest_listings');
        if (minPrice) params.set('price_min', minPrice);
        if (maxPrice) params.set('price_max', maxPrice);
        if (bedrooms) params.set('beds_min', bedrooms);

        const zooplaUrl = `https://www.zoopla.co.uk/new-homes/property/${formattedPostcode}/?${params.toString()}`;

        console.log(`🔍 Searching: ${zooplaUrl}`);

        // Try Firecrawl first (more reliable)
        let html = '';
        let method = 'unknown';

        try {
            console.log('📡 Trying Firecrawl API...');
            const firecrawlResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${process.env.FIRECRAWL_API_KEY || BRIGHT_DATA_API_KEY}`
                },
                body: JSON.stringify({
                    url: zooplaUrl,
                    formats: ['html'],
                    onlyMainContent: false
                })
            });

            if (firecrawlResponse.ok) {
                const firecrawlData = await firecrawlResponse.json();
                if (firecrawlData.success && firecrawlData.data?.html) {
                    html = firecrawlData.data.html;
                    method = 'firecrawl';
                    console.log(`✅ Firecrawl returned ${html.length} characters`);
                    require('fs').writeFileSync('debug_html.html', html);
                    console.log('📄 Saved HTML to debug_html.html');
                } else {
                    console.log('⚠️ Firecrawl response success=false or no HTML:', JSON.stringify(firecrawlData).substring(0, 200));
                }
            } else {
                console.log(`⚠️ Firecrawl failed with status: ${firecrawlResponse.status} ${firecrawlResponse.statusText}`);
                const errorText = await firecrawlResponse.text();
                console.log('⚠️ Firecrawl error details:', errorText.substring(0, 200));
            }
        } catch (e) {
            console.log('⚠️ Firecrawl exception:', e.message);
        }

        // Fall back to Bright Data if Firecrawl didn't work
        if (!html || html.length < 1000) {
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

            if (!response.ok) {
                // Try alternative Bright Data endpoint
                console.log('Trying alternative scraping method...');
                const altResponse = await fetch(zooplaUrl, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                    }
                });

                if (!altResponse.ok) {
                    throw new Error(`Failed to fetch: ${response.status}`);
                }

                const html = await altResponse.text();
                console.log(`📄 Fallback HTML: ${html.length} characters`);
                if (html.includes('captcha') || html.includes('blocked')) {
                    console.log('⚠️ Fallback: Possible CAPTCHA/blocked response');
                }
                let properties = parseZooplaHtml(html);

                // Apply filters client-side (in case the URL params weren't applied)
                properties = filterProperties(properties, { minPrice, maxPrice, bedrooms });

                return res.json({
                    success: true,
                    count: properties.length,
                    url: zooplaUrl,
                    properties,
                    method: 'direct'
                });
            }

            const html = await response.text();
            console.log(`📄 Received HTML: ${html.length} characters`);

            // Debug: Check if we got actual content or error page
            if (html.includes('captcha') || html.includes('blocked')) {
                console.log('⚠️ Possible CAPTCHA/blocked response detected');
            }
            if (html.includes('property') || html.includes('listing')) {
                console.log('✓ HTML appears to contain property data');
            }

            let properties = parseZooplaHtml(html);

            // Apply filters client-side (in case the URL params weren't applied)
            properties = filterProperties(properties, { minPrice, maxPrice, bedrooms });

            console.log(`✅ Found ${properties.length} properties`);

            res.json({
                success: true,
                count: properties.length,
                url: zooplaUrl,
                properties,
                method: 'brightdata'
            });
            return; // Exit after sending response
        }

        // If we have HTML from Firecrawl, process it
        if (html && html.length > 1000) {
            let properties = parseZooplaHtml(html);
            properties = filterProperties(properties, { minPrice, maxPrice, bedrooms });

            console.log(`✅ Found ${properties.length} properties via ${method}`);

            return res.json({
                success: true,
                count: properties.length,
                url: zooplaUrl,
                properties,
                method: method
            });
        }

        // If nothing worked, return empty
        console.log('⚠️ No data obtained from any scraping method');
        return res.json({
            success: true,
            count: 0,
            url: zooplaUrl,
            properties: [],
            method: 'none',
            message: 'Could not fetch data from Zoopla. Try again later.'
        });

    } catch (error) {
        console.error('❌ Search error:', error.message);

        // Return demo data on error (for testing)
        const postcode = req.body.postcode || 'G1 1AA';
        const demoData = getDemoData(postcode);

        res.json({
            success: true,
            count: demoData.length,
            properties: demoData,
            demo: true,
            error: error.message,
            message: 'Showing demo data - check API key configuration'
        });
    }
});

// Parse Zoopla HTML to extract properties
function parseZooplaHtml(html) {
    const properties = [];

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
                                    link: prop.url || '#'
                                });
                            }
                        }
                    }
                } catch (e) { /* Skip invalid JSON */ }
            }
        }
    } catch (e) { console.log('JSON-LD parsing failed:', e.message); }

    // Strategy 1.5: Parse Next.js hydration data (Found in Zoopla source)
    if (properties.length === 0) {
        try {
            const hasNextData = html.includes('__NEXT_DATA__');
            console.log(`🔍 NEXT_DATA_PRESENT: ${hasNextData}`);

            const nextDataMatch = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);

            if (nextDataMatch && nextDataMatch[1]) {
                const nextData = JSON.parse(nextDataMatch[1]);
                console.log('✅ PARSED_NEXT_DATA_SUCCESS');

                // DEBUG: Inspect data structure to find hidden listings
                const pp = nextData?.props?.pageProps || {};
                console.log('🗝️ pageProps Keys:', Object.keys(pp).join(', '));
                if (pp.initialProps) console.log('🗝️ initialProps Keys:', Object.keys(pp.initialProps).join(', '));
                if (pp.searchResults) console.log('🗝️ searchResults Keys:', Object.keys(pp.searchResults).join(', '));
                if (pp.initialProps?.listingResults) console.log('🗝️ listingResults Keys:', Object.keys(pp.initialProps.listingResults).join(', '));


                // Navigate robustly to listings
                // Navigate robustly to listings
                const regularListings = nextData?.props?.pageProps?.initialProps?.listingResults?.listings
                    || nextData?.props?.pageProps?.searchResults?.listings
                    || nextData?.props?.pageProps?.regularListings
                    || [];

                const featuredListings = nextData?.props?.pageProps?.initialProps?.listingResults?.featuredListings
                    || nextData?.props?.pageProps?.searchResults?.featuredListings
                    || [];

                const listings = [...regularListings, ...featuredListings];

                if (listings.length > 0) {
                    console.log(`📊 FOUND ${listings.length} LISTINGS in Next.js data (${regularListings.length} Regular + ${featuredListings.length} Featured)`);

                    for (const listing of listings) {
                        // Concise Price Log
                        console.log(`💰 [${listing.listingId}] ${listing.address || 'NoAddr'}: ${listing.price} | Label: ${listing.pricing?.label}`);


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
                                bedrooms: listing.numBedrooms,
                                bathrooms: listing.numBathrooms,
                                address: listing.address || listing.displayAddress,
                                description: listing.detailedDescription || listing.description || '',
                                image: imageUrl,
                                link: `https://www.zoopla.co.uk${listing.detailsUrl || '/new-homes/details/' + listing.listingId}`,
                                propertyType: listing.category || 'Property'
                            });
                        } catch (err) { console.log('Error parsing listing:', err.message); }
                    }
                }
            }
        } catch (e) { console.log('Next.js data parsing failed:', e.message); }
    }

    // Strategy 2: Parse listing cards from HTML structure
    if (properties.length === 0) {
        // Try multiple ID patterns
        const idPatterns = [
            /(?:new-homes|for-sale)\/details\/(\d+)/gi,
            /property\/(\d+)/gi,
            /listing\/(\d+)/gi,
            /data-testid="listing-(\d+)"/gi,
            /"listingId":"(\d+)"/gi,
            /id="listing_(\d+)"/gi // Robust pattern seen in HTML
        ];

        const ids = new Set();
        for (const pattern of idPatterns) {
            let match;
            // Reset lastIndex for safety although unique regex objects created in array
            pattern.lastIndex = 0;
            while ((match = pattern.exec(html)) !== null) {
                if (match[1]) ids.add(match[1]);
            }
        }

        const uniqueIds = Array.from(ids).sort();
        console.log(`✅ Regex extracted unique IDs: ${uniqueIds.join(', ')} (HTML Length: ${html.length})`);
        console.log(`PAGE DEBUG: HTML Length: ${html.length}`);

        // DEBUG: Dump all potential property links to find what we missed
        const allHrefs = [...html.matchAll(/href="([^"]*)"/g)].map(m => m[1])
            .filter(h => h.includes('details') || h.match(/\/\d{7,}/));
        console.log('🔗 ALL PROPERTY HREFS:', allHrefs.join('\n'));

        console.log(`Found ${uniqueIds.length} unique property IDs: ${uniqueIds.join(', ')}`);

        let firstIdLogged = false;
        for (const id of uniqueIds) {
            // Find the section containing this property ID - look for content BEFORE and AFTER
            // First, find the position of this property ID in the HTML
            let idIndex = html.indexOf(`id="listing_${id}"`);
            if (idIndex === -1) idIndex = html.indexOf(`/details/${id}`);
            if (idIndex === -1) idIndex = html.indexOf(`listingId":"${id}"`);
            if (idIndex === -1) idIndex = html.indexOf(id); // Fallback

            if (idIndex === -1) continue;

            // Get a section AFTER this ID (the card content comes after the id attribute)
            // Look forward 4000 chars to capture price, address, beds, baths, image
            const startPos = idIndex;
            const endPos = Math.min(html.length, idIndex + 4000);
            const section = html.substring(startPos, endPos);

            if (!firstIdLogged) {
                console.log(`🔍 DEBUG HTML SNIPPET FOR ID ${id}:`);
                console.log(section.substring(0, 1000) + '...');
                firstIdLogged = true;
            }

            // Extract price - look for £ followed by numbers with optional commas
            const priceMatches = section.match(/£([0-9]{1,3}(?:,[0-9]{3})*)/g) || [];

            // DEBUG: Log all prices found in this section
            if (priceMatches.length > 0) {
                console.log(`[${id}] Found regex prices:`, priceMatches.join(', '));
            }

            // Get the price closest to the ID (likely the first reasonable one)
            let price = null;
            for (const pm of priceMatches) {
                const priceNum = parseInt(pm.replace(/[£,]/g, ''), 10);
                if (priceNum >= 50000 && priceNum <= 50000000) { // Reasonable house price range
                    price = pm;
                    const contextStart = Math.max(0, section.indexOf(pm) - 20);
                    console.log(`[${id}] Selected Price: ${price} | Context: "...${section.substring(contextStart, section.indexOf(pm) + pm.length + 10)}..."`);
                    break;
                }
            }

            if (!price) continue; // Skip if no price found

            // Extract bedrooms
            const bedsMatch = section.match(/(\d+)\s*beds?/i);
            const beds = bedsMatch ? bedsMatch[1] : null;

            // Extract bathrooms  
            const bathsMatch = section.match(/(\d+)\s*baths?/i);
            const baths = bathsMatch ? bathsMatch[1] : null;

            // Extract image URL - look for property images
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

            // Extract address - look for location text in multiple patterns
            let address = 'See listing for details';

            // Try to find address in common HTML patterns
            const addressPatterns = [
                // Match addresses with postcodes
                /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*(?:,\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)*\s+[A-Z]{1,2}\d{1,2}[A-Z]?\s*\d?[A-Z]{0,2})/g,
                // Match street names with common suffixes
                /(?:"|>)([A-Z][a-zA-Z\s]+(?:Road|Street|Lane|Drive|Close|Gardens|Square|Crescent|Avenue|Way|Court|Terrace|Park|Hill|Grove|Place|Building|Tower)[^<"]{0,50}?(?:[A-Z]{1,2}\d{1,2}|London|Edinburgh|Manchester|Glasgow|Birmingham))[<"]/gi,
                // Match area names (London areas)
                /(?:in|at|,)\s*([A-Z][a-z]+(?:well|bury|ham|ton|ford|bridge|gate|green|wood|land|field|minster|wich|pool|mouth|castle|shire)?(?:,\s*(?:London|Edinburgh|Manchester|Glasgow|Birmingham|Leeds|Bristol|Liverpool|Newcastle))?(?:\s+[A-Z]{1,2}\d{1,2}[A-Z]?\s*\d?[A-Z]{0,2})?)/gi,
                // Generic location after comma
                /,\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3})(?:\s+[A-Z]{1,2}\d)/gi
            ];

            for (const pattern of addressPatterns) {
                const matches = section.matchAll(pattern);
                for (const match of matches) {
                    if (match[1] && match[1].length > 8 && match[1].length < 100) {
                        // Clean up the address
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

            // Extract description - look for property descriptions
            let description = '';
            const descPatterns = [
                /"description"\s*:\s*"([^"]{20,300})"/i,
                />([A-Z][^<]{30,200}(?:bedroom|apartment|flat|house|property|development|luxury|modern|spacious)[^<]{0,100})</gi,
                /class="[^"]*description[^"]*"[^>]*>([^<]{20,300})</gi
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

            // Determine property type
            let propertyType = 'Property';
            if (/\bflat\b/i.test(section)) propertyType = 'Flat';
            else if (/\bapartment\b/i.test(section)) propertyType = 'Apartment';
            else if (/\bhouse\b/i.test(section)) propertyType = 'House';
            else if (/\bbungalow\b/i.test(section)) propertyType = 'Bungalow';
            else if (/\bpenthouse\b/i.test(section)) propertyType = 'Penthouse';
            else if (/\bduplex\b/i.test(section)) propertyType = 'Duplex';

            // Create title
            const title = beds
                ? `${beds} bed ${propertyType.toLowerCase()} for sale`
                : `${propertyType} for sale`;

            // Create property object
            const property = {
                id: id,
                title: title,
                price: price,
                bedrooms: beds,
                bathrooms: baths,
                address: address,
                description: description,
                image: image,
                propertyType: propertyType,
                link: `https://www.zoopla.co.uk/new-homes/details/${id}/`
            };

            // Avoid duplicates
            if (!properties.find(p => p.id === id)) {
                properties.push(property);
            }
        }
    }

    // Strategy 3: Fallback - try multiple simple patterns
    if (properties.length === 0) {
        console.log('Using fallback parser...');

        // Try different patterns
        const patterns = [
            /£([0-9,]+)[\s\S]{0,200}?(\d+)\s*beds?/gi,  // Price followed by beds
            /(\d+)\s*beds?[\s\S]{0,100}?£([0-9,]+)/gi,  // Beds followed by price
            /£([0-9,]+)/gi  // Just prices
        ];

        // First try to find price+beds combined
        let pricePattern = /£([0-9,]+)[\s\S]{0,200}?(\d+)\s*beds?/gi;
        let match;
        let index = 0;

        while ((match = pricePattern.exec(html)) !== null && index < 20) {
            properties.push({
                id: `fallback_${index}`,
                title: `${match[2]} bed property`,
                price: `£${match[1]}`,
                bedrooms: match[2],
                bathrooms: null,
                address: 'See listing for details',
                description: '',
                image: null,
                propertyType: 'Property',
                link: 'https://www.zoopla.co.uk/new-homes/'
            });
            index++;
        }
    }

    // Filter out duplicates (same price and very similar address)
    const uniqueProperties = [];
    const seen = new Set();

    for (const p of properties) {
        // Create a unique key based on normalized address and price
        const normalizedAddr = (p.address || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const key = `${normalizedAddr}-${p.price}`;

        if (!seen.has(key)) {
            seen.add(key);
            uniqueProperties.push(p);
        }
    }

    console.log(`Parsed ${properties.length} properties, reduced to ${uniqueProperties.length} unique listings`);

    // DEBUG: Dump final properties to check for duplicates
    console.log('\n📊 FINAL PROPERTY LIST:');
    uniqueProperties.forEach(p => {
        console.log(`🏠 [${p.id}] ${p.price} | ${p.bedrooms} bed ${p.propertyType} | ${p.address} | Img: ${!!p.image}`);
    });

    return uniqueProperties.slice(0, 25);
}

// Filter properties by price and bedrooms
function filterProperties(properties, filters) {
    const { minPrice, maxPrice, bedrooms } = filters;

    return properties.filter(prop => {
        // Extract numeric price from string like "£365,000"
        const priceStr = prop.price || '';
        const priceNum = parseInt(priceStr.replace(/[£,]/g, ''), 10);

        // Skip if price couldn't be parsed
        if (isNaN(priceNum)) return true;

        // Check min price
        if (minPrice) {
            const min = parseInt(minPrice, 10);
            if (!isNaN(min) && priceNum < min) {
                return false;
            }
        }

        // Check max price
        if (maxPrice) {
            const max = parseInt(maxPrice, 10);
            if (!isNaN(max) && priceNum > max) {
                return false;
            }
        }

        // Check bedrooms
        if (bedrooms) {
            const propBeds = parseInt(prop.bedrooms || '0', 10);
            const minBeds = parseInt(bedrooms, 10);
            if (!isNaN(propBeds) && !isNaN(minBeds) && propBeds < minBeds) {
                return false;
            }
        }

        return true;
    });
}

// Demo data for testing
function getDemoData(postcode) {
    const pc = postcode.toUpperCase();
    return [
        { id: '1', title: 'The Blythswood', price: '£244,995', bedrooms: '2', bathrooms: '4', address: `Sighthill Circus, Glasgow G4`, link: 'https://www.zoopla.co.uk/new-homes/details/71293620/' },
        { id: '2', title: 'The Hawthorn', price: '£254,995', bedrooms: '2', bathrooms: '2', address: `Sighthill Circus, Glasgow G4`, link: 'https://www.zoopla.co.uk/new-homes/details/71484027/' },
        { id: '3', title: 'The Berkeley', price: '£261,995', bedrooms: '2', bathrooms: '2', address: `Sighthill Circus, Glasgow G4`, link: 'https://www.zoopla.co.uk/new-homes/details/71484023/' },
        { id: '4', title: 'Twomax Apartment', price: '£284,995', bedrooms: '2', bathrooms: '2', address: `Cottonyards, Glasgow G5`, link: 'https://www.zoopla.co.uk/new-homes/details/65371503/' },
        { id: '5', title: 'The Doulton', price: '£349,995', bedrooms: '3', bathrooms: '2', address: `Sighthill Circus, Glasgow G4`, link: 'https://www.zoopla.co.uk/new-homes/details/71827650/' },
        { id: '6', title: 'The Kelvingrove', price: '£354,995', bedrooms: '3', bathrooms: '4', address: `Sighthill Circus, Glasgow G4`, link: 'https://www.zoopla.co.uk/new-homes/details/71868107/' },
        { id: '7', title: 'Twomax Penthouse', price: '£369,995', bedrooms: '2', bathrooms: '1', address: `Cottonyards, Glasgow G5`, link: 'https://www.zoopla.co.uk/new-homes/details/71136901/' },
        { id: '8', title: 'The Templeton', price: '£404,995', bedrooms: '4', bathrooms: '4', address: `Sighthill Circus, Glasgow G4`, link: 'https://www.zoopla.co.uk/new-homes/details/71293625/' },
        { id: '9', title: 'The Provand', price: '£449,995', bedrooms: '4', bathrooms: '4', address: `Sighthill Circus, Glasgow G4`, link: 'https://www.zoopla.co.uk/new-homes/details/71827651/' },
        { id: '10', title: 'The Wellington', price: '£499,995', bedrooms: '5', bathrooms: '4', address: `Sighthill Circus, Glasgow G4`, link: 'https://www.zoopla.co.uk/new-homes/details/71868111/' },
    ];
}

// Start server
app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║   🏠  ZOOPLA NEW HOMES DASHBOARD                                ║
║                                                                  ║
║   Server running at: http://localhost:${PORT}                      ║
║                                                                  ║
║   API Key: ${BRIGHT_DATA_API_KEY ? '✅ Configured' : '❌ Not set - add to .env file'}                         ║
║                                                                  ║
║   Endpoints:                                                     ║
║   • GET  /              - Dashboard UI                          ║
║   • POST /api/search    - Search properties                     ║
║   • POST /api/config    - Set API key                           ║
║   • GET  /api/health    - Health check                          ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
    `);
});

module.exports = app;
