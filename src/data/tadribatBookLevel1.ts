// Digitalisasi Kitab: TADRIBAT MUKHTARAT DURUS AL-LUGHAH (Level 1)
// Penyusun: Abu Izza Irham Maulana | Editor: Rosdiyana Septianingsih | Penerbit: JD Publishing (Mei 2020 M)
// Lisensi buku cetak: Dibolehkan & dianjurkan memperbanyak sebagian/seluruh isi buku ini untuk kebaikan non-komersil.

import rawBookData from './tadribatBookLevel1.json';

export interface TadribatBookSection {
  id: string;
  bab: string;
  group: 'muqoddimah' | 'bab1' | 'bab2' | 'bab2-tawabi' | 'bab3';
  title: string;
  bookPages: string;
  intro: string;
  task: string;
  columns: string[];
  promptCols: number[];
  arabicCols: number[];
  startNo: number;
  exampleNos: number[];
  selectCols?: Record<string, string[]>;
  checkCols?: number[];
  rows: string[][];
}

export const TADRIBAT_BOOK_META = {
  title: 'Tadribat Mukhtarat Durus al-Lughah',
  arabicTitle: 'تَدْرِيبَاتُ مُخْتَارَاتِ دُرُوسِ اللُّغَةِ',
  subtitle: 'Buku Latihan Terjemah dan Baca Kitab Gundul · Serial 3 in 1 Bahasa Arab',
  author: 'Abu Izza Irham Maulana',
  editor: 'Rosdiyana Septianingsih',
  coverDesigner: 'Hafiz Alfarizki',
  publisher: 'JD Publishing',
  edition: 'Cetakan Pertama, Mei 2020 M (5 Ramadhan 1441 H)',
  licenseNote:
    'Dibolehkan dan dianjurkan untuk memperbanyak sebagian atau seluruh isi buku ini untuk kebaikan dalam bentuk apapun, dengan atau tanpa izin penerbit selama bukan untuk tujuan komersil.',
  levelId: 'tl-level-1',
  levelLabel: 'Level 1 — Nahwu & Shorof Dasar'
} as const;

interface RawBookPayload {
  kataPengantar: string;
  penutup: string;
  sections: TadribatBookSection[];
}

const parsedBook = rawBookData as unknown as RawBookPayload;

export const TADRIBAT_KATA_PENGANTAR: string = parsedBook.kataPengantar;
export const TADRIBAT_PENUTUP: string = parsedBook.penutup;
export const TADRIBAT_BOOK_SECTIONS: TadribatBookSection[] = parsedBook.sections;

export const TADRIBAT_TOTAL_EXERCISES: number = TADRIBAT_BOOK_SECTIONS.reduce(
  (sum, sec) => sum + Math.max(0, sec.rows.length - sec.exampleNos.length),
  0
);
