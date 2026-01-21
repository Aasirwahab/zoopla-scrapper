import { NextResponse } from 'next/server';
import { getPropertyDetails } from '@/lib/zoopla/scraper';

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    const id = params.id;

    if (!id) {
        return NextResponse.json({ success: false, error: 'ID required' }, { status: 400 });
    }

    try {
        const details = await getPropertyDetails(id);

        // If real scraping fails completely (returns null), we might want to return a demo object
        // so the user sees *something* on their "Clone" website.
        if (!details) {
            return NextResponse.json({
                success: true,
                details: {
                    id,
                    title: 'Demo Property (Scraping Blocked)',
                    price: '£450,000',
                    address: 'Demo Street, London',
                    description: 'We could not scrape live details for this property due to bot protection, but here is a demo layout.',
                    images: ['https://images.unsplash.com/photo-1600596542815-60002d1ac3b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=2676&q=80'],
                    features: ['3 Bedrooms', '2 Bathrooms', 'Garden', 'Garage'],
                    agentName: 'EstateScope'
                }
            });
        }

        return NextResponse.json({ success: true, details });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch details' }, { status: 500 });
    }
}
