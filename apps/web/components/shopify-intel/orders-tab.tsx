import React, { useState } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

export interface IOrdersTabProps {
  orders: any[];
  currency: string;
  pagination?: {
    limit: number;
    cursor?: string;
    nextCursor?: string;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  onFetchPage?: (cursor?: string, status?: string) => Promise<void>;
}

export function OrdersTab({ orders, currency, pagination, onFetchPage }: IOrdersTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fetching, setFetching] = useState(false);

  const filteredOrders = orders.filter((o) => {
    const nameMatch = o.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const emailMatch = o.customer?.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSearch = nameMatch || emailMatch;
    const matchesStatus =
      statusFilter === 'all' ? true : o.financial_status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (newStatus: string) => {
    setStatusFilter(newStatus);
    if (onFetchPage) {
      setFetching(true);
      try {
        await onFetchPage(undefined, newStatus);
      } finally {
        setFetching(false);
      }
    }
  };

  const handleNextPage = async () => {
    if (!pagination?.nextCursor || !onFetchPage) return;
    setFetching(true);
    try {
      await onFetchPage(pagination.nextCursor, statusFilter);
    } finally {
      setFetching(false);
    }
  };

  const handlePrevPage = async () => {
    if (!onFetchPage) return;
    setFetching(true);
    try {
      await onFetchPage(undefined, statusFilter);
    } finally {
      setFetching(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order # or customer email..."
            className="w-full pl-9 pr-4 py-2 bg-[#121216] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-orange"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value)}
            disabled={fetching}
            className="px-3 py-2 bg-[#121216] border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-brand-orange"
          >
            <option value="all">All Financial Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Financial Status</th>
                <th className="py-3 px-4">Fulfillment</th>
                <th className="py-3 px-4">Created Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-slate-300">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-white/5 transition-colors font-mono">
                  <td className="py-3.5 px-4 font-bold text-white">{o.name}</td>
                  <td className="py-3.5 px-4 font-sans text-slate-200">
                    {o.customer?.email || o.customer?.first_name || 'Guest Checkout'}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-white">
                    {currency} ${parseFloat(o.total_price || '0').toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        o.financial_status === 'paid'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {o.financial_status || 'paid'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold uppercase">
                      {o.fulfillment_status || 'unfulfilled'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                    {new Date(o.created_at || Date.now()).toLocaleDateString()}
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 font-sans">
                    No orders match the current filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Cursor Pagination Controls Footer */}
        <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 bg-white/5 font-mono">
          <div>
            Showing <span className="text-white font-bold">{filteredOrders.length}</span> orders
            {pagination?.cursor && <span className="ml-2 text-brand-orange text-[10px]">(Cursor Active)</span>}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrevPage}
              disabled={fetching || !pagination?.hasPreviousPage}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed flex items-center space-x-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>

            <button
              onClick={handleNextPage}
              disabled={fetching || !pagination?.hasNextPage}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed flex items-center space-x-1"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
