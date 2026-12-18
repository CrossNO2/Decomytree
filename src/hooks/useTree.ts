import { useCallback, useEffect, useRef, useState } from 'react';
import { treeAdapter } from '@/lib/treeAdapter';
import type { OrnamentType, Wish, WishMetadata, WishSubmission } from '@/types/tree';

const SUBMISSION_THROTTLE_MS = 1500;
const TOKEN_STORAGE_PREFIX = 'a-tree-for-me:wish-token:';

interface UseTreeResult {
  wishes: WishMetadata[];
  isLoading: boolean;
  error: string | null;
  isOwner: boolean;
  ownerWishes: Wish[];
  addWish: (message: string, ornament: OrnamentType) => Promise<WishSubmission>;
  getWish: (metadata: WishMetadata) => Promise<Wish | null>;
  retry: () => void;
}

const getOwnerTokenFromLocation = (): string | null => {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.replace(/^#/, '');
  const params = new URLSearchParams(hash);
  const token = params.get('owner');
  return token?.trim() || null;
};

const readStoredToken = (wishId: string): string | null => {
  try {
    return window.sessionStorage.getItem(`${TOKEN_STORAGE_PREFIX}${wishId}`);
  } catch {
    return null;
  }
};

const storeToken = (wishId: string, token: string): void => {
  try {
    window.sessionStorage.setItem(`${TOKEN_STORAGE_PREFIX}${wishId}`, token);
  } catch {
    // Session storage may be unavailable in privacy-restricted browsers; the in-memory token remains usable.
  }
};

export const useTree = (): UseTreeResult => {
  const [wishes, setWishes] = useState<WishMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [ownerWishes, setOwnerWishes] = useState<Wish[]>([]);
  const [ownerToken, setOwnerToken] = useState<string | null>(() => getOwnerTokenFromLocation());
  const [reloadToken, setReloadToken] = useState(0);
  const lastSubmissionAt = useRef(0);
  const accessTokens = useRef(new Map<string, string>());
  const readableWishes = useRef(new Map<string, Wish>());
  const accessScopeVersion = useRef(0);

  const appendIfNew = useCallback((wish: WishMetadata): void => {
    setWishes((current) => current.some((existing) => existing.id === wish.id) ? current : [...current, wish]);
  }, []);

  useEffect(() => {
    const handleHashChange = (): void => {
      accessScopeVersion.current += 1;
      readableWishes.current.clear();
      setOwnerWishes([]);
      const nextOwnerToken = getOwnerTokenFromLocation();
      setIsOwner(Boolean(nextOwnerToken));
      setOwnerToken(nextOwnerToken);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    accessScopeVersion.current += 1;
    const scopeVersion = accessScopeVersion.current;
    readableWishes.current.clear();
    setOwnerWishes([]);
    setIsOwner(Boolean(ownerToken));
    setIsLoading(true);
    setError(null);
    const unsubscribe = treeAdapter.subscribe((wish) => {
      if (active) appendIfNew(wish);
    });

    const load = async (): Promise<void> => {
      try {
        const [metadata, ownerWishes] = await Promise.all([
          treeAdapter.getMetadata(),
          ownerToken ? treeAdapter.getOwnerWishes(ownerToken) : Promise.resolve([]),
        ]);
        if (!active || scopeVersion !== accessScopeVersion.current) return;
        ownerWishes.forEach((wish) => readableWishes.current.set(wish.id, wish));
        setOwnerWishes(ownerWishes);
        setWishes((current) => {
          const merged = [...metadata.wishes, ...current];
          return merged.filter((wish, index, all) => all.findIndex((candidate) => candidate.id === wish.id) === index);
        });
        setIsLoading(false);
      } catch {
        if (!active) return;
        setError('Cây thông đang khẽ nghỉ một chút. Bạn thử lại nhé.');
        setIsLoading(false);
      }
    };
    void load();

    return () => {
      active = false;
      unsubscribe();
    };
  }, [appendIfNew, ownerToken, reloadToken]);

  const getWish = useCallback(async (metadata: WishMetadata): Promise<Wish | null> => {
    const scopeVersion = accessScopeVersion.current;
    const ownerWish = readableWishes.current.get(metadata.id);
    if (ownerWish) return ownerWish;
    const accessToken = accessTokens.current.get(metadata.id) ?? readStoredToken(metadata.id);
    if (!accessToken) return null;
    const wish = await treeAdapter.getOwnWish(metadata.id, accessToken);
    if (scopeVersion !== accessScopeVersion.current) return null;
    if (wish) readableWishes.current.set(metadata.id, wish);
    return wish;
  }, []);

  const addWish = useCallback(async (message: string, ornament: OrnamentType): Promise<WishSubmission> => {
    const now = Date.now();
    if (now - lastSubmissionAt.current < SUBMISSION_THROTTLE_MS) {
      throw new Error('Please give the tree a moment before adding another wish.');
    }
    lastSubmissionAt.current = now;
    const submission = await treeAdapter.addWish(message, ornament);
    accessTokens.current.set(submission.id, submission.accessToken);
    storeToken(submission.id, submission.accessToken);
    appendIfNew(submission);
    return submission;
  }, [appendIfNew]);

  const retry = useCallback(() => setReloadToken((token) => token + 1), []);

  return { wishes, ownerWishes, isLoading, error, isOwner, addWish, getWish, retry };
};
