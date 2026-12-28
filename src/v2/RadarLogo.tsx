import React from 'react';
import {useCurrentFrame} from 'remotion';
import {prog} from '../lib/motion';
import {APP, colors, fontFamily} from '../lib/theme';

/** radar wordmark, bottom-right, inside the TikTok safe zone (clear of the action buttons, above the caption area). */
export const RadarLogo: React.FC = () => {
  const f = useCurrentFrame();
  const o = prog(f, 6, 18);
  return (
    <div style={{position: 'absolute', right: APP.right, bottom: APP.bottom + 6, display: 'flex', alignItems: 'center', gap: 12, opacity: o}}>
      <svg width={50} height={50} viewBox="-26 -26 52 52">
        <circle r={22} fill="none" stroke={colors.ink} strokeWidth={4} />
        <circle r={11} fill="none" stroke={colors.ink} strokeWidth={3.5} />
        <path d="M0 0 L16 -16" stroke={colors.ink} strokeWidth={4} strokeLinecap="round" />
        <circle cx={13} cy={5} r={4.5} fill={colors.veto} />
      </svg>
      <span style={{fontFamily: fontFamily.display, fontWeight: 700, fontSize: 44, letterSpacing: '-0.02em', color: colors.ink, lineHeight: 1}}>radar</span>
    </div>
  );
};
