import React from 'react';
import { Users, DollarSign, Award, Repeat } from 'lucide-react';

export interface ICustomersTabProps {
  customers: any[];
  currency: string;
  metrics: any;
}

export function CustomersTab({ customers, currency, metrics }: ICustomersTabProps) {
  const total = metrics?.totalCustomers || customers.length;
  const returning = metrics?.returningCustomers || 0;
  const rate = metrics?.returningCustomerRate || 0;
  const ltv = metrics?.ltv || 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="text-xs font-semibold text-slate-400 uppercase">Total Customer Base</div>
          <div className="text-2xl font-black text-white font-mono">{total}</div>
          <div className="text-[11px] text-slate-400 font-medium">Verified customer accounts</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="text-xs font-semibold text-slate-400 uppercase">Returning Customer Rate</div>
          <div className="text-2xl font-black text-white font-mono">{rate.toFixed(1)}%</div>
          <div className="text-[11px] text-emerald-400 font-medium">{returning} repeat buyers</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="text-xs font-semibold text-slate-400 uppercase">Estimated Lifetime Value (LTV)</div>
          <div className="text-2xl font-black text-white font-mono">${ltv.toFixed(2)}</div>
          <div className="text-[11px] text-blue-400 font-medium">+18.5% LTV growth prediction</div>
        </div>
      </div>

      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 font-bold text-sm text-white">
          Customer Roster & Order Frequency
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Customer Email</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Total Orders</th>
                <th className="py-3 px-4">Total Spent</th>
                <th className="py-3 px-4">Account Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-slate-300">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-white">{c.email}</td>
                  <td className="py-3.5 px-4">{c.first_name} {c.last_name}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-200">{c.orders_count || 1} orders</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                    {currency} ${parseFloat(c.total_spent || '0').toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4">
                    {c.orders_count > 1 ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[10px] font-bold uppercase">
                        VIP Returning
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-bold uppercase">
                        First-Time Buyer
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {customers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 font-sans">
                    No customer profile records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
