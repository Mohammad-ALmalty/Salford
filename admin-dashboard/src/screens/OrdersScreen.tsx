import React from 'react';
import { Card } from '../components/common/UI';
import { Order } from '../types';

interface OrdersScreenProps {
  orders: Order[];
}

export const OrdersScreen: React.FC<OrdersScreenProps> = ({ orders }) => {
  const totalRevenue = orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + o.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="text-left">
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Orders & Revenue</h1>
          <p className="text-[#64748B]">Track all transactions and platform sales from your database.</p>
        </div>
        <div className="flex gap-4">
           <div className="px-6 py-3 bg-[#0F172A] text-white rounded-2xl shadow-sm text-left">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Revenue</div>
              <div className="text-xl font-bold tabular-nums">${totalRevenue.toLocaleString()}</div>
           </div>
           <Card className="px-6 py-3 border-[#E2E8F0] text-left">
              <div className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Total Orders</div>
              <div className="text-xl font-bold tabular-nums">{orders.length}</div>
           </Card>
        </div>
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Order Details</th>
              <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Amount</th>
              <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Method</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-[#F1F5F9]/30 transition-colors">
                <td className="px-6 py-4 text-left">
                  <div className="font-bold text-[#0F172A]">{order.courseName}</div>
                  <div className="text-sm text-[#64748B]">{[order.planName, `Purchased by ${order.userName}`].filter(Boolean).join(' · ')}</div>
                </td>
                <td className="px-6 py-4 text-[#64748B] text-sm tabular-nums text-left">{new Date(order.createdAt).toLocaleString()}</td>
                <td className="px-6 py-4 font-bold text-[#0F172A] tabular-nums text-left">
                  ${order.amount.toLocaleString()}
                </td>
                <td className="px-6 py-4 text-left">
                  <span className="text-xs font-bold px-2.5 py-1 bg-[#F1F5F9] rounded-lg text-[#475569]">
                    {order.paymentMethod || 'Credit Card'}
                  </span>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-[#64748B] italic">
                  No orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
};
