// Digitalisasi Kitab: TADRIBAT MUKHTARAT DURUS AL-LUGHAH — Season 2 (Level 2)
// Penyusun: Abu Izza Irham Maulana | Editor: Rosdiyana Septianingsih | Penerbit: JD Publishing (1 Januari 2020 M)
// Lisensi buku cetak: Dibolehkan & dianjurkan memperbanyak sebagian/seluruh isi buku ini untuk kebaikan non-komersil.

import rawBookData from './tadribatBookLevel2.json';
import type { TadribatBookSection } from './tadribatBookLevel1';

export const TADRIBAT_BOOK_LV2_META = {
  title: 'Tadribat Mukhtarat Durus al-Lughah — Season 2',
  arabicTitle: 'تَدْرِيبَاتُ مُخْتَارَاتِ دُرُوسِ اللُّغَةِ — الجُزْءُ الثَّانِي',
  subtitle: 'Buku Latihan Terjemah dan Baca Kitab Gundul · Ilmu Nahwu Lanjutan',
  author: 'Abu Izza Irham Maulana',
  editor: 'Rosdiyana Septianingsih',
  coverDesigner: 'Hafiz Alfarizki',
  publisher: 'JD Publishing',
  edition: 'Cetakan Pertama, 1 Januari 2020 M (16 Jumadil Ula 1442 H)',
  licenseNote:
    'Dibolehkan dan dianjurkan untuk memperbanyak sebagian atau seluruh isi buku ini untuk kebaikan dalam bentuk apapun, dengan atau tanpa izin penerbit selama bukan untuk tujuan komersil atau mencari keuntungan pribadi semata.',
  levelId: 'tl-level-2',
  levelLabel: 'Level 2 — Nahwu & I\'rab Lanjutan'
} as const;

interface RawBookPayload {
  kataPengantar: string;
  penutup: string;
  sections: TadribatBookSection[];
}

const parsedBook = rawBookData as unknown as RawBookPayload;

export const TADRIBAT_LV2_KATA_PENGANTAR: string = parsedBook.kataPengantar;
export const TADRIBAT_LV2_PENUTUP: string = parsedBook.penutup;
export const TADRIBAT_BOOK_LV2_SECTIONS: TadribatBookSection[] = parsedBook.sections;

export const TADRIBAT_LV2_TOTAL_EXERCISES: number = TADRIBAT_BOOK_LV2_SECTIONS.reduce(
  (sum, sec) => sum + Math.max(0, sec.rows.length - sec.exampleNos.length),
  0
);
