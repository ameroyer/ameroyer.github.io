export interface Sticker {
  /** File name in public/images/stickers, without .webp. */
  id: string;
  name: string;
  href: string;
  /** Second drawing on the other side, also in public/images/stickers. Without it the back is plain paper. */
  back?: string;
}

// To add one: make the picture with scripts/make_sticker.py, then add a line here.
export const stickers: Sticker[] = [
  { id: 'mirage', name: 'MIRAGE', href: 'https://kyutai.org/mirage', back: 'mirage_back' },
  { id: 'moshivis', name: 'MoshiVis', href: 'https://kyutai.org/moshivis' },
  { id: 'casa', name: 'CASA', href: 'https://kyutai.org/casa' },
];

export const stickerSrc = (id: string) => `/images/stickers/${id}.webp`;
