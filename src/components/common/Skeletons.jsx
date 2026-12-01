/**
 * Pure-CSS lightweight Skeleton loaders for the entire HireVision AI site,
 * Company Portal views, and Candidate Proctored Interview Room.
 * Zero JavaScript runtime overhead; fluid layouts with brand-aligned styling.
 */

export function SkeletonBlock({ className = '', dark = false }) {
  return (
    <div
      aria-hidden="true"
      className={`${dark ? 'hv-skeleton-dark' : 'hv-skeleton'} rounded-xl ${className}`}
    />
  );
}

/** Public website & marketing route skeleton (src/app/loading.js) */
export function SitePageSkeleton() {
  return (
    <div className="min-h-screen w-full bg-[#F4F7FC]" aria-busy="true" aria-label="Loading page">
      {/* Navbar skeleton */}
      <div className="w-full bg-white border-b border-slate-200/80">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 h-20 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-9 w-9 rounded-xl" />
            <SkeletonBlock className="h-6 w-36 rounded-lg" />
          </div>
          <div className="hidden md:flex items-center gap-6">
            <SkeletonBlock className="h-4 w-20 rounded-md" />
            <SkeletonBlock className="h-4 w-24 rounded-md" />
            <SkeletonBlock className="h-4 w-20 rounded-md" />
            <SkeletonBlock className="h-4 w-16 rounded-md" />
          </div>
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-10 w-24 rounded-full" />
            <SkeletonBlock className="h-10 w-28 rounded-full" />
          </div>
        </div>
      </div>

      {/* Hero skeleton */}
      <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <SkeletonBlock className="h-7 w-52 rounded-full" />
            <SkeletonBlock className="h-12 w-full rounded-2xl" />
            <SkeletonBlock className="h-12 w-4/5 rounded-2xl" />
            <SkeletonBlock className="h-5 w-11/12 rounded-lg" />
            <SkeletonBlock className="h-5 w-3/4 rounded-lg" />
            <div className="flex flex-wrap gap-4 pt-3">
              <SkeletonBlock className="h-12 w-40 rounded-full" />
              <SkeletonBlock className="h-12 w-36 rounded-full" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <SkeletonBlock className="h-72 sm:h-80 w-full rounded-3xl" />
          </div>
        </div>

        {/* Feature cards skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-14">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-200/70 p-6 space-y-4 shadow-xs"
            >
              <SkeletonBlock className="h-11 w-11 rounded-xl" />
              <SkeletonBlock className="h-5 w-32 rounded-lg" />
              <SkeletonBlock className="h-4 w-full rounded-md" />
              <SkeletonBlock className="h-4 w-5/6 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Company Portal route transition shell skeleton (src/app/company/loading.js) */
export function CompanyShellSkeleton() {
  return (
    <div
      className="flex min-h-screen w-full bg-[#F4F7FC]"
      aria-busy="true"
      aria-label="Loading company workspace"
    >
      {/* Sidebar skeleton */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-white border-r border-slate-200/80 p-5 gap-6">
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-10 w-10 rounded-xl" />
          <div className="space-y-1.5 flex-1">
            <SkeletonBlock className="h-4 w-28 rounded-md" />
            <SkeletonBlock className="h-3 w-20 rounded-md" />
          </div>
        </div>
        <div className="space-y-2.5 pt-2">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonBlock key={i} className="h-11 w-full rounded-xl" />
          ))}
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header bar */}
        <header className="h-20 bg-white border-b border-slate-200/80 px-6 lg:px-10 flex items-center justify-between gap-4">
          <SkeletonBlock className="h-10 w-64 max-w-[55%] rounded-xl" />
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-10 w-10 rounded-xl" />
            <SkeletonBlock className="h-10 w-36 rounded-xl" />
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 p-6 lg:p-10 space-y-6">
          <CompanyDashboardSkeleton />
        </main>
      </div>
    </div>
  );
}

