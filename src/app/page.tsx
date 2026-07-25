"use client";

import { useEffect, useState } from "react";
import { Users, Calculator, FileText, TrendingUp } from "lucide-react";
import Link from "next/link";

interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  totalPayrolls: number;
  latestPayroll: {
    month: number;
    year: number;
    totalNet: number;
    employeeCount: number;
  } | null;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    totalPayrolls: 0,
    latestPayroll: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      const [empRes, payrollRes] = await Promise.all([
        fetch("/api/employees"),
        fetch("/api/salary/generate"),
      ]);

      const employees = await empRes.json();
      const payrolls = await payrollRes.json();

      setStats({
        totalEmployees: employees.length,
        activeEmployees: employees.filter((e: { isActive: boolean }) => e.isActive).length,
        totalPayrolls: payrolls.length,
        latestPayroll: payrolls[0] || null,
      });
    } catch (error) {
      console.error("Failed to fetch dashboard:", error);
    } finally {
      setLoading(false);
    }
  }

  const months = [
    "", "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const statCards = [
    {
      title: "Total Employees",
      value: stats.totalEmployees,
      icon: Users,
      color: "bg-blue-500",
      href: "/employees",
    },
    {
      title: "Active Employees",
      value: stats.activeEmployees,
      icon: Users,
      color: "bg-green-500",
      href: "/employees",
    },
    {
      title: "Payrolls Generated",
      value: stats.totalPayrolls,
      icon: FileText,
      color: "bg-purple-500",
      href: "/payroll",
    },
    {
      title: "Latest Payroll",
      value: stats.latestPayroll
        ? `Rs. ${stats.latestPayroll.totalNet.toLocaleString()}`
        : "N/A",
      icon: TrendingUp,
      color: "bg-amber-500",
      href: "/payroll",
      subtitle: stats.latestPayroll
        ? `${months[stats.latestPayroll.month]} ${stats.latestPayroll.year}`
        : "",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-slate-500">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">
        HR Dashboard - Royal International School System
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className="rounded-xl bg-white p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-4">
                <div className={`rounded-lg ${card.color} p-3 text-white`}>
                  <Icon size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">{card.title}</p>
                  <p className="text-2xl font-bold text-slate-900">{card.value}</p>
                  {card.subtitle && (
                    <p className="text-xs text-slate-400">{card.subtitle}</p>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              href="/employees"
              className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors"
            >
              <Users size={18} className="text-blue-500" />
              <div>
                <p className="font-medium text-slate-900">Manage Employees</p>
                <p className="text-sm text-slate-500">Add, edit, or remove employee records</p>
              </div>
            </Link>
            <Link
              href="/salary-config"
              className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors"
            >
              <Calculator size={18} className="text-green-500" />
              <div>
                <p className="font-medium text-slate-900">Salary Configuration</p>
                <p className="text-sm text-slate-500">Set salary criteria for each employee</p>
              </div>
            </Link>
            <Link
              href="/salary/generate"
              className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors"
            >
              <FileText size={18} className="text-purple-500" />
              <div>
                <p className="font-medium text-slate-900">Generate Monthly Salary</p>
                <p className="text-sm text-slate-500">Auto-calculate and generate salary slips</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Salary Formula</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Per Day Salary</span>
              <span className="font-mono text-slate-700">Basic Salary / Working Days</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Gross Salary</span>
              <span className="font-mono text-slate-700">(Per Day × Working Days) + Allowances</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Leave Deduction</span>
              <span className="font-mono text-slate-700">Absent Days × Per Day Salary</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Bonus</span>
              <span className="font-mono text-slate-700">If 0 absent → Basic × Bonus %</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-semibold">Net Salary</span>
              <span className="font-mono text-slate-700 font-semibold">Gross + Bonus - Deductions</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
