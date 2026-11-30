'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';

export default function DashboardView() {
  const [taskFilter, setTaskFilter] = useState('Today');

  const tasks = [
    {
      id: 1,
      title: 'Senior AI Developer - System Architecture',
      subtitle: '45m autonomous video interview screening',
      badgeBg: 'bg-[#FFEDD5] text-[#EA580C]',
      icon: 'solar:videocamera-record-bold',
      status: 'pending',
    },
    {
      id: 2,
      title: 'ML Platform Lead - Live Coding & Sandbox',
      subtitle: 'Candidate completed 4 algorithms, scorecard ready',
      badgeBg: 'bg-[#E0F2FE] text-[#0284C7]',
      icon: 'solar:code-circle-bold',
      status: 'completed',
    },
    {
      id: 3,
      title: 'HR Talent Partner - Behavioral AI Screening',
      subtitle: 'Voice assessment across 3 situational rubrics',
      badgeBg: 'bg-[#FCE7F3] text-[#DB2777]',
      icon: 'solar:chat-round-line-bold',
      status: 'completed',
    },
    {
      id: 4,
      title: 'Distributed Systems Engineer - Code Review',
      subtitle: 'Focus tracking and anti-cheat analysis 99.4%',
      badgeBg: 'bg-[#EDE9FE] text-[#7C3AED]',
      icon: 'solar:shield-check-bold',
      status: 'completed',
    },
  ];

  const meetings = [
    {
      role: 'Staff AI Engineer',
      time: '6:45 PM',
      platform: 'Google Meet',
      icon: 'logos:google-meet',
    },
    {
      role: 'Lead ML Scientist',
      time: '7:30 PM',
      platform: 'HireVision WebRTC',
      icon: 'solar:videocamera-bold',
      isBrand: true,
    },
  ];

  const tickets = [
    {
      name: 'Jacob Martinez',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
      message: 'Completed AI video interview with 92% technical score.',
    },
    {
      name: 'Luke Bell',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
      message: 'Anti-cheat integrity report verified with zero focus anomalies.',
    },
    {
      name: 'Connor Mitchell',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80',
      message: 'Candidate requested interview rescheduling for Thursday.',
    },
  ];

  const metrics = [
    {
      label: 'Top Performers (90%+)',
      count: 84,
      score: 'Score: 94.5%',
      percent: 88,
      color: 'bg-[#7C3AED]',
    },
    {
      label: 'Qualified (75-89%)',
      count: 142,
      score: 'Score: 82.1%',
      percent: 74,
      color: 'bg-[#EF4444]',
    },
    {
      label: 'In Review (60-74%)',
      count: 65,
      score: 'Score: 68.3%',
      percent: 55,
      color: 'bg-[#0284C7]',
    },
    {
      label: 'Passed Initial Screener',
      count: 210,
      score: 'Score: 79.0%',
      percent: 65,
      color: 'bg-[#10B981]',
    },
    {
      label: 'Pending Interview Assessment',
      count: 38,
      score: 'Awaiting',
      percent: 32,
      color: 'bg-[#F59E0B]',
    },
  ];

  return (
    <div className="space-y-6">
      
      {/* Title & Subtitle matching reference */}
      <div>
        <p className="text-xs sm:text-[13px] font-medium text-slate-500">
          Manage and track your candidate evaluations
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5">
          Interview Dashboard
        </h1>
      </div>

      {/* Main Grid matching reference layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column (4 cols): My Tasks / Active Evaluations */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] space-y-6">
          
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Evaluation Tasks
            </h2>
            <Link
              href="/company/candidate"
              className="w-7 h-7 rounded-full bg-slate-100 hover:bg-[#1646E5] hover:text-white text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              title="Add Candidate"
            >
              <Icon icon="solar:add-circle-linear" className="w-4 h-4" />
            </Link>
          </div>

          {/* Today / Tomorrow Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTaskFilter('Today')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                taskFilter === 'Today'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setTaskFilter('Tomorrow')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                taskFilter === 'Tomorrow'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              Tomorrow
            </button>
          </div>

          {/* Section Indicator */}
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 pt-1">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] flex items-center justify-center font-bold">
                12
              </span>
              <span>On Going Evaluations</span>
            </div>
            <Icon icon="solar:alt-arrow-down-linear" className="w-4 h-4 text-slate-400" />
          </div>

          {/* Task Cards List */}
          <div className="space-y-3.5">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="p-4 rounded-2xl border border-slate-100 hover:border-slate-200 bg-white hover:bg-slate-50/50 transition-all shadow-2xs group flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${task.badgeBg}`}>
                    <Icon icon={task.icon} className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 group-hover:text-[#1646E5] transition-colors leading-snug">
                      {task.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium mt-1 leading-snug">
                      {task.subtitle}
                    </p>
                  </div>
                </div>

                <div className="pt-0.5 text-slate-400 group-hover:text-[#1646E5] transition-colors">
                  <Icon icon="solar:check-circle-linear" className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Middle Column (5 cols): Overview Charts & Progress Bars */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Top Row: Two Half Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Card 1: Pipeline Overview (Donut Chart) */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  Pipeline Overview
                </h3>
                <Icon icon="solar:arrow-right-up-linear" className="w-4 h-4 text-slate-400" />
              </div>

              {/* Donut SVG Ring */}
              <div className="relative w-36 h-36 mx-auto my-3 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                  {/* Background Circle */}
                  <circle cx="50" cy="50" r="38" stroke="#F1F5F9" strokeWidth="11" fill="none" />
                  {/* Segment 1: Completed (Blue) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    stroke="#1646E5"
                    strokeWidth="11"
                    strokeDasharray="238.76"
                    strokeDashoffset="120"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Segment 2: In Progress (Orange) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    stroke="#FF5412"
                    strokeWidth="11"
                    strokeDasharray="238.76"
                    strokeDashoffset="190"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </div>

              {/* Legend matching reference */}
              <div className="space-y-1.5 text-center pt-2">
                <div className="flex items-center justify-center gap-3 text-[11px] font-semibold text-slate-600">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#FF5412]" /> In Progress: 14
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#1646E5]" /> Completed: 32
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium">
                  Scheduled Interviews: 54
                </p>
              </div>
            </div>

            {/* Card 2: Interview Volume & Velocity (Line Graph) */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  Interview Velocity
                </h3>
                <Icon icon="solar:arrow-right-up-linear" className="w-4 h-4 text-slate-400" />
              </div>

              {/* Line Chart Illustration */}
              <div className="my-2">
                <div className="text-[10px] font-bold text-slate-700 space-y-0.5 mb-2">
                  <p className="flex items-center gap-1.5 text-blue-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600" /> Total Evaluated: 24,600
                  </p>
                  <p className="flex items-center gap-1.5 text-orange-500">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500" /> Recommended: 13,290
                  </p>
                </div>

                <svg viewBox="0 0 200 70" className="w-full h-18 overflow-visible">
                  {/* Wave Blue */}
                  <path
                    d="M 0 50 Q 30 30, 60 45 T 120 25 T 160 35 T 200 15"
                    fill="none"
                    stroke="#1646E5"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {/* Wave Orange */}
                  <path
                    d="M 0 62 Q 30 55, 60 58 T 120 45 T 160 50 T 200 35"
                    fill="none"
                    stroke="#FF5412"
                    strokeWidth="2"
                    strokeDasharray="3 3"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Months X-axis */}
                <div className="flex items-center justify-between text-[9px] text-slate-400 font-medium pt-1">
                  <span>Jan</span>
                  <span>Feb</span>
                  <span>Mar</span>
                  <span>Apr</span>
                  <span>May</span>
                  <span>Jun</span>
                  <span>Jul</span>
                </div>
              </div>

              <div className="pt-2 text-[10px] text-slate-400 text-center border-t border-slate-100">
                +28.4% assessment velocity this quarter
              </div>
            </div>

          </div>

          {/* Bottom Card: Evaluation Scorecards Overview (Horizontal Bars) */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Scorecard Distribution Overview
              </h3>
              <Icon icon="solar:tuning-2-linear" className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-4 pt-1">
              {metrics.map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {item.label}
                    </span>
                    <span className="font-mono text-slate-500 font-medium">
                      {item.count} | {item.score}
                    </span>
                  </div>

                  <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column (3 cols): Meetings & Open Review Tickets */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Card 1: My Meetings */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Live AI Interviews
              </h3>
              <Icon icon="solar:calendar-linear" className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-3">
              {meetings.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-100 flex items-center justify-between group hover:border-slate-200 transition-colors"
                >
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      {m.time}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 mt-0.5">
                      {m.role}
                    </h4>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-1 font-medium">
                      {m.isBrand ? (
                        <Icon icon="solar:eye-bold" className="w-3.5 h-3.5 text-[#1646E5]" />
                      ) : (
                        <Icon icon="logos:google-meet" className="w-3.5 h-3.5" />
                      )}
                      <span>{m.platform}</span>
                    </p>
                  </div>

                  <Icon
                    icon="solar:arrow-right-up-linear"
                    className="w-4 h-4 text-slate-400 group-hover:text-[#1646E5] transition-colors"
                  />
                </div>
              ))}
            </div>

            <div className="pt-2 text-center">
              <Link
                href="/company/interview"
                className="text-xs font-semibold text-[#1646E5] hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <span>See All Sessions</span>
                <Icon icon="solar:alt-arrow-right-linear" className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 2: Open Review Tickets */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Pending Approvals
              </h3>
              <Icon icon="solar:tuning-2-linear" className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-3">
              {tickets.map((t, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-100 space-y-2 hover:border-slate-200 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Image
                      src={t.avatar}
                      alt={t.name}
                      width={28}
                      height={28}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <h4 className="text-xs font-bold text-slate-900">
                      {t.name}
                    </h4>
                  </div>

                  <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                    {t.message}
                  </p>

                  <div className="pt-1">
                    <button className="text-[11px] font-bold text-[#1646E5] hover:text-[#1238BE] hover:underline cursor-pointer flex items-center gap-1">
                      <span>Check</span>
                      <Icon icon="solar:alt-arrow-right-linear" className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
