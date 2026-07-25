import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { employees } = body;

    if (!employees || !Array.isArray(employees)) {
      return NextResponse.json(
        { error: "Employees array is required" },
        { status: 400 }
      );
    }

    const results = [];
    let created = 0;
    let updated = 0;
    let errors = 0;

    for (const emp of employees) {
      try {
        const existing = emp.cnic
          ? await prisma.employee.findFirst({ where: { cnic: emp.cnic } })
          : null;

        if (existing) {
          await prisma.employee.update({
            where: { id: existing.id },
            data: {
              fullName: emp.fullName || existing.fullName,
              fatherName: emp.fatherName || existing.fatherName,
              designation: emp.designation || existing.designation,
              department: emp.department || existing.department,
              employmentType: emp.employmentType || existing.employmentType,
              skillLevel: emp.skillLevel || existing.skillLevel,
              gender: emp.gender || existing.gender,
              mobile: emp.mobile || existing.mobile,
            },
          });
          updated++;
        } else {
          const lastEmployee = await prisma.employee.findFirst({
            orderBy: { employeeId: "desc" },
          });
          let nextId = "EMP001";
          if (lastEmployee) {
            const num = parseInt(lastEmployee.employeeId.replace("EMP", "")) + 1;
            nextId = `EMP${num.toString().padStart(3, "0")}`;
          }

          const newEmp = await prisma.employee.create({
            data: {
              employeeId: nextId,
              fullName: emp.fullName,
              fatherName: emp.fatherName || null,
              cnic: emp.cnic || null,
              designation: emp.designation || "Teacher",
              department: emp.department || "Teaching Staff",
              employmentType: emp.employmentType || "permanent",
              skillLevel: emp.skillLevel || null,
              gender: emp.gender || null,
              mobile: emp.mobile || null,
              isActive: true,
            },
          });

          if (emp.basicSalary) {
            const perDay = emp.basicSalary / (emp.workingDaysPerMonth || 26);
            await prisma.salaryConfig.create({
              data: {
                employeeId: newEmp.id,
                basicSalary: emp.basicSalary,
                perDaySalary: Math.round(perDay),
                workingDaysPerMonth: emp.workingDaysPerMonth || 26,
              },
            });
          }

          created++;
          results.push({ employeeId: nextId, name: emp.fullName, status: "created" });
        }
      } catch {
        errors++;
        results.push({ name: emp.fullName, status: "error" });
      }
    }

    return NextResponse.json({
      message: `Import complete: ${created} created, ${updated} updated, ${errors} errors`,
      created,
      updated,
      errors,
      results,
    });
  } catch (error) {
    console.error("Error importing employees:", error);
    return NextResponse.json(
      { error: "Failed to import employees" },
      { status: 500 }
    );
  }
}
