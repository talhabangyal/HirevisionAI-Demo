'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { apiFetch } from '@/components/common/apiFetch';
import { CompanySubscriptionSkeleton } from '@/components/common/Skeletons';
import { useCompanySession } from '@/components/company/CompanySessionContext';
import InvoiceModal, { downloadInvoicePdf } from '@/components/company/InvoiceModal';

export default function SubscriptionView() {
  const { user } = useCompanySession();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [subscription, setSubscription] = useState(null);
  const [company, setCompany] = useState(null);
  const [activeSeats, setActiveSeats] = useState(0);
  const [activeCandidates, setActiveCandidates] = useState(0);
  const [candidateFairUsageLimit, setCandidateFairUsageLimit] = useState(1000);
  const [invoices, setInvoices] = useState([]);
  const [showAddCreditsModal, setShowAddCreditsModal] = useState(false);
  const [selectedPack, setSelectedPack] = useState('pack-5k');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [payingInvoiceId, setPayingInvoiceId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const creditPacks = [
    { id: 'pack-1k', interviews: 1000, priceCents: 13900000, priceLabel: 'PKR 139,000', popular: false },
    { id: 'pack-5k', interviews: 5000, priceCents: 55900000, priceLabel: 'PKR 559,000', popular: true },
    { id: 'pack-10k', interviews: 10000, priceCents: 97900000, priceLabel: 'PKR 979,000', popular: false },
  ];

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadSubscription = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await apiFetch('/api/company/subscription');
    if (res.aborted) return;
    if (!res.ok) {
      setError(res.error || 'Failed to load subscription details.');
    } else {
      setSubscription(res.data?.subscription || null);
      setCompany(res.data?.company || null);
      setActiveSeats(res.data?.activeSeats || 0);
      setActiveCandidates(res.data?.activeCandidates || 0);
      setCandidateFairUsageLimit(res.data?.candidateFairUsageLimit || 1000);
      setInvoices(res.data?.invoices || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const res = await apiFetch('/api/company/subscription');
      if (cancelled || res.aborted) return;
      if (!res.ok) {
        setError(res.error || 'Failed to load subscription details.');
      } else {
        setSubscription(res.data?.subscription || null);
        setCompany(res.data?.company || null);
        setActiveSeats(res.data?.activeSeats || 0);
        setActiveCandidates(res.data?.activeCandidates || 0);
        setCandidateFairUsageLimit(res.data?.candidateFairUsageLimit || 1000);
        setInvoices(res.data?.invoices || []);
      }
      setLoading(false);
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePurchasePack = async () => {
    const pack = creditPacks.find((p) => p.id === selectedPack);
    if (!pack) return;
    const res = await apiFetch('/api/company/subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        interviewsToAdd: pack.interviews,
        amountCents: pack.priceCents,
        description: `+${pack.interviews.toLocaleString()} AI Interview Credits`,
      }),
    });
    if (!res.ok) {
      setError(res.error || 'Unable to generate credit pack invoice.');
      return;
    }
    if (res.data?.invoice) {
      setInvoices((prev) => [res.data.invoice, ...prev]);
      setSelectedInvoice(res.data.invoice);
    }
    setShowAddCreditsModal(false);
    setActiveTab('invoices');
    showToast('Unpaid invoice generated. Complete payment to activate your AI credits.');
  };

  const handlePayInvoice = async (invoiceId) => {
    if (!invoiceId) return;
    setPayingInvoiceId(invoiceId);
    const res = await apiFetch('/api/company/subscription', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoiceId }),
    });
    setPayingInvoiceId(null);
    if (!res.ok) {
      setError(res.error || 'Unable to process invoice payment.');
      return;
    }
    if (res.data?.subscription) {
      setSubscription(res.data.subscription);
    }
    if (res.data?.invoice) {
      setInvoices((prev) =>
        prev.map((inv) => (inv.id === res.data.invoice.id ? res.data.invoice : inv))
      );
      setSelectedInvoice((prev) =>
        prev?.id === res.data.invoice.id ? res.data.invoice : prev
      );
    }
    showToast('Payment complete! Invoice marked PAID and AI interview credits added.');
  };

  const maxInterviews = subscription?.maxInterviews || 0;
  const usedInterviews = subscription?.usedInterviews || 0;
  const maxSeats = subscription?.maxSeats || 0;
  const seatPct = maxSeats > 0 ? Math.round((activeSeats / maxSeats) * 100) : 0;
  const interviewPct = maxInterviews > 0 ? Math.round((usedInterviews / maxInterviews) * 100) : 0;
  const candidatePct =
    candidateFairUsageLimit > 0
      ? Math.round((activeCandidates / candidateFairUsageLimit) * 100)
      : 0;

  return (
    <div className="w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl bg-slate-900 text-white shadow-2xl flex items-center gap-3">
          <Icon icon="solar:check-circle-bold" className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1646E5] text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>Enterprise Subscription & Licensing</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Subscription & Licensing
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Live seat allocation synced from Company Reviewers and interview usage tracked in PostgreSQL.
          </p>
        </div>

        {subscription && (
          <button
            onClick={() => setShowAddCreditsModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold flex items-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <Icon icon="solar:bolt-bold" className="w-4 h-4 text-[#FF5412]" />
            <span>Add Interview Credits</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between gap-2">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadSubscription}
            className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <CompanySubscriptionSkeleton />
      ) : !subscription ? (
        <div className="p-10 rounded-3xl bg-white border border-slate-200 text-center space-y-3">
          <p className="text-sm font-bold text-slate-800">No active subscription found for this account.</p>
          <p className="text-xs text-slate-500">
            Register a Company account via the login portal to automatically provision a subscription record.
          </p>
        </div>
      ) : (
        <>
          {/* Contract Banner */}
          <div className="rounded-3xl bg-gradient-to-br from-[#1646E5] via-[#1238BE] to-[#0A2279] text-white p-6 sm:p-10 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
                {subscription.tierBadge}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                {subscription.status}
              </span>
            </div>
            <h2 className="text-3xl font-black">{subscription.planName}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-white/15 text-xs">
              <div>
                <p className="text-blue-200/70 uppercase text-[10px] font-bold">Organization</p>
                <p className="font-bold text-sm mt-0.5">{company?.name || '—'}</p>
              </div>
              <div>
                <p className="text-blue-200/70 uppercase text-[10px] font-bold">Contract ID</p>
                <p className="font-mono font-bold text-sm mt-0.5">{subscription.contractId}</p>
              </div>
              <div>
                <p className="text-blue-200/70 uppercase text-[10px] font-bold">Billing Cycle</p>
                <p className="font-bold text-sm mt-0.5">{subscription.billingCycle}</p>
              </div>
              <div>
                <p className="text-blue-200/70 uppercase text-[10px] font-bold">Renewal Date</p>
                <p className="font-bold text-sm mt-0.5">
                  {new Date(subscription.renewalDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-5 py-3 text-xs font-bold border-b-2 cursor-pointer ${
                activeTab === 'overview'
                  ? 'border-[#1646E5] text-[#1646E5]'
                  : 'border-transparent text-slate-500'
              }`}
            >
              Quotas & Products
            </button>
            <button
              onClick={() => setActiveTab('invoices')}
              className={`px-5 py-3 text-xs font-bold border-b-2 cursor-pointer ${
                activeTab === 'invoices'
                  ? 'border-[#1646E5] text-[#1646E5]'
                  : 'border-transparent text-slate-500'
              }`}
            >
              Invoices ({invoices.length})
            </button>
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-600">AI Interviews Used</span>
                    <span className="font-bold text-[#1646E5]">{interviewPct}%</span>
                  </div>
                  <p className="text-2xl font-black text-slate-900">
                    {usedInterviews.toLocaleString()}{' '}
                    <span className="text-xs font-medium text-slate-400">
                      / {maxInterviews.toLocaleString()}
                    </span>
                  </p>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1646E5]"
                      style={{ width: `${Math.min(100, interviewPct)}%` }}
                    />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-600">Candidate Pool Quota</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Unlimited
                    </span>
                  </div>
                  <p className="text-2xl font-black text-slate-900">
                    {activeCandidates.toLocaleString()}{' '}
                    <span className="text-xs font-medium text-slate-400">/ Unlimited</span>
                  </p>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500"
                      style={{ width: `${Math.min(100, candidatePct)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">
                      Fair Usage Policy: {candidateFairUsageLimit.toLocaleString()} active
                    </span>
                    <Link href="/company/candidate" className="font-bold text-[#1646E5] hover:underline">
                      Candidates →
                    </Link>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-600">Talent Team Admin Seats</span>
                    <span className="font-bold text-purple-600">{seatPct}%</span>
                  </div>
                  <p className="text-2xl font-black text-slate-900">
                    {activeSeats}{' '}
                    <span className="text-xs font-medium text-slate-400">/ {maxSeats} active seats</span>
                  </p>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-600"
                      style={{ width: `${Math.min(100, seatPct)}%` }}
                    />
                  </div>
                  <Link href="/company/user" className="text-[11px] font-bold text-[#1646E5] hover:underline inline-block">
                    Manage Reviewer Seats →
                  </Link>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
                  <span className="text-xs font-bold text-slate-600">Subscribed Products</span>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(subscription.products || []).map((p) => (
                      <span
                        key={p.id}
                        className="px-3 py-1 rounded-xl bg-blue-50 text-[#1646E5] border border-blue-200 text-xs font-bold"
                      >
                        {p.productCode.replace('_', '-')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'invoices' && (
            <div className="rounded-2xl bg-white border border-slate-200/80 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <tr>
                    <th className="px-6 py-4">Invoice #</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Description</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-slate-400">
                        No invoices recorded yet.
                      </td>
                    </tr>
                  ) : (
                    invoices.map((inv) => {
                      const isPaid = inv.status === 'PAID';
                      const isPending = inv.status === 'PENDING';
                      return (
                        <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-6 py-4 font-mono font-bold text-slate-900">
                            {inv.invoiceNumber}
                          </td>
                          <td className="px-6 py-4 text-slate-600">
                            {new Date(inv.issuedDate).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-slate-700">{inv.planDescription}</td>
                          <td className="px-6 py-4 font-bold text-slate-900">
                            {(inv.currency || 'PKR') === 'USD' ? '$' : 'PKR '}
                            {(inv.amountCents / 100).toLocaleString('en-US', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{' '}
                            {inv.currency || 'PKR'}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                isPaid
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : isPending
                                  ? 'bg-red-50 text-red-600 border-red-200'
                                  : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              {isPaid ? 'PAID' : isPending ? 'NOT PAID' : inv.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-2">
                              {isPending && (
                                <button
                                  type="button"
                                  disabled={payingInvoiceId === inv.id}
                                  onClick={() => handlePayInvoice(inv.id)}
                                  className="px-3 py-1.5 rounded-lg bg-[#1646E5] hover:bg-[#1238BE] disabled:opacity-60 text-white text-[11px] font-bold cursor-pointer"
                                >
                                  {payingInvoiceId === inv.id ? 'Paying...' : 'Pay Now'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setSelectedInvoice(inv)}
                                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <Icon icon="solar:eye-bold" className="w-3.5 h-3.5" />
                                <span>View</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadInvoicePdf(inv, company, user)}
                                className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1646E5] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <Icon icon="solar:download-minimalistic-bold" className="w-3.5 h-3.5" />
                                <span>Download</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {showAddCreditsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900">Add Interview Credits</h3>
            <div className="space-y-2.5">
              {creditPacks.map((pack) => (
                <div
                  key={pack.id}
                  onClick={() => setSelectedPack(pack.id)}
                  className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between ${
                    selectedPack === pack.id ? 'border-[#1646E5] bg-blue-50/50' : 'border-slate-200'
                  }`}
                >
                  <span className="text-sm font-bold text-slate-900">
                    +{pack.interviews.toLocaleString()} AI Interviews
                  </span>
                  <span className="text-sm font-black text-slate-900">{pack.priceLabel}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddCreditsModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePurchasePack}
                className="px-5 py-2 rounded-xl bg-[#1646E5] text-white text-xs font-bold cursor-pointer"
              >
                Confirm Pack
              </button>
            </div>
          </div>
        </div>
      )}
      <InvoiceModal
        invoice={selectedInvoice}
        company={company}
        user={user}
        paying={payingInvoiceId === selectedInvoice?.id}
        onPay={handlePayInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  );
}
