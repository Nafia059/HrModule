import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!prisma) {
    return NextResponse.json({ error: "Database not connected" }, { status: 503 });
  }
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const month = parseInt(searchParams.get("month") || "0");
    const year = parseInt(searchParams.get("year") || "0");

    if (!month || !year) {
      return NextResponse.json({ error: "Month and year are required" }, { status: 400 });
    }

    const record = await prisma.salaryRecord.findUnique({
      where: { employeeId_month_year: { employeeId: id, month, year } },
      include: { employee: true },
    });

    if (!record) {
      return NextResponse.json({ error: "Salary record not found" }, { status: 404 });
    }

    return NextResponse.json(record);
  } catch (error) {
    console.error("Error fetching salary slip:", error);
    return NextResponse.json({ error: "Failed to fetch salary slip" }, { status: 500 });
  }
}
