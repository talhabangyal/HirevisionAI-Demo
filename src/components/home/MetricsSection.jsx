'use client';

export default function MetricsSection() {
  const stats = [
    {
      value: '6.2 M',
      label: 'AI interviews evaluated to date',
    },
    {
      value: '278',
      label: 'Partners worldwide',
    },
    {
      value: '19',
      label: 'Years of combined AI expertise',
    },
    {
      value: '1269',
      label: 'Hiring teams worldwide and active',
    },
  ];

  return (
    <section className="w-full py-14 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((item, idx) => (
            <div
              key={idx}
              className="bg-[#EEF4FB] rounded-2xl p-6 sm:p-7 flex flex-col justify-center border border-blue-100/50 hover:bg-[#E7F0FA] transition-colors duration-200"
            >
              <div className="text-3xl sm:text-4xl font-extrabold text-[#1646E5] tracking-tight">
                {item.value}
              </div>
              <p className="mt-2 text-xs sm:text-[13px] font-medium text-slate-500 leading-snug">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
