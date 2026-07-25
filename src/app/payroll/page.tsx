"use client";

import { useEffect, useState } from "react";
import { Printer, CheckCircle, Eye } from "lucide-react";

interface PayrollRecord {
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
  houseAllowance: number;
  medicalAllowance: number;
  transportAllowance: number;
  totalAllowances: number;
  providentFund: number;
  taxDeduction: number;
  totalDeductions: number;
  netSalary: number;
  payStatus: string;
  employee: {
    employeeId: string;
    fullName: string;
    designation: string;
    fatherName: string | null;
    bankName: string | null;
    bankAccount: string | null;
  };
}

interface Payroll {
  id: string;
  month: number;
  year: number;
  status: string;
  totalGross: number;
  totalDeductions: number;
  totalNet: number;
  employeeCount: number;
  records: PayrollRecord[];
}

export default function PayrollPage() {
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayroll, setSelectedPayroll] = useState<Payroll | null>(null);
  const [slipEmployee, setSlipEmployee] = useState<PayrollRecord | null>(null);

  useEffect(() => {
    fetchPayrolls();
  }, []);

  async function fetchPayrolls() {
    try {
      const res = await fetch("/api/payroll");
      const data = await res.json();
      setPayrolls(data);
    } catch (error) {
      console.error("Failed to fetch payrolls:", error);
    } finally {
      setLoading(false);
    }
  }

  async function markAsPaid(recordIds: string[]) {
    try {
      await fetch("/api/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_paid", recordIds }),
      });
      fetchPayrolls();
    } catch (error) {
      console.error("Failed to mark as paid:", error);
    }
  }

  const months = [
    "", "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  function printSlip(rec: PayrollRecord) {
    const slipWindow = window.open("", "_blank");
    if (!slipWindow) return;

    slipWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Salary Slip - ${rec.employee.fullName}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .slip { border: 2px solid #333; padding: 20px; max-width: 600px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 15px; }
          .header h1 { margin: 0; font-size: 20px; }
          .header p { margin: 5px 0 0; color: #666; }
          .info { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
          th, td { border: 1px solid #ccc; padding: 6px 10px; font-size: 12px; }
          th { background: #f5f5f5; text-align: left; }
          td:last-child { text-align: right; }
          th:last-child { text-align: right; }
          .total-row { font-weight: bold; background: #f0f0f0; }
          .net { font-size: 16px; font-weight: bold; color: #166534; }
          .footer { display: flex; justify-content: space-between; margin-top: 40px; font-size: 12px; border-top: 1px solid #ccc; padding-top: 10px; }
          @media print { body { margin: 0; } .slip { border: none; } }
        </style>
      </head>
      <body>
        <div class="slip">
          <div class="header">
            <h1>ROYAL INTERNATIONAL SCHOOL SYSTEM</h1>
            <p>Salary Slip for ${months[rec.month]} ${rec.year}</p>
          </div>
          <div class="info">
            <div>
              <p><strong>Employee ID:</strong> ${rec.employee.employeeId}</p>
              <p><strong>Name:</strong> ${rec.employee.fullName}</p>
              <p><strong>Designation:</strong> ${rec.employee.designation}</p>
            </div>
            <div style="text-align:right">
              <p><strong>Father Name:</strong> ${rec.employee.fatherName || "-"}</p>
              <p><strong>Working Days:</strong> ${rec.workingDays}</p>
              <p><strong>Present Days:</strong> ${rec.presentDays}</p>
            </div>
          </div>
          <table>
            <tr><th colspan="2">EARNINGS</th><th colspan="2">DEDUCTIONS</th></tr>
            <tr>
              <td>Basic Salary</td><td>Rs. ${rec.basicSalary.toLocaleString()}</td>
              <td>Leave Deduction</td><td>Rs. ${rec.leaveDeduction.toLocaleString()}</td>
            </tr>
            <tr>
              <td>House Allowance</td><td>Rs. ${rec.houseAllowance.toLocaleString()}</td>
              <td>Late Deduction</td><td>Rs. ${rec.lateDeduction.toLocaleString()}</td>
            </tr>
            <tr>
              <td>Medical Allowance</td><td>Rs. ${rec.medicalAllowance.toLocaleString()}</td>
              <td>Provident Fund</td><td>Rs. ${rec.providentFund.toLocaleString()}</td>
            </tr>
            <tr>
              <td>Transport Allowance</td><td>Rs. ${rec.transportAllowance.toLocaleString()}</td>
              <td>Tax</td><td>Rs. ${rec.taxDeduction.toLocaleString()}</td>
            </tr>
            <tr>
              <td>Bonus (No Absence)</td><td>Rs. ${rec.bonus.toLocaleString()}</td>
              <td></td><td></td>
            </tr>
            <tr class="total-row">
              <td>Gross Salary</td><td>Rs. ${rec.grossSalary.toLocaleString()}</td>
              <td>Total Deductions</td><td>Rs. ${rec.totalDeductions.toLocaleString()}</td>
            </tr>
          </table>
          <div style="text-align: right; font-size: 14px;">
            <span class="net">NET SALARY PAYABLE: Rs. ${rec.netSalary.toLocaleString()}</span>
          </div>
          <div class="footer">
            <div>
              <p>Accountant</p>
              <p>________________</p>
            </div>
            <div>
              <p>V. Principal</p>
              <p>________________</p>
            </div>
            <div>
              <p>C.E.O</p>
              <p>________________</p>
            </div>
          </div>
        </div>
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `);
    slipWindow.document.close();
  }

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Payroll History</h1>

      {payrolls.length === 0 ? (
        <div className="rounded-xl bg-white p-12 shadow-sm border border-slate-200 text-center">
          <p className="text-slate-500">No payrolls generated yet. Go to &quot;Generate Salary&quot; to create one.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {payrolls.map((payroll) => (
            <div key={payroll.id} className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-hidden">
              <div
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 cursor-pointer hover:bg-slate-50"
                onClick={() => setSelectedPayroll(selectedPayroll?.id === payroll.id ? null : payroll)}
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-lg bg-blue-100 p-2 text-blue-700 font-bold">
                    {months[payroll.month].slice(0, 3)} {payroll.year}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">
                      {months[payroll.month]} {payroll.year} Payroll
                    </p>
                    <p className="text-sm text-slate-500">{payroll.employeeCount} employees</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 mt-3 sm:mt-0">
                  <div className="text-right">
                    <p className="text-sm text-slate-500">Gross</p>
                    <p className="font-medium">Rs. {payroll.totalGross.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-500">Deductions</p>
                    <p className="font-medium text-red-600">Rs. {payroll.totalDeductions.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-500">Net Payable</p>
                    <p className="font-bold text-green-600">Rs. {payroll.totalNet.toLocaleString()}</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    payroll.status === "finalized"
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}>
                    {payroll.status === "finalized" ? "Finalized" : "Draft"}
                  </span>
                </div>
              </div>

              {selectedPayroll?.id === payroll.id && (
                <div className="border-t border-slate-200">
                  <div className="p-4 flex justify-end gap-3">
                    <button
                      onClick={() => {
                        const unpaid = payroll.records
                          .filter((r) => r.payStatus !== "paid")
                          .map((r) => r.id);
                        if (unpaid.length > 0) markAsPaid(unpaid);
                      }}
                      className="flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
                    >
                      <CheckCircle size={14} />
                      Mark All Paid
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50">
                          <th className="px-3 py-2 text-left font-medium text-slate-600">Emp ID</th>
                          <th className="px-3 py-2 text-left font-medium text-slate-600">Name</th>
                          <th className="px-3 py-2 text-right font-medium text-slate-600">Gross</th>
                          <th className="px-3 py-2 text-right font-medium text-slate-600">Deductions</th>
                          <th className="px-3 py-2 text-right font-medium text-slate-600">Net</th>
                          <th className="px-3 py-2 text-center font-medium text-slate-600">Status</th>
                          <th className="px-3 py-2 text-center font-medium text-slate-600">Slip</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payroll.records.map((rec) => (
                          <tr key={rec.id} className="border-b border-slate-50 hover:bg-slate-50">
                            <td className="px-3 py-2 font-mono text-xs">{rec.employee.employeeId}</td>
                            <td className="px-3 py-2 font-medium text-slate-900">{rec.employee.fullName}</td>
                            <td className="px-3 py-2 text-right">Rs. {rec.grossSalary.toLocaleString()}</td>
                            <td className="px-3 py-2 text-right text-red-600">Rs. {rec.totalDeductions.toLocaleString()}</td>
                            <td className="px-3 py-2 text-right font-bold text-green-700">Rs. {rec.netSalary.toLocaleString()}</td>
                            <td className="px-3 py-2 text-center">
                              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                rec.payStatus === "paid"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}>
                                {rec.payStatus === "paid" ? "Paid" : "Pending"}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => setSlipEmployee(rec)}
                                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600"
                                >
                                  <Eye size={14} />
                                </button>
                                <button
                                  onClick={() => printSlip(rec)}
                                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-green-600"
                                >
                                  <Printer size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {slipEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Salary Slip Preview</h2>
              <button onClick={() => setSlipEmployee(null)} className="text-slate-400 hover:text-slate-600">&times;</button>
            </div>

            <div className="rounded-lg border-2 border-slate-800 p-4">
              <div className="text-center border-b-2 border-slate-800 pb-3 mb-3">
                <h3 className="font-bold text-lg">ROYAL INTERNATIONAL SCHOOL SYSTEM</h3>
                <p className="text-sm text-slate-500">
                  Salary Slip for {months[slipEmployee.month]} {slipEmployee.year}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                <div>
                  <p><span className="text-slate-500">ID:</span> {slipEmployee.employee.employeeId}</p>
                  <p><span className="text-slate-500">Name:</span> {slipEmployee.employee.fullName}</p>
                  <p><span className="text-slate-500">Designation:</span> {slipEmployee.employee.designation}</p>
                </div>
                <div className="text-right">
                  <p><span className="text-slate-500">Working Days:</span> {slipEmployee.workingDays}</p>
                  <p><span className="text-slate-500">Present:</span> {slipEmployee.presentDays}</p>
                  <p><span className="text-slate-500">Absent:</span> {slipEmployee.absentDays}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-semibold mb-1 text-green-700">Earnings</p>
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>Basic Salary</span><span>Rs. {slipEmployee.basicSalary.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span>House Allowance</span><span>Rs. {slipEmployee.houseAllowance.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span>Medical Allowance</span><span>Rs. {slipEmployee.medicalAllowance.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span>Transport Allowance</span><span>Rs. {slipEmployee.transportAllowance.toLocaleString()}</span></div>
                    {slipEmployee.bonus > 0 && <div className="flex justify-between text-green-600"><span>Bonus</span><span>+Rs. {slipEmployee.bonus.toLocaleString()}</span></div>}
                    <div className="flex justify-between font-bold border-t pt-1"><span>Gross</span><span>Rs. {slipEmployee.grossSalary.toLocaleString()}</span></div>
                  </div>
                </div>
                <div>
                  <p className="font-semibold mb-1 text-red-700">Deductions</p>
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>Leave Deduction</span><span>Rs. {slipEmployee.leaveDeduction.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span>Late Deduction</span><span>Rs. {slipEmployee.lateDeduction.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span>Provident Fund</span><span>Rs. {slipEmployee.providentFund.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span>Tax</span><span>Rs. {slipEmployee.taxDeduction.toLocaleString()}</span></div>
                    <div className="flex justify-between font-bold border-t pt-1"><span>Total Deductions</span><span>Rs. {slipEmployee.totalDeductions.toLocaleString()}</span></div>
                  </div>
                </div>
              </div>

              <div className="mt-3 text-right">
                <span className="text-lg font-bold text-green-700">NET SALARY: Rs. {slipEmployee.netSalary.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => setSlipEmployee(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={() => printSlip(slipEmployee)}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Printer size={16} />
                Print Slip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
