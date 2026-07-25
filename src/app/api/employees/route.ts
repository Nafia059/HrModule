import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const department = searchParams.get("department") || "";
    const active = searchParams.get("active");

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { employeeId: { contains: search, mode: "insensitive" } },
        { cnic: { contains: search, mode: "insensitive" } },
      ];
    }

    if (department) {
      where.department = department;
    }

    if (active !== null && active !== undefined) {
      where.isActive = active === "true";
    }

    const employees = await prisma.employee.findMany({
      where,
      include: { salaryConfig: true },
      orderBy: { employeeId: "asc" },
    });

    return NextResponse.json(employees);
  } catch (error) {
    console.error("Error fetching employees:", error);
    return NextResponse.json(
      { error: "Failed to fetch employees" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const lastEmployee = await prisma.employee.findFirst({
      orderBy: { employeeId: "desc" },
    });

    let nextId = "EMP001";
    if (lastEmployee) {
      const num = parseInt(lastEmployee.employeeId.replace("EMP", "")) + 1;
      nextId = `EMP${num.toString().padStart(3, "0")}`;
    }

    const employee = await prisma.employee.create({
      data: {
        employeeId: nextId,
        fullName: body.fullName,
        fatherName: body.fatherName || null,
        cnic: body.cnic || null,
        designation: body.designation,
        department: body.department || "Teaching Staff",
        employmentType: body.employmentType || "permanent",
        skillLevel: body.skillLevel || null,
        gender: body.gender || null,
        mobile: body.mobile || null,
        email: body.email || null,
        joiningDate: body.joiningDate ? new Date(body.joiningDate) : null,
        bankName: body.bankName || null,
        bankAccount: body.bankAccount || null,
        isActive: body.isActive ?? true,
      },
    });

    if (body.basicSalary) {
      const perDay = body.basicSalary / (body.workingDaysPerMonth || 26);
      await prisma.salaryConfig.create({
        data: {
          employeeId: employee.id,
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

    return NextResponse.json(employee, { status: 201 });
  } catch (error) {
    console.error("Error creating employee:", error);
    return NextResponse.json(
      { error: "Failed to create employee" },
      { status: 500 }
    );
  }
}
