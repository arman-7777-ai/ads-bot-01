import React from 'react';
import { Package, AlertTriangle, Sparkles, Tag } from 'lucide-react';

export interface IProductsTabProps {
  products: any[];
  currency: string;
}

export function ProductsTab({ products, currency }: IProductsTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Products Performance Matrix</h3>
          <p className="text-xs text-slate-400">Live catalog metrics and variant stock levels</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Product Title</th>
                <th className="py-3 px-4">Vendor</th>
                <th className="py-3 px-4">Variants</th>
                <th className="py-3 px-4">Available Stock</th>
                <th className="py-3 px-4">Stock Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-slate-300">
              {products.map((p) => {
                const totalStock = (p.variants || []).reduce((acc: number, v: any) => acc + (v.inventory_quantity || 0), 0);
                const isLow = totalStock < 10;

                return (
                  <tr key={p.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white">{p.title}</td>
                    <td className="py-3.5 px-4 text-slate-400">{p.vendor || 'Default Vendor'}</td>
                    <td className="py-3.5 px-4 font-mono">{p.variants?.length || 1} variants</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-white">{totalStock} units</td>
                    <td className="py-3.5 px-4">
                      {isLow ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold uppercase flex items-center space-x-1 w-fit">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          <span>Low Stock Alert</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase w-fit">
                          In Stock
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 font-sans">
                    No product catalog data returned from Shopify Admin API.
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
