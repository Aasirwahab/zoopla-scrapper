import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        const agents = await prisma.agent.findMany();
        return NextResponse.json({ success: true, agents });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch agents' }, { status: 500 });
    }
}

// Seed endpoint for demo
export async function POST() {
    try {
        const count = await prisma.agent.count();
        if (count === 0) {
            await prisma.agent.createMany({
                data: [
                    { name: "Sarah Jenkins", company: "EstateScope Prime", address: "12 High St, London", rating: 4.8, reviews: 124 },
                    { name: "David Chen", company: "Urban Living", address: "45 Manchester Rd, Manchester", rating: 4.9, reviews: 89 },
                    { name: "Emily Watson", company: "Country & Co.", address: "8 Village Green, Oxford", rating: 4.7, reviews: 210 },
                    { name: "James Smith", company: "Metro Properties", address: "Docklands, London", rating: 4.5, reviews: 56 },
                    { name: "Raj Patel", company: "City Estates", address: "Birmingham Central", rating: 4.8, reviews: 143 },
                ]
            });
        }
        return NextResponse.json({ success: true, message: 'Seeded agents' });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Seeding failed' }, { status: 500 });
    }
}
