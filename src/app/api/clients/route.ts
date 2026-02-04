import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const includeParam = searchParams.get("include") || "";

    // Parse include options (e.g., "family,assets,debts")
    const includeOptions = includeParam.split(",").map((s) => s.trim().toLowerCase());
    const includeFamily = includeOptions.includes("family");
    const includeAssets = includeOptions.includes("assets");
    const includeDebts = includeOptions.includes("debts");

    const clients = await prisma.client.findMany({
      where: {
        userId: session.user.id,
        OR: search ? [
          { firstName: { contains: search } },
          { lastName: { contains: search } },
          { email: { contains: search } },
          { fileNumber: { contains: search } },
        ] : undefined,
      },
      orderBy: { updatedAt: "desc" },
      include: {
        _count: {
          select: { wills: true, documents: true },
        },
        familyMembers: includeFamily,
        assets: includeAssets,
        debts: includeDebts,
      },
    });

    return NextResponse.json(clients);
  } catch (error) {
    console.error("Failed to fetch clients:", error);
    return NextResponse.json(
      { error: "Failed to fetch clients" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();

    const client = await prisma.client.create({
      data: {
        ...data,
        userId: session.user.id,
        firmId: session.user.firmId || null,
      },
    });

    return NextResponse.json(client, { status: 201 });
  } catch (error) {
    console.error("Failed to create client:", error);
    return NextResponse.json(
      { error: "Failed to create client" },
      { status: 500 }
    );
  }
}
