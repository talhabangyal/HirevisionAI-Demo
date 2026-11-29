'use client';

import Image from 'next/image';
import { Icon } from '@iconify/react';

export default function LeadershipSection() {
  const team = [
    {
      name: 'Benjamin Mitchell',
      role: 'CEO & Co-Founder',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    },
    {
      name: 'Alexander Johnson',
      role: 'Co-Founder & AI Director',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    },
    {
      name: 'Christopher Williams',
      role: 'Head of Talent Intelligence',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    },
    {
      name: 'Daniel Anderson',
      role: 'VP Enterprise Solutions',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
    },
  ];

  return (
    <section id="team" className="relative w-full py-16 sm:py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Soft Blue Brand Card */}
          <div className="lg:col-span-5 bg-[#EAF2FB] rounded-3xl p-8 sm:p-10 lg:p-12 flex flex-col justify-between border border-blue-100/50">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#143AA2] tracking-tight">
                Leadership team
              </h2>

              <p className="mt-8 text-xs sm:text-[13px] font-bold text-[#143AA2] uppercase tracking-wider leading-relaxed">
                OUR PHILOSOPHY OF CONTINUAL INNOVATION FUELS THE GROWTH OF RECRUITERS, TALENT TEAMS AND ENTERPRISE. WE MAKE THE{' '}
                <span className="relative inline-block text-[#FF5412] underline decoration-2 underline-offset-2 decoration-[#FF5412]">
                  WORKDAY SIMPLER
                </span>{' '}
                FOR OUR PARTNERS.
              </p>

              <p className="mt-6 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                We're three steps ahead because we're nimble, and continually investing in state-of-the-art technologies, partnerships, and human talent.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-blue-200/40 flex items-center gap-3 text-xs text-[#143AA2] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#1646E5] animate-ping" />
              Global leadership headquartered in San Francisco & London
            </div>
          </div>

          {/* Right Column: 4 Member Cards Layout (3 top, 1 bottom centered) */}
          <div className="lg:col-span-7 flex flex-col justify-center gap-6">
            
            {/* Top Row: 3 Member Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              {team.slice(0, 3).map((member, idx) => (
                <div
                  key={idx}
                  className="bg-[#F0F5FA] rounded-2xl p-6 flex flex-col items-center text-center border border-slate-200/50 hover:bg-[#E9F0F8] transition-all duration-200 hover:-translate-y-1"
                >
                  {/* Portrait with Badge */}
                  <div className="relative mb-4">
                    <Image
                      src={member.image}
                      alt={member.name}
                      width={80}
                      height={80}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover grayscale contrast-125 border-2 border-white shadow-sm"
                    />
                    {/* Tiny Blue Badge matching reference */}
                    <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#1646E5] text-white flex items-center justify-center shadow-xs">
                      <Icon icon="solar:link-bold" className="w-2.5 h-2.5" />
                    </div>
                  </div>

                  <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                    {member.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium mt-1">
                    {member.role}
                  </p>
                </div>
              ))}
            </div>

            {/* Bottom Row: 1 Centered Card */}
            <div className="flex justify-center">
              <div className="w-full sm:w-1/3 bg-[#F0F5FA] rounded-2xl p-6 flex flex-col items-center text-center border border-slate-200/50 hover:bg-[#E9F0F8] transition-all duration-200 hover:-translate-y-1">
                {/* Portrait with Badge */}
                <div className="relative mb-4">
                  <Image
                    src={team[3].image}
                    alt={team[3].name}
                    width={80}
                    height={80}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover grayscale contrast-125 border-2 border-white shadow-sm"
                  />
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#1646E5] text-white flex items-center justify-center shadow-xs">
                    <Icon icon="solar:link-bold" className="w-2.5 h-2.5" />
                  </div>
                </div>

                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  {team[3].name}
                </h3>
                <p className="text-[11px] text-slate-500 font-medium mt-1">
                  {team[3].role}
                </p>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
