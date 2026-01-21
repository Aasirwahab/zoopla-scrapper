import { NextResponse } from 'next/server';

export async function GET() {
    const BRIGHT_DATA_API_KEY = process.env.BRIGHT_DATA_API_KEY || '';

    return NextResponse.json({
        status: 'ok',
        apiConfigured: BRIGHT_DATA_API_KEY.length > 10,
        timestamp: new Date().toISOString()
    });
}
