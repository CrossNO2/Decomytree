import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type { OrnamentType, TreeAdapter, TreeData, Wish, WishEventHandler } from '@/types/tree';
import { ornamentTypes } from '@/types/tree';

const MAX_MESSAGE_LENGTH = 500;
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);

const seedWishes: Wish[] = [
  { id: 'seed-1', message: 'Mong bạn tìm thấy một khoảnh khắc bình yên như được trở về nhà.', ornament: 'star', positionX: 0.5, positionY: 0.27, createdAt: '2024-12-01T10:00:00Z' },
  { id: 'seed-2', message: 'Chúc bạn có thật nhiều niềm vui nhỏ và những buổi tối ấm áp.', ornament: 'heart', positionX: 0.4, positionY: 0.37, createdAt: '2024-12-02T10:00:00Z' },
  { id: 'seed-3', message: 'Bạn đang làm tốt hơn mình nghĩ đấy. Hãy tiếp tục nhé.', ornament: 'snowflake', positionX: 0.61, positionY: 0.38, createdAt: '2024-12-03T10:00:00Z' },
  { id: 'seed-4', message: 'Gửi đến bạn một túi đầy nắng ấm.', ornament: 'bauble', positionX: 0.31, positionY: 0.48, createdAt: '2024-12-04T10:00:00Z' },
  { id: 'seed-5', message: 'Một lời nhắc nhỏ: bạn tạo nên những điều khác biệt ở nơi này.', ornament: 'bell', positionX: 0.5, positionY: 0.48, createdAt: '2024-12-05T10:00:00Z' },
  { id: 'seed-6', message: 'Mong chương tiếp theo sẽ dành cho bạn những bất ngờ thật đẹp.', ornament: 'gift', positionX: 0.7, positionY: 0.49, createdAt: '2024-12-06T10:00:00Z' },
  { id: 'seed-7', message: 'Nghỉ ngơi cũng là một phần của hành trình.', ornament: 'mitten', positionX: 0.24, positionY: 0.61, createdAt: '2024-12-07T10:00:00Z' },
  { id: 'seed-8', message: 'Hãy luôn chừa một khoảng nhỏ cho những điều kỳ diệu.', ornament: 'candy', positionX: 0.42, positionY: 0.6, createdAt: '2024-12-08T10:00:00Z' },
];

const fallbackPositions: Array<[number, number]> = [
  [0.5, 0.27], [0.4, 0.37], [0.61, 0.38], [0.31, 0.48], [0.5, 0.48], [0.7, 0.49],
  [0.24, 0.61], [0.42, 0.6], [0.61, 0.61], [0.77, 0.62], [0.32, 0.73], [0.53, 0.73], [0.7, 0.74],
];

const wait = (duration: number): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, duration));

const validateMessage = (message: string): string => {
  const trimmed = message.trim();
  if (!trimmed) throw new Error('A wish cannot be empty.');
  if (trimmed.length > MAX_MESSAGE_LENGTH) throw new Error(`A wish must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
  return trimmed;
};

const validateOrnament = (ornament: OrnamentType): void => {
  if (!ornamentTypes.includes(ornament)) throw new Error('Please choose a valid ornament.');
};

const normalizeWish = (row: {
  id: string;
  message: string;
  ornament_type: OrnamentType;
  position_x: number;
  position_y: number;
  created_at: string;
}): Wish => ({
  id: row.id,
  message: row.message,
  ornament: row.ornament_type,
  positionX: Number(row.position_x),
  positionY: Number(row.position_y),
  createdAt: row.created_at,
});

const randomPosition = (): [number, number] => [
  Math.min(0.82, Math.max(0.18, 0.2 + Math.random() * 0.6)),
  Math.min(0.78, Math.max(0.24, 0.24 + Math.random() * 0.54)),
];

const makeId = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `wish-${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const createLocalAdapter = (): TreeAdapter => {
  let localWishes = [...seedWishes];
  const listeners = new Set<WishEventHandler>();
  const broadcast = typeof window !== 'undefined' && 'BroadcastChannel' in window ? new BroadcastChannel('a-tree-for-me:wishes') : null;

  const emit = (wish: Wish, shouldBroadcast: boolean): void => {
    listeners.forEach((listener) => listener(wish));
    if (shouldBroadcast) broadcast?.postMessage(wish);
  };

  broadcast?.addEventListener('message', (event: MessageEvent<Wish>) => {
    const wish = event.data;
    if (wish && typeof wish.id === 'string' && typeof wish.message === 'string') {
      if (localWishes.some((existing) => existing.id === wish.id)) return;
      localWishes = [...localWishes, wish];
      emit(wish, false);
    }
  });

  return {
    async getTree(): Promise<TreeData> {
      await wait(220);
      return { wishes: [...localWishes] };
    },
    async addWish(message: string, ornament: OrnamentType): Promise<Wish> {
      await wait(320);
      const trimmedMessage = validateMessage(message);
      validateOrnament(ornament);
      const [positionX, positionY] = fallbackPositions[localWishes.length % fallbackPositions.length] ?? randomPosition();
      const wish: Wish = { id: makeId(), message: trimmedMessage, ornament, positionX, positionY, createdAt: new Date().toISOString() };
      localWishes = [...localWishes, wish];
      emit(wish, true);
      return wish;
    },
    subscribe(onWish: WishEventHandler): () => void {
      listeners.add(onWish);
      return () => listeners.delete(onWish);
    },
  };
};

const createSupabaseAdapter = (client: SupabaseClient): TreeAdapter => {
  const listeners = new Set<WishEventHandler>();
  let channel: RealtimeChannel | null = null;
  const columns = 'id,message,ornament_type,position_x,position_y,created_at';
  const emit = (wish: Wish): void => listeners.forEach((listener) => listener(wish));

  const ensureChannel = (): void => {
    if (channel || listeners.size === 0) return;
    channel = client.channel('public:wishes').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'wishes' }, (payload) => {
      emit(normalizeWish(payload.new as Parameters<typeof normalizeWish>[0]));
    }).subscribe();
  };

  const removeChannelIfUnused = (): void => {
    if (listeners.size > 0 || !channel) return;
    void client.removeChannel(channel);
    channel = null;
  };

  return {
    async getTree(): Promise<TreeData> {
      const { data, error } = await client.from('wishes').select(columns).order('created_at', { ascending: true });
      if (error) throw error;
      return { wishes: (data ?? []).map((row) => normalizeWish(row as Parameters<typeof normalizeWish>[0])) };
    },
    async addWish(message: string, ornament: OrnamentType): Promise<Wish> {
      const trimmedMessage = validateMessage(message);
      validateOrnament(ornament);
      const [positionX, positionY] = randomPosition();
      const { data, error } = await client.from('wishes').insert({ message: trimmedMessage, ornament_type: ornament, position_x: positionX, position_y: positionY }).select(columns).single();
      if (error) throw error;
      return normalizeWish(data as Parameters<typeof normalizeWish>[0]);
    },
    subscribe(onWish: WishEventHandler): () => void {
      listeners.add(onWish);
      ensureChannel();
      return () => {
        listeners.delete(onWish);
        removeChannelIfUnused();
      };
    },
  };
};

export const treeAdapter: TreeAdapter = hasSupabaseConfig
  ? createSupabaseAdapter(createClient(supabaseUrl as string, supabaseAnonKey as string))
  : createLocalAdapter();

export const isUsingSupabase = hasSupabaseConfig;
export { MAX_MESSAGE_LENGTH };
