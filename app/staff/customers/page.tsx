'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { StaffShell } from '@/components/StaffShell';
import { formatINR } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

export default function StaffCustomersPage() {
  const { customers, orders, complaints } = useStore();
  const [search, setSearch] = useState('');
  const [selectedUid, setSelectedUid] = useState(customers[0]?.uid || '');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.mobile.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const activeCustomer = useMemo(
    () => customers.find((c) => c.uid === selectedUid) || filtered[0] || null,
    [customers, selectedUid, filtered]
  );

  const custOrders = useMemo(
    () => (activeCustomer ? orders.filter((o) => o.userId === activeCustomer.uid) : []),
    [orders, activeCustomer]
  );
  const custComplaints = useMemo(
    () => (activeCustomer ? complaints.filter((c) => c.userId === activeCustomer.uid) : []),
    [complaints, activeCustomer]
  );

  return (
    <StaffShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Customer Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect customer profiles, saved addresses, order history, and open support tickets
          </p>
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, email, or mobile..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3 text-right">Orders</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((c) => {
                  const cnt = orders.filter((o) => o.userId === c.uid).length;
                  return (
                    <tr
                      key={c.uid}
                      onClick={() => setSelectedUid(c.uid)}
                      className={`cursor-pointer ${
                        activeCustomer?.uid === c.uid
                          ? 'bg-blue-50/70 dark:bg-blue-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold">{c.fullName}</p>
                        <p className="text-slate-400">{c.email}</p>
                      </td>
                      <td className="px-4 py-3 font-mono-num">{c.mobile}</td>
                      <td className="px-4 py-3 text-right font-mono-num font-bold">{cnt}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            {activeCustomer ? (
              <>
                <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                  <h2 className="font-display text-lg font-bold">{activeCustomer.fullName}</h2>
                  <p className="text-xs text-slate-500">
                    {activeCustomer.email} · {activeCustomer.mobile}
                  </p>
                </div>
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-slate-600 dark:text-slate-300">Addresses</p>
                  {activeCustomer.addresses.length === 0 ? (
                    <p className="text-slate-400">No saved addresses</p>
                  ) : (
                    activeCustomer.addresses.map((a) => (
                      <p key={a.id} className="text-slate-500">
                        {a.label}: {a.line1}, {a.city} - {a.pincode}
                      </p>
                    ))
                  )}
                </div>
                <div className="text-xs space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <p className="font-semibold">Order History ({custOrders.length})</p>
                  {custOrders.map((o) => (
                    <div key={o.id} className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/60">
                      <span className="font-mono-num font-semibold">{o.id}</span>
                      <span>{o.status}</span>
                      <span className="font-mono-num font-bold">{formatINR(o.total)}</span>
                    </div>
                  ))}
                </div>
                <div className="text-xs space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <p className="font-semibold">Support Requests ({custComplaints.length})</p>
                  {custComplaints.length === 0 ? (
                    <p className="text-slate-400">No complaints logged</p>
                  ) : (
                    custComplaints.map((cmp) => (
                      <div key={cmp.id} className="p-2 rounded bg-slate-50 dark:bg-slate-800/60">
                        <span className="font-semibold">{cmp.subject}</span> · {cmp.status}
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500">Select a customer profile.</p>
            )}
          </div>
        </div>
      </div>
    </StaffShell>
  );
}
