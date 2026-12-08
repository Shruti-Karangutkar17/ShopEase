'use client';

import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { StaffShell } from '@/components/StaffShell';
import { useStore } from '@/context/StoreContext';
import type { StaffMember } from '@/types/shopease';

const ROLES: StaffMember['role'][] = [
  'Admin',
  'Product Manager',
  'Order Manager',
  'Support Staff',
  'Delivery Staff',
];

export default function StaffTeamPage() {
  const { staff, user, createStaffAccount, toggleStaffActive } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('Staff@12345');
  const [role, setRole] = useState<StaffMember['role']>('Product Manager');
  const [department, setDepartment] = useState('Merchandising');
  const [error, setError] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await createStaffAccount({ name, email, password, role, department });
    if (!res.ok) {
      setError(res.error || 'Unable to create account.');
      return;
    }
    setName('');
    setEmail('');
  };

  return (
    <StaffShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl font-bold">Staff & Role-Based Access Control</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Only Admin accounts can provision staff credentials, assign operational roles, and activate or deactivate access
          </p>
        </div>

        {user?.role === 'Admin' && (
          <form
            onSubmit={handleCreate}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 text-xs"
          >
            <h2 className="font-display text-base font-bold flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-blue-600" />
              Create Staff Account
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                type="email"
                required
                placeholder="Staff Email *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                type="text"
                required
                placeholder="Initial Password *"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffMember['role'])}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
              >
                Create Staff
              </button>
            </div>
            {error && <p className="text-rose-600 font-medium">{error}</p>}
          </form>
        )}

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500">
              <tr>
                <th className="px-4 py-3">Staff Member</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {staff.map((m) => (
                <tr key={m.uid}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{m.name}</p>
                    <p className="text-slate-400">{m.email}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold">{m.role}</td>
                  <td className="px-4 py-3 text-slate-500">{m.department || 'Operations'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        m.active
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : 'text-rose-600 font-semibold'
                      }
                    >
                      {m.active ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {user?.role === 'Admin' && m.email !== 'staff@shopease.demo' && (
                      <button
                        type="button"
                        onClick={() => void toggleStaffActive(m)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        {m.active ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </StaffShell>
  );
}
