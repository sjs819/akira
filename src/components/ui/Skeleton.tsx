import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`shimmer bg-gradient-to-r from-hex-panel via-hex-border to-hex-panel bg-[length:200%_100%] rounded ${className}`} />
);

