export const ornamentTypes = ['star', 'bell', 'bauble', 'candy', 'mitten', 'snowflake', 'heart', 'gift'] as const;

export type OrnamentType = (typeof ornamentTypes)[number];

export interface WishMetadata {
  id: string;
  ornament: OrnamentType;
  positionX: number;
  positionY: number;
  createdAt: string;
}

export interface Wish extends WishMetadata {
  message: string;
}

export interface WishSubmission extends WishMetadata {
  accessToken: string;
}

export interface TreeData {
  wishes: WishMetadata[];
}

export interface WishEventHandler {
  (wish: WishMetadata): void;
}

export interface TreeAdapter {
  getMetadata: () => Promise<TreeData>;
  getOwnWish: (wishId: string, accessToken: string) => Promise<Wish | null>;
  getOwnerWishes: (ownerToken: string) => Promise<Wish[]>;
  addWish: (message: string, ornament: OrnamentType) => Promise<WishSubmission>;
  subscribe: (onWish: WishEventHandler) => () => void;
}
