import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        // Basic validation
        if (!body.address || !body.email || !body.name) {
            return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 });
        }

        const valuation = await prisma.valuationRequest.create({
            data: {
                name: body.name,
                email: body.email,
                phone: body.phone,
                address: body.address,
                postcode: body.postcode,
                propertyType: body.propertyType,
                bedrooms: parseInt(body.bedrooms) || 0,
            }
        });

        return NextResponse.json({ success: true, id: valuation.id });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to submit' }, { status: 500 });
    }
}
