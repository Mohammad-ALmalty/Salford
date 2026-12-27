import React from 'react';
import { Card } from '../components/common/UI';
import { Stats } from '../types';

const money = (value: number) => `$${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

export const OverviewScreen: React.FC<{ stats: Stats | null }> = ({ stats: data }) => {
  if (!data) return <p className="text-[#64748B]">Loading statistics…</p>;

  const stats = [
    { label: 'Total Users', value: data.totalStudents.toLocaleString(), note: `${data.newStudents} this month` },
    { label: 'Total Revenue', value: money(data.totalRevenue), note: 'Completed orders' },
    { label: 'Active Courses', value: data.totalCourses, note: `${data.unpublishedCourses} unpublished` },
    { label: 'Total Orders', value: data.totalOrders.toLocaleString(), note: 'All time' },
  ];
  const months = data.monthlyRevenue;
  const maxVal = Math.max(...months.map(m => m.revenue), 1);

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Dashboard Overview </h1>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="p-6">
            <p className="text-sm font-semibold text-[#64748B] mb-2 uppercase tracking-tight">{stat.label}</p>
            <div className="flex items-end justify-between">
              <div>
                <h3 className="text-3xl font-bold text-[#0F172A]">{stat.value}</h3>
              </div>
              <span className="text-xs font-bold px-2 py-1 rounded text-[#64748B] bg-slate-50">{stat.note}</span>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">Revenue Performance</h2>
            <p className="text-sm text-[#64748B]">Completed orders over the last 6 months</p>
          </div>
        </div>
        <div className="h-64 flex items-end gap-6 border-b border-[#E2E8F0]">
          {months.map(month => (
            <div key={month.label} className="flex-1 h-full flex flex-col items-center justify-end gap-2" title={`${month.label}: ${money(month.revenue)}`}>
              <span className="text-xs font-semibold text-[#475569] tabular-nums">{money(month.revenue)}</span>
              <div className="w-full max-w-12 bg-[#3B82F6] rounded-t" style={{ height: `${(month.revenue / maxVal) * 82}%` }} />
            </div>
          ))}
        </div>
        <div className="flex gap-6 pt-2">
          {months.map(month => (
            <span key={month.label} className="flex-1 text-center text-xs font-semibold text-[#64748B]">{month.label}</span>
          ))}
        </div>
      </Card>
    </div>
  );
};
