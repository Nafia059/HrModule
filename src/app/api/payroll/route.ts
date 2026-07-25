import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  if (!prisma) {
    return NextResponse.json({ error: "Database not connected" }, { status: 503 });
  }
  try {
    const body = await request.json();
    const { payrollId, action } = body;

    if (action === "finalize") {
      const payroll = await prisma.monthlyPayroll.update({
        where: { id: payrollId },
        data: { status: "finalized" },
      });

      await prisma.salaryRecord.updateMany({
        where: { payrollId },
        data: { payStatus: "finalized" },
      });

      return NextResponse.json(payroll);
    }

    if (action === "mark_paid") {
      const { recordIds } = body;
      await prisma.salaryRecord.updateMany({
        where: { id: { in: recordIds } },
        data: { payStatus: "paid", payDate: new Date() },
      });
      return NextResponse.json({ message: "Records marked as paid" });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Error processing payroll:", error);
    return NextResponse.json({ error: "Failed to process payroll" }, { status: 500 });
  }
}

export async function GET() {
  if (!prisma) {
    return NextResponse.json([]);
  }
  try {
    const payrolls = await prisma.monthlyPayroll.findMany({
      orderBy: [{ year: "desc" }, { month: "desc" }],
      include: {
        records: {
          include: { employee: true },
          orderBy: { employee: { employeeId: "asc" } },
        },
      },
    });

    return NextResponse.json(payrolls);
  } catch (error) {
    console.error("Error fetching payrolls:", error);
    return NextResponse.json([]);
  }
}
