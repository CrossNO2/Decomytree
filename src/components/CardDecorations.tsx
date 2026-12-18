import { motion, useReducedMotion } from 'framer-motion';

export const CardDecorations = (): JSX.Element => {
  const reduceMotion = useReducedMotion();
  return (
    <div className="pointer-events-none fixed inset-0 z-[1] hidden overflow-hidden opacity-60 sm:block" aria-hidden="true">
      <svg className="absolute left-[-1px] top-0 h-40 w-64 text-pine/60" viewBox="0 0 260 160" fill="none">
        <path d="M-12 24C50 18 74 35 106 58S168 77 204 44 248 17 273 25" stroke="currentColor" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
        <path d="M-7 10 27 49M9 7l40 34M34 7l34 35M64 12l30 30" stroke="#53756A" strokeWidth="5" strokeLinecap="round" opacity=".45" />
        <path d="M9 55c15-17 28-16 41-2-2 19-16 30-33 26-9-3-11-14-8-24Z" fill="#53756A" opacity=".72" />
        <path d="M44 62c14-18 29-16 41-2-2 18-16 28-32 24-9-3-11-13-9-22Z" fill="#315A4D" opacity=".75" />
        <circle cx="88" cy="49" r="5" fill="#A4474B" /><circle cx="99" cy="56" r="4" fill="#A4474B" />
        <path d="M15 104c10-22 30-21 41-7-1 16-12 29-27 28-10-1-16-9-14-21Z" fill="#3A6B59" opacity=".6" />
      </svg>
      <svg className="absolute bottom-2 right-[-10px] h-44 w-72 text-pine/60" viewBox="0 0 280 175" fill="none">
        <path d="M3 160C62 151 84 126 112 98S180 73 218 102 250 153 288 140" stroke="currentColor" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
        <path d="m230 50 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1 3-7Z" fill="#E5B65A" opacity=".8" />
        <path d="M250 82c12-16 26-14 34-1-3 15-14 24-27 20-8-3-10-11-7-19ZM211 105c12-15 27-13 35 0-4 14-15 22-28 18-8-3-10-10-7-18Z" fill="#53756A" opacity=".72" />
        <circle cx="243" cy="109" r="5" fill="#A4474B" /><circle cx="226" cy="126" r="4" fill="#B58B52" />
      </svg>
      {!reduceMotion && <motion.div className="absolute right-[13%] top-[16%] h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_10px_#E5B65A]" animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.3, 0.8] }} transition={{ duration: 3, repeat: Infinity }} />}
    </div>
  );
};
