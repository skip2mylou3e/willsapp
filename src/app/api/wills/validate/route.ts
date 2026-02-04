import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { validateWill, type WillData } from "@/lib/validation/will-validator";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const willData: WillData = body.willData;
    const clientId: string | undefined = body.clientId;

    // Fetch client data if clientId is provided
    let clientData = undefined;
    if (clientId) {
      const client = await prisma.client.findUnique({
        where: { id: clientId },
        include: {
          familyMembers: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              relationship: true,
              isDeceased: true,
              dateOfBirth: true,
            },
          },
        },
      });

      if (client) {
        clientData = {
          firstName: client.firstName,
          lastName: client.lastName,
          province: client.province,
          maritalStatus: client.maritalStatus,
          dateOfBirth: client.dateOfBirth,
          familyMembers: client.familyMembers,
        };
      }
    }

    const validationResult = validateWill(willData, clientData);

    return NextResponse.json({
      success: true,
      data: validationResult,
    });
  } catch (error) {
    console.error("Validation error:", error);
    return NextResponse.json(
      { error: "Failed to validate will data" },
      { status: 500 }
    );
  }
}
