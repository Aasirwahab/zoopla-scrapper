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
        params.set('results_sort', 'newest_listings');
        if (minPrice) params.set('price_min', minPrice);
        if (maxPrice) params.set('price_max', maxPrice);
        if (bedrooms) params.set('beds_min', bedrooms);

        const zooplaUrl = `https://www.zoopla.co.uk/new-homes/property/${formattedPostcode}/?${params.toString()}`;

        console.log(`🔍 Searching: ${zooplaUrl}`);

        // Call Bright Data Web Unlocker API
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

    // Regex patterns to extract property data
    const listingPattern = /£([\d,]+)(?:\s*Guide price)?.*?(\d+)\s*beds?.*?(\d+)\s*baths?.*?"([^"]+)".*?at\s+([^,]+(?:,\s*[^G]*)?(?:Glasgow|London|Manchester|Birmingham|Edinburgh|Leeds|Liverpool|Bristol|Sheffield|Newcastle)?[^<]*)/gi;

    // Simpler pattern for price and details
    const pricePattern = /£([\d,]+)/g;
    const bedsPattern = /(\d+)\s*beds?/gi;
    const bathsPattern = /(\d+)\s*baths?/gi;

    // Extract property blocks (handle both for-sale and new-homes)
    const propertyBlocks = html.split(/(?:for-sale|new-homes)\/details\/(\d+)/gi);

    let currentId = null;

    for (let i = 0; i < propertyBlocks.length; i++) {
        const block = propertyBlocks[i];

        // Check if this is an ID
        if (/^\d+$/.test(block)) {
            currentId = block;
            continue;
        }

        if (!currentId) continue;

        // Extract price
        const priceMatch = block.match(/£([\d,]+)/);
        if (!priceMatch) {
            currentId = null;
            continue;
        }

        const price = `£${priceMatch[1]}`;

        // Extract beds
        const bedsMatch = block.match(/(\d+)\s*beds?/i);
        const beds = bedsMatch ? bedsMatch[1] : null;

        // Extract baths
        const bathsMatch = block.match(/(\d+)\s*baths?/i);
        const baths = bathsMatch ? bathsMatch[1] : null;

        // Extract title (property name in quotes)
        const titleMatch = block.match(/"([^"]+)"/);
        const title = titleMatch ? titleMatch[1] : 'Property for Sale';

        // Extract address
        const addressMatch = block.match(/at\s+([^,\n]+(?:,\s*[^G\n]*)?(?:Glasgow|London|Manchester|Birmingham|Edinburgh|Leeds|Liverpool|Bristol|Sheffield|Newcastle|G\d|SW\d|E\d|M\d|B\d)[^<\n]*)/i);
        const address = addressMatch ? addressMatch[1].trim() : 'Location available on request';

        // Create property object
        const property = {
            id: currentId,
            title: title,
            price: price,
            bedrooms: beds,
            bathrooms: baths,
            address: address.replace(/\s+/g, ' ').trim(),
            link: `https://www.zoopla.co.uk/new-homes/details/${currentId}/`
        };

        // Avoid duplicates
        if (!properties.find(p => p.id === currentId)) {
            properties.push(property);
        }

        currentId = null;
    }

    // If regex parsing failed, try a simpler approach
    if (properties.length === 0) {
        const simplePattern = /£([\d,]+).*?(\d+)\s*beds?/gi;
        let match;
        let index = 0;

        while ((match = simplePattern.exec(html)) !== null && index < 20) {
            properties.push({
                id: `prop_${index}`,
                title: 'Property for Sale',
                price: `£${match[1]}`,
                bedrooms: match[2],
                bathrooms: null,
                address: 'See listing for details',
                link: 'https://www.zoopla.co.uk/for-sale/'
            });
            index++;
        }
    }

    return properties.slice(0, 25); // Limit to 25 results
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
