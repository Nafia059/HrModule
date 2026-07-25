"use client";

import { useEffect, useState } from "react";
import { Save, Settings } from "lucide-react";

interface Employee {
  id: string;
  employeeId: string;
  fullName: string;
  designation: string;
}

interface SalaryConfig {
  id: string;
  employeeId: string;
  basicSalary: number;
  perDaySalary: number;
  workingDaysPerMonth: number;
  houseAllowance: number;
  medicalAllowance: number;
  transportAllowance: number;
  otherAllowances: number;
  providentFund: number;
  taxRate: number;
  otherDeductions: number;
  bonusPerDayPercent: number;
  employee: Employee;
}

export default function SalaryConfigPage() {
  const [configs, setConfigs] = useState<SalaryConfig[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingConfig, setEditingConfig] = useState<SalaryConfig | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [form, setForm] = useState({
    basicSalary: "",
    workingDaysPerMonth: "26",
    houseAllowance: "0",
    medicalAllowance: "0",
    transportAllowance: "0",
    otherAllowances: "0",
    providentFund: "0",
    taxRate: "0",
    otherDeductions: "0",
    bonusPerDayPercent: "0",
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [configRes, empRes] = await Promise.all([
        fetch("/api/salary-config"),
        fetch("/api/employees"),
      ]);
      const configData = await configRes.json();
      const empData = await empRes.json();
      setConfigs(configData);
      setEmployees(empData.filter((e: Employee & { salaryConfig: SalaryConfig | null }) => !e.salaryConfig));
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(config: SalaryConfig) {
    setEditingConfig(config);
    setSelectedEmployee(config.employeeId);
    setForm({
      basicSalary: config.basicSalary.toString(),
      workingDaysPerMonth: config.workingDaysPerMonth.toString(),
      houseAllowance: config.houseAllowance.toString(),
      medicalAllowance: config.medicalAllowance.toString(),
      transportAllowance: config.transportAllowance.toString(),
      otherAllowances: config.otherAllowances.toString(),
      providentFund: config.providentFund.toString(),
      taxRate: config.taxRate.toString(),
      otherDeductions: config.otherDeductions.toString(),
      bonusPerDayPercent: config.bonusPerDayPercent.toString(),
    });
  }

  function startAdd() {
    setEditingConfig(null);
    setSelectedEmployee("");
    setForm({
      basicSalary: "",
      workingDaysPerMonth: "26",
      houseAllowance: "0",
      medicalAllowance: "0",
      transportAllowance: "0",
      otherAllowances: "0",
      providentFund: "0",
      taxRate: "0",
      otherDeductions: "0",
      bonusPerDayPercent: "0",
    });
  }

  async function handleSave() {
    if (!selectedEmployee && !editingConfig) return;

    try {
      const payload = {
        ...(editingConfig ? { id: editingConfig.id } : {}),
        employeeId: editingConfig ? editingConfig.employeeId : selectedEmployee,
        basicSalary: parseFloat(form.basicSalary) || 0,
        workingDaysPerMonth: parseInt(form.workingDaysPerMonth) || 26,
        houseAllowance: parseFloat(form.houseAllowance) || 0,
        medicalAllowance: parseFloat(form.medicalAllowance) || 0,
        transportAllowance: parseFloat(form.transportAllowance) || 0,
        otherAllowances: parseFloat(form.otherAllowances) || 0,
        providentFund: parseFloat(form.providentFund) || 0,
        taxRate: parseFloat(form.taxRate) || 0,
        otherDeductions: parseFloat(form.otherDeductions) || 0,
        bonusPerDayPercent: parseFloat(form.bonusPerDayPercent) || 0,
      };

      await fetch("/api/salary-config", {
        method: editingConfig ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setEditingConfig(null);
      fetchData();
    } catch (error) {
      console.error("Failed to save config:", error);
    }
  }

  const basicSalary = parseFloat(form.basicSalary) || 0;
  const workingDays = parseInt(form.workingDaysPerMonth) || 26;
  const perDaySalary = workingDays > 0 ? Math.round(basicSalary / workingDays) : 0;

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading...</div>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Salary Configuration</h1>
        <button
          onClick={startAdd}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Settings size={16} />
          Configure Salary
        </button>
      </div>

      {(editingConfig || selectedEmployee !== "" || configs.length === 0) && (
        <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200 mb-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {editingConfig ? `Edit: ${editingConfig.employee.fullName}` : "New Salary Configuration"}
          </h2>

          {!editingConfig && (
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium text-slate-700">Select Employee</label>
              <select
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="">-- Select Employee --</option>
                {[...configs.map((c) => c.employee), ...employees].map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.employeeId} - {emp.fullName} ({emp.designation})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Basic Salary (Monthly) *</label>
              <input
                type="number"
                value={form.basicSalary}
                onChange={(e) => setForm({ ...form, basicSalary: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                placeholder="e.g. 30000"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Working Days/Month</label>
              <input
                type="number"
                value={form.workingDaysPerMonth}
                onChange={(e) => setForm({ ...form, workingDaysPerMonth: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
              <p className="text-xs text-blue-600 font-medium">Auto-calculated Per Day Salary</p>
              <p className="text-xl font-bold text-blue-700">Rs. {perDaySalary.toLocaleString()}</p>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Allowances</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">House Allowance</label>
                <input type="number" value={form.houseAllowance} onChange={(e) => setForm({ ...form, houseAllowance: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Medical Allowance</label>
                <input type="number" value={form.medicalAllowance} onChange={(e) => setForm({ ...form, medicalAllowance: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Transport Allowance</label>
                <input type="number" value={form.transportAllowance} onChange={(e) => setForm({ ...form, transportAllowance: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Other Allowances</label>
                <input type="number" value={form.otherAllowances} onChange={(e) => setForm({ ...form, otherAllowances: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Deductions & Bonus</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Provident Fund</label>
                <input type="number" value={form.providentFund} onChange={(e) => setForm({ ...form, providentFund: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Tax Rate (%)</label>
                <input type="number" step="0.1" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Other Deductions</label>
                <input type="number" value={form.otherDeductions} onChange={(e) => setForm({ ...form, otherDeductions: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
              </div>
              <div className="rounded-lg bg-green-50 border border-green-200 p-3">
                <label className="mb-1 block text-sm font-medium text-green-700">Bonus % (No Absence)</label>
                <input type="number" step="0.1" value={form.bonusPerDayPercent} onChange={(e) => setForm({ ...form, bonusPerDayPercent: e.target.value })} className="w-full rounded-lg border border-green-300 px-3 py-2 text-sm focus:border-green-500 focus:outline-none bg-white" />
                <p className="text-xs text-green-600 mt-1">Bonus if employee has 0 absent days in month</p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-3">
            <button
              onClick={() => { setEditingConfig(null); setSelectedEmployee(""); }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!selectedEmployee && !editingConfig}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={16} />
              Save Configuration
            </button>
          </div>
        </div>
      )}

      <div className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-4 py-3 text-left font-medium text-slate-600">Employee</th>
              <th className="px-4 py-3 text-left font-medium text-slate-600">Basic Salary</th>
              <th className="px-4 py-3 text-left font-medium text-slate-600">Per Day</th>
              <th className="px-4 py-3 text-left font-medium text-slate-600">Allowances</th>
              <th className="px-4 py-3 text-left font-medium text-slate-600">Deductions</th>
              <th className="px-4 py-3 text-left font-medium text-slate-600">Bonus %</th>
              <th className="px-4 py-3 text-left font-medium text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {configs.map((config) => {
              const totalAllow =
                config.houseAllowance + config.medicalAllowance + config.transportAllowance + config.otherAllowances;
              const totalDed = config.providentFund + config.otherDeductions;
              return (
                <tr key={config.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{config.employee.fullName}</p>
                    <p className="text-xs text-slate-400">{config.employee.employeeId}</p>
                  </td>
                  <td className="px-4 py-3">Rs. {config.basicSalary.toLocaleString()}</td>
                  <td className="px-4 py-3">Rs. {config.perDaySalary.toLocaleString()}</td>
                  <td className="px-4 py-3">Rs. {totalAllow.toLocaleString()}</td>
                  <td className="px-4 py-3">Rs. {totalDed.toLocaleString()}</td>
                  <td className="px-4 py-3">{config.bonusPerDayPercent}%</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => startEdit(config)}
                      className="rounded bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 hover:bg-amber-100"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              );
            })}
            {configs.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                  No salary configurations yet. Click &quot;Configure Salary&quot; to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
