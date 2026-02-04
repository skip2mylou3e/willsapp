import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const will = await prisma.will.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      include: {
        client: true,
        executors: { orderBy: { order: "asc" } },
        beneficiaries: true,
        gifts: { include: { beneficiary: true, asset: true } },
        guardians: { orderBy: { order: "asc" } },
        trusts: true,
        documents: { orderBy: { createdAt: "desc" } },
        versions: { orderBy: { version: "desc" } },
      },
    });

    if (!will) {
      return NextResponse.json({ error: "Will not found" }, { status: 404 });
    }

    return NextResponse.json(will);
  } catch (error) {
    console.error("Failed to fetch will:", error);
    return NextResponse.json(
      { error: "Failed to fetch will" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();

    const will = await prisma.will.updateMany({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      data,
    });

    if (will.count === 0) {
      return NextResponse.json({ error: "Will not found" }, { status: 404 });
    }

    const updated = await prisma.will.findUnique({
      where: { id: params.id },
      include: {
        client: true,
        executors: true,
        beneficiaries: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update will:", error);
    return NextResponse.json(
      { error: "Failed to update will" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await prisma.will.deleteMany({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json({ error: "Will not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete will:", error);
    return NextResponse.json(
      { error: "Failed to delete will" },
      { status: 500 }
    );
  }
}
