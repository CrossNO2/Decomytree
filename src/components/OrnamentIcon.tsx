import type { CSSProperties } from 'react';
import type { OrnamentType } from '@/types/tree';

interface OrnamentIconProps { type: OrnamentType; size?: number; className?: string; style?: CSSProperties; }
const line = { stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

/** A consistent, hand-drawn SVG illustration set for the eight stored ornament types. */
export const OrnamentIcon = ({ type, size = 28, className, style }: OrnamentIconProps): JSX.Element => {
  const shape = (() => {
    switch (type) {
      case 'star':
        return <><path d="M12 2.2 14.8 8l6.3.7-4.6 4.3 1.2 6.3-5.7-3.1-5.7 3.1 1.2-6.3-4.6-4.3L9.2 8 12 2.2Z" fill="currentColor" stroke="none" /><path d="M12 2.2v-1M12 1.2c-.8 0-1.4.5-1.4 1.2" {...line} opacity=".8" /></>;
      case 'snowflake':
        return <g {...line}><path d="M12 2.4v19.2M3.7 7.2l16.6 9.6M3.7 16.8l16.6-9.6" /><path d="m12 2.4 2 2M12 2.4l-2 2M12 21.6l2-2M12 21.6l-2-2M3.7 7.2h2.8M3.7 7.2l.9 2.6M20.3 16.8h-2.8M20.3 16.8l-.9-2.6M3.7 16.8h2.8M3.7 16.8l.9-2.6M20.3 7.2h-2.8M20.3 7.2l-.9 2.6" /></g>;
      case 'bauble':
        return <><path d="M9.2 5.7V3.8h5.6v1.9" fill="none" {...line} /><path d="M10.1 3.8c.2-1.8 3.6-1.8 3.8 0" fill="none" {...line} /><circle cx="12" cy="13.1" r="6.4" fill="currentColor" opacity=".94" stroke="none" /><path d="M7.1 10.8c2.9 1.8 6.9 1.8 9.8 0M8.4 15.2c2.1 1.1 5.1 1.1 7.2 0" fill="none" stroke="white" strokeOpacity=".55" strokeWidth="1" /><path d="m9.4 8.6 1.1-.6" stroke="white" strokeOpacity=".8" strokeWidth="1.2" strokeLinecap="round" /></>;
      case 'mitten':
        return <><path d="M5.3 6.1h13.4v3.3H5.3z" fill="currentColor" opacity=".8" /><path d="M7.1 9.4h10.2v7.2c0 3.3-2 5.1-5.1 5.1H9.7c-2.5 0-3.8-1.5-3.8-3.5v-5.8c0-1.7.5-2.7 1.2-3Z" fill="currentColor" stroke="none" /><path d="M5.7 10h12.6M8 17.2c2.8.8 5.7.8 8.3-.1" fill="none" stroke="white" strokeOpacity=".6" strokeWidth=".9" /><path d="M8.5 6.1c.1-1.5 1.2-2.4 2.2-2.4 1.1 0 1.3 1 1.3 2.4M14 6.1c.1-1.5-.4-2.4-1.1-2.4" fill="none" stroke="currentColor" strokeWidth="1.2" /></>;
      case 'heart':
        return <><path d="M4 6.5h16v12H4z" fill="#F3E7D0" stroke="currentColor" strokeWidth="1.4" /><path d="m4.4 7 7.6 6 7.6-6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /><path d="m4.4 18 5.3-5M19.6 18l-5.3-5" fill="none" stroke="currentColor" strokeWidth="1" opacity=".55" /><circle cx="12" cy="13" r="1.2" fill="currentColor" /></>;
      case 'bell':
        return <><path d="M9.1 5.2V3.4h3.8v1.8" fill="none" {...line} /><path d="M6.7 15.7h10.6l-1.4-2.2V9.2a3.9 3.9 0 0 0-7.8 0v4.3l-1.4 2.2Z" fill="currentColor" stroke="none" /><path d="M6.7 15.7h10.6M9.6 18a2.7 2.7 0 0 0 4.8 0" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M8.5 11.2h7" stroke="white" strokeOpacity=".45" strokeWidth="1" /></>;
      case 'gift':
        return <><path d="M7.2 7.2h9.6l1.1 11H6.1l1.1-11Z" fill="currentColor" opacity=".9" stroke="none" /><path d="M6 7.2h12M8.2 18.2h7.6M8.2 7.2V5.5M15.8 7.2V5.5M8.2 5.5h7.6" fill="none" stroke="#F8D987" strokeWidth="1.1" /><path d="M8.2 5.5h7.6M9.1 3.8v1.7M14.9 3.8v1.7" fill="none" {...line} /><path d="M9.2 8.1v9.1M14.8 8.1v9.1M8.2 12.7h7.6" fill="none" stroke="#F8D987" strokeWidth=".9" /><path d="M9 7.2V3.8c0-.9.7-1.6 1.6-1.6h.1c.8 0 1.3.7 1.3 1.6v3.4M15 7.2V3.8c0-.9-.7-1.6-1.6-1.6h-.1c-.8 0-1.3.7-1.3 1.6v3.4" fill="none" {...line} /><ellipse cx="12" cy="12.5" rx="1.7" ry="2.4" fill="#FFF1A8" opacity=".9" /><path d="M12 10.8v3.4" stroke="#F4C95D" strokeWidth=".7" /></>;
      case 'candy':
        return <><path d="M8.1 20V8.2a4 4 0 0 1 8 0v1.2" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /><path d="M8.1 17.8V8.2a4 4 0 0 1 8 0v1.2" fill="none" stroke="#F7E8D3" strokeWidth="1.6" strokeDasharray="2.4 2.4" strokeLinecap="round" /></>;
    }
  })();
  return <svg aria-hidden="true" className={className} style={style} width={size} height={size} viewBox="0 0 24 24" fill="none">{shape}</svg>;
};
