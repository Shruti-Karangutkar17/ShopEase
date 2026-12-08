'use client';

import React, { useState } from 'react';
import { StaffShell } from '@/components/StaffShell';
import { SafeImage } from '@/components/SafeImage';
import { useStore } from '@/context/StoreContext';
import type { Complaint, ReturnRequest } from '@/types/shopease';

export default function StaffSupportPage() {
  const { returns, complaints, staff, updateReturnStatus, updateComplaintStatus } = useStore();
  const [tab, setTab] = useState<'returns' | 'complaints'>('returns');
  const [editingRet, setEditingRet] = useState<ReturnRequest | null>(null);
  const [editingCmp, setEditingCmp] = useState<Complaint | null>(null);

  const supportAgents = staff.filter((s) => s.active);

  return (
    <StaffShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Returns & Support Management</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Approve or reject return/replacement requests and resolve customer support tickets
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setTab('returns')}
              className={`px-3.5 py-1.5 rounded-md font-semibold ${
                tab === 'returns'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Returns & Replacements ({returns.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('complaints')}
              className={`px-3.5 py-1.5 rounded-md font-semibold ${
                tab === 'complaints'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Complaints ({complaints.length})
            </button>
          </div>
        </div>

        {tab === 'returns' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              {returns.map((ret) => (
                <div
                  key={ret.id}
                  onClick={() => setEditingRet({ ...ret })}
                  className={`p-4 rounded-xl border cursor-pointer transition-colors ${
                    editingRet?.id === ret.id
                      ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/20'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-mono-num font-bold">
                      {ret.id} · {ret.type}
                    </span>
                    <span className="font-semibold">{ret.status}</span>
                  </div>
                  <p className="text-sm font-semibold">{ret.productName}</p>
                  <p className="text-xs text-slate-500">
                    {ret.customerName} · Order {ret.orderId} · {ret.reason}
                  </p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              {editingRet ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await updateReturnStatus({
                      ...editingRet,
                      updatedAt: new Date().toISOString(),
                    });
                    setEditingRet(null);
                  }}
                  className="space-y-3 text-xs"
                >
                  <h2 className="font-display text-base font-bold">
                    Manage {editingRet.id} ({editingRet.type})
                  </h2>
                  <div>
                    <label className="font-semibold block mb-1">Status</label>
                    <select
                      value={editingRet.status}
                      onChange={(e) =>
                        setEditingRet({
                          ...editingRet,
                          status: e.target.value as ReturnRequest['status'],
                        })
                      }
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      {['Pending', 'Approved', 'Pickup Scheduled', 'Completed', 'Rejected'].map(
                        (s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Assign Support Staff</label>
                    <select
                      value={editingRet.assignedTo || ''}
                      onChange={(e) =>
                        setEditingRet({ ...editingRet, assignedTo: e.target.value })
                      }
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      <option value="">Unassigned</option>
                      {supportAgents.map((a) => (
                        <option key={a.uid} value={a.name}>
                          {a.name} ({a.role})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Refund / Replacement Progress</label>
                    <input
                      type="text"
                      value={editingRet.refundStatus || ''}
                      onChange={(e) =>
                        setEditingRet({ ...editingRet, refundStatus: e.target.value })
                      }
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Response to Customer</label>
                    <textarea
                      rows={3}
                      value={editingRet.staffResponse || ''}
                      onChange={(e) =>
                        setEditingRet({ ...editingRet, staffResponse: e.target.value })
                      }
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full h-10 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700"
                  >
                    Update Request
                  </button>
                </form>
              ) : (
                <p className="text-xs text-slate-500">Select a return request to update.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              {complaints.map((cmp) => (
                <div
                  key={cmp.id}
                  onClick={() => setEditingCmp({ ...cmp })}
                  className={`p-4 rounded-xl border cursor-pointer transition-colors ${
                    editingCmp?.id === cmp.id
                      ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/20'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-mono-num font-bold">{cmp.id}</span>
                    <span className="font-semibold">{cmp.status}</span>
                  </div>
                  <p className="text-sm font-semibold">{cmp.subject}</p>
                  <p className="text-xs text-slate-500">
                    {cmp.customerName} · {cmp.description}
                  </p>
                  {cmp.attachments.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {cmp.attachments.map((img, i) => (
                        <div key={i} className="w-12 h-10 rounded overflow-hidden border">
                          <SafeImage src={img} alt="Attachment" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              {editingCmp ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await updateComplaintStatus({
                      ...editingCmp,
                      updatedAt: new Date().toISOString(),
                    });
                    setEditingCmp(null);
                  }}
                  className="space-y-3 text-xs"
                >
                  <h2 className="font-display text-base font-bold">Manage {editingCmp.id}</h2>
                  <div>
                    <label className="font-semibold block mb-1">Status</label>
                    <select
                      value={editingCmp.status}
                      onChange={(e) =>
                        setEditingCmp({
                          ...editingCmp,
                          status: e.target.value as Complaint['status'],
                        })
                      }
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      {['Open', 'In Review', 'Resolved', 'Rejected'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Assigned Support Staff</label>
                    <select
                      value={editingCmp.assignedTo || ''}
                      onChange={(e) =>
                        setEditingCmp({ ...editingCmp, assignedTo: e.target.value })
                      }
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      <option value="">Unassigned</option>
                      {supportAgents.map((a) => (
                        <option key={a.uid} value={a.name}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Customer Response</label>
                    <textarea
                      rows={3}
                      value={editingCmp.staffResponse || ''}
                      onChange={(e) =>
                        setEditingCmp({ ...editingCmp, staffResponse: e.target.value })
                      }
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Internal Staff Notes</label>
                    <textarea
                      rows={2}
                      value={editingCmp.internalNotes || ''}
                      onChange={(e) =>
                        setEditingCmp({ ...editingCmp, internalNotes: e.target.value })
                      }
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full h-10 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700"
                  >
                    Save Ticket Update
                  </button>
                </form>
              ) : (
                <p className="text-xs text-slate-500">Select a complaint to manage.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </StaffShell>
  );
}
