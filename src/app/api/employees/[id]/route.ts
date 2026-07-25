import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!prisma) {
    return NextResponse.json({ error: "Database not connected" }, { status: 503 });
  }
  try {
    const { id } = await params;
    const employee = await prisma.employee.findUnique({
      where: { id },
      include: { salaryConfig: true, salaryRecords: { orderBy: { createdAt: "desc" }, take: 12 } },
    });

    if (!employee) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    return NextResponse.json(employee);
  } catch (error) {
    console.error("Error fetching employee:", error);
    return NextResponse.json({ error: "Failed to fetch employee" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!prisma) {
    return NextResponse.json({ error: "Database not connected" }, { status: 503 });
  }
  try {
    const { id } = await params;
    const body = await request.json();

    const employee = await prisma.employee.update({
      where: { id },
      data: {
        fullName: body.fullName,
        fatherName: body.fatherName || null,
        cnic: body.cnic || null,
        designation: body.designation,
        department: body.department,
        employmentType: body.employmentType,
        skillLevel: body.skillLevel || null,
        gender: body.gender || null,
        mobile: body.mobile || null,
        email: body.email || null,
        joiningDate: body.joiningDate ? new Date(body.joiningDate) : null,
        bankName: body.bankName || null,
        bankAccount: body.bankAccount || null,
        isActive: body.isActive,
      },
    });

    if (body.basicSalary !== undefined) {
      const perDay = body.basicSalary / (body.workingDaysPerMonth || 26);
      await prisma.salaryConfig.upsert({
        where: { employeeId: id },
        update: {
          basicSalary: body.basicSalary,
          perDaySalary: Math.round(perDay),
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
          employeeId: id,
          basicSalary: body.basicSalary,
          perDaySalary: Math.round(perDay),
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
    }

    return NextResponse.json(employee);
  } catch (error) {
    console.error("Error updating employee:", error);
    return NextResponse.json({ error: "Failed to update employee" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!prisma) {
    return NextResponse.json({ error: "Database not connected" }, { status: 503 });
  }
  try {
    const { id } = await params;
    await prisma.employee.delete({ where: { id } });
    return NextResponse.json({ message: "Employee deleted" });
  } catch (error) {
    console.error("Error deleting employee:", error);
    return NextResponse.json({ error: "Failed to delete employee" }, { status: 500 });
  }
}
