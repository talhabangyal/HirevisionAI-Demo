'use client';

import { Icon } from '@iconify/react';
import ProductCylinders3D from './ProductCylinders3D';

export default function ProductsSection({ onOpenDemo }) {
  const products = [
    {
      id: 'h-voice',
      name: 'H-Voice',
      category: 'Voice AI Interviews',
      icon: 'solar:volume-loud-bold',
      iconBg: 'bg-[#FFEDD5] text-[#EA580C]', // Soft warm orange
      desc: 'Bulk candidate qualification and 2-way phone or web voice screening globally.',
      linkText: 'Learn more',
      posClasses: 'md:col-start-1 md:row-start-1 md:translate-y-0',
    },
    {
      id: 'h-screen',
      name: 'H-Screen',
      category: 'Pipeline Intelligence',
      icon: 'solar:plain-bold',
      iconBg: 'bg-[#F3E8FF] text-[#9333EA]', // Soft purple
      desc: 'Autonomous resume parsing and AI skill matching for any applicant volume.',
      linkText: 'Learn more',
      posClasses: 'md:col-start-2 md:row-start-1 md:translate-y-8',
    },
    {
      id: 'h-shield',
      name: 'H-Shield',
      category: 'Interview Proctoring',
      icon: 'solar:shield-check-bold',
      iconBg: 'bg-[#E0F2FE] text-[#0284C7]', // Soft cyan
      desc: 'Webcam focus tracking, biometric ID check, and multi-monitor anti-cheat.',
      linkText: 'Learn more',
      posClasses: 'md:col-start-1 md:row-start-2 md:translate-y-6',
    },
    {
      id: 'h-route',
      name: 'H-Route',
      category: 'Scorecard Routing',
      icon: 'solar:routing-2-bold',
      iconBg: 'bg-[#FFE4E6] text-[#E11D48]', // Soft rose / coral
      desc: 'Candidate scoring, automated interview summarization, and ATS sync routing.',
      linkText: 'Learn more',
      posClasses: 'md:col-start-2 md:row-start-2 md:translate-y-14',
    },
  ];

  return (
    <section id="products" className="relative w-full py-20 sm:py-28 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        
        {/* Section Heading */}
        <div className="text-left mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
            Our Products
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 font-medium">
            Philosophy of continual improvement
          </p>
        </div>

        {/* 3D Visual Backdrop + Offset Product Cards Grid */}
        <div className="relative min-h-[580px] sm:min-h-[640px] flex items-center justify-center">
          
          {/* 3D Colorful Fluted Backdrop */}
          <ProductCylinders3D />

          {/* Floating Product Cards in Asymmetric 2x2 Layout */}
          <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {products.map((item) => (
              <div
                key={item.id}
                className={`bg-white rounded-2xl p-6 sm:p-7 border border-slate-100 shadow-[0_12px_36px_rgba(0,0,0,0.06)] hover:shadow-[0_16px_44px_rgba(0,0,0,0.1)] transition-all duration-300 hover:-translate-y-1 group ${item.posClasses}`}
              >
                {/* Circular Icon with pastel background */}
                <div className={`w-11 h-11 rounded-full flex items-center justify-center mb-5 ${item.iconBg} shadow-sm group-hover:scale-105 transition-transform`}>
                  <Icon icon={item.icon} className="w-5 h-5" />
                </div>

                {/* Product Name */}
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-[#1646E5] transition-colors">
                  {item.name}
                </h3>

                {/* Product Description */}
                <p className="mt-2 text-xs sm:text-[13px] text-slate-500 leading-relaxed font-normal">
                  {item.desc}
                </p>

                {/* Action Link with Arrow */}
                <div className="mt-5">
                  <button
                    onClick={() => onOpenDemo(item.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1646E5] hover:text-[#1238BE] transition-colors cursor-pointer group/link"
                  >
                    <span>{item.linkText}</span>
                    <Icon icon="solar:arrow-right-linear" className="w-4 h-4 transition-transform group-hover/link:translate-x-1" />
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
