import { NextResponse } from 'next/server';
import { parseZooplaHtml, filterProperties, getDemoData } from '@/lib/zoopla/scraper';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { postcode, radius = '1', minPrice, maxPrice, bedrooms } = body;

        if (!postcode) {
            return NextResponse.json({ success: false, error: 'Postcode is required' }, { status: 400 });
        }

        const BRIGHT_DATA_API_KEY = process.env.BRIGHT_DATA_API_KEY || '';
        const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY || '';

        if (!BRIGHT_DATA_API_KEY && !FIRECRAWL_API_KEY) {
            return NextResponse.json({
                success: false,
                error: 'API keys not configured.'
            }, { status: 400 });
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
                        formats: ['html'],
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
            } catch (e: any) {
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
            } catch (e: any) {
                console.log('⚠️ Bright Data exception:', e.message);
            }
        }

        if (html) {
            let properties = parseZooplaHtml(html);
            properties = filterProperties(properties, { minPrice, maxPrice, bedrooms });

            // DATABASE INTEGRATION
            try {
                if (process.env.DATABASE_URL) {
                    // Log search asynchronously
                    const logPromise = prisma.searchLog.create({
                        data: {
                            postcode: postcode.toLowerCase(),
                            filters: { radius, minPrice, maxPrice, bedrooms } as any,
                            resultsCount: properties.length
                        }
                    });

                    // Cache properties asynchronously
                    const propPromises = properties.map(prop => {
                        return prisma.property.upsert({
                            where: { zooplaId: prop.id },
                            update: {
                                price: prop.price,
                                updatedAt: new Date(),
                            },
                            create: {
                                zooplaId: prop.id,
                                title: prop.title,
                                price: prop.price,
                                address: prop.address,
                                bedrooms: prop.bedrooms ? parseInt(prop.bedrooms.replace(/\D/g, '') || '0') : null,
                                bathrooms: prop.bathrooms ? parseInt(prop.bathrooms.replace(/\D/g, '') || '0') : null,
                                image: prop.image,
                                link: prop.link
                            }
                        });
                    });

                    // We intentionally don't await these to keep response fast, 
                    // or we can await if we want to guarantee save. 
                    // For now, let's await them but catch errors to not block UI.
                    await Promise.all([logPromise, ...propPromises]);
                } else {
                    console.log('ℹ️ DATABASE_URL not set, skipping DB caching');
                }
            } catch (dbErr: any) {
                console.error('⚠️ Database error:', dbErr.message);
            }

            return NextResponse.json({
                success: true,
                count: properties.length,
                url: zooplaUrl,
                properties,
                method
            });
        }

        // Fallback to demo data if nothing worked
        const demoData = getDemoData(postcode);
        return NextResponse.json({
            success: true,
            count: demoData.length,
            properties: demoData,
            demo: true,
            message: 'Showing demo data - check API key configuration'
        });

    } catch (error: any) {
        console.error('❌ Search error:', error.message);
        return NextResponse.json({
            success: false,
            error: error.message
        }, { status: 500 });
    }
}