/** Dashboard content skeleton */
export function CompanyDashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard metrics">
      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <SkeletonBlock className="h-4 w-28 rounded-md" />
              <SkeletonBlock className="h-9 w-9 rounded-xl" />
            </div>
            <SkeletonBlock className="h-8 w-20 rounded-lg" />
            <SkeletonBlock className="h-3 w-36 rounded-md" />
          </div>
        ))}
      </div>

      {/* Main 2-column dashboard panels */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <SkeletonBlock className="h-5 w-48 rounded-md" />
            <SkeletonBlock className="h-8 w-28 rounded-xl" />
          </div>
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-100"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <SkeletonBlock className="h-10 w-10 rounded-xl shrink-0" />
                <div className="space-y-2 flex-1">
                  <SkeletonBlock className="h-4 w-48 max-w-full rounded-md" />
                  <SkeletonBlock className="h-3 w-36 rounded-md" />
                </div>
              </div>
              <SkeletonBlock className="h-6 w-20 rounded-full shrink-0" />
            </div>
          ))}
        </div>

        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <SkeletonBlock className="h-5 w-44 rounded-md" />
          <div className="flex items-center justify-center py-4">
            <SkeletonBlock className="h-44 w-44 rounded-full" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((item) => (
              <SkeletonBlock key={item} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Table + toolbar skeleton for Candidates, Users/Reviewers, and Interviews */
export function CompanyTableSkeleton({ rows = 6, kpiCards = 4 }) {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading records">
      {kpiCards > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {Array.from({ length: kpiCards }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <SkeletonBlock className="h-4 w-28 rounded-md" />
                <SkeletonBlock className="h-9 w-9 rounded-xl" />
              </div>
              <SkeletonBlock className="h-8 w-16 rounded-lg" />
              <SkeletonBlock className="h-3 w-32 rounded-md" />
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        {/* Toolbar */}
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <SkeletonBlock className="h-10 w-64 max-w-full rounded-xl" />
            <SkeletonBlock className="h-10 w-32 rounded-xl hidden sm:block" />
          </div>
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-10 w-28 rounded-xl" />
            <SkeletonBlock className="h-10 w-36 rounded-xl" />
          </div>
        </div>

        {/* Table rows */}
        <div className="divide-y divide-slate-100">
          {Array.from({ length: rows }).map((_, r) => (
            <div key={r} className="px-5 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <SkeletonBlock className="h-10 w-10 rounded-full shrink-0" />
                <div className="space-y-2 flex-1 min-w-0">
                  <SkeletonBlock className="h-4 w-44 max-w-[75%] rounded-md" />
                  <SkeletonBlock className="h-3 w-56 max-w-[90%] rounded-md" />
                </div>
              </div>
              <SkeletonBlock className="h-6 w-24 rounded-full hidden md:block shrink-0" />
              <SkeletonBlock className="h-6 w-20 rounded-full shrink-0" />
              <SkeletonBlock className="h-8 w-20 rounded-lg shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Profile & Company Settings skeleton */
export function CompanyProfileSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading profile settings">
      <div className="flex gap-3">
        <SkeletonBlock className="h-11 w-40 rounded-xl" />
        <SkeletonBlock className="h-11 w-40 rounded-xl" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 space-y-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <SkeletonBlock className="h-20 w-20 rounded-2xl shrink-0" />
            <div className="space-y-2.5">
              <SkeletonBlock className="h-6 w-48 rounded-lg" />
              <SkeletonBlock className="h-4 w-64 rounded-md" />
              <SkeletonBlock className="h-5 w-28 rounded-full" />
            </div>
          </div>
          <SkeletonBlock className="h-10 w-36 rounded-xl" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="space-y-2">
              <SkeletonBlock className="h-3.5 w-28 rounded-md" />
              <SkeletonBlock className="h-11 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Subscription & Licensing Hub skeleton */
export function CompanySubscriptionSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading subscription">
      {/* Contract hero banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xs">
        <div className="space-y-3 flex-1">
          <SkeletonBlock className="h-6 w-36 rounded-full" />
          <SkeletonBlock className="h-8 w-72 max-w-full rounded-xl" />
          <SkeletonBlock className="h-4 w-96 max-w-full rounded-md" />
        </div>
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-11 w-40 rounded-xl" />
        </div>
      </div>

      {/* Gauges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 shadow-xs"
          >
            <SkeletonBlock className="h-4 w-32 rounded-md" />
            <SkeletonBlock className="h-7 w-24 rounded-lg" />
            <SkeletonBlock className="h-2.5 w-full rounded-full" />
            <SkeletonBlock className="h-3 w-28 rounded-md" />
          </div>
        ))}
      </div>

      {/* Modules + Invoices */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <SkeletonBlock className="h-5 w-44 rounded-md" />
          {[0, 1, 2, 3].map((i) => (
            <SkeletonBlock key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <SkeletonBlock className="h-5 w-40 rounded-md" />
          {[0, 1, 2, 3].map((i) => (
            <SkeletonBlock key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Notifications feed skeleton */
export function CompanyNotificationsSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading notifications">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <SkeletonBlock className="h-10 w-28 rounded-xl" />
          <SkeletonBlock className="h-10 w-28 rounded-xl" />
          <SkeletonBlock className="h-10 w-32 rounded-xl" />
        </div>
        <SkeletonBlock className="h-10 w-40 rounded-xl" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="p-5 flex items-start gap-4">
            <SkeletonBlock className="h-11 w-11 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2">
              <SkeletonBlock className="h-4 w-56 max-w-[75%] rounded-md" />
              <SkeletonBlock className="h-3.5 w-full max-w-2xl rounded-md" />
              <SkeletonBlock className="h-3 w-28 rounded-md" />
            </div>
            <SkeletonBlock className="h-8 w-20 rounded-lg shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Candidate Proctored Interview Room skeleton (src/app/interview/loading.js) */
export function InterviewRoomSkeleton() {
  return (
    <div
      className="min-h-screen w-full bg-[#0F172A] text-white flex flex-col"
      aria-busy="true"
      aria-label="Loading interview environment"
    >
      {/* Top dark bar */}
      <div className="w-full border-b border-slate-800 px-6 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <SkeletonBlock dark className="h-8 w-8 rounded-lg" />
          <SkeletonBlock dark className="h-5 w-40 rounded-md" />
        </div>
        <div className="flex items-center gap-3">
          <SkeletonBlock dark className="h-8 w-28 rounded-full" />
          <SkeletonBlock dark className="h-8 w-24 rounded-xl" />
        </div>
      </div>

      {/* Main body */}
      <div className="flex-1 w-full px-6 sm:px-8 lg:px-12 py-10 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
            <SkeletonBlock dark className="h-6 w-44 rounded-full" />
            <SkeletonBlock dark className="h-9 w-3/4 rounded-xl" />
            <SkeletonBlock dark className="h-4 w-full rounded-md" />
            <SkeletonBlock dark className="h-4 w-5/6 rounded-md" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <SkeletonBlock dark className="h-24 w-full rounded-xl" />
              <SkeletonBlock dark className="h-24 w-full rounded-xl" />
              <SkeletonBlock dark className="h-24 w-full rounded-xl" />
            </div>
            <SkeletonBlock dark className="h-12 w-52 rounded-xl" />
          </div>
          <div className="lg:col-span-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <SkeletonBlock dark className="h-5 w-36 rounded-md" />
            <SkeletonBlock dark className="h-48 w-full rounded-xl" />
            <SkeletonBlock dark className="h-4 w-full rounded-md" />
            <SkeletonBlock dark className="h-4 w-2/3 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
