"use client";

import { useEffect, useState } from "react";
import { Calculator, FileDown, Check } from "lucide-react";

interface Employee {
  id: string;
  employeeId: string;
  fullName: string;
  designation: string;
}

interface AttendanceRecord {
  presentDays: number;
  absentDays: number;
  allowedLeaves: number;
  lateDays: number;
}

interface SalaryRecord {
  id: string;
  employeeId: string;
  month: number;
  year: number;
  workingDays: number;
  presentDays: number;
  absentDays: number;
  basicSalary: number;
  perDaySalary: number;
  grossSalary: number;
  leaveDeduction: number;
  lateDeduction: number;
  bonus: number;
  totalAllowances: number;
  totalDeductions: number;
  netSalary: number;
  payStatus: string;
  employee: {
    employeeId: string;
    fullName: string;
    designation: string;
  };
}

export default function GenerateSalaryPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [attendance, setAttendance] = useState<Record<string, AttendanceRecord>>({});
  const [records, setRecords] = useState<SalaryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchExistingRecords();
  }, [month, year]);

  async function fetchEmployees() {
    try {
      const res = await fetch("/api/employees");
      const data = await res.json();
      const active = data.filter((e: Employee & { salaryConfig: unknown }) => e.salaryConfig);
      setEmployees(active);

      const att: Record<string, AttendanceRecord> = {};
      active.forEach((emp: Employee) => {
        att[emp.id] = { presentDays: 26, absentDays: 0, allowedLeaves: 0, lateDays: 0 };
      });
      setAttendance(att);
    } catch (error) {
      console.error("Failed to fetch employees:", error);
    } finally {
      setFetching(false);
    }
  }

  async function fetchExistingRecords() {
    try {
      const res = await fetch(`/api/salary/generate?month=${month}&year=${year}`);
      const data = await res.json();
      if (data.records) {
        setRecords(data.records);
      }
    } catch (error) {
      console.error("Failed to fetch records:", error);
    }
  }

  function updateAttendance(empId: string, field: keyof AttendanceRecord, value: number) {
    setAttendance((prev) => ({
      ...prev,
      [empId]: {
        ...prev[empId],
        [field]: value,
        ...(field === "presentDays"
          ? { absentDays: Math.max(0, 26 - value - (prev[empId]?.allowedLeaves || 0)) }
          : {}),
        ...(field === "allowedLeaves"
          ? { absentDays: Math.max(0, 26 - (prev[empId]?.presentDays || 26) - value) }
          : {}),
      },
    }));
  }

  async function handleGenerate() {
    setLoading(true);
    try {
      const res = await fetch("/api/salary/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month, year, attendance }),
      });
      const data = await res.json();
      if (data.records) {
        setRecords(data.records);
      }
    } catch (error) {
      console.error("Failed to generate salary:", error);
    } finally {
      setLoading(false);
    }
  }

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const totalGross = records.reduce((sum, r) => sum + r.grossSalary, 0);
  const totalDeductions = records.reduce((sum, r) => sum + r.totalDeductions, 0);
  const totalNet = records.reduce((sum, r) => sum + r.netSalary, 0);
  const totalBonus = records.reduce((sum, r) => sum + r.bonus, 0);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Generate Monthly Salary</h1>
        {records.length > 0 && (
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700"
          >
            <FileDown size={16} />
            Export / Print
          </button>
        )}
      </div>

      <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200 mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Month</label>
            <select
              value={month}
              onChange={(e) => setMonth(parseInt(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              {months.map((m, i) => (
                <option key={i + 1} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Year</label>
            <select
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option>2025</option>
              <option>2026</option>
              <option>2027</option>
            </select>
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading || fetching}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Calculator size={16} />
            {loading ? "Generating..." : "Generate Salary"}
          </button>
        </div>
      </div>

      {employees.length > 0 && (
        <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200 mb-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Attendance Entry</h2>
          <p className="text-sm text-slate-500 mb-4">
            Enter attendance for each employee. Default: 26 working days, 0 absent, 0 leaves, 0 late.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="px-3 py-2 text-left font-medium text-slate-600">Employee</th>
                  <th className="px-3 py-2 text-center font-medium text-slate-600">Present</th>
                  <th className="px-3 py-2 text-center font-medium text-slate-600">Leaves</th>
                  <th className="px-3 py-2 text-center font-medium text-slate-600">Late Days</th>
                  <th className="px-3 py-2 text-center font-medium text-slate-600">Absent</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => {
                  const att = attendance[emp.id] || { presentDays: 26, absentDays: 0, allowedLeaves: 0, lateDays: 0 };
                  return (
                    <tr key={emp.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-3 py-2">
                        <p className="font-medium text-slate-900">{emp.fullName}</p>
                        <p className="text-xs text-slate-400">{emp.employeeId}</p>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <input
                          type="number"
                          min={0}
                          max={31}
                          value={att.presentDays}
                          onChange={(e) => updateAttendance(emp.id, "presentDays", parseInt(e.target.value) || 0)}
                          className="w-16 rounded border border-slate-300 px-2 py-1 text-center text-sm focus:border-blue-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <input
                          type="number"
                          min={0}
                          max={31}
                          value={att.allowedLeaves}
                          onChange={(e) => updateAttendance(emp.id, "allowedLeaves", parseInt(e.target.value) || 0)}
                          className="w-16 rounded border border-slate-300 px-2 py-1 text-center text-sm focus:border-blue-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <input
                          type="number"
                          min={0}
                          max={31}
                          value={att.lateDays}
                          onChange={(e) => updateAttendance(emp.id, "lateDays", parseInt(e.target.value) || 0)}
                          className="w-16 rounded border border-slate-300 px-2 py-1 text-center text-sm focus:border-blue-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className={`font-medium ${att.absentDays > 0 ? "text-red-600" : "text-green-600"}`}>
                          {att.absentDays}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {records.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500">Total Employees</p>
              <p className="text-2xl font-bold text-slate-900">{records.length}</p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500">Total Gross</p>
              <p className="text-2xl font-bold text-blue-600">Rs. {totalGross.toLocaleString()}</p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500">Total Deductions + Bonus</p>
              <p className="text-2xl font-bold text-red-600">Rs. {(totalDeductions - totalBonus).toLocaleString()}</p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500">Total Net Payable</p>
              <p className="text-2xl font-bold text-green-600">Rs. {totalNet.toLocaleString()}</p>
            </div>
          </div>

          <div className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-3 py-3 text-left font-medium text-slate-600">Emp ID</th>
                  <th className="px-3 py-3 text-left font-medium text-slate-600">Name</th>
                  <th className="px-3 py-3 text-right font-medium text-slate-600">Basic</th>
                  <th className="px-3 py-3 text-right font-medium text-slate-600">Gross</th>
                  <th className="px-3 py-3 text-right font-medium text-slate-600">Bonus</th>
                  <th className="px-3 py-3 text-right font-medium text-slate-600">Leave Ded</th>
                  <th className="px-3 py-3 text-right font-medium text-slate-600">Late Ded</th>
                  <th className="px-3 py-3 text-right font-medium text-slate-600">Total Ded</th>
                  <th className="px-3 py-3 text-right font-medium text-slate-600">Net Salary</th>
                  <th className="px-3 py-3 text-center font-medium text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec) => (
                  <tr key={rec.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-3 font-mono text-xs">{rec.employee.employeeId}</td>
                    <td className="px-3 py-3 font-medium text-slate-900">{rec.employee.fullName}</td>
                    <td className="px-3 py-3 text-right">Rs. {rec.basicSalary.toLocaleString()}</td>
                    <td className="px-3 py-3 text-right">Rs. {rec.grossSalary.toLocaleString()}</td>
                    <td className="px-3 py-3 text-right text-green-600">
                      {rec.bonus > 0 ? `+Rs. ${rec.bonus.toLocaleString()}` : "-"}
                    </td>
                    <td className="px-3 py-3 text-right text-red-600">
                      {rec.leaveDeduction > 0 ? `-Rs. ${rec.leaveDeduction.toLocaleString()}` : "-"}
                    </td>
                    <td className="px-3 py-3 text-right text-red-600">
                      {rec.lateDeduction > 0 ? `-Rs. ${rec.lateDeduction.toLocaleString()}` : "-"}
                    </td>
                    <td className="px-3 py-3 text-right text-red-600">Rs. {rec.totalDeductions.toLocaleString()}</td>
                    <td className="px-3 py-3 text-right font-bold text-green-700">Rs. {rec.netSalary.toLocaleString()}</td>
                    <td className="px-3 py-3 text-center">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        rec.payStatus === "paid"
                          ? "bg-green-100 text-green-700"
                          : rec.payStatus === "finalized"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-amber-100 text-amber-700"
                      }`}>
                        {rec.payStatus === "paid" ? "Paid" : rec.payStatus === "finalized" ? "Finalized" : "Draft"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {records.length === 0 && !fetching && (
        <div className="rounded-xl bg-white p-12 shadow-sm border border-slate-200 text-center">
          <Calculator size={48} className="mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">Select month/year and click &quot;Generate Salary&quot; to auto-calculate payroll</p>
        </div>
      )}
    </div>
  );
}
