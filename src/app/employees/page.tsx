"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";

interface Employee {
  id: string;
  employeeId: string;
  fullName: string;
  fatherName: string | null;
  cnic: string | null;
  designation: string;
  department: string;
  employmentType: string;
  gender: string | null;
  mobile: string | null;
  email: string | null;
  joiningDate: string | null;
  isActive: boolean;
  salaryConfig: {
    basicSalary: number;
    perDaySalary: number;
  } | null;
}

const emptyForm = {
  fullName: "",
  fatherName: "",
  cnic: "",
  designation: "Teacher",
  department: "Teaching Staff",
  employmentType: "permanent",
  gender: "Female",
  mobile: "",
  email: "",
  joiningDate: "",
  bankName: "",
  bankAccount: "",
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
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showDetail, setShowDetail] = useState<Employee | null>(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  async function fetchEmployees() {
    try {
      const res = await fetch(`/api/employees?search=${search}`);
      const data = await res.json();
      setEmployees(data);
    } catch (error) {
      console.error("Failed to fetch employees:", error);
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setShowModal(true);
  }

  function openEdit(emp: Employee) {
    setForm({
      fullName: emp.fullName,
      fatherName: emp.fatherName || "",
      cnic: emp.cnic || "",
      designation: emp.designation,
      department: emp.department,
      employmentType: emp.employmentType,
      gender: emp.gender || "",
      mobile: emp.mobile || "",
      email: emp.email || "",
      joiningDate: emp.joiningDate ? emp.joiningDate.split("T")[0] : "",
      bankName: "",
      bankAccount: "",
      basicSalary: emp.salaryConfig?.basicSalary?.toString() || "",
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
    setEditingId(emp.id);
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        basicSalary: form.basicSalary ? parseFloat(form.basicSalary) : undefined,
        workingDaysPerMonth: parseInt(form.workingDaysPerMonth),
        houseAllowance: parseFloat(form.houseAllowance),
        medicalAllowance: parseFloat(form.medicalAllowance),
        transportAllowance: parseFloat(form.transportAllowance),
        otherAllowances: parseFloat(form.otherAllowances),
        providentFund: parseFloat(form.providentFund),
        taxRate: parseFloat(form.taxRate),
        otherDeductions: parseFloat(form.otherDeductions),
        bonusPerDayPercent: parseFloat(form.bonusPerDayPercent),
      };

      if (editingId) {
        await fetch(`/api/employees/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch("/api/employees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      setShowModal(false);
      fetchEmployees();
    } catch (error) {
      console.error("Failed to save employee:", error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this employee?")) return;
    try {
      await fetch(`/api/employees/${id}`, { method: "DELETE" });
      fetchEmployees();
    } catch (error) {
      console.error("Failed to delete employee:", error);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Employees</h1>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={16} />
          Add Employee
        </button>
      </div>

      <div className="mb-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, ID, or CNIC..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchEmployees()}
            className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading...</div>
      ) : (
        <div className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-3 text-left font-medium text-slate-600">ID</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Name</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Designation</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Department</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Mobile</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Salary</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Status</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{emp.employeeId}</td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-slate-900">{emp.fullName}</p>
                      {emp.fatherName && (
                        <p className="text-xs text-slate-400">S/O {emp.fatherName}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{emp.designation}</td>
                  <td className="px-4 py-3 text-slate-600">{emp.department}</td>
                  <td className="px-4 py-3 text-slate-600">{emp.mobile || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {emp.salaryConfig
                      ? `Rs. ${emp.salaryConfig.basicSalary.toLocaleString()}`
                      : "Not set"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        emp.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {emp.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setShowDetail(emp)}
                        className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-blue-600"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        onClick={() => openEdit(emp)}
                        className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-amber-600"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(emp.id)}
                        className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                    No employees found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              {editingId ? "Edit Employee" : "Add Employee"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Father Name</label>
                  <input
                    type="text"
                    value={form.fatherName}
                    onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">CNIC</label>
                  <input
                    type="text"
                    value={form.cnic}
                    onChange={(e) => setForm({ ...form, cnic: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Designation *</label>
                  <select
                    required
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option>Group Head</option>
                    <option>VP</option>
                    <option>Manager</option>
                    <option>Coordinator</option>
                    <option>Teacher</option>
                    <option>Accountant</option>
                    <option>Admin</option>
                    <option>Staff</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Department</label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option>Teaching Staff</option>
                    <option>Admin Staff</option>
                    <option>Account Staff</option>
                    <option>Management</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option>Female</option>
                    <option>Male</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Mobile</label>
                  <input
                    type="text"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Joining Date</label>
                  <input
                    type="date"
                    value={form.joiningDate}
                    onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Employment Type</label>
                  <select
                    value={form.employmentType}
                    onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option>permanent</option>
                    <option>contract</option>
                    <option>daily wager</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h3 className="mb-3 text-sm font-semibold text-slate-900">Salary Configuration</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Basic Salary (Monthly)</label>
                    <input
                      type="number"
                      value={form.basicSalary}
                      onChange={(e) => setForm({ ...form, basicSalary: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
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
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">House Allowance</label>
                    <input
                      type="number"
                      value={form.houseAllowance}
                      onChange={(e) => setForm({ ...form, houseAllowance: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Medical Allowance</label>
                    <input
                      type="number"
                      value={form.medicalAllowance}
                      onChange={(e) => setForm({ ...form, medicalAllowance: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Transport Allowance</label>
                    <input
                      type="number"
                      value={form.transportAllowance}
                      onChange={(e) => setForm({ ...form, transportAllowance: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Provident Fund</label>
                    <input
                      type="number"
                      value={form.providentFund}
                      onChange={(e) => setForm({ ...form, providentFund: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Tax Rate (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={form.taxRate}
                      onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Bonus % (No Absence)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={form.bonusPerDayPercent}
                      onChange={(e) => setForm({ ...form, bonusPerDayPercent: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  {editingId ? "Update" : "Add"} Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Employee Details</h2>
              <button onClick={() => setShowDetail(null)} className="text-slate-400 hover:text-slate-600">&times;</button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Employee ID</span><span className="font-mono">{showDetail.employeeId}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Name</span><span className="font-medium">{showDetail.fullName}</span></div>
              {showDetail.fatherName && <div className="flex justify-between"><span className="text-slate-500">Father Name</span><span>{showDetail.fatherName}</span></div>}
              {showDetail.cnic && <div className="flex justify-between"><span className="text-slate-500">CNIC</span><span className="font-mono">{showDetail.cnic}</span></div>}
              <div className="flex justify-between"><span className="text-slate-500">Designation</span><span>{showDetail.designation}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Department</span><span>{showDetail.department}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Gender</span><span>{showDetail.gender || "-"}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Mobile</span><span>{showDetail.mobile || "-"}</span></div>
              {showDetail.salaryConfig && (
                <>
                  <div className="border-t border-slate-100 pt-3 mt-3">
                    <p className="font-semibold text-slate-900 mb-2">Salary Details</p>
                  </div>
                  <div className="flex justify-between"><span className="text-slate-500">Basic Salary</span><span>Rs. {showDetail.salaryConfig.basicSalary.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Per Day Salary</span><span>Rs. {showDetail.salaryConfig.perDaySalary.toLocaleString()}</span></div>
                </>
              )}
            </div>
            <div className="mt-4 flex justify-end">
              <button onClick={() => setShowDetail(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
