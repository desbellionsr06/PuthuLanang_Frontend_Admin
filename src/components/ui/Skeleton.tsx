import React from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  label,
  ...props
}) => (
  <div
    {...props}
    role={label ? 'status' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    className={`skeleton-shimmer rounded ${className}`}
  />
);