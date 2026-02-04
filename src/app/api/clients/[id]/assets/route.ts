import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const assetSchema = z.object({
  type: z.string(),
  description: z.string().min(1),
  estimatedValue: z.number().optional().nullable(),
  location: z.string().optional().nullable(),
  accountNumber: z.string().optional().nullable(),
  institution: z.string().optional().nullable(),
  isJointOwned: z.boolean().default(false),
  jointOwnerName: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify client ownership
    const client = await db.client.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = assetSchema.parse(body);

    const asset = await db.asset.create({
      data: {
        ...validatedData,
        type: validatedData.type as any,
        clientId: params.id,
      },
    });

    return NextResponse.json({ success: true, data: asset });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error("Error creating asset:", error);
    return NextResponse.json(
      { error: "Failed to create asset" },
      { status: 500 }
    );
  }
}
