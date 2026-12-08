'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  IndianRupee,
  ShoppingCart,
  Package,
  Users,
  Truck,
  MessageSquareWarning,
  AlertTriangle,
} from 'lucide-react';
import { StaffShell } from '@/components/StaffShell';
import { formatINR } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

export default function StaffOverviewPage() {
  const { products, orders, customers, complaints, categories } = useStore();

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalSales = validOrders.reduce((s, o) => s + o.total, 0);
    const pendingDeliveries = orders.filter((o) =>
      ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery'].includes(o.status)
    ).length;
    const pendingComplaints = complaints.filter((c) =>
      ['Open', 'In Review'].includes(c.status)
    ).length;
    return {
      totalSales,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalCustomers: customers.length,
      pendingDeliveries,
      pendingComplaints,
    };
  }, [orders, products, customers, complaints]);

  const bestSellingProducts = useMemo(
    () => [...products].sort((a, b) => b.soldCount - a.soldCount).slice(0, 5),
    [products]
  );

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stockQuantity <= p.lowStockLimit).slice(0, 6),
    [products]
  );

  const categoryPerformance = useMemo(() => {
    return categories
      .map((cat) => {
        const catProds = products.filter((p) => p.category === cat.name);
        const unitsSold = catProds.reduce((s, p) => s + p.soldCount, 0);
        const estRevenue = catProds.reduce((s, p) => s + p.soldCount * p.sellingPrice, 0);
        return {
          name: cat.name,
          productCount: catProds.length,
          unitsSold,
          estRevenue,
        };
      })
      .sort((a, b) => b.estRevenue - a.estRevenue);
  }, [categories, products]);

  const maxCatRev = Math.max(1, ...categoryPerformance.map((c) => c.estRevenue));

  const orderStatusCounts = useMemo(() => {
    const stages = ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'] as const;
    return stages.map((stage) => ({
      stage,
      count: orders.filter((o) => o.status === stage).length,
    }));
  }, [orders]);

  return (
    <StaffShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Dashboard Overview</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Live operational KPIs computed directly from ShopEase catalog, orders, and support records
            </p>
          </div>
          <Link
            href="/staff/import-export"
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Export Reports
          </Link>
        </div>

        {/* 6 Real KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Sales', value: formatINR(stats.totalSales), icon: IndianRupee },
            { label: 'Total Orders', value: String(stats.totalOrders), icon: ShoppingCart },
            { label: 'Total Products', value: String(stats.totalProducts), icon: Package },
            { label: 'Total Customers', value: String(stats.totalCustomers), icon: Users },
            { label: 'Pending Deliveries', value: String(stats.pendingDeliveries), icon: Truck },
            { label: 'Open Complaints', value: String(stats.pendingComplaints), icon: MessageSquareWarning },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
              >
                <div className="flex items-center justify-between text-slate-500 text-xs">
                  <span>{kpi.label}</span>
                  <Icon className="w-4 h-4 text-blue-600" />
                </div>
                <p className="font-mono-num text-xl font-bold text-slate-900 dark:text-white">
                  {kpi.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Charts Row: Category Revenue & Order Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-bold">Category Performance (Revenue)</h2>
            <div className="space-y-3">
              {categoryPerformance.map((cat) => (
                <div key={cat.name} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">
                      {cat.name} ({cat.productCount} items · {cat.unitsSold} sold)
                    </span>
                    <span className="font-mono-num font-semibold">{formatINR(cat.estRevenue)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${Math.max(4, (cat.estRevenue / maxCatRev) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-bold">Order Pipeline Breakdown</h2>
            <div className="space-y-3">
              {orderStatusCounts.map((s) => (
                <div key={s.stage} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                  <span className="font-medium">{s.stage}</span>
                  <span className="font-mono-num font-bold text-sm">{s.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Best Sellers, Low Stock & Recent Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold">Best-Selling Products</h2>
              <Link href="/staff/products" className="text-xs text-blue-600 hover:underline">
                View all
              </Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {bestSellingProducts.map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{p.name}</p>
                    <p className="text-slate-500">{p.brand} · {p.category}</p>
                  </div>
                  <div className="text-right font-mono-num shrink-0">
                    <p className="font-bold">{p.soldCount} sold</p>
                    <p className="text-slate-500">{formatINR(p.sellingPrice)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Low-Stock & Out-of-Stock Alerts
              </h2>
              <Link href="/staff/inventory" className="text-xs text-blue-600 hover:underline">
                Restock
              </Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {lowStockProducts.length === 0 ? (
                <p className="text-slate-500 py-4">All products are above low-stock limits.</p>
              ) : (
                lowStockProducts.map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{p.name}</p>
                      <p className="text-slate-500">Limit: {p.lowStockLimit} units</p>
                    </div>
                    <span
                      className={`font-mono-num font-bold ${
                        p.stockQuantity === 0 ? 'text-rose-600' : 'text-amber-600'
                      }`}
                    >
                      {p.stockQuantity === 0 ? 'Out of stock' : `${p.stockQuantity} left`}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Recent Orders</h2>
            <Link href="/staff/orders" className="text-xs text-blue-600 hover:underline">
              Manage Orders
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order ID</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Tracking</th>
                  <th className="px-4 py-3 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono-num font-semibold">{o.id}</td>
                    <td className="px-4 py-3">{o.customerName}</td>
                    <td className="px-4 py-3 font-medium">{o.status}</td>
                    <td className="px-4 py-3 font-mono-num text-slate-500">{o.trackingNumber}</td>
                    <td className="px-4 py-3 text-right font-mono-num font-semibold">
                      {formatINR(o.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </StaffShell>
  );
}
