'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';

export default function CustomerTestimonials() {
  const testimonials = [
    {
      name: 'Robert Fox',
      role: 'VP of Talent at ScaleGrid',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      badgeLetter: 'H',
      quote: "We are proud to be extending our work with HireVision AI and supporting the company's growth. The need for modern enterprises to diversify and streamline their interview process without sacrificing rigor is clear, and HireVision AI is an excellent example of how this can be accomplished.",
    },
    {
      name: 'Sarah Jenkins',
      role: 'Head of Global Recruiting at NexaTech',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      badgeLetter: 'N',
      quote: "HireVision AI eliminated our initial screening bottlenecks. Our engineering managers save 15+ hours each week while candidate engagement and satisfaction scores increased by 42%. It has become an indispensable part of our recruitment tech stack.",
    },
    {
      name: 'Marcus Vance',
      role: 'Chief People Officer at CloudScale',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      badgeLetter: 'C',
      quote: "The integrity and focus tracking features of HireVision AI gave our executive team the highest confidence in remote global hiring. We reduced our time-to-offer from 28 days to just 6 days.",
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  const current = testimonials[currentIndex];

  return (
    <section id="customers" className="w-full py-16 sm:py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        
        {/* Section Heading */}
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Happy Customers
          </h2>
        </div>

        {/* Testimonial Dual-Card Structure matching the image */}
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center md:items-stretch gap-4 sm:gap-6">
          
          {/* Left Card: Light Blue Profile Card with Avatar, Orange Badge, and 3D Ribbon Slice */}
          <div className="w-full md:w-64 bg-[#D4E8FC] rounded-3xl p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden border border-blue-200/50 shadow-xs shrink-0 min-h-[220px]">
            
            {/* Top row: Avatar + Orange Badge */}
            <div className="flex items-center justify-between z-10">
              <div className="relative">
                <Image
                  src={current.avatar}
                  alt={current.name}
                  width={60}
                  height={60}
                  className="w-15 h-15 rounded-full object-cover grayscale contrast-125 border-2 border-white shadow-xs"
                />
              </div>

              {/* Orange circular badge matching image */}
              <div className="w-8 h-8 rounded-full bg-[#FF5412] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                {current.badgeLetter}
              </div>
            </div>

            {/* Bottom: Name & Role */}
            <div className="mt-8 z-10">
              <h4 className="text-xs sm:text-sm font-bold text-[#1646E5]">
                {current.name}
              </h4>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                {current.role}
              </p>
            </div>

            {/* Decorative 3D purple corrugated ribbon edge preview on bottom right */}
            <div className="absolute -bottom-6 -right-6 w-24 h-24 pointer-events-none opacity-90">
              <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 30 110 C 50 80, 80 50, 115 30" stroke="#7C3AED" strokeWidth="10" strokeLinecap="round" />
                <path d="M 42 115 C 60 88, 90 60, 120 40" stroke="#9333EA" strokeWidth="8" strokeLinecap="round" />
                <path d="M 54 120 C 70 96, 100 70, 125 50" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* Right Card: Main White Quote Box */}
          <div className="flex-1 bg-white rounded-3xl p-7 sm:p-10 border border-slate-200/80 shadow-[0_12px_36px_rgba(0,0,0,0.04)] flex items-center">
            <blockquote className="text-xs sm:text-[13px] md:text-sm text-slate-600 leading-relaxed font-normal">
              "{current.quote}"
            </blockquote>
          </div>

        </div>

        {/* Carousel Arrow Controls */}
        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            onClick={handlePrev}
            className="w-9 h-9 rounded-full border border-slate-200 hover:border-[#1646E5] hover:text-[#1646E5] text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Previous testimonial"
          >
            <Icon icon="solar:alt-arrow-left-linear" className="w-4 h-4" />
          </button>
          <button
            onClick={handleNext}
            className="w-9 h-9 rounded-full border border-slate-200 hover:border-[#1646E5] hover:text-[#1646E5] text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Next testimonial"
          >
            <Icon icon="solar:alt-arrow-right-linear" className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
}
