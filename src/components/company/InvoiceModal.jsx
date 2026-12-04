'use client';

import Image from 'next/image';
import { Icon } from '@iconify/react';

function formatInvoiceDate(dateValue) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatMoney(cents) {
  return `$${((Number(cents) || 0) / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function downloadInvoicePdf(invoice, company, user) {
  if (!invoice || typeof window === 'undefined') return;

  const isPaid = invoice.status === 'PAID';
  const totalFormatted = formatMoney(invoice.amountCents);
  const amountDueFormatted = isPaid ? '$0.00' : totalFormatted;
  const dueDate = formatInvoiceDate(invoice.issuedDate);
  const billedName = company?.name || 'Enterprise Client';
  const billedEmail = company?.billingEmail || user?.email || 'billing@hirevision.ai';
  const currencyCode = invoice.currency || 'USD';
  const currencyLabel =
    currencyCode === 'USD' ? 'USD - United States Dollar' : `${currencyCode} - Enterprise Billing`;
  const logoSrc = `${window.location.origin}/logo/hirevision-logo.svg`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(invoice.invoiceNumber)} - HireVision Invoice</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background: #f8fafc;
      padding: 40px 24px;
    }
    .sheet {
      max-width: 780px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 44px 48px;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 24px;
      border-bottom: 1px solid #e2e8f0;
    }
    .logo { height: 34px; width: auto; }
    .inv-num { font-size: 18px; font-weight: 700; color: #0f172a; letter-spacing: -0.01em; }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px 40px;
      padding: 28px 0;
    }
    .label { font-size: 12px; font-weight: 500; color: #94a3b8; margin-bottom: 6px; }
    .value { font-size: 14px; font-weight: 700; color: #0f172a; line-height: 1.5; }
    .subvalue { font-size: 13px; font-weight: 600; color: #334155; }
    .currency-row { display: flex; align-items: center; gap: 8px; }
    .table-head {
      display: grid;
      grid-template-columns: 1fr 70px 120px 120px;
      background: #f1f5f9;
      border-radius: 8px;
      padding: 10px 16px;
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .table-head span:not(:first-child),
    .table-row span:not(:first-child) { text-align: right; }
    .table-row {
      display: grid;
      grid-template-columns: 1fr 70px 120px 120px;
      align-items: center;
      padding: 18px 16px;
      border-bottom: 1px solid #e2e8f0;
      font-size: 13px;
      font-weight: 600;
      color: #0f172a;
    }
    .item-cell { display: flex; align-items: center; gap: 12px; }
    .item-badge {
      width: 34px; height: 34px; border-radius: 8px;
      background: #eff6ff; border: 1px solid #bfdbfe;
      display: flex; align-items: center; justify-content: center;
      color: #1646e5; font-weight: 800; font-size: 12px; flex-shrink: 0;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 28px 0 32px;
      border-bottom: 1px solid #e2e8f0;
    }
    .stamp {
      display: inline-block;
      padding: 10px 24px;
      border-radius: 10px;
      font-size: 22px;
      font-weight: 900;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      transform: rotate(-10deg);
      border: 3px double currentColor;
    }
    .stamp-paid { color: #059669; background: #ecfdf5; }
    .stamp-unpaid { color: #dc2626; background: #fef2f2; }
    .totals { width: 260px; margin-left: auto; font-size: 13px; }
    .totals-line {
      display: flex; justify-content: space-between;
      padding: 5px 0; color: #64748b; font-weight: 500;
    }
    .totals-line.strong { color: #0f172a; font-weight: 800; font-size: 14px; padding-top: 8px; }
    .notes { padding-top: 22px; font-size: 12px; color: #475569; }
    .notes strong { color: #0f172a; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .sheet { border: none; border-radius: 0; padding: 24px; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <img src="${escapeHtml(logoSrc)}" alt="HireVision" class="logo" />
      <div class="inv-num">${escapeHtml(invoice.invoiceNumber)}</div>
    </div>

    <div class="meta-grid">
      <div>
        <div class="label">Due Date</div>
        <div class="value">${escapeHtml(dueDate)}</div>
      </div>
      <div>
        <div class="label">Subject</div>
        <div class="value">${escapeHtml(invoice.coveragePeriod || 'AI Interview Credits')}</div>
      </div>
      <div>
        <div class="label">Billed To</div>
        <div class="value">${escapeHtml(billedName)}</div>
        <div class="subvalue">${escapeHtml(billedEmail)}</div>
      </div>
      <div>
        <div class="label">Currency</div>
        <div class="value currency-row">
          <span>🇺🇸</span>
          <span>${escapeHtml(currencyLabel)}</span>
        </div>
      </div>
    </div>

    <div class="table-head">
      <span>Item</span>
      <span>Qty</span>
      <span>Unit Price</span>
      <span>Amount</span>
    </div>
    <div class="table-row">
      <span class="item-cell">
        <span class="item-badge">HV</span>
        <span>${escapeHtml(invoice.planDescription)}</span>
      </span>
      <span>1</span>
      <span>${escapeHtml(totalFormatted)}</span>
      <span>${escapeHtml(totalFormatted)}</span>
    </div>

    <div class="summary-row">
      <div>
        <span class="stamp ${isPaid ? 'stamp-paid' : 'stamp-unpaid'}">
          ${isPaid ? 'PAID' : 'NOT PAID'}
        </span>
      </div>
      <div class="totals">
        <div class="totals-line"><span>Sub total</span><span>${escapeHtml(totalFormatted)}</span></div>
        <div class="totals-line"><span>Discount 0%</span><span>$0.00</span></div>
        <div class="totals-line"><span>Tax 0%</span><span>$0.00</span></div>
        <div class="totals-line strong"><span>Total</span><span>${escapeHtml(totalFormatted)}</span></div>
        <div class="totals-line strong"><span>Amount due</span><span>${escapeHtml(amountDueFormatted)}</span></div>
      </div>
    </div>

    <div class="notes">
      <strong>*Notes :</strong> <em>AI interview credits and enterprise licensing fees are non-refundable once provisioned.</em>
    </div>
  </div>
  <script>
    window.onload = function () {
      setTimeout(function () { window.print(); }, 250);
    };
  </script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=800');
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
}

export default function InvoiceModal({
  invoice,
  company,
  user,
  paying = false,
  onPay,
  onClose,
}) {
  if (!invoice) return null;

  const isPaid = invoice.status === 'PAID';
  const totalFormatted = formatMoney(invoice.amountCents);
  const amountDueFormatted = isPaid ? '$0.00' : totalFormatted;
  const billedName = company?.name || 'Enterprise Client';
  const billedEmail = company?.billingEmail || user?.email || 'billing@hirevision.ai';
  const currencyCode = invoice.currency || 'USD';
  const currencyLabel =
    currencyCode === 'USD' ? 'USD - United States Dollar' : `${currencyCode} - Enterprise Billing`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Invoice Document Body (matching reference layout) */}
        <div className="p-6 sm:p-10 space-y-7 bg-white">
          {/* Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <Image
              src="/logo/hirevision-logo.svg"
              alt="HireVision"
              width={150}
              height={36}
              className="h-8 sm:h-9 w-auto"
            />
            <span className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              {invoice.invoiceNumber}
            </span>
          </div>

          {/* 2x2 Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-5">
            <div>
              <p className="text-xs font-medium text-slate-400">Due Date</p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                {formatInvoiceDate(invoice.issuedDate)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400">Subject</p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                {invoice.coveragePeriod || 'AI Interview Credits'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400">Billed To</p>
              <p className="text-sm font-bold text-slate-900 mt-1">{billedName}</p>
              <p className="text-xs font-semibold text-slate-700 mt-0.5">{billedEmail}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400">Currency</p>
              <div className="flex items-center gap-2 mt-1">
                <Icon icon="circle-flags:us" className="w-4 h-4 shrink-0" />
                <span className="text-sm font-bold text-slate-900">{currencyLabel}</span>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div>
            <div className="grid grid-cols-12 bg-slate-100/80 rounded-lg px-4 py-2.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <div className="col-span-6">Item</div>
              <div className="col-span-2 text-right">Qty</div>
              <div className="col-span-2 text-right">Unit Price</div>
              <div className="col-span-2 text-right">Amount</div>
            </div>
            <div className="grid grid-cols-12 items-center px-4 py-4 border-b border-slate-200 text-xs sm:text-sm font-semibold text-slate-900">
              <div className="col-span-6 flex items-center gap-3 min-w-0 pr-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-[#1646E5] flex items-center justify-center shrink-0">
                  <Icon icon="solar:bolt-bold" className="w-4 h-4 text-[#FF5412]" />
                </div>
                <span className="truncate">{invoice.planDescription}</span>
              </div>
              <div className="col-span-2 text-right">1</div>
              <div className="col-span-2 text-right">{totalFormatted}</div>
              <div className="col-span-2 text-right">{totalFormatted}</div>
            </div>
          </div>

          {/* Stamp + Totals Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-200">
            <div className="flex items-center justify-center sm:justify-start py-2">
              {isPaid ? (
                <div className="px-5 py-2 rounded-xl border-4 border-double border-emerald-600 bg-emerald-50/80 text-emerald-700 font-black text-xl tracking-[0.2em] uppercase -rotate-12 select-none shadow-xs">
                  PAID
                </div>
              ) : (
                <div className="px-5 py-2 rounded-xl border-4 border-double border-red-600 bg-red-50/80 text-red-600 font-black text-xl tracking-[0.18em] uppercase -rotate-12 select-none shadow-xs">
                  NOT PAID
                </div>
              )}
            </div>

            <div className="w-full sm:w-64 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-500 font-medium">
                <span>Sub total</span>
                <span>{totalFormatted}</span>
              </div>
              <div className="flex items-center justify-between text-slate-500 font-medium">
                <span>Discount 0%</span>
                <span>$0.00</span>
              </div>
              <div className="flex items-center justify-between text-slate-500 font-medium">
                <span>Tax 0%</span>
                <span>$0.00</span>
              </div>
              <div className="flex items-center justify-between text-slate-900 font-extrabold text-sm pt-2">
                <span>Total</span>
                <span>{totalFormatted}</span>
              </div>
              <div className="flex items-center justify-between text-slate-900 font-extrabold text-sm">
                <span>Amount due</span>
                <span className={isPaid ? 'text-emerald-600' : 'text-red-600'}>
                  {amountDueFormatted}
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <p className="text-xs text-slate-600">
            <span className="font-bold text-slate-900">*Notes :</span>{' '}
            <span className="italic">
              AI interview credits and enterprise licensing fees are non-refundable once provisioned.
            </span>
          </p>
        </div>

        {/* Footer Actions */}
        <div className="px-6 sm:px-10 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
          >
            Close
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => downloadInvoicePdf(invoice, company, user)}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <Icon icon="solar:download-minimalistic-bold" className="w-4 h-4 text-[#1646E5]" />
              <span>Download Invoice</span>
            </button>

            {invoice.status === 'PENDING' && onPay && (
              <button
                type="button"
                disabled={paying}
                onClick={() => onPay(invoice.id)}
                className="px-5 py-2 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Icon icon="solar:card-bold" className="w-4 h-4 text-[#FF5412]" />
                <span>{paying ? 'Processing Payment...' : `Pay Now (${totalFormatted})`}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
