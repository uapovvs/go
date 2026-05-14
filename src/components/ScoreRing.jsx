import React, { useEffect, useRef } from 'react';

/**
 * Animated ring showing progress 0–100
 */
export default function ScoreRing({ percent, size = 160, stroke = 12, color = '#6366f1' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;
  const circRef = useRef(null);

  useEffect(() => {
    if (!circRef.current) return;
    circRef.current.style.strokeDashoffset = circ;
    requestAnimationFrame(() => {
      circRef.current.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)';
      circRef.current.style.strokeDashoffset = offset;
    });
  }, [offset, circ]);

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      {/* track */}
      <circle cx={size/2} cy={size/2} r={r}
        fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
      {/* progress */}
      <circle ref={circRef} cx={size/2} cy={size/2} r={r}
        fill="none" stroke={color} strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ}
      />
    </svg>
  );
}
