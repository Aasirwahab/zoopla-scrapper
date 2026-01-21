import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { prisma } from "@/lib/db";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user?.email) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: {
                savedProperties: {
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!user) {
            return new NextResponse("User not found", { status: 404 });
        }

        return NextResponse.json(user.savedProperties);
    } catch (error) {
        console.log("[SAVED_GET]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user?.email) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const body = await req.json();
        const { id, title, price, address, image, link, propertyType, bedrooms, bathrooms } = body;

        // Upsert the property first to ensure it exists and try to keep it updated
        const property = await prisma.property.upsert({
            where: { zooplaId: id }, // Assuming 'id' passed from frontend is the zooplaId/unique identifier
            update: {
                title, price, address, image, link, propertyType,
                bedrooms: bedrooms ? parseInt(bedrooms) : null,
                bathrooms: bathrooms ? parseInt(bathrooms) : null,
            },
            create: {
                zooplaId: id,
                title, price, address, image, link, propertyType,
                bedrooms: bedrooms ? parseInt(bedrooms) : null,
                bathrooms: bathrooms ? parseInt(bathrooms) : null,
            }
        });

        // Connect to user
        const user = await prisma.user.update({
            where: { email: session.user.email },
            data: {
                savedProperties: {
                    connect: { id: property.id } // Connect using the internal DB ID
                }
            }
        });

        return NextResponse.json(property);
    } catch (error) {
        console.log("[SAVED_POST]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
