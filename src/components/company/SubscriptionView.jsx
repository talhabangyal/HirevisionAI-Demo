'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';

export default function SubscriptionView() {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'invoices' | 'plans'
  const [downloadingId, setDownloadingId] = useState(null);
  const [showAddCreditsModal, setShowAddCreditsModal] = useState(false);
  const [creditPacks, setCreditPacks] = useState([
    { id: 'pack-1k', interviews: 1000, price: 499, popular: false },
    { id: 'pack-5k', interviews: 5000, price: 1999, popular: true },
    { id: 'pack-10k', interviews: 10000, price: 3499, popular: false },
  ]);
  const [selectedPack, setSelectedPack] = useState('pack-5k');
  const [toastMessage, setToastMessage] = useState(null);

  // Dynamic Talent Team Admin Seats (synced with /company/user page)
  const [activeTeamSeats, setActiveTeamSeats] = useState(14);

  useEffect(() => {
    // Read initial team seat count from localStorage
    try {
      const storedCount = localStorage.getItem('hv_team_active_seats');
      if (storedCount !== null) {
        const parsed = parseInt(storedCount, 10);
        if (!isNaN(parsed)) setActiveTeamSeats(parsed);
      } else {
        const storedUsers = localStorage.getItem('hv_team_users');
        if (storedUsers) {
          const parsedList = JSON.parse(storedUsers);
          if (Array.isArray(parsedList)) {
            const count = parsedList.filter((e) => e.status === 'active').length;
            setActiveTeamSeats(count);
          }
        }
      }
    } catch (e) {}

    const handleTeamUpdate = (e) => {
      if (e?.detail?.activeCount !== undefined) {
        setActiveTeamSeats(e.detail.activeCount);
      } else {
        try {
          const storedCount = localStorage.getItem('hv_team_active_seats');
          if (storedCount !== null) {
            const parsed = parseInt(storedCount, 10);
            if (!isNaN(parsed)) setActiveTeamSeats(parsed);
          }
        } catch (err) {}
      }
    };

    window.addEventListener('hv_team_updated', handleTeamUpdate);
    return () => window.removeEventListener('hv_team_updated', handleTeamUpdate);
  }, []);

  // Active Subscription State
  const subscription = {
    planName: 'Enterprise AI Suite',
    tierBadge: 'Annual Enterprise Contract',
    status: 'Active',
    renewalDate: 'November 15, 2027',
    startedDate: 'November 15, 2024',
    cycle: 'Annual ($29,988/yr)',
    monthlyEquivalent: '$2,499 / month',
    contractId: 'HV-ENT-88910-US',
    accountManager: {
      name: 'Alexander Wright',
      role: 'Enterprise VP of Client Success',
      email: 'a.wright@hirevision.ai',
    },
    paymentMethod: {
      brand: 'Visa',
      last4: '4242',
      exp: '08/29',
      holder: 'Sarah Jenkins (Talent Ops)',
    },
  };

  // Quotas & Usage Data
  const quotas = [
    {
      title: 'AI Voice & Video Interviews',
      used: 6420,
      total: 10000,
      unit: 'interviews',
      percent: 64.2,
      renewalText: 'Resets in 18 days (Dec 15, 2026)',
      icon: 'solar:videocamera-record-bold',
      color: 'bg-[#1646E5]',
    },
    {
      title: 'Resume Semantic Parsing (H-Screen)',
      used: 28450,
      total: null, // Unlimited
      unit: 'CVs parsed',
      percent: 100,
      renewalText: 'Unlimited enterprise batch parsing',
      icon: 'solar:document-text-bold',
      color: 'bg-emerald-500',
    },
    {
      title: 'Talent Team Admin Seats',
      used: activeTeamSeats,
      total: 25,
      unit: 'active seats',
      percent: Math.round((activeTeamSeats / 25) * 100),
      renewalText: `${Math.max(0, 25 - activeTeamSeats)} seats available`,
      icon: 'solar:users-group-rounded-bold',
      color: 'bg-purple-600',
      actionLink: '/company/user',
      actionText: 'Manage Team',
    },
    {
      title: 'ATS Webhook Sync Routing',
      used: 3,
      total: 5,
      unit: 'connectors active',
      percent: 60,
      renewalText: 'Greenhouse, Lever & Workday connected',
      icon: 'solar:routing-2-bold',
      color: 'bg-[#FF5412]',
    },
  ];

  // 4 Core Subscribed Products
  const subscribedProducts = [
    {
      id: 'h-voice',
      name: 'H-VOICE',
      tagline: 'Autonomous Voice & Speech Screening',
      status: 'Subscribed & Active',
      statusColor: 'emerald',
      features: [
        '40+ native languages & regional dialect invariance',
        'Dynamic follow-up contextual technical questioning',
        'Ultra-low conversational latency (<300ms response)',
        'Full audio playback & acoustic cadence telemetry',
      ],
      link: '/product/h-voice',
      icon: 'solar:soundwave-bold',
    },
    {
      id: 'h-screen',
      name: 'H-SCREEN',
      tagline: 'Deep AI Resume Intelligence',
      status: 'Subscribed & Active',
      statusColor: 'emerald',
      features: [
        '10,000+ CVs/hr high-throughput parsing pipeline',
        'Blind demographic anonymization (100% fair scoring)',
        'Contextual semantic competency mapping',
        'Prerequisite & stack gap analysis flagging',
      ],
      link: '/product/h-screen',
      icon: 'solar:document-bold',
    },
    {
      id: 'h-shield',
      name: 'H-SHIELD',
      tagline: 'Multimodal Anti-Cheat Proctoring',
      status: 'Subscribed & Active',
      statusColor: 'emerald',
      features: [
        'Real-time webcam eye gaze & off-screen radar',
        'Secondary screen reflection & peripheral device detection',
        'Audio speaker isolation & background whisper filtering',
        '15-second recruiter anomaly bookmark timestamps',
      ],
      link: '/product/h-shield',
      icon: 'solar:shield-check-bold',
    },
    {
      id: 'h-route',
      name: 'H-ROUTE',
      tagline: 'Calibrated Scoring & ATS Orchestration',
      status: 'Subscribed & Active',
      statusColor: 'emerald',
      features: [
        'Custom evaluation rubrics & automated threshold triggers',
        'Bi-directional synchronization for Greenhouse, Lever & Workday',
        'Audit-ready candidate scorecard PDFs & JSON artifacts',
        'Instant stage updates & candidate notification triggers',
      ],
      link: '/product/h-route',
      icon: 'solar:routing-2-bold',
    },
  ];

  // Invoices List
  const [invoices, setInvoices] = useState([
    {
      id: 'INV-2026-004',
      date: 'Nov 15, 2026',
      period: 'Nov 15, 2026 – Nov 15, 2027',
      amount: '$29,988.00',
      plan: 'Enterprise AI Suite (10,000 Annual Interviews)',
      status: 'Paid',
      pdf: 'invoice-2026-004.pdf',
    },
    {
      id: 'INV-2025-003',
      date: 'Nov 15, 2025',
      period: 'Nov 15, 2025 – Nov 15, 2026',
      amount: '$29,988.00',
      plan: 'Enterprise AI Suite (10,000 Annual Interviews)',
      status: 'Paid',
      pdf: 'invoice-2025-003.pdf',
    },
    {
      id: 'INV-2024-002',
      date: 'Nov 15, 2024',
      period: 'Nov 15, 2024 – Nov 15, 2025',
      amount: '$24,500.00',
      plan: 'Growth AI Suite (7,500 Annual Interviews)',
      status: 'Paid',
      pdf: 'invoice-2024-002.pdf',
    },
    {
      id: 'INV-2023-001',
      date: 'Nov 15, 2023',
      period: 'Nov 15, 2023 – Nov 15, 2024',
      amount: '$18,000.00',
      plan: 'Professional AI Tier (5,000 Annual Interviews)',
      status: 'Paid',
      pdf: 'invoice-2023-001.pdf',
    },
  ]);

  // All Available Plans for comparison
  const plans = [
    {
      name: 'Starter AI',
      price: '$599',
      period: 'per month',
      description: 'Ideal for boutique recruitment agencies and emerging teams.',
      interviews: '500 interviews / mo',
      seats: '3 recruiter seats',
      current: false,
      features: [
        'H-Voice standard screening (English only)',
        'Basic resume PDF parsing',
        'Standard scorecard exports',
        'Email customer support',
      ],
    },
    {
      name: 'Growth AI',
      price: '$1,499',
      period: 'per month',
      description: 'Designed for scaling tech teams hiring 50+ roles each quarter.',
      interviews: '2,500 interviews / mo',
      seats: '10 recruiter seats',
      current: false,
      features: [
        'H-Voice in 20+ languages',
        'H-Screen semantic skill graphs',
        'H-Shield standard proctoring',
        'Greenhouse & Lever ATS sync',
        'Priority technical support',
      ],
    },
    {
      name: 'Enterprise AI Suite',
      price: '$2,499',
      period: 'per month (billed annually)',
      description: 'Full autonomous talent intelligence suite for high-volume enterprises.',
      interviews: '10,000+ interviews / mo',
      seats: '25+ recruiter seats',
      current: true,
      features: [
        'All 4 products included: H-Voice, H-Screen, H-Shield, H-Route',
        '40+ languages & custom voice acoustic models',
        'Bi-directional ATS webhooks & custom HRIS connectors',
        'Custom compliance rubrics & NYC LL144 bias audit',
        'Dedicated Client Success VP & 99.95% uptime SLA',
      ],
    },
  ];

  const handleDownloadInvoice = (inv) => {
    setDownloadingId(inv.id);
    setTimeout(() => {
      setDownloadingId(null);
      // Simulate file download
      const element = document.createElement('a');
      const file = new Blob([
        `HIREVISION AI - OFFICIAL INVOICE RECEIPT\n` +
        `Invoice Number: ${inv.id}\n` +
        `Date: ${inv.date}\n` +
        `Coverage: ${inv.period}\n` +
        `Plan: ${inv.plan}\n` +
        `Amount Paid: ${inv.amount} (USD)\n` +
        `Payment Method: Visa ending in 4242\n` +
        `Status: ${inv.status}\n` +
        `Tax / VAT ID: US-EIN-94-382910\n` +
        `HireVision AI Inc, 580 California St, San Francisco, CA 94104\n`
      ], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = `${inv.id}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      showToast(`Invoice ${inv.id} downloaded successfully!`);
    }, 600);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handlePurchasePack = () => {
    const pack = creditPacks.find((p) => p.id === selectedPack);
    setShowAddCreditsModal(false);
    showToast(`Successfully added ${pack?.interviews.toLocaleString()} AI Interview credits to your account!`);
  };

  return (
    <div className="w-full mx-auto px-4 sm:px-8 py-8 space-y-8">

      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl bg-slate-900 text-white shadow-2xl flex items-center gap-3 border border-slate-700 animate-slide-up">
          <Icon icon="solar:check-circle-bold" className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1646E5] text-[11px] font-bold uppercase tracking-wider mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Active Enterprise Subscription</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Subscription & Licensing
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your subscribed AI products, interview capacity, team seats, and official invoices.
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddCreditsModal(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-[#1646E5] hover:bg-blue-100/70 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-95"
          >
            <Icon icon="solar:bolt-bold" className="w-4 h-4 text-[#FF5412]" />
            <span>Add Interview Credits</span>
          </button>
          <a
            href="mailto:a.wright@hirevision.ai?subject=Enterprise%20Subscription%20Inquiry%20-%20HV-ENT-88910"
            className="px-4 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-md shadow-blue-600/20 active:scale-95"
          >
            <Icon icon="solar:user-speak-bold" className="w-4 h-4" />
            <span>Contact Account Manager</span>
          </a>
        </div>
      </div>

      {/* Main Active Subscription Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#1646E5] via-[#1238BE] to-[#0A2279] text-white p-6 sm:p-10 shadow-xl relative overflow-hidden">
        
        {/* Subtle decorative background shapes */}
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-10 w-72 h-72 rounded-full bg-[#FF5412]/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Plan Info */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider border border-white/20">
                {subscription.tierBadge}
              </span>
              <span className="px-3.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>{subscription.status}</span>
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              {subscription.planName}
            </h2>

            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed max-w-xl">
              You are subscribed to the comprehensive HireVision enterprise package including autonomous voice screening, deep resume parsing, anti-cheat proctoring, and automated ATS routing.
            </p>

            <div className="pt-2 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-white/10 text-xs">
              <div>
                <p className="text-blue-200/70 text-[11px] uppercase font-bold tracking-wider">Billing Frequency</p>
                <p className="font-bold text-white text-sm mt-0.5">{subscription.cycle}</p>
              </div>
              <div>
                <p className="text-blue-200/70 text-[11px] uppercase font-bold tracking-wider">Next Renewal</p>
                <p className="font-bold text-white text-sm mt-0.5">{subscription.renewalDate}</p>
              </div>
              <div>
                <p className="text-blue-200/70 text-[11px] uppercase font-bold tracking-wider">Contract ID</p>
                <p className="font-mono text-white text-sm mt-0.5">{subscription.contractId}</p>
              </div>
            </div>
          </div>

          {/* Plan Highlights & Dedicated Account Rep Pill */}
          <div className="lg:col-span-5 bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
                  <Icon icon="solar:shield-check-bold" className="w-4 h-4 text-[#FF5412]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Guaranteed Enterprise SLA</p>
                  <p className="text-[10px] text-blue-200">99.95% High Availability</p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-md">
                Active
              </span>
            </div>

            {/* Dedicated Success Manager */}
            <div className="space-y-1.5 text-xs">
              <p className="text-blue-200/80 text-[11px] font-bold uppercase tracking-wider">
                Dedicated Account Executive
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-white text-sm">{subscription.accountManager.name}</p>
                  <p className="text-[11px] text-blue-200">{subscription.accountManager.role}</p>
                </div>
                <a
                  href={`mailto:${subscription.accountManager.email}`}
                  className="px-3 py-1.5 rounded-lg bg-white text-[#1646E5] text-[11px] font-bold hover:bg-blue-50 transition-colors"
                >
                  Email Rep
                </a>
              </div>
            </div>

            {/* Payment Method Preview */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Icon icon="solar:card-bold" className="w-4 h-4 text-white" />
                <span className="text-blue-100">
                  {subscription.paymentMethod.brand} •••• {subscription.paymentMethod.last4} (Exp {subscription.paymentMethod.exp})
                </span>
              </div>
              <span className="text-[11px] text-emerald-300 font-semibold">Auto-pay On</span>
            </div>
          </div>

        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'overview'
              ? 'border-[#1646E5] text-[#1646E5]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Icon icon="solar:widget-bold" className="w-4 h-4" />
          <span>Plan Overview & Quotas</span>
        </button>

        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'invoices'
              ? 'border-[#1646E5] text-[#1646E5]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Icon icon="solar:bill-list-bold" className="w-4 h-4" />
          <span>Billing History & Invoices</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-600 font-bold">
            {invoices.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('plans')}
          className={`px-5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'plans'
              ? 'border-[#1646E5] text-[#1646E5]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Icon icon="solar:crown-star-bold" className="w-4 h-4" />
          <span>Compare All Tiers</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW & QUOTAS */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fade-in">
          
          {/* Section: Live Quota Consumptions */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Current Cycle Resource Consumption
                </h3>
                <p className="text-xs text-slate-500">
                  Telemetry updated in real time across all active candidate pipelines.
                </p>
              </div>
              <button
                onClick={() => setShowAddCreditsModal(true)}
                className="text-xs font-bold text-[#1646E5] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Need more interview volume?</span>
                <Icon icon="solar:arrow-right-linear" className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {quotas.map((q, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-blue-200 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-[#1646E5]">
                      <Icon icon={q.icon} className="w-5 h-5" />
                    </div>
                    {q.total ? (
                      <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                        {q.percent}% used
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        Unlimited
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-500 truncate">{q.title}</p>
                    <div className="flex items-baseline gap-1.5 mt-1">
                      <span className="text-2xl font-black text-slate-900">
                        {q.used.toLocaleString()}
                      </span>
                      {q.total && (
                        <span className="text-xs text-slate-400 font-medium">
                          / {q.total.toLocaleString()} {q.unit}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Visual Progress Bar */}
                  {q.total ? (
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className={`${q.color} h-2 rounded-full transition-all duration-500`}
                        style={{ width: `${Math.min(q.percent, 100)}%` }}
                      />
                    </div>
                  ) : (
                    <div className="w-full bg-emerald-100 rounded-full h-2 overflow-hidden">
                      <div className="bg-emerald-500 h-2 rounded-full w-full" />
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
                    <span>{q.renewalText}</span>
                    {q.actionLink && (
                      <Link href={q.actionLink} className="text-[#1646E5] font-bold hover:underline flex items-center gap-0.5">
                        <span>{q.actionText}</span>
                        <Icon icon="solar:arrow-right-linear" className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: 4 Subscribed Product Modules */}
          <div>
            <div className="mb-4">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Subscribed Product Capabilities
              </h3>
              <p className="text-xs text-slate-500">
                All 4 proprietary AI modules are fully unlocked under your Enterprise licensing contract.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {subscribedProducts.map((p) => (
                <div
                  key={p.id}
                  className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1646E5] flex items-center justify-center font-bold shadow-xs">
                        <Icon icon={p.icon} className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-black text-slate-900">{p.name}</h4>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {p.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{p.tagline}</p>
                      </div>
                    </div>

                    <Link
                      href={p.link}
                      className="text-xs font-bold text-[#1646E5] hover:text-[#1238BE] flex items-center gap-1 cursor-pointer"
                    >
                      <span>Explore</span>
                      <Icon icon="solar:arrow-right-up-linear" className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {/* Bulleted Capabilities List */}
                  <div className="pt-2 border-t border-slate-100">
                    <ul className="grid grid-cols-1 gap-2 text-xs text-slate-600">
                      {p.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2">
                          <Icon icon="solar:check-circle-bold" className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Payment Method & Enterprise Billing Contact */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Card 1: Payment Method */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Icon icon="solar:card-2-bold" className="w-5 h-5 text-[#1646E5]" />
                  <h4 className="text-sm font-bold text-slate-900">Payment Method on File</h4>
                </div>
                <button
                  onClick={() => showToast('Payment method update link sent to authorized billing contact.')}
                  className="text-xs font-bold text-[#1646E5] hover:underline cursor-pointer"
                >
                  Update Card
                </button>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/60">
                <div className="w-12 h-8 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center tracking-wider shadow-xs">
                  VISA
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Visa ending in 4242</p>
                  <p className="text-[11px] text-slate-500">Expires 08/2029 • Authorized for annual recurring billing</p>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <Icon icon="solar:lock-bold" className="w-3.5 h-3.5 text-slate-400" />
                <span>Card data is tokenized via Stripe Enterprise PCI-DSS Level 1 compliance.</span>
              </div>
            </div>

            {/* Card 2: Billing Organization & Invoicing Address */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Icon icon="solar:buildings-2-bold" className="w-5 h-5 text-[#1646E5]" />
                  <h4 className="text-sm font-bold text-slate-900">Billing Address & Tax ID</h4>
                </div>
                <span className="text-[11px] font-bold text-slate-400">Verified</span>
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                <p className="font-bold text-slate-900">HireVision AI Global Operations Inc.</p>
                <p>580 California St, Suite 1200</p>
                <p>San Francisco, CA 94104, United States</p>
                <p className="pt-1 text-[11px] font-mono text-slate-500">Tax ID: US-EIN-94-382910</p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Billing Email:</span>
                <span className="font-bold text-slate-900">billing@hirevision.ai</span>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: INVOICES & BILLING HISTORY */}
      {activeTab === 'invoices' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Official Invoicing History
              </h3>
              <p className="text-xs text-slate-500">
                Download certified accounting receipts and annual contract records.
              </p>
            </div>
            <button
              onClick={() => showToast('All past invoices exported as ZIP archive.')}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer self-start sm:self-auto"
            >
              <Icon icon="solar:download-square-bold" className="w-4 h-4 text-slate-600" />
              <span>Download All Invoices (.ZIP)</span>
            </button>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Invoice #</th>
                    <th className="px-6 py-4">Invoice Date</th>
                    <th className="px-6 py-4">Coverage Period</th>
                    <th className="px-6 py-4">Plan / Description</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-900">{inv.id}</td>
                      <td className="px-6 py-4">{inv.date}</td>
                      <td className="px-6 py-4 text-slate-500">{inv.period}</td>
                      <td className="px-6 py-4 font-semibold text-slate-800">{inv.plan}</td>
                      <td className="px-6 py-4 font-black text-slate-900">{inv.amount}</td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDownloadInvoice(inv)}
                          disabled={downloadingId === inv.id}
                          className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1646E5] text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
                          title="Download Invoice PDF"
                        >
                          {downloadingId === inv.id ? (
                            <Icon icon="solar:restart-bold" className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Icon icon="solar:file-download-bold" className="w-3.5 h-3.5" />
                          )}
                          <span>Download</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COMPARE ALL TIERS */}
      {activeTab === 'plans' && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              HireVision Platform Licensing Tiers
            </h3>
            <p className="text-xs text-slate-500">
              Need custom volume scaling or private cloud on-premise VPC hosting? Contact our enterprise architecture team.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((p, idx) => (
              <div
                key={idx}
                className={`p-6 sm:p-8 rounded-3xl transition-all relative flex flex-col justify-between ${
                  p.current
                    ? 'bg-gradient-to-b from-blue-50/70 via-white to-white border-2 border-[#1646E5] shadow-lg'
                    : 'bg-white border border-slate-200 shadow-xs hover:border-slate-300'
                }`}
              >
                {p.current && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#1646E5] text-white text-[10px] font-black uppercase tracking-wider shadow-sm">
                    Your Active Plan
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-black text-slate-900">{p.name}</h4>
                    {p.current && (
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    )}
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed min-h-[36px]">{p.description}</p>

                  <div className="pt-2 border-t border-slate-100">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-slate-900">{p.price}</span>
                      <span className="text-xs text-slate-400 font-medium">{p.period}</span>
                    </div>
                  </div>

                  {/* High level entitlements */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2 font-bold text-slate-800">
                      <Icon icon="solar:videocamera-record-bold" className="w-4 h-4 text-[#1646E5]" />
                      <span>{p.interviews}</span>
                    </div>
                    <div className="flex items-center gap-2 font-bold text-slate-800">
                      <Icon icon="solar:users-group-rounded-bold" className="w-4 h-4 text-[#FF5412]" />
                      <span>{p.seats}</span>
                    </div>
                  </div>

                  {/* Detailed features list */}
                  <div className="space-y-2 pt-2">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Features Included</p>
                    <ul className="space-y-2 text-xs text-slate-600">
                      {p.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2">
                          <Icon icon="solar:check-circle-bold" className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100">
                  {p.current ? (
                    <button
                      disabled
                      className="w-full py-3 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold cursor-default"
                    >
                      Currently Subscribed
                    </button>
                  ) : (
                    <a
                      href="mailto:a.wright@hirevision.ai?subject=Inquiry%20to%20Change%20Plan"
                      className="w-full py-3 rounded-xl bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>Inquire About Tier</span>
                      <Icon icon="solar:arrow-right-linear" className="w-3.5 h-3.5 text-slate-400" />
                    </a>
                  )}
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Add Interview Credits Pack */}
      {showAddCreditsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-6 animate-scale-up">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1646E5] flex items-center justify-center">
                  <Icon icon="solar:bolt-bold" className="w-5 h-5 text-[#FF5412]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Add Interview Volume</h3>
                  <p className="text-[11px] text-slate-400">Instant credit injection into your active account</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddCreditsModal(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Icon icon="solar:close-circle-bold" className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Need extra interview capacity for a high-volume seasonal campus drive or expansion? Top-up packs never expire and kick in automatically once your monthly quota is exhausted.
            </p>

            {/* Pack Options */}
            <div className="space-y-3">
              {creditPacks.map((pack) => (
                <div
                  key={pack.id}
                  onClick={() => setSelectedPack(pack.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                    selectedPack === pack.id
                      ? 'border-[#1646E5] bg-blue-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      checked={selectedPack === pack.id}
                      onChange={() => setSelectedPack(pack.id)}
                      className="text-[#1646E5] focus:ring-[#1646E5]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          +{pack.interviews.toLocaleString()} AI Interviews
                        </span>
                        {pack.popular && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF5412] text-white">
                            Best Value
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        ${(pack.price / pack.interviews).toFixed(2)} per completed interview
                      </p>
                    </div>
                  </div>

                  <span className="text-base font-black text-slate-900">
                    ${pack.price}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Charged to:</span>
              <span className="font-bold text-slate-800">Visa •••• 4242</span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddCreditsModal(false)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePurchasePack}
                className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold shadow-md cursor-pointer transition-all active:scale-95"
              >
                Confirm & Add Credits
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
