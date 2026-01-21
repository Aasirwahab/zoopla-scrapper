import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { prisma } from "@/lib/db";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function DELETE(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user?.email) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        // We receive the Zoopla ID or the DB ID? 
        // Let's assume the frontend sends the Zoopla ID (string) or we handle finding it.
        // Actually for DELETE route convention usually it's the ID of the resource.
        // But since our frontend might primarily know the Zoopla ID, let's look up the property first.

        // Better yet, let's assume the frontend passes the Zoopla ID as the param "id".
        const zooplaId = params.id;

        const property = await prisma.property.findUnique({
            where: { zooplaId }
        });

        if (!property) {
            return new NextResponse("Property not found", { status: 404 });
        }

        await prisma.user.update({
            where: { email: session.user.email },
            data: {
                savedProperties: {
                    disconnect: { id: property.id }
                }
            }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.log("[SAVED_DELETE]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
