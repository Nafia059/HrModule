import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  if (!prisma) {
    return NextResponse.json([]);
  }
  try {
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get("employeeId");

    if (employeeId) {
      const config = await prisma.salaryConfig.findUnique({
        where: { employeeId },
        include: { employee: true },
      });
      return NextResponse.json(config);
    }

    const configs = await prisma.salaryConfig.findMany({
      include: { employee: true },
      orderBy: { employee: { employeeId: "asc" } },
    });

    return NextResponse.json(configs);
  } catch (error) {
    console.error("Error fetching salary configs:", error);
    return NextResponse.json([]);
  }
}

export async function POST(request: NextRequest) {
  if (!prisma) {
    return NextResponse.json({ error: "Database not connected" }, { status: 503 });
  }
  try {
    const body = await request.json();
    const perDay = body.basicSalary / (body.workingDaysPerMonth || 26);

    const config = await prisma.salaryConfig.upsert({
      where: { employeeId: body.employeeId },
      update: {
        basicSalary: body.basicSalary,
        perDaySalary: Math.round(perDay * 100) / 100,
        workingDaysPerMonth: body.workingDaysPerMonth || 26,
        houseAllowance: body.houseAllowance || 0,
        medicalAllowance: body.medicalAllowance || 0,
        transportAllowance: body.transportAllowance || 0,
        otherAllowances: body.otherAllowances || 0,
        providentFund: body.providentFund || 0,
        taxRate: body.taxRate || 0,
        otherDeductions: body.otherDeductions || 0,
        bonusPerDayPercent: body.bonusPerDayPercent || 0,
      },
      create: {
        employeeId: body.employeeId,
        basicSalary: body.basicSalary,
        perDaySalary: Math.round(perDay * 100) / 100,
        workingDaysPerMonth: body.workingDaysPerMonth || 26,
        houseAllowance: body.houseAllowance || 0,
        medicalAllowance: body.medicalAllowance || 0,
        transportAllowance: body.transportAllowance || 0,
        otherAllowances: body.otherAllowances || 0,
        providentFund: body.providentFund || 0,
        taxRate: body.taxRate || 0,
        otherDeductions: body.otherDeductions || 0,
        bonusPerDayPercent: body.bonusPerDayPercent || 0,
      },
    });

    return NextResponse.json(config);
  } catch (error) {
    console.error("Error saving salary config:", error);
    return NextResponse.json({ error: "Failed to save salary config" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!prisma) {
    return NextResponse.json({ error: "Database not connected" }, { status: 503 });
  }
  try {
    const body = await request.json();
    const { id, ...data } = body;
    const perDay = data.basicSalary / (data.workingDaysPerMonth || 26);

    const config = await prisma.salaryConfig.update({
      where: { id },
      data: {
        basicSalary: data.basicSalary,
        perDaySalary: Math.round(perDay * 100) / 100,
        workingDaysPerMonth: data.workingDaysPerMonth || 26,
        houseAllowance: data.houseAllowance || 0,
        medicalAllowance: data.medicalAllowance || 0,
        transportAllowance: data.transportAllowance || 0,
        otherAllowances: data.otherAllowances || 0,
        providentFund: data.providentFund || 0,
        taxRate: data.taxRate || 0,
        otherDeductions: data.otherDeductions || 0,
        bonusPerDayPercent: data.bonusPerDayPercent || 0,
      },
    });

    return NextResponse.json(config);
  } catch (error) {
    console.error("Error updating salary config:", error);
    return NextResponse.json({ error: "Failed to update salary config" }, { status: 500 });
  }
}
