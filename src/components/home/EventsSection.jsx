'use client';

import { Icon } from '@iconify/react';
import MobiusLoop3D from './MobiusLoop3D';

export default function EventsSection({ onOpenDemo }) {
  const events = [
    {
      name: 'HR Tech World 2026',
      date: '27-28th June 2026',
      location: 'San Francisco',
      bgClass: 'bg-[#FBD6BA] border-orange-200/60 text-slate-900', // Warm apricot
      dotColor: 'bg-[#EA580C]',
    },
    {
      name: 'AI Talent Summit 2026',
      date: '20-22th September 2026',
      location: 'London',
      bgClass: 'bg-[#E3DCF7] border-purple-200/60 text-slate-900', // Soft lavender
      dotColor: 'bg-[#7C3AED]',
    },
    {
      name: 'RecruitCon Global',
      date: '14th November 2026',
      location: 'New York',
      bgClass: 'bg-[#C7E9FB] border-sky-200/60 text-slate-900', // Soft cyan
      dotColor: 'bg-[#0284C7]',
    },
  ];

  return (
    <section id="events" className="relative w-full py-16 sm:py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        
        {/* Section Heading */}
        <div className="mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Let's talk or Meet Us
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
          
          {/* Left Column: 3D Mobius Ribbon Loop */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <MobiusLoop3D />
          </div>

          {/* Right Column: Events Grid */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 tracking-wide mb-6">
              This year we're attending events
            </h3>

            {/* 2x2 Event Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              
              {/* Event Card 1 (Apricot) */}
              <div className={`rounded-2xl p-5 border shadow-xs hover:shadow-md transition-all duration-200 ${events[0].bgClass}`}>
                <h4 className="text-sm font-bold text-slate-900">
                  {events[0].name}
                </h4>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-700">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Icon icon="solar:calendar-linear" className="w-4 h-4 text-slate-600" />
                    <span>{events[0].date}</span>
                  </div>
                  <span className="font-semibold">{events[0].location}</span>
                </div>
              </div>

              {/* Event Card 2 (Lavender) */}
              <div className={`rounded-2xl p-5 border shadow-xs hover:shadow-md transition-all duration-200 ${events[1].bgClass}`}>
                <h4 className="text-sm font-bold text-slate-900">
                  {events[1].name}
                </h4>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-700">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Icon icon="solar:calendar-linear" className="w-4 h-4 text-slate-600" />
                    <span>{events[1].date}</span>
                  </div>
                  <span className="font-semibold">{events[1].location}</span>
                </div>
              </div>

              {/* Event Card 3 (Soft Cyan) */}
              <div className={`rounded-2xl p-5 border shadow-xs hover:shadow-md transition-all duration-200 ${events[2].bgClass}`}>
                <h4 className="text-sm font-bold text-slate-900">
                  {events[2].name}
                </h4>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-700">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Icon icon="solar:calendar-linear" className="w-4 h-4 text-slate-600" />
                    <span>{events[2].date}</span>
                  </div>
                  <span className="font-semibold">{events[2].location}</span>
                </div>
              </div>

              {/* Event Card 4: White "See the full list" Card */}
              <button
                onClick={() => onOpenDemo('events-list')}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md hover:border-[#1646E5] flex items-center justify-center text-center transition-all duration-200 cursor-pointer group"
              >
                <span className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-[#1646E5] transition-colors">
                  See the full list
                </span>
              </button>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
