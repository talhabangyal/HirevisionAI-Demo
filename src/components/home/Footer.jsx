'use client';

import Link from 'next/link';

export default function Footer({ onOpenDemo }) {
  return (
    <footer className="w-full bg-white pt-16 pb-12 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        
        {/* 4 Columns Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10 items-start">
          
          {/* Column 1: Company */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-500 font-medium">
              <li>
                <Link href="/pages/about" className="hover:text-[#1646E5] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/pages/faq" className="hover:text-[#1646E5] transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/pages/contact" className="hover:text-[#1646E5] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Products */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Products
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-500 font-medium uppercase">
              <li>
                <Link href="/product/h-voice" className="hover:text-[#1646E5] transition-colors">
                  H-VOICE
                </Link>
              </li>
              <li>
                <Link href="/product/h-screen" className="hover:text-[#1646E5] transition-colors">
                  H-SCREEN
                </Link>
              </li>
              <li>
                <Link href="/product/h-route" className="hover:text-[#1646E5] transition-colors">
                  H-ROUTE
                </Link>
              </li>
              <li>
                <Link href="/product/h-shield" className="hover:text-[#1646E5] transition-colors">
                  H-SHIELD
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Address */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Location
            </h4>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              HireVision AI Inc.<br />
              566 Market Street, Suite 1200<br />
              San Francisco, CA 94105
            </p>
          </div>

          {/* Column 4: Contact Pill Buttons */}
          <div className="flex flex-col gap-3">
            <a
              href="tel:+14155275800"
              className="bg-[#EEF4FB] hover:bg-[#E2EDFA] text-slate-700 hover:text-[#1646E5] text-xs font-medium px-5 py-2.5 rounded-full text-center transition-colors shadow-xs"
            >
              +1 (415) 527-5800
            </a>
            <a
              href="mailto:info@hirevision.ai"
              className="bg-[#EEF4FB] hover:bg-[#E2EDFA] text-slate-700 hover:text-[#1646E5] text-xs font-medium px-5 py-2.5 rounded-full text-center transition-colors shadow-xs"
            >
              info@hirevision.ai
            </a>
          </div>

        </div>

        {/* Bottom Copyright & Policy Links */}
        <div className="mt-14 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400">
          <p>
            All rights reserved. © HIREVISION AI 2026
          </p>
          <div className="flex flex-wrap gap-6 mt-3 sm:mt-0">
            <Link href="/policies/privacy-policy" className="hover:text-slate-600 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/policies/terms-of-service" className="hover:text-slate-600 transition-colors">
              Terms of Service
            </Link>
            <Link href="/policies/security-compliance" className="hover:text-slate-600 transition-colors">
              Security & Compliance
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
