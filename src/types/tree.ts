export const ornamentTypes = ['star', 'bell', 'bauble', 'candy', 'mitten', 'snowflake', 'heart', 'gift'] as const;

export type OrnamentType = (typeof ornamentTypes)[number];

export interface Wish {
  id: string;
  message: string;
  ornament: OrnamentType;
  positionX: number;
  positionY: number;
  createdAt: string;
}

export interface TreeData {
  wishes: Wish[];
}

export interface WishEventHandler {
  (wish: Wish): void;
}

export interface TreeAdapter {
  getTree: () => Promise<TreeData>;
  addWish: (message: string, ornament: OrnamentType) => Promise<Wish>;
  subscribe: (onWish: WishEventHandler) => () => void;
}
