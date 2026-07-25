import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { month, year, attendance } = body;

    if (!month || !year) {
      return NextResponse.json(
        { error: "Month and year are required" },
        { status: 400 }
      );
    }

    const existingPayroll = await prisma.monthlyPayroll.findUnique({
      where: { month_year: { month, year } },
    });

    if (existingPayroll && existingPayroll.status === "finalized") {
      return NextResponse.json(
        { error: "This payroll has already been finalized" },
        { status: 400 }
      );
    }

    const employees = await prisma.employee.findMany({
      where: { isActive: true },
      include: { salaryConfig: true },
    });

    const results = [];
    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;

    for (const emp of employees) {
      if (!emp.salaryConfig) continue;

      const config = emp.salaryConfig;
      const empAttendance = attendance?.[emp.id] || {};

      const workingDays = config.workingDaysPerMonth;
      const presentDays = empAttendance.presentDays ?? workingDays;
      const absentDays = empAttendance.absentDays ?? 0;
      const allowedLeaves = empAttendance.allowedLeaves ?? 0;
      const lateDays = empAttendance.lateDays ?? 0;

      const actualAbsent = Math.max(0, absentDays - allowedLeaves);
      const perDaySalary = config.perDaySalary;

      const basicForMonth = perDaySalary * workingDays;

      const leaveDeduction = actualAbsent * perDaySalary;

      const lateDeduction = lateDays * (perDaySalary * 0.5);

      const totalAllowances =
        config.houseAllowance +
        config.medicalAllowance +
        config.transportAllowance +
        config.otherAllowances;

      const grossSalary = basicForMonth + totalAllowances;

      let bonus = 0;
      if (actualAbsent === 0 && config.bonusPerDayPercent > 0) {
        bonus = perDaySalary * workingDays * (config.bonusPerDayPercent / 100);
      }

      const taxDeduction = config.taxRate > 0
        ? (basicForMonth * config.taxRate) / 100
        : 0;

      const totalDeduction =
        leaveDeduction +
        lateDeduction +
        config.providentFund +
        taxDeduction +
        config.otherDeductions;

      const netSalary = grossSalary + bonus - totalDeduction;

      totalGross += grossSalary;
      totalDeductions += totalDeduction;
      totalNet += netSalary;

      const record = await prisma.salaryRecord.upsert({
        where: { employeeId_month_year: { employeeId: emp.id, month, year } },
        update: {
          workingDays,
          presentDays,
          absentDays: actualAbsent,
          allowedLeaves,
          lateDays,
          basicSalary: config.basicSalary,
          perDaySalary,
          grossSalary,
          leaveDeduction,
          lateDeduction,
          bonus,
          houseAllowance: config.houseAllowance,
          medicalAllowance: config.medicalAllowance,
          transportAllowance: config.transportAllowance,
          otherAllowances: config.otherAllowances,
          totalAllowances,
          providentFund: config.providentFund,
          taxDeduction,
          advanceDeduction: 0,
          securityDeduction: 0,
          otherDeductions: config.otherDeductions,
          totalDeductions,
          netSalary,
          payStatus: "pending",
        },
        create: {
          employeeId: emp.id,
          month,
          year,
          workingDays,
          presentDays,
          absentDays: actualAbsent,
          allowedLeaves,
          lateDays,
          basicSalary: config.basicSalary,
          perDaySalary,
          grossSalary,
          leaveDeduction,
          lateDeduction,
          bonus,
          houseAllowance: config.houseAllowance,
          medicalAllowance: config.medicalAllowance,
          transportAllowance: config.transportAllowance,
          otherAllowances: config.otherAllowances,
          totalAllowances,
          providentFund: config.providentFund,
          taxDeduction,
          advanceDeduction: 0,
          securityDeduction: 0,
          otherDeductions: config.otherDeductions,
          totalDeductions,
          netSalary,
          payStatus: "pending",
        },
      });

      results.push({
        ...record,
        employee: {
          employeeId: emp.employeeId,
          fullName: emp.fullName,
          designation: emp.designation,
        },
      });
    }

    const payroll = await prisma.monthlyPayroll.upsert({
      where: { month_year: { month, year } },
      update: {
        totalGross,
        totalDeductions,
        totalNet,
        employeeCount: results.length,
      },
      create: {
        month,
        year,
        totalGross,
        totalDeductions,
        totalNet,
        employeeCount: results.length,
      },
    });

    for (const result of results) {
      await prisma.salaryRecord.update({
        where: { id: result.id },
        data: { payrollId: payroll.id },
      });
    }

    return NextResponse.json({
      payroll,
      records: results,
      summary: {
        employeeCount: results.length,
        totalGross,
        totalDeductions,
        totalNet,
      },
    });
  } catch (error) {
    console.error("Error generating salary:", error);
    return NextResponse.json(
      { error: "Failed to generate salary" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const month = parseInt(searchParams.get("month") || "0");
    const year = parseInt(searchParams.get("year") || "0");

    if (!month || !year) {
      const payrolls = await prisma.monthlyPayroll.findMany({
        orderBy: [{ year: "desc" }, { month: "desc" }],
      });
      return NextResponse.json(payrolls);
    }

    const records = await prisma.salaryRecord.findMany({
      where: { month, year },
      include: { employee: true },
      orderBy: { employee: { employeeId: "asc" } },
    });

    const payroll = await prisma.monthlyPayroll.findUnique({
      where: { month_year: { month, year } },
    });

    return NextResponse.json({ payroll, records });
  } catch (error) {
    console.error("Error fetching salary records:", error);
    return NextResponse.json(
      { error: "Failed to fetch salary records" },
      { status: 500 }
    );
  }
}
