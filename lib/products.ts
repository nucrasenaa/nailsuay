export const categories = [
  'ทั้งหมด',
  'สีทาเล็บและเจล',
  'เล็บปลอมและทิป',
  'เครื่องมือและอุปกรณ์',
  'การดูแลเล็บ',
] as const;

export type Category = (typeof categories)[number];

export type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: Exclude<Category, 'ทั้งหมด'>;
  color: string;
  image: string;
  imageUrl: string;
  sourceUrl: string;
};

export function formatPrice(price: number) {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 0,
  }).format(price);
}
