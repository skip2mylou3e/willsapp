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
    const category = searchParams.get("category");
    const province = searchParams.get("province");

    const clauses = await prisma.clause.findMany({
      where: {
        OR: [
          { isSystemClause: true },
          { userId: session.user.id },
          { firmId: session.user.firmId || undefined },
        ],
        ...(category && { category }),
        ...(province && { province }),
      },
      orderBy: [{ isSystemClause: "desc" }, { name: "asc" }],
    });

    return NextResponse.json(clauses);
  } catch (error) {
    console.error("Failed to fetch clauses:", error);
    return NextResponse.json(
      { error: "Failed to fetch clauses" },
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

    const clause = await prisma.clause.create({
      data: {
        ...data,
        userId: session.user.id,
        firmId: session.user.firmId || null,
        isSystemClause: false,
      },
    });

    return NextResponse.json(clause, { status: 201 });
  } catch (error) {
    console.error("Failed to create clause:", error);
    return NextResponse.json(
      { error: "Failed to create clause" },
      { status: 500 }
    );
  }
}
