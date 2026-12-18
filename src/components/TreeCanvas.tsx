import { memo, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { OrnamentIcon } from '@/components/OrnamentIcon';
import type { OrnamentType, WishMetadata } from '@/types/tree';

interface TreeCanvasProps { wishes: WishMetadata[]; onWishClick: (wish: WishMetadata) => void; }
interface OrnamentPosition { x: number; y: number; scale: number; rotate: number; }

const fallbackPositions: OrnamentPosition[] = [
  { x: 50, y: 27, scale: .8, rotate: -8 }, { x: 40, y: 37, scale: .9, rotate: 9 }, { x: 61, y: 38, scale: .85, rotate: -5 },
  { x: 31, y: 48, scale: .95, rotate: -9 }, { x: 50, y: 48, scale: .9, rotate: 7 }, { x: 70, y: 49, scale: .9, rotate: 12 },
  { x: 24, y: 61, scale: 1, rotate: 4 }, { x: 42, y: 60, scale: .92, rotate: -7 }, { x: 61, y: 61, scale: 1, rotate: 8 }, { x: 77, y: 62, scale: .92, rotate: -4 },
  { x: 32, y: 73, scale: .98, rotate: -10 }, { x: 53, y: 73, scale: 1, rotate: 6 }, { x: 70, y: 74, scale: 1, rotate: 10 },
];
const ornamentColors: Record<OrnamentType, string> = { star: '#F6CC71', bell: '#E2B45E', bauble: '#D97A68', candy: '#E7A298', mitten: '#E0A7AD', snowflake: '#B4DBD5', heart: '#E07B79', gift: '#8BB9A1' };

export const TreeCanvas = memo(({ wishes, onWishClick }: TreeCanvasProps): JSX.Element => {
  const reduceMotion = useReducedMotion();
  const visibleWishes = useMemo(() => wishes.slice(-fallbackPositions.length), [wishes]);
  return (
    <div className="relative mx-auto aspect-[.82] w-full max-w-[650px] select-none sm:aspect-[.88]" aria-label="Cây thông Giáng Sinh với những lời chúc">
      <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 112" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="pine-deep" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7CA38D" /><stop offset=".36" stopColor="#3E725C" /><stop offset="1" stopColor="#153F36" /></linearGradient>
          <linearGradient id="pine-mid" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#6C967B" /><stop offset="1" stopColor="#2A5A49" /></linearGradient>
          <linearGradient id="bark" x1="0" x2="1"><stop stopColor="#9A6E4F" /><stop offset=".5" stopColor="#6B4633" /><stop offset="1" stopColor="#4A3027" /></linearGradient>
          <filter id="pine-shadow"><feDropShadow dx="0" dy="3" stdDeviation="2.8" floodColor="#0B2D26" floodOpacity=".3" /></filter>
          <filter id="light-glow"><feGaussianBlur stdDeviation="1.1" /></filter>
        </defs>
        <ellipse cx="50" cy="108" rx="42" ry="2.7" fill="#153B32" opacity=".16" />
        <path d="M44 86h12v21H44z" fill="url(#bark)" /><path d="M48 86h3v21h-3z" fill="#C18B62" opacity=".22" />
        <path d="M50 8 40 28l4-.2-12 19 5-.2-17 22 6-.2L9 94c16-2 27-3 41-2 16 0 25 2 41 2L74 69l7 .4-17-22 5 .4-12-19 4 .2L50 8Z" fill="url(#pine-deep)" filter="url(#pine-shadow)" />
        <path d="M50 20 35 47l6-.1L22 70c10-2 19-2 28-1 12 0 20 1 28 2L59 47l6 .1L50 20Z" fill="url(#pine-mid)" opacity=".75" />
        <path d="M50 8 40 28l4-.2-12 19 5-.2-17 22 6-.2L9 94c16-2 27-3 41-2 16 0 25 2 41 2L74 69l7 .4-17-22 5 .4-12-19 4 .2L50 8Z" fill="none" stroke="#A7C8B0" strokeOpacity=".26" strokeWidth=".65" />
        <path d="M16 87c18-1 31 1 68-1M26 67c15-1 27 1 48 0M35 45c9-1 19 1 30 0M43 28c5 0 9 .5 14 0" fill="none" stroke="#B8D5BE" strokeOpacity=".22" strokeWidth=".8" strokeLinecap="round" />
        <path d="M18 88c12-6 22-7 33-2 12-6 25-6 33 1" fill="none" stroke="#E4C87B" strokeOpacity=".42" strokeWidth=".8" strokeDasharray=".5 6" strokeLinecap="round" />
        <g fill="#E5B65A"><circle cx="35" cy="68" r="1" /><circle cx="45" cy="83" r="1" /><circle cx="62" cy="80" r="1" /><circle cx="70" cy="62" r="1" /><circle cx="44" cy="45" r=".85" /><circle cx="56" cy="52" r=".85" /></g>
        <g fill="#C94E4E" stroke="#F3C778" strokeWidth=".35"><circle cx="28" cy="79" r="1.8" /><circle cx="71" cy="82" r="1.8" /><circle cx="57" cy="65" r="1.6" /></g>
        <g fill="#E5B65A"><circle cx="40" cy="57" r="1.45" /><circle cx="63" cy="73" r="1.45" /></g>
        <g fill="#FFF1B0" opacity=".5" filter="url(#light-glow)"><circle cx="35" cy="68" r="2.2" /><circle cx="45" cy="83" r="2.2" /><circle cx="70" cy="62" r="2.1" /></g>
        <path d="m50 1 1.8 4 4.4.45-3.3 2.9 1 4.4-3.9-2.3-3.9 2.3 1-4.4-3.3-2.9 4.4-.45L50 1Z" fill="#F0C96D" stroke="#FFF0AD" strokeWidth=".55" />
        <path d="M50 13v8M50 21c-2 2-5 2-7 1M50 21c2 2 5 2 7 1" fill="none" stroke="#DFB85F" strokeOpacity=".55" strokeWidth=".45" />
        <g fill="#F0F4E8" opacity=".7"><path d="m28 58 1 2 2 .2-1.5 1.2.5 2-2-1.1-1.8 1.1.4-2-1.5-1.2 2-.2 1-2Z" /><path d="m76 75 .8 1.7 1.9.2-1.4 1.2.4 1.9-1.7-.9-1.7.9.4-1.9-1.4-1.2 1.9-.2.8-1.7Z" /></g>
      </svg>
      <div className="absolute inset-0">
        {visibleWishes.map((wish, index) => {
          const fallback = fallbackPositions[index];
          const x = Number.isFinite(wish.positionX) ? wish.positionX * 100 : fallback.x;
          const y = Number.isFinite(wish.positionY) ? wish.positionY * 100 : fallback.y;
          const color = ornamentColors[wish.ornament];
          return <motion.button key={wish.id} type="button" className="group absolute flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-start justify-center rounded-full p-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-pine sm:h-[4.5rem] sm:w-[4.5rem]" style={{ left: `${x}%`, top: `${y}%`, color, transform: `translate(-50%, -50%) rotate(${fallback.rotate}deg) scale(${fallback.scale})` }} whileHover={reduceMotion ? undefined : { scale: fallback.scale * 1.16, rotate: 0, zIndex: 2 }} whileTap={reduceMotion ? undefined : { scale: fallback.scale * .94 }} onClick={() => onWishClick(wish)} aria-label="Mở lời chúc riêng tư">
            <span className="absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 -translate-y-full bg-[#E8D9B2]/80" /><span className="absolute left-1/2 top-[-.2rem] h-2 w-2 -translate-x-1/2 rounded-full border border-[#E8D9B2] bg-[#F4D57E]" />
            <motion.span className="relative mt-2 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#FFF3C4]/90 bg-pine/55 shadow-[0_5px_15px_rgba(0,0,0,.25)] backdrop-blur-[2px] sm:h-12 sm:w-12" animate={reduceMotion ? undefined : { rotate: [fallback.rotate - 2, fallback.rotate + 2, fallback.rotate - 2] }} transition={reduceMotion ? undefined : { duration: 3.8 + (index % 3) * .6, repeat: Infinity, ease: 'easeInOut' }}><span className="absolute inset-0 rounded-full bg-white/30 opacity-0 blur-md transition-opacity group-hover:opacity-100" /><OrnamentIcon type={wish.ornament} size={29} /></motion.span>
          </motion.button>;
        })}
      </div>
    </div>
  );
});
TreeCanvas.displayName = 'TreeCanvas';
