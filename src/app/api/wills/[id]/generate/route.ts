import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateWillPDF } from "@/lib/documents/pdf-generator";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch will with ALL relations needed for comprehensive document generation
    const will = await prisma.will.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      include: {
        client: true,
        executors: {
          orderBy: { order: "asc" },
          include: {
            familyMember: true,
          },
        },
        beneficiaries: {
          include: {
            familyMember: true,
            gifts: {
              include: {
                asset: true,
              },
            },
          },
        },
        guardians: {
          orderBy: { order: "asc" },
          include: {
            familyMember: true,
          },
        },
        trusts: {
          include: {
            trusteeFamilyMember: true,
          },
        },
        residuaryShares: {
          include: {
            beneficiary: {
              include: {
                familyMember: true,
              },
            },
          },
        },
      },
    });

    if (!will) {
      return NextResponse.json({ error: "Will not found" }, { status: 404 });
    }

    // Generate comprehensive PDF using the template system
    const pdfBytes = await generateWillPDF(will);

    // Save document record
    const fileName = `will_${will.client.lastName.toLowerCase()}_${Date.now()}.pdf`;

    await prisma.document.create({
      data: {
        clientId: will.clientId,
        willId: will.id,
        userId: session.user.id,
        type: "WILL",
        name: `Last Will and Testament - ${will.client.firstName} ${will.client.lastName}`,
        fileName,
        filePath: `/documents/${fileName}`,
        fileSize: pdfBytes.length,
        mimeType: "application/pdf",
        status: "DRAFT",
      },
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error("Failed to generate will:", error);
    return NextResponse.json(
      { error: "Failed to generate will" },
      { status: 500 }
    );
  }
}
