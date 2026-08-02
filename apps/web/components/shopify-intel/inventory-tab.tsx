import React, { useState } from 'react';
import { Package, AlertTriangle, RefreshCw, CheckCircle } from 'lucide-react';

export interface IInventoryTabProps {
  alerts: any[];
  inventoryValue: number;
  lowStockCount: number;
}

export function InventoryTab({ alerts, inventoryValue, lowStockCount }: IInventoryTabProps) {
  const [reorderingId, setReorderingId] = useState<number | null>(null);
  const [reorderedIds, setReorderedIds] = useState<Record<number, string>>({});

  const handleReorder = async (alertItem: any) => {
    setReorderingId(alertItem.id);
    try {
      const res = await fetch('/api/shopify/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: alertItem.id,
          title: alertItem.title,
          currentStock: alertItem.available,
          reorderQuantity: 50
        })
      });
      const json = await res.json();
      if (json.success) {
        setReorderedIds((prev) => ({ ...prev, [alertItem.id]: json.draftOrderId }));
      } else {
        alert(json.error || 'Failed to create Draft Order in Shopify Admin API');
      }
    } catch (err) {
      alert('Network error while dispatching Draft Order to Shopify');
    } finally {
      setReorderingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="text-xs font-semibold text-slate-400 uppercase">Total Inventory Valuation</div>
          <div className="text-2xl font-black text-white font-mono">
            ${inventoryValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 font-medium">Calculated from product variant prices</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="text-xs font-semibold text-slate-400 uppercase">Low-Stock Warnings</div>
          <div className="text-2xl font-black text-amber-400 font-mono">{lowStockCount} items</div>
          <div className="text-[11px] text-amber-400 font-medium flex items-center space-x-1">
            <AlertTriangle className="w-3 h-3" />
            <span>Variants under 10 units in stock</span>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 font-bold text-sm text-white flex items-center justify-between">
          <span>Low Inventory Stockout Warnings & Restock Targets</span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-bold">
            ACTION REQUIRED
          </span>
        </div>
        <div className="p-4 space-y-3">
          {alerts.map((alertItem, idx) => {
            const isReordering = reorderingId === alertItem.id;
            const draftOrderId = reorderedIds[alertItem.id];

            return (
              <div
                key={idx}
                className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="text-xs font-bold text-white">{alertItem.title}</div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    Current Stock: <span className="text-amber-400 font-bold">{alertItem.available} units</span>
                    {draftOrderId && (
                      <span className="ml-2 text-emerald-400 font-semibold font-mono">
                        ✓ Draft Order #{draftOrderId} Created
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => handleReorder(alertItem)}
                  disabled={isReordering || !!draftOrderId}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                    draftOrderId
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 cursor-default'
                      : 'bg-brand-orange/20 text-brand-orange border-brand-orange/30 hover:bg-brand-orange hover:text-white'
                  }`}
                >
                  {isReordering ? 'Creating Draft Order...' : draftOrderId ? 'Draft Order Created' : 'Reorder Stock →'}
                </button>
              </div>
            );
          })}

          {alerts.length === 0 && (
            <div className="py-8 text-center text-slate-500 text-xs font-sans">
              All product variant stock levels are healthy. Zero inventory alerts triggered.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
