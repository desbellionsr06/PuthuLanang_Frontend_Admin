'use client';

import React from 'react';

export interface MetricItem {
  title: string;
  value: string;
  desc: string;
  icon: React.ReactNode;
  borderColor?: string;
}

interface MetricCardProps {
  metric: MetricItem;
  index?: number;
  isLoading?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  metric,
  index = 0,
  isLoading = false,
}) => {
  return (
    <div
      style={{ animationDelay: `${index * 65}ms` }}
      className="bg-[#2A1D16] border border-[#3E2C22] hover:border-amber-500/40 p-5 sm:p-6 rounded-2xl shadow-xl hover:shadow-2xl hover:shadow-[#D49B42]/10 flex flex-col justify-between space-y-3 transition-all duration-200 ease-out hover:-translate-y-0.5 group animate-slide-up"
    >
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-[#C5B8A8] group-hover:text-[#F8F4EC] transition-colors">
          {metric.title}
        </span>
        <div className="w-9 h-9 rounded-xl bg-[#1E1510] border border-[#3E2C22] group-hover:border-amber-500/40 flex items-center justify-center group-hover:scale-105 transition-all duration-200">
          {metric.icon}
        </div>
      </div>

      <div>
        {isLoading ? (
          <div className="h-7 w-20 rounded-lg skeleton-shimmer mb-1.5" />
        ) : (
          <p className="text-xl sm:text-2xl font-extrabold text-[#F8F4EC] tracking-tight">
            {metric.value}
          </p>
        )}
        <p className="text-[11px] text-[#D49B42] font-semibold mt-0.5">
          {metric.desc}
        </p>
      </div>
    </div>
  );
};
