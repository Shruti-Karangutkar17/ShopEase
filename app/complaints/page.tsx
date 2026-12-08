'use client';

import React, { useMemo, useState } from 'react';
import { MessageSquareWarning, Upload } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { SafeImage } from '@/components/SafeImage';
import { useStore } from '@/context/StoreContext';
import { uploadImageToFirebaseStorage } from '@/lib/firestore-sync';

export default function ComplaintsPage() {
  const { complaints, orders, user, submitComplaint } = useStore();
  const [orderId, setOrderId] = useState(orders[0]?.id || '');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const myComplaints = useMemo(() => {
    if (!user) return complaints;
    const mine = complaints.filter((c) => c.userId === user.uid);
    return mine.length > 0 ? mine : complaints;
  }, [complaints, user]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToFirebaseStorage('complaints', user?.uid || 'guest', file);
      if (url) setAttachments((prev) => [...prev, url]);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    setSubmitting(true);
    await submitComplaint({
      orderId,
      subject: subject.trim(),
      description: description.trim(),
      attachments,
    });
    setSubject('');
    setDescription('');
    setAttachments([]);
    setSubmitting(false);
  };

  return (
    <CustomerShell>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Complaints and Support</h1>
          <p className="text-xs text-slate-500 mt-1">
            Raise support tickets with image attachments and view staff resolutions
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <MessageSquareWarning className="w-5 h-5 text-blue-600" />
              Submit Complaint / Ticket
            </h2>

            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-slate-600 dark:text-slate-300">
                Related Order (Optional)
              </label>
              <select
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option value="">General Inquiry</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id} ({o.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-slate-600 dark:text-slate-300">Subject *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of the issue"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-slate-600 dark:text-slate-300">
                Description *
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide details so our support team can resolve this quickly..."
                className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-semibold text-slate-600 dark:text-slate-300 block">
                Image Attachment (Firebase Storage)
              </label>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                <Upload className="w-4 h-4 text-blue-600" />
                <span>{uploading ? 'Uploading...' : 'Attach Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              {attachments.length > 0 && (
                <div className="flex gap-2 pt-1">
                  {attachments.map((src, i) => (
                    <div key={i} className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200">
                      <SafeImage src={src} alt={`Attachment ${i + 1}`} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              {submitting ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-lg font-bold">
              Support Tickets ({myComplaints.length})
            </h2>
            {myComplaints.map((cmp) => (
              <div
                key={cmp.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-num font-bold text-sm">{cmp.id}</span>
                  <span
                    className={`font-semibold ${
                      cmp.status === 'Resolved'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : cmp.status === 'Rejected'
                        ? 'text-rose-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {cmp.status}
                  </span>
                </div>
                <p className="font-semibold text-sm">{cmp.subject}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{cmp.description}</p>
                {cmp.attachments.length > 0 && (
                  <div className="flex gap-2 pt-1">
                    {cmp.attachments.map((img, idx) => (
                      <div key={idx} className="w-16 h-14 rounded-lg overflow-hidden border border-slate-200">
                        <SafeImage src={img} alt="Complaint attachment" />
                      </div>
                    ))}
                  </div>
                )}
                {cmp.staffResponse && (
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 text-xs">
                    <span className="font-semibold">Support Response:</span> {cmp.staffResponse}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </CustomerShell>
  );
}
