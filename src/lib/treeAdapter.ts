import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type { OrnamentType, TreeAdapter, TreeData, Wish, WishEventHandler, WishMetadata, WishSubmission } from '@/types/tree';
import { ornamentTypes } from '@/types/tree';

const MAX_MESSAGE_LENGTH = 500;
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);

type MetadataRow = { id: string; ornament_type: OrnamentType; position_x: number; position_y: number; created_at: string };
type WishRow = MetadataRow & { message: string };
type SubmissionRow = MetadataRow & { access_token: string };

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

const normalizeMetadata = (row: MetadataRow): WishMetadata => ({
  id: row.id,
  ornament: row.ornament_type,
  positionX: Number(row.position_x),
  positionY: Number(row.position_y),
  createdAt: row.created_at,
});

const normalizeWish = (row: WishRow): Wish => ({ ...normalizeMetadata(row), message: row.message });

const makeToken = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${crypto.randomUUID()}${crypto.randomUUID()}`;
  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
};

const createLocalAdapter = (): TreeAdapter => {
  let localWishes = [...seedWishes];
  const localTokens = new Map<string, string>();
  const listeners = new Set<WishEventHandler>();
  const broadcast = typeof window !== 'undefined' && 'BroadcastChannel' in window ? new BroadcastChannel('a-tree-for-me:wish-metadata') : null;
  const metadataOf = (wish: Wish): WishMetadata => {
    const { message: _message, ...metadata } = wish;
    return metadata;
  };
  const emit = (wish: WishMetadata, shouldBroadcast: boolean): void => {
    listeners.forEach((listener) => listener(wish));
    if (shouldBroadcast) broadcast?.postMessage(wish);
  };

  broadcast?.addEventListener('message', (event: MessageEvent<WishMetadata>) => {
    const metadata = event.data;
    if (metadata && typeof metadata.id === 'string' && typeof metadata.ornament === 'string') {
      if (localWishes.some((existing) => existing.id === metadata.id)) return;
      localWishes = [...localWishes, { ...metadata, message: '[private]' }];
      emit(metadata, false);
    }
  });

  return {
    async getMetadata(): Promise<TreeData> {
      await wait(220);
      return { wishes: localWishes.map(metadataOf) };
    },
    async getOwnWish(wishId: string, accessToken: string): Promise<Wish | null> {
      const wish = localWishes.find((candidate) => candidate.id === wishId);
      return wish && localTokens.get(wishId) === accessToken ? wish : null;
    },
    async getOwnerWishes(): Promise<Wish[]> {
      return [];
    },
    async addWish(message: string, ornament: OrnamentType): Promise<WishSubmission> {
      await wait(320);
      const trimmedMessage = validateMessage(message);
      validateOrnament(ornament);
      const [positionX, positionY] = fallbackPositions[localWishes.length % fallbackPositions.length] ?? [0.5, 0.5];
      const metadata: WishMetadata = { id: `wish-${Date.now()}-${Math.random().toString(36).slice(2)}`, ornament, positionX, positionY, createdAt: new Date().toISOString() };
      const accessToken = makeToken();
      localTokens.set(metadata.id, accessToken);
      localWishes = [...localWishes, { ...metadata, message: trimmedMessage }];
      emit(metadata, true);
      return { ...metadata, accessToken };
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
  const emit = (wish: WishMetadata): void => listeners.forEach((listener) => listener(wish));

  const ensureChannel = (): void => {
    if (channel || listeners.size === 0) return;
    channel = client.channel('public:wish-metadata').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'wish_metadata' }, (payload) => {
      emit(normalizeMetadata(payload.new as MetadataRow));
    }).subscribe();
  };

  const removeChannelIfUnused = (): void => {
    if (listeners.size > 0 || !channel) return;
    void client.removeChannel(channel);
    channel = null;
  };

  const first = <T,>(data: T[] | null): T | null => data?.[0] ?? null;

  return {
    async getMetadata(): Promise<TreeData> {
      const { data, error } = await client.rpc('list_wish_metadata');
      if (error) throw error;
      return { wishes: (data as MetadataRow[] | null ?? []).map(normalizeMetadata) };
    },
    async getOwnWish(wishId: string, accessToken: string): Promise<Wish | null> {
      const { data, error } = await client.rpc('get_own_wish', { p_wish_id: wishId, p_access_token: accessToken });
      if (error) throw error;
      const row = first(data as WishRow[] | null);
      return row ? normalizeWish(row) : null;
    },
    async getOwnerWishes(ownerToken: string): Promise<Wish[]> {
      const { data, error } = await client.rpc('get_owner_wishes', { p_owner_token: ownerToken });
      if (error) throw error;
      return (data as WishRow[] | null ?? []).map(normalizeWish);
    },
    async addWish(message: string, ornament: OrnamentType): Promise<WishSubmission> {
      const trimmedMessage = validateMessage(message);
      validateOrnament(ornament);
      const { data, error } = await client.rpc('insert_wish', { p_message: trimmedMessage, p_ornament_type: ornament });
      if (error) throw error;
      const row = first(data as SubmissionRow[] | null);
      if (!row) throw new Error('The tree did not return the new wish.');
      return { ...normalizeMetadata(row), accessToken: row.access_token };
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
