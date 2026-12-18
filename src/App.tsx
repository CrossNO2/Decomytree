import { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Info, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { CardDecorations } from '@/components/CardDecorations';
import { Snowfall } from '@/components/Snowfall';
import { TreeCanvas } from '@/components/TreeCanvas';
import { WishModal } from '@/components/WishModal';
import { useTree } from '@/hooks/useTree';
import type { OrnamentType, Wish, WishMetadata } from '@/types/tree';

const App = (): JSX.Element => {
  const { wishes, ownerWishes, isLoading, error, isOwner, addWish, getWish, retry } = useTree();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWish, setSelectedWish] = useState<Wish | undefined>();
  const [isPrivateWish, setIsPrivateWish] = useState(false);
  const wishCount = useMemo(() => wishes.length, [wishes.length]);
  const openComposer = useCallback(() => { setSelectedWish(undefined); setIsPrivateWish(false); setIsModalOpen(true); }, []);
  const openWish = useCallback(async (metadata: WishMetadata) => {
    setSelectedWish(undefined);
    setIsPrivateWish(false);
    setIsModalOpen(true);
    try {
      const wish = await getWish(metadata);
      if (wish) setSelectedWish(wish);
      else setIsPrivateWish(true);
    } catch {
      setIsPrivateWish(true);
    }
  }, [getWish]);
  const closeModal = useCallback(() => { setIsModalOpen(false); setSelectedWish(undefined); setIsPrivateWish(false); }, []);
  const saveWish = useCallback(async (message: string, ornament: OrnamentType): Promise<void> => { await addWish(message, ornament); }, [addWish]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-cream text-pine">
      <Snowfall /><CardDecorations />
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 pb-6 pt-6 sm:px-8 sm:pt-8 lg:px-12">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-pine text-cream"><Sparkles size={15} /></span><span className="text-sm font-bold tracking-[-.02em]">Cây thông của Bduc</span></div>
          <div className="flex items-center gap-3"><span className="text-[10px] font-bold uppercase tracking-[.18em] text-pine/60 sm:text-xs">CHRISTMAS 2026</span>{isOwner && <span className="rounded-full bg-moss/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-moss">Owner view</span>}</div>
        </header>
        <section className="grid flex-1 items-center gap-1 py-7 lg:grid-cols-[.86fr_1.14fr] lg:gap-10 lg:py-4">
          <div className="order-2 mx-auto w-full max-w-xl pb-4 text-center lg:order-1 lg:mx-0 lg:pb-0 lg:text-left">
            <motion.h1 className="font-display text-[clamp(3.4rem,9vw,7rem)] font-semibold leading-[1.02] tracking-[-.035em] text-pine" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2 }}>Giáng sinh<br /><em className="font-medium text-cranberry">vui vẻ</em></motion.h1>
            <motion.p className="mx-auto mt-7 max-w-md text-base leading-relaxed text-pine/70 sm:text-lg lg:mx-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .38 }}>Cảm ơn mọi người đã gửi lời chúc cho bduc nha xD</motion.p>
            <motion.div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .5 }}>
              <button type="button" onClick={openComposer} className="group flex w-full items-center justify-center gap-2 rounded-full bg-cranberry px-6 py-3.5 text-sm font-bold text-cream shadow-[0_12px_24px_rgba(164,71,75,.2)] transition-all hover:-translate-y-0.5 hover:bg-[#923d42] sm:w-auto"><Plus size={17} strokeWidth={2.5} /> Gửi lời chúc</button>
              <a href="#the-tree" onClick={(event) => { event.preventDefault(); document.getElementById('the-tree')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} className="flex w-full items-center justify-center gap-2 rounded-full border border-pine/15 px-5 py-3.5 text-sm font-bold text-pine/75 transition-colors hover:border-pine/30 hover:bg-white/30 sm:w-auto">Xem cây thông <ArrowDown size={16} /></a>
            </motion.div>
            <div className="mt-10 flex items-center justify-center gap-7 border-t border-pine/10 pt-5 lg:justify-start"><div><p className="font-display text-3xl leading-none text-pine">{wishCount}</p><p className="mt-1 text-[10px] font-bold uppercase tracking-[.18em] text-pine/50">LỜI CHÚC ĐÃ NHẬN</p></div><div className="h-9 w-px bg-pine/10" /><div><p className="font-display text-3xl leading-none text-pine">{wishCount}</p><p className="mt-1 text-[10px] font-bold uppercase tracking-[.18em] text-pine/50">MÓN QUÀ TRÊN CÂY</p></div></div>
          </div>
          <div id="the-tree" className="order-1 flex min-h-[465px] items-center justify-center lg:order-2 lg:min-h-0">
            {isLoading ? <div className="flex flex-col items-center gap-3 text-pine/55"><div className="h-9 w-9 animate-spin rounded-full border-2 border-pine/15 border-t-cranberry" /><p className="text-xs font-bold uppercase tracking-[.18em]">Đang đánh thức cây thông</p></div> : error ? <div className="max-w-xs rounded-3xl border border-pine/10 bg-white/55 p-7 text-center"><Info className="mx-auto mb-3 text-cranberry" size={25} /><p className="text-sm leading-relaxed text-pine/70">{error}</p><button type="button" onClick={retry} className="mt-5 inline-flex items-center gap-2 rounded-full bg-pine px-4 py-2.5 text-xs font-bold text-cream"><RefreshCw size={14} /> Thử lại</button></div> : wishes.length === 0 ? <div className="text-center"><p className="font-display text-3xl">Cây thông đang đợi bạn.</p><p className="mt-2 text-sm text-pine/65">Hãy là người đầu tiên gửi lời chúc.</p></div> : <TreeCanvas wishes={wishes} onWishClick={openWish} />}
          </div>
        </section>
        {isOwner && <section className="mb-6 rounded-[2rem] border border-gold/25 bg-white/45 p-5 shadow-[0_16px_40px_rgba(22,58,49,.08)] sm:p-7" aria-labelledby="owner-wishes-title"><div className="flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-cranberry">Private owner view</p><h2 id="owner-wishes-title" className="mt-1 font-display text-3xl text-pine">Tất cả lời chúc</h2></div><span className="text-xs font-bold text-pine/50">{ownerWishes.length} lời chúc</span></div><div className="mt-5 grid gap-3 sm:grid-cols-2">{ownerWishes.map((wish) => <article key={wish.id} className="rounded-2xl border border-pine/10 bg-cream/70 p-4"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.14em] text-pine/45"><span className="h-2 w-2 rounded-full bg-cranberry" />{new Date(wish.createdAt).toLocaleDateString('vi-VN')}</div><p className="mt-2 font-display text-lg leading-snug text-pine/85">{wish.message}</p></article>)}</div></section>}
        <footer className="flex items-center justify-center border-t border-pine/10 py-4 text-[10px] font-bold uppercase tracking-[.18em] text-pine/45">Bduc · Giáng Sinh 2026</footer>
      </div>
      <WishModal isOpen={isModalOpen} selectedWish={selectedWish} isPrivate={isPrivateWish} onClose={closeModal} onSubmit={saveWish} />
    </main>
  );
};
export default App;
