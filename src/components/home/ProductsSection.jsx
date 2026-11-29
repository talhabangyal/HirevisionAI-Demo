'use client';

import Link from 'next/link';
import { Icon } from '@iconify/react';
import ProductCylinders3D from './ProductCylinders3D';

export default function ProductsSection({ onOpenDemo }) {
  const products = [
    {
      id: 'h-voice',
      href: '/product/h-voice',
      name: 'H-Voice',
      category: 'Voice AI Interviews',
      icon: 'solar:volume-loud-bold',
      iconBg: 'bg-[#FFEDD5] text-[#EA580C]', // Soft warm orange
      desc: 'Bulk candidate qualification and 2-way phone or web voice screening globally in 40+ languages.',
      linkText: 'Explore H-Voice',
      posClasses: 'md:col-start-1 md:row-start-1 md:translate-y-0',
    },
    {
      id: 'h-screen',
      href: '/product/h-screen',
      name: 'H-Screen',
      category: 'Pipeline Intelligence',
      icon: 'solar:plain-bold',
      iconBg: 'bg-[#F3E8FF] text-[#9333EA]', // Soft purple
      desc: 'Autonomous resume parsing and AI skill matching for high-volume applicant pipelines.',
      linkText: 'Explore H-Screen',
      posClasses: 'md:col-start-2 md:row-start-1 md:translate-y-8',
    },
    {
      id: 'h-shield',
      href: '/product/h-shield',
      name: 'H-Shield',
      category: 'Interview Proctoring',
      icon: 'solar:shield-check-bold',
      iconBg: 'bg-[#E0F2FE] text-[#0284C7]', // Soft cyan
      desc: 'Webcam gaze focus tracking, biometric ID check, and multi-monitor anti-cheat protection.',
      linkText: 'Explore H-Shield',
      posClasses: 'md:col-start-1 md:row-start-2 md:translate-y-6',
    },
    {
      id: 'h-route',
      href: '/product/h-route',
      name: 'H-Route',
      category: 'Scorecard Routing',
      icon: 'solar:routing-2-bold',
      iconBg: 'bg-[#FFE4E6] text-[#E11D48]', // Soft rose / coral
      desc: 'Automated candidate scoring against rubrics and bi-directional ATS synchronization.',
      linkText: 'Explore H-Route',
      posClasses: 'md:col-start-2 md:row-start-2 md:translate-y-14',
    },
  ];

  return (
    <section id="products" className="relative w-full py-20 sm:py-28 bg-white overflow-hidden">
      <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
        
        {/* Section Heading */}
        <div className="text-left mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
            Our Products
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 font-medium">
            Autonomous AI intelligence engineered for global enterprise talent teams
          </p>
        </div>

        {/* 3D Visual Backdrop + Offset Product Cards Grid */}
        <div className="relative min-h-[580px] sm:min-h-[640px] flex items-center justify-center">
          
          {/* 3D Colorful Fluted Backdrop */}
          <ProductCylinders3D />

          {/* Floating Product Cards in Asymmetric 2x2 Layout */}
          <div className="relative z-10 w-full grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl">
            {products.map((item) => (
              <div
                key={item.id}
                className={`bg-white rounded-3xl p-7 sm:p-8 border border-slate-100 shadow-[0_12px_36px_rgba(0,0,0,0.06)] hover:shadow-[0_16px_44px_rgba(0,0,0,0.1)] transition-all duration-300 hover:-translate-y-1 group ${item.posClasses}`}
              >
                {/* Circular Icon with pastel background */}
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${item.iconBg} shadow-sm group-hover:scale-105 transition-transform`}>
                  <Icon icon={item.icon} className="w-6 h-6" />
                </div>

                {/* Product Name */}
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-[#1646E5] transition-colors">
                  <Link href={item.href} className="hover:underline">
                    {item.name}
                  </Link>
                </h3>

                {/* Product Description */}
                <p className="mt-2 text-xs sm:text-[13px] text-slate-500 leading-relaxed font-normal">
                  {item.desc}
                </p>

                {/* Action Link to dedicated product page */}
                <div className="mt-6 flex items-center justify-between">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1646E5] hover:text-[#1238BE] transition-colors cursor-pointer group/link"
                  >
                    <span>{item.linkText}</span>
                    <Icon icon="solar:arrow-right-linear" className="w-4 h-4 transition-transform group-hover/link:translate-x-1" />
                  </Link>

                  <button
                    onClick={() => onOpenDemo?.(item.id)}
                    className="text-[11px] font-semibold text-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    Quick Demo
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
