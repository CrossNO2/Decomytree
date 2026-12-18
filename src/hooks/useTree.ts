import { useCallback, useEffect, useRef, useState } from 'react';
import { treeAdapter } from '@/lib/treeAdapter';
import type { OrnamentType, Wish } from '@/types/tree';

const SUBMISSION_THROTTLE_MS = 1500;

interface UseTreeResult {
  wishes: Wish[];
  isLoading: boolean;
  error: string | null;
  addWish: (message: string, ornament: OrnamentType) => Promise<Wish>;
  retry: () => void;
}

export const useTree = (): UseTreeResult => {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const lastSubmissionAt = useRef(0);

  const appendIfNew = useCallback((wish: Wish): void => {
    setWishes((current) => current.some((existing) => existing.id === wish.id) ? current : [...current, wish]);
  }, []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    const unsubscribe = treeAdapter.subscribe((wish) => {
      if (active) appendIfNew(wish);
    });

    treeAdapter.getTree().then((data) => {
      if (!active) return;
      setWishes((current) => {
        const merged = [...data.wishes, ...current];
        return merged.filter((wish, index, all) => all.findIndex((candidate) => candidate.id === wish.id) === index);
      });
      setIsLoading(false);
    }).catch(() => {
      if (!active) return;
      setError('Cây thông đang khẽ nghỉ một chút. Bạn thử lại nhé.');
      setIsLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [appendIfNew, reloadToken]);

  const addWish = useCallback(async (message: string, ornament: OrnamentType): Promise<Wish> => {
    const now = Date.now();
    if (now - lastSubmissionAt.current < SUBMISSION_THROTTLE_MS) {
      throw new Error('Please give the tree a moment before adding another wish.');
    }
    lastSubmissionAt.current = now;
    const wish = await treeAdapter.addWish(message, ornament);
    appendIfNew(wish);
    return wish;
  }, [appendIfNew]);

  const retry = useCallback(() => setReloadToken((token) => token + 1), []);

  return { wishes, isLoading, error, addWish, retry };
};
