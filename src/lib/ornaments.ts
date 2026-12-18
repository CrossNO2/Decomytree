import type { OrnamentType } from '@/types/tree';

export interface OrnamentOption { type: OrnamentType; label: string; description: string; color: string; }
export const ornamentOptions: OrnamentOption[] = [
  { type: 'star', label: 'Ngôi sao', description: 'Một chút ánh sáng', color: '#E5B65A' },
  { type: 'bell', label: 'Chuông', description: 'Lời chào trong trẻo', color: '#B58B52' },
  { type: 'bauble', label: 'Quả châu', description: 'Niềm vui bé xinh', color: '#A4474B' },
  { type: 'candy', label: 'Kẹo gậy', description: 'Một điều ngọt ngào', color: '#D78676' },
  { type: 'mitten', label: 'Găng tay', description: 'Lời chúc ấm áp', color: '#D6A1A5' },
  { type: 'snowflake', label: 'Bông tuyết', description: 'Duy nhất như bạn', color: '#8CB4B0' },
  { type: 'heart', label: 'Trái tim', description: 'Gửi bằng tất cả yêu thương', color: '#B95B61' },
  { type: 'gift', label: 'Hộp quà', description: 'Một món quà dành tặng', color: '#6E9385' },
];
