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

function formatMoney(cents, currency = 'PKR') {
  const formatted = ((Number(cents) || 0) / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return currency === 'USD' ? `$${formatted}` : `PKR ${formatted}`;
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function buildPdfFromJpeg(jpegBytes, imgWidth, imgHeight) {
  const encoder = new TextEncoder();
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const contentStream = `q\n${pageWidth.toFixed(2)} 0 0 ${pageHeight.toFixed(2)} 0 0 cm\n/Im1 Do\nQ\n`;

  const chunks = [];
  const offsets = [0];
  let byteLength = 0;

  const pushStr = (str) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    byteLength += bytes.length;
  };

  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  // 1: Catalog
  offsets.push(byteLength);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  offsets.push(byteLength);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page
  offsets.push(byteLength);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth.toFixed(2)} ${pageHeight.toFixed(2)}] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: Image XObject (JPEG)
  offsets.push(byteLength);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // 5: Content Stream
  offsets.push(byteLength);
  pushStr(
    `5 0 obj\n<< /Length ${encoder.encode(contentStream).length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  const xrefOffset = byteLength;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  const result = new Uint8Array(byteLength);
  let pos = 0;
  for (const chunk of chunks) {
    result.set(chunk, pos);
    pos += chunk.length;
  }
  return result;
}

export async function downloadInvoicePdf(invoice, company, user) {
  if (!invoice || typeof window === 'undefined') return;

  const width = 1190;
  const height = 1684;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isPaid = invoice.status === 'PAID';
  const currencyCode = invoice.currency || 'PKR';
  const totalFormatted = formatMoney(invoice.amountCents, currencyCode);
  const zeroFormatted = formatMoney(0, currencyCode);
  const amountDueFormatted = isPaid ? zeroFormatted : totalFormatted;
  const dueDate = formatInvoiceDate(invoice.issuedDate);
  const billedName = company?.name || 'Enterprise Client';
  const billedEmail = company?.billingEmail || user?.email || 'billing@hirevision.ai';
  const currencyLabel =
    currencyCode === 'PKR'
      ? 'PKR - Pakistani Rupee'
      : currencyCode === 'USD'
      ? 'USD - United States Dollar'
      : `${currencyCode} - Enterprise Billing`;

  // White page background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  const padX = 88;
  const rightX = width - padX;
  let y = 96;

  // Header: Logo + Invoice Number
  const logoImg = await loadImage(`${window.location.origin}/logo/hirevision-logo.svg`);
  if (logoImg) {
    const logoHeight = 52;
    const logoWidth = (logoImg.width / Math.max(1, logoImg.height)) * logoHeight;
    ctx.drawImage(logoImg, padX, y, logoWidth, logoHeight);
  } else {
    ctx.fillStyle = '#1646E5';
    ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
    ctx.fillText('HIREVISION', padX, y + 38);
  }

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(invoice.invoiceNumber || 'INV', rightX, y + 36);
  ctx.textAlign = 'left';

  y += 96;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(rightX, y);
  ctx.stroke();

  // Metadata 2x2 Grid
  y += 64;
  const col2X = width / 2 + 24;

  // Row 1: Due Date & Subject
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('Due Date', padX, y);
  ctx.fillText('Subject', col2X, y);

  y += 38;
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(dueDate, padX, y);
  ctx.fillText(invoice.coveragePeriod || 'AI Interview Credits', col2X, y);

  // Row 2: Billed To & Currency
  y += 74;
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('Billed To', padX, y);
  ctx.fillText('Currency', col2X, y);

  y += 38;
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(billedName, padX, y);

  // Currency flag circle + currency label
  ctx.save();
  ctx.beginPath();
  ctx.arc(col2X + 14, y - 9, 13, 0, Math.PI * 2);
  ctx.clip();
  if (currencyCode === 'USD') {
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(col2X + 1, y - 22, 26, 26);
    ctx.fillStyle = '#FFFFFF';
    for (let s = 1; s < 7; s += 2) {
      ctx.fillRect(col2X + 1, y - 22 + s * 4, 26, 2);
    }
    ctx.fillStyle = '#1E3A8A';
    ctx.fillRect(col2X + 1, y - 22, 13, 13);
  } else {
    // Pakistan flag circle
    ctx.fillStyle = '#01411C';
    ctx.fillRect(col2X + 1, y - 22, 26, 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(col2X + 1, y - 22, 7, 26);
    ctx.beginPath();
    ctx.arc(col2X + 17, y - 9, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#01411C';
    ctx.beginPath();
    ctx.arc(col2X + 18.8, y - 10.2, 4.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 25px system-ui, -apple-system, sans-serif';
  ctx.fillText(currencyLabel, col2X + 38, y);

  y += 36;
  ctx.fillStyle = '#334155';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(billedEmail, padX, y);

  // Table Header
  y += 72;
  ctx.fillStyle = '#F1F5F9';
  drawRoundedRect(ctx, padX, y, rightX - padX, 58, 12);
  ctx.fill();

  const qtyX = rightX - 360;
  const unitX = rightX - 190;
  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('ITEM', padX + 24, y + 36);
  ctx.textAlign = 'right';
  ctx.fillText('QTY', qtyX, y + 36);
  ctx.fillText('UNIT PRICE', unitX, y + 36);
  ctx.fillText('AMOUNT', rightX - 24, y + 36);
  ctx.textAlign = 'left';

  // Table Row
  y += 96;
  ctx.fillStyle = '#EFF6FF';
  drawRoundedRect(ctx, padX + 24, y - 24, 48, 48, 10);
  ctx.fill();
  ctx.strokeStyle = '#BFDBFE';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#1646E5';
  ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('HV', padX + 35, y + 7);

  ctx.fillStyle = '#0F172A';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(invoice.planDescription || 'AI Interview Credits', padX + 90, y + 8);

  ctx.textAlign = 'right';
  ctx.fillText('1', qtyX, y + 8);
  ctx.fillText(totalFormatted, unitX, y + 8);
  ctx.fillText(totalFormatted, rightX - 24, y + 8);
  ctx.textAlign = 'left';

  y += 56;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(rightX, y);
  ctx.stroke();

  // Stamp + Totals
  y += 72;
  ctx.save();
  ctx.translate(padX + 145, y + 72);
  ctx.rotate((-10 * Math.PI) / 180);
  ctx.fillStyle = isPaid ? '#ECFDF5' : '#FEF2F2';
  drawRoundedRect(ctx, -120, -40, 240, 80, 14);
  ctx.fill();
  ctx.strokeStyle = isPaid ? '#059669' : '#DC2626';
  ctx.lineWidth = 5;
  ctx.stroke();
  drawRoundedRect(ctx, -112, -32, 224, 64, 10);
  ctx.stroke();
  ctx.fillStyle = isPaid ? '#059669' : '#DC2626';
  ctx.font = '900 32px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isPaid ? 'PAID' : 'NOT PAID', 0, 2);
  ctx.restore();

  const totalsLabelX = rightX - 360;
  const totalsRows = [
    { label: 'Sub total', value: totalFormatted, strong: false },
    { label: 'Discount 0%', value: zeroFormatted, strong: false },
    { label: 'Tax 0%', value: zeroFormatted, strong: false },
    { label: 'Total', value: totalFormatted, strong: true },
    {
      label: 'Amount due',
      value: amountDueFormatted,
      strong: true,
      color: isPaid ? '#059669' : '#DC2626',
    },
  ];

  let ty = y + 10;
  for (const row of totalsRows) {
    ctx.fillStyle = row.strong ? '#0F172A' : '#64748B';
    ctx.font = `${row.strong ? 'bold 25px' : '500 23px'} system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(row.label, totalsLabelX, ty);
    ctx.fillStyle = row.color || (row.strong ? '#0F172A' : '#64748B');
    ctx.textAlign = 'right';
    ctx.fillText(row.value, rightX - 24, ty);
    ty += row.strong ? 44 : 38;
  }
  ctx.textAlign = 'left';

  y = ty + 32;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(rightX, y);
  ctx.stroke();

  // Notes
  y += 52;
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('*Notes :', padX, y);
  ctx.fillStyle = '#475569';
  ctx.font = 'italic 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'AI interview credits and enterprise licensing fees are non-refundable once provisioned.',
    padX + 94,
    y
  );

  // Convert canvas to JPEG bytes and wrap in valid PDF 1.4
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.95);
  const base64 = jpegDataUrl.split(',')[1];
  const binary = window.atob(base64);
  const jpegBytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    jpegBytes[i] = binary.charCodeAt(i);
  }

  const pdfBytes = buildPdfFromJpeg(jpegBytes, width, height);
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeInvoiceNum = (invoice.invoiceNumber || 'HireVision-Invoice').replace(
    /[^a-zA-Z0-9_-]/g,
    '_'
  );
  link.href = url;
  link.download = `${safeInvoiceNum}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
  const currencyCode = invoice.currency || 'PKR';
  const totalFormatted = formatMoney(invoice.amountCents, currencyCode);
  const zeroFormatted = formatMoney(0, currencyCode);
  const amountDueFormatted = isPaid ? zeroFormatted : totalFormatted;
  const billedName = company?.name || 'Enterprise Client';
  const billedEmail = company?.billingEmail || user?.email || 'billing@hirevision.ai';
  const currencyLabel =
    currencyCode === 'PKR'
      ? 'PKR - Pakistani Rupee'
      : currencyCode === 'USD'
      ? 'USD - United States Dollar'
      : `${currencyCode} - Enterprise Billing`;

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
                <Icon
                  icon={currencyCode === 'USD' ? 'circle-flags:us' : 'circle-flags:pk'}
                  className="w-4 h-4 shrink-0"
                />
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
                <span>{zeroFormatted}</span>
              </div>
              <div className="flex items-center justify-between text-slate-500 font-medium">
                <span>Tax 0%</span>
                <span>{zeroFormatted}</span>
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
              <span>Download PDF</span>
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
