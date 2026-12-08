'use client';

import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';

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
    <article
      style={{ animationDelay: `${index * 65}ms` }}
      aria-busy={isLoading}
      className="min-w-0 bg-heritage-card border border-heritage-border hover:border-amber-500/40 p-5 sm:p-6 rounded-2xl shadow-xl hover:shadow-2xl hover:shadow-heritage-amber/10 flex flex-col justify-between space-y-3 transition-all duration-200 ease-out hover:-translate-y-0.5 group animate-slide-up"
    >
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-heritage-tan group-hover:text-heritage-cream transition-colors">
          {metric.title}
        </span>
        <div aria-hidden="true" className="w-9 h-9 rounded-xl bg-heritage-wood border border-heritage-border group-hover:border-amber-500/40 flex items-center justify-center group-hover:scale-105 transition-all duration-200">
          {metric.icon}
        </div>
      </div>

      <div>
        {isLoading ? (
          <Skeleton label={`Memuat ${metric.title}`} className="h-7 w-20 rounded-lg mb-1.5" />
        ) : (
          <p className="text-xl sm:text-2xl font-extrabold text-heritage-cream tracking-tight">
            {metric.value}
          </p>
        )}
        <p className="text-[11px] text-heritage-amber font-semibold mt-0.5">
          {metric.desc}
        </p>
      </div>
    </article>
  );
};
