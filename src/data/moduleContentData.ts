import { LEVEL_1_MATERI_TABLE, LEVEL_2_MATERI_TABLE } from './arabicAcademyData';

export interface LessonItem {
  title: string;
  desc: string;
  points?: string[];
}

export interface ExampleSentence {
  ar: string;
  tr: string;
  breakdown?: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  arabicPrompt?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points?: number; // Bobot nilai per soal (default: 100 / total soal)
}

export interface VocabularyWord {
  ar: string;
  id: string;
  type: string;
}

export interface ScoreGradeInfo {
  arabic: string;
  label: string;
  color: string;
  badgeColor: string;
  borderRing: string;
  desc: string;
}

export function getScoreGradeInfo(score: number): ScoreGradeInfo {
  if (score >= 100) {
    return {
      arabic: 'مُمْتَازٌ مُرْتَفِعٌ',
      label: 'Mumtaz Murtafi\' (Sempurna 100)',
      color: 'text-amber-900 bg-amber-50 border-amber-300',
      badgeColor: 'bg-amber-600 text-white',
      borderRing: 'border-amber-400 ring-2 ring-amber-200',
      desc: 'Maa syaa Allah! Nilai sempurna 100 tanpa kesalahan. Penguasaan kaidah sangat istimewa.'
    };
  }
  if (score >= 85) {
    return {
      arabic: 'مُمْتَازٌ',
      label: 'Mumtaz (Sangat Memuaskan / A)',
      color: 'text-emerald-950 bg-emerald-50 border-emerald-300',
      badgeColor: 'bg-emerald-700 text-white',
      borderRing: 'border-emerald-400 ring-2 ring-emerald-200',
      desc: 'Barakallahu fiik! Pemahaman kaidah dan penguasaan materi sangat baik.'
    };
  }
  if (score >= 75) {
    return {
      arabic: 'جَيِّدٌ جِدًّا',
      label: 'Jayyid Jiddan (Sangat Baik / B+)',
      color: 'text-teal-950 bg-teal-50 border-teal-300',
      badgeColor: 'bg-teal-700 text-white',
      borderRing: 'border-teal-400 ring-2 ring-teal-200',
      desc: 'Alhamdulillah, capaian sangat baik dan tuntas melampaui batas KKM.'
    };
  }
  if (score >= 70) {
    return {
      arabic: 'جَيِّدٌ',
      label: 'Jayyid (Baik / Lulus KKM)',
      color: 'text-blue-950 bg-blue-50 border-blue-300',
      badgeColor: 'bg-blue-700 text-white',
      borderRing: 'border-blue-400 ring-2 ring-blue-200',
      desc: 'Memenuhi Kriteria Ketuntasan Minimal (KKM 70). Pertahankan dan terus tingkatkan!'
    };
  }
  if (score >= 50) {
    return {
      arabic: 'مَقْبُولٌ',
      label: 'Maqbul (Cukup / Perlu Penguatan)',
      color: 'text-amber-950 bg-amber-50 border-amber-300',
      badgeColor: 'bg-amber-700 text-white',
      borderRing: 'border-amber-300',
      desc: 'Belum mencapai standar KKM (70). Disarankan membaca kembali bab kaidah materi pekanan.'
    };
  }
  return {
    arabic: 'رَاسِبٌ / إِعَادَة',
    label: 'I\'adah (Belum Memenuhi KKM)',
    color: 'text-rose-950 bg-rose-50 border-rose-300',
    badgeColor: 'bg-rose-700 text-white',
    borderRing: 'border-rose-400 ring-2 ring-rose-200',
    desc: 'Nilai di bawah batas kelulusan KKM. Harap pelajari ulang video materi dan rangkuman kaidah.'
  };
}

export interface WeeklyAudioItem {
  id: string;
  title: string;
  arabicTitle?: string;
  driveUrl: string;
  duration?: string;
  notes?: string;
}

export interface WeeklyVideoItem {
  id: string;
  youtubeVideoId: string;
  title: string;
  channel?: string;
  notes?: string;
}

export interface WeeklyPekanData {
  pekanNumber: number; // 1 to 12
  moduleIndex: number; // 0, 1, 2, 3
  title: string;
  arabicTitle: string;
  kitabReference: string;
  targetOutcome: string;
  summary: string;
  points: string[];
  rules: string[];
  examples: ExampleSentence[];
  quizzes?: QuizQuestion[];
  passingScore?: number; // KKM Standar Kelulusan Latihan (default 70)
  vocabularies?: VocabularyWord[];
  videoDriveUrl?: string;
  videoTitle?: string;
  videoInstructor?: string;
  youtubeVideoId?: string;
  originalYoutubeVideoId?: string;
  youtubeTitle?: string;
  youtubeChannel?: string;
  videoItems?: WeeklyVideoItem[];
  audioDriveUrl?: string;
  audioTitle?: string;
  audioItems?: WeeklyAudioItem[];
  isUnlocked?: boolean; // Status pembukaan akses materi per pekan oleh Superadmin
}

export interface DetailedModuleData {
  babTitle: string;
  arabicBab: string;
  kitabChapter: string;
  intro: string;
  lessons: LessonItem[];
  rules: string[];
  examples: ExampleSentence[];
  quizzes?: QuizQuestion[];
  vocabularies?: VocabularyWord[];
}

export const LEVEL_1_PEKAN_MAP: Record<number, WeeklyPekanData> = {
  1: {
    pekanNumber: 1,
    moduleIndex: 0,
    title: 'Pekan 1: Muqaddimah & Pengenalan Program Tadribat',
    arabicTitle: 'مُقَدِّمَةُ بَرْنَامَجِ التَّدْرِيبَات وَحَقِيقَةُ اللُّغَةِ العَرَبِيَّةِ',
    kitabReference: "Al-Mabadi' An-Nahwiyyah — Jilid 1 (Muqaddimah)",
    youtubeVideoId: '8k1YZS6T2HE',
    youtubeTitle: '_Perkenalan Tadribat_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome:
      "Memahami urgensi ilmu Nahwu dalam memahami Al-Qur'an, adab thalabul ilmi, dan menguasai 4 rukun Kalam (Lafadz, Murakkab, Mufid, Bil Wadh'i).",
    summary:
      "Video Perkenalan Program Tadribat bersama Ustadz Irham Maulana (Abu Izza) membahas pengantar lengkap Program Bahasa Arab Tadribat Mukhtarot Durusul Lughah: mulai dari ta'aruf pengajar dan profil penulis kitab rujukan Ustadz Aunur Rofiq bin Ghufron, pengenalan dua buku utama (kitab materi Mukhtarot Durusul Lughah dan buku latihan/LKS Tadribat), hingga metode belajar sistematis berjenjang yang berfokus pada kemahiran membaca dan menerjemahkan teks Arab melalui kaidah dasar Nahwu dan Shorof untuk memahami Al-Qur'an, Sunnah, dan kitab para ulama.",
    points: [
      "Ta'aruf pengajar program: Ustadz Irham Maulana (Abu Izza), alumni Fakultas Syariah LIPIA Jakarta & pengampu program Ngopi Syar'i",
      "Pengenalan 2 buku pegangan: kitab materi Mukhtarot Durusul Lughah dan buku LKS latihan Tadribat Mukhtarot Durusul Lughah",
      "Profil penulis kitab rujukan: Ustadz Aunur Rofiq bin Ghufron (alumni Univ. Islam Imam Muhammad bin Saud Riyadh & pengasuh Ponpes Al-Furqon Gresik)",
      "Konsep & jenjang pembelajaran online: disusun sistematis, mudah, sederhana, berjenjang (dasar, menengah, lanjutan), dan kaya latihan terapan",
      "Fokus kemahiran & niat belajar: memprioritaskan kemampuan membaca serta menerjemahkan dengan kaidah Nahwu-Shorof guna memahami Al-Qur'an, Hadits, dan kitab ulama"
    ],
    rules: [
      "Ilmu Nahwu (عِلْمُ النَّحْوِ): kaidah dasar tata bahasa Arab untuk mengetahui keadaan akhir kata dan susunan kalimat agar tepat saat membaca teks Arab.",
      "Ilmu Shorof (عِلْمُ الصَّرْفِ): kaidah dasar perubahan bentuk kata dalam bahasa Arab untuk mengenali akar kata, jenis kata, dan ketepatan makna terjemah.",
      "Keterpaduan Materi & Latihan (مُخْتَارَاتٌ وَتَدْرِيبَاتٌ): pemahaman kaidah Nahwu-Shorof harus diiringi latihan terapan (LKS Tadribat) agar mahir membaca (قِرَاءَةٌ) dan menerjemahkan (تَرْجَمَةٌ).",
      "Jenjang Kemahiran Bertahap: pembelajaran bahasa Arab dibagi menjadi tingkat dasar, menengah, dan lanjutan mulai dari pemula hingga mampu menelaah Al-Qur'an, As-Sunnah, dan kitab ulama."
    ],
    examples: [
      {
        ar: 'تَدْرِيبَاتُ مُخْتَارَاتِ دُرُوسِ اللُّغَةِ العَرَبِيَّةِ',
        tr: 'Latihan-latihan Pilihan Pelajaran Bahasa Arab',
        breakdown: 'Nama resmi dua buku pegangan dan program yang dijelaskan dalam video: Mukhtarot (materi pilihan Nahwu-Shorof) dan Tadribat (lembar kerja latihan santri).'
      },
      {
        ar: 'النَّحْوُ وَالصَّرْفُ أَسَاسُ فَهْمِ القُرْآنِ وَالسُّنَّةِ',
        tr: 'Ilmu Nahwu dan Shorof adalah dasar untuk memahami Al-Qur\'an dan As-Sunnah.',
        breakdown: 'Menggambarkan fokus kurikulum kitab Mukhtarot yang memadukan kaidah Nahwu dan Shorof sebagai bekal memahami sumber ajaran Islam serta kitab ulama.'
      },
      {
        ar: 'أَتَعَلَّمُ اللُّغَةَ العَرَبِيَّةَ لِأَقْرَأَ وَأُتَرْجِمَ',
        tr: 'Saya belajar bahasa Arab agar mampu membaca dan menerjemahkan.',
        breakdown: 'Menegaskan target utama program yang disampaikan pemateri: dari beragam kemahiran bahasa, program ini berfokus pada kemahiran membaca dan menerjemahkan teks Arab.'
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Menurut materi Muqaddimah, manakah empat rukun agar suatu ungkapan sah disebut Kalam?',
        options: [
          'Lafadz, Murakkab, Mufid, dan Bil Wadh\'i',
          'Harus berbahasa asing, panjang, dan bersajak',
          'Cukup satu kata saja tanpa suara',
          'Tersusun dari huruf tanpa perlu makna tuntas'
        ],
        correctIndex: 0,
        explanation: 'Empat pilar Kalam dalam Muqaddimah Nahwu adalah: Al-Lafzhu, Al-Murakkabu, Al-Mufidu, dan Bil Wadh\'i.'
      },
      {
        id: 2,
        question: 'Mengapa ungkapan "إِنْ جَاءَ مُحَمَّدٌ" (Jika Muhammad datang) belum sah dinamakan Kalam?',
        options: [
          'Karena tidak menggunakan huruf hijaiyah',
          'Karena belum Mufid (maknanya masih menggantung bagi pendengar)',
          'Karena Muhammad adalah nama orang',
          'Karena terdiri lebih dari satu kata'
        ],
        correctIndex: 1,
        explanation: 'Ungkapan bersyarat yang belum memiliki jawab syarat belum memberi faedah tuntas (ghairu mufid).'
      }
    ],
    vocabularies: [
      { ar: 'مُقَدِّمَةٌ', id: 'Pengantar / Pembukaan', type: 'Isim' },
      { ar: 'تَدْرِيبَاتٌ', id: 'Latihan-latihan terapan', type: 'Isim' },
      { ar: 'مُخْتَارَاتٌ', id: 'Pilihan-pilihan (materi terpilih)', type: 'Isim' },
      { ar: 'تَعَارُفٌ', id: 'Perkenalan', type: 'Isim' },
      { ar: 'قِرَاءَةٌ', id: 'Membaca / Kemahiran membaca', type: 'Isim' },
      { ar: 'تَرْجَمَةٌ', id: 'Terjemahan / Menerjemahkan', type: 'Isim' }
    ]
  },
  2: {
    pekanNumber: 2,
    moduleIndex: 0,
    title: 'Pekan 2: Pembagian Kata (Isim, Fi\'il, dan Huruf)',
    arabicTitle: 'أَقْسَامُ الكَلَامِ: الاِسْمُ وَالفِعْلُ وَالحَرْفُ',
    kitabReference: "Al-Mabadi' An-Nahwiyyah — Jilid 1 (Bab 1: Aqsamul Kalam)",
    youtubeVideoId: 'fnhresggtGo',
    youtubeTitle: '_Tadribat Mukhtarat 1_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome:
      "Mampu mengidentifikasi dan memilah setiap kata dalam teks Arab ke dalam 3 unsur: Isim, Fi'il, atau Huruf.",
    summary:
      "Video Tadribat Mukhtarat 1 bersama Ustadz Irham Maulana (Abu Izza) mengawali materi Bab 1 kitab Mukhtarot dengan motivasi Imam Asy-Syafi'i tentang kedudukan mulia bahasa Arab sebagai kunci memahami Al-Qur'an, As-Sunnah, dan ilmu syar'i, kemudian membahas perbedaan mendasar antara Al-Kalimah (kata) dan Al-Jumlah (kalimat sempurna), serta membedah tiga unsur tunggal penyusun seluruh kata dalam bahasa Arab: Isim (tidak terikat waktu), Fi'il (kata kerja yang terikat waktu telah/sedang/akan), dan Huruf Ma'nawi (kata tugas penghubung makna).",
    points: [
      "Motivasi Imam Asy-Syafi'i (nukilan Ibnu Taimiyah): bahasa Arab adalah bahasa Al-Qur'an & Nabi ﷺ sekaligus kunci memahami ilmu syar'i tanpa putus asa",
      "Perbedaan istilah: Al-Kalimah (الكَلِمَةُ) bermakna kata tunggal dari huruf hijaiyah, sedangkan Al-Jumlah (الجُمْلَةُ) bermakna susunan kata berarti sempurna",
      "Isim (الاِسْمُ): kata bermakna mandiri yang tidak terikat waktu (telah/sedang/akan), meliputi kata benda, nama, sifat, kata ganti, dan tempat",
      "Fi'il (الفِعْلُ): kata kerja yang terikat dimensi waktu (telah lampau maupun sedang/akan dikerjakan), seperti ذَهَبَ – يَذْهَبُ dan رَجَعَ – يَرْجِعُ",
      "Huruf Ma'nawi (الحَرْفُ): kata tugas (bukan huruf hijaiyah) yang maknanya baru jelas saat bersambung dengan Isim atau Fi'il, seperti فِي، إِلَى، مِنْ، عَلَى"
    ],
    rules: [
      "Al-Kalimah vs Al-Jumlah: Al-Kalimah adalah satu kata bermakna yang tersusun dari huruf hijaiyah (مَسْجِدٌ), sedangkan Al-Jumlah adalah rangkaian kata yang memberi pemahaman sempurna.",
      "Pembagian Kata Bahasa Arab: Seluruh kata dalam Al-Qur'an, Hadits, dan kitab Arab hanya terbagi menjadi tiga jenis: Isim (الاِسْمُ), Fi'il (الفِعْلُ), dan Huruf (الحَرْفُ).",
      "Ciri Pembeda Isim & Fi'il: Jika sebuah kata bisa diberi makna 'telah/sedang/akan' maka ia Fi'il; jika tidak terikat waktu maka ia Isim.",
      "Hakikat Huruf Ma'nawi: Huruf kata tugas tidak dapat berdiri sendiri memahamkan pendengar sebelum dirangkaikan dengan Isim atau Fi'il (contoh: فِي، إِلَى، عَلَى، مِنْ، هَلْ، قَدْ)."
    ],
    examples: [
      {
        ar: 'مُحَمَّدٌ ذَهَبَ إِلَى المَسْجِدِ',
        tr: 'Muhammad pergi ke masjid.',
        breakdown: 'Contoh Al-Jumlah (kalimat sempurna) yang tersusun dari 4 kata (Al-Kalimah): مُحَمَّدٌ (Isim), ذَهَبَ (Fi\'il), إِلَى (Huruf), dan المَسْجِدِ (Isim).'
      },
      {
        ar: 'الكِتَابُ — الأَسَدُ — البَيْتُ — شَجَرَةٌ',
        tr: 'Buku — Singa — Rumah — Pohon',
        breakdown: 'Contoh Isim berupa kata benda (benda mati maupun makhluk hidup) karena memiliki makna namun tidak dapat diberi imbuhan waktu telah, sedang, atau akan.'
      },
      {
        ar: 'صَغِيرٌ — كَبِيرٌ — ثَقِيلٌ — هُوَ',
        tr: 'Kecil — Besar — Berat — Dia',
        breakdown: 'Contoh Isim selain kata benda: meliputi kata sifat (صَغِيرٌ، كَبِيرٌ، ثَقِيلٌ) dan kata ganti/dhamir (هُوَ) yang semuanya tidak terikat waktu.'
      },
      {
        ar: 'رَجَعَ / يَرْجِعُ — جَلَسَ / يَجْلِسُ — سَمِعَ / يَسْمَعُ',
        tr: 'Telah/sedang kembali — Telah/sedang duduk — Telah/sedang mendengar',
        breakdown: 'Contoh Fi\'il (kata kerja): bentuk pertama bermakna "telah" (lampau) dan bentuk kedua bermakna "sedang/akan".'
      },
      {
        ar: 'ذَهَبَ / يَذْهَبُ — خَرَجَ / يَخْرُجُ — دَخَلَ / يَدْخُلُ',
        tr: 'Telah/sedang pergi — Telah/sedang keluar — Telah/sedang masuk',
        breakdown: 'Contoh lanjutan pasangan Fi\'il yang menunjukkan perbuatan dan terikat oleh dimensi waktu lampau maupun sekarang/akan datang.'
      },
      {
        ar: 'فِي — إِلَى — عَلَى — مِنْ — هَلْ — قَدْ',
        tr: 'Di dalam — Ke — Di atas — Dari — Apakah — Sungguh',
        breakdown: 'Contoh Huruf Ma\'nawi (kata tugas): tidak berdiri sendiri dalam makna, melainkan berfungsi saat bersambung dengan Isim atau Fi\'il.'
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Pada kalimat "كَتَبَ زَيْدٌ فِي الدَّفْتَرِ", kata manakah yang merupakan Huruf?',
        arabicPrompt: 'كَتَبَ زَيْدٌ فِي الدَّفْتَرِ',
        options: ['كَتَبَ', 'زَيْدٌ', 'فِي', 'الدَّفْتَرِ'],
        correctIndex: 2,
        explanation: 'فِي (fii) adalah huruf jar yang berfungsi sebagai kata tugas penghubung keterangan tempat.'
      }
    ],
    vocabularies: [
      { ar: 'الكَلِمَةُ', id: 'Kata tunggal (susunan huruf hijaiyah bermakna)', type: 'Isim' },
      { ar: 'الجُمْلَةُ', id: 'Kalimat sempurna (susunan beberapa kata)', type: 'Isim' },
      { ar: 'الكِتَابُ', id: 'Buku / Kitab', type: 'Isim' },
      { ar: 'الأَسَدُ', id: 'Singa', type: 'Isim' },
      { ar: 'المَسْجِدُ', id: 'Masjid', type: 'Isim' },
      { ar: 'كَبِيرٌ', id: 'Besar (kata sifat)', type: 'Isim' },
      { ar: 'رَجَعَ', id: 'Telah kembali', type: "Fi'il" },
      { ar: 'جَلَسَ', id: 'Telah duduk', type: "Fi'il" },
      { ar: 'خَرَجَ', id: 'Telah keluar', type: "Fi'il" },
      { ar: 'إِلَى', id: 'Ke / Menuju (kata tugas)', type: 'Huruf' }
    ]
  },
  3: {
    pekanNumber: 3,
    moduleIndex: 0,
    title: 'Pekan 3: Karakteristik & Tanda-Tanda Isim',
    arabicTitle: 'عَلَامَاتُ الاِسْمِ (الخَفْضُ، التَّنْوِينُ، الأَلِفُ وَاللَّامُ، وَحُرُوفُ الجَرِّ)',
    kitabReference: "Al-Mabadi' An-Nahwiyyah — Jilid 1 (Bab 2: 'Alamatul Ismi)",
    youtubeVideoId: 'fvQTM8PDihg',
    youtubeTitle: '_Tadribat Mukhtarat 2_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome:
      "Mampu mendeteksi kata Isim secara cepat menggunakan 4 tanda khas: Khafdh/Kasrah, Tanwin, Alif Lam, dan Huruf Jar.",
    summary:
      "Video Tadribat Mukhtarat 2 bersama Ustadz Irham Maulana (Abu Izza) diawali dengan nasihat Umar bin Khattab radhiyallahu 'anhu tentang urgensi mempelajari bahasa Arab sebagai bagian dari agama, lalu membahas materi Bab 2 kitab Mukhtarot: pengenalan dasar Ilmu Shorof (perubahan kata dasar menjadi kata jadian), konsep Wazan (ف – ع – ل) beserta tiga pola pokok fi'il tsulatsi (فَعَلَ، فَعِلَ، فَعُلَ), serta teknik membedakan huruf asli dan huruf tambahan guna mencari kata dasar di kamus bahasa Arab seperti Kamus Al-Munawwir.",
    points: [
      "Urgensi bahasa Arab (perkataan Umar bin Khattab r.a.): تَعَلَّمُوا العَرَبِيَّةَ فَإِنَّهَا مِنْ دِينِكُمْ (bagian dari ibadah dan agama seorang muslim)",
      "Pengertian Ilmu Shorof: ilmu tentang perubahan satu kata dasar menjadi berbagai kata jadian/turunan (contoh: عِلْمٌ dan دَرْسٌ)",
      "Konsep Wazan (timbangan/pola dasar) menggunakan 3 huruf pokok: Fa' Fi'il (ف), 'Ain Fi'il (ع), dan Lam Fi'il (ل)",
      "Tiga pola wazan pokok 3 huruf asli berdasarkan harakat 'Ain Fi'il: فَعَلَ (fathah), فَعِلَ (kasrah), dan فَعُلَ (dhammah)",
      "Teknik membedakan huruf asli dan huruf tambahan guna mencari akar kata di Kamus Al-Munawwir (contoh: مَدْرَسَةٌ dicari pada huruf د)"
    ],
    rules: [
      "Definisi Ilmu Shorof: Shorof adalah perubahan bentuk kata dari satu kata dasar menjadi berbagai kata jadian yang mengubah makna turunannya.",
      "Rumus Wazan Tsulatsi: Mayoritas kata dasar Arab tersusun dari 3 huruf asli yang ditimbang dengan pola Fa' Fi'il (ف), 'Ain Fi'il (ع), dan Lam Fi'il (ل).",
      "Tiga Wazan Pokok Kata Kerja Dasar: Pola 1 فَعَلَ (contoh: رَجَعَ، دَرَسَ، جَلَسَ، ذَهَبَ), Pola 2 فَعِلَ (contoh: عَلِمَ، شَرِبَ، سَمِعَ), Pola 3 فَعُلَ (contoh: كَرُمَ، حَسُنَ، شَرُفَ).",
      "Kaidah Pencarian Kamus: Kata jadian yang berimbuhan huruf tambahan (seperti مَدْرَسَةٌ، مَعْلُومٌ، يَجْلِسُ) wajib dikembalikan ke 3 huruf asalnya sebelum dicari di kamus."
    ],
    examples: [
      {
        ar: 'عِلْمٌ ← عَالِمٌ — مَعْلُومٌ — عُلَمَاءُ — تَعْلِيمٌ',
        tr: 'Ilmu ← Orang berilmu — Perkara yang diketahui — Para ulama — Pembelajaran',
        breakdown: 'Contoh perubahan Ilmu Shorof dari 3 huruf asli ع-ل-م: penambahan huruf seperti ا (عَالِمٌ), م dan و (مَعْلُومٌ), serta ت dan ي (تَعْلِيمٌ) melahirkan kata jadian dengan makna baru.'
      },
      {
        ar: 'دَرْسٌ ← مُدَرِّسٌ — دِرَاسَةٌ — مَدْرَسَةٌ — دُرُوسٌ',
        tr: 'Pelajaran ← Pengajar — Pembelajaran — Sekolah — Pelajaran-pelajaran',
        breakdown: 'Contoh kata dasar د-ر-س yang berubah menjadi beragam kata turunan (pelaku, kegiatan, tempat, bentuk jamak) melalui penambahan huruf di awal, tengah, atau akhir kata.'
      },
      {
        ar: 'فَعَلَ: رَجَعَ — دَرَسَ — جَلَسَ — كَتَبَ — سَفَرَ — ذَهَبَ',
        tr: "Pola Fa'ala: Kembali — Belajar — Duduk — Menulis — Bepergian — Pergi",
        breakdown: "Contoh wazan pokok pertama (فَعَلَ) dengan 'Ain Fi'il berharakat fathah; ketiga huruf penyusunnya merupakan huruf asli (Fa' Fi'il, 'Ain Fi'il, Lam Fi'il)."
      },
      {
        ar: 'فَعِلَ: عَلِمَ — شَرِبَ — سَمِعَ — عَمِلَ',
        tr: "Pola Fa'ila: Mengetahui — Minum — Mendengar — Beramal",
        breakdown: "Contoh wazan pokok kedua (فَعِلَ) dengan 'Ain Fi'il berharakat kasrah (tidak dibaca fathah), yang ketetapan harakatnya dirujuk melalui kamus bahasa Arab."
      },
      {
        ar: 'فَعُلَ: كَرُمَ — حَسُنَ — شَرُفَ',
        tr: "Pola Fa'ula: Mulia — Baik — Terhormat",
        breakdown: "Contoh wazan pokok ketiga (فَعُلَ) dengan 'Ain Fi'il berharakat dhammah, yang umumnya menunjukkan makna sifat tetap/karakter."
      },
      {
        ar: 'المَدْرَسَةُ (د – ر – س) ← يَرْجِعُ (ر – ج – ع)',
        tr: 'Sekolah (asal: د-ر-س, tambahan: ال، م، ة) ← Sedang kembali (asal: ر-ج-ع, tambahan: ي)',
        breakdown: 'Penerapan pemilahan huruf asli dan huruf tambahan untuk mencari arti kata di Kamus Al-Munawwir: المَدْرَسَةُ dicari di huruf د, dan يَرْجِعُ dicari di huruf ر.'
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Manakah penulisan kata yang SALAH menurut kaidah Isim?',
        options: ['الْكِتَابُ', 'كِتَابٌ', 'الْكِتَابٌ', 'كِتَابًا'],
        correctIndex: 2,
        explanation: 'Alif Lam dan Tanwin tidak boleh berkumpul pada satu kata (الْكِتَابٌ adalah salah).'
      }
    ],
    vocabularies: [
      { ar: 'عِلْمٌ', id: 'Ilmu / Pengetahuan', type: 'Isim' },
      { ar: 'عَالِمٌ', id: 'Orang yang berilmu / berpengetahuan', type: 'Isim' },
      { ar: 'مَعْلُومٌ', id: 'Perkara yang diketahui', type: 'Isim' },
      { ar: 'دَرْسٌ', id: 'Pelajaran', type: 'Isim' },
      { ar: 'مُدَرِّسٌ', id: 'Pengajar / Guru', type: 'Isim' },
      { ar: 'مَدْرَسَةٌ', id: 'Sekolah / Tempat belajar', type: 'Isim' },
      { ar: 'ذَهَبَ', id: 'Telah pergi (pola فَعَلَ)', type: "Fi'il" },
      { ar: 'سَمِعَ', id: 'Telah mendengar (pola فَعِلَ)', type: "Fi'il" },
      { ar: 'شَرِبَ', id: 'Telah minum (pola فَعِلَ)', type: "Fi'il" },
      { ar: 'كَرُمَ', id: 'Mulia (pola فَعُلَ)', type: "Fi'il" }
    ]
  },
  4: {
    pekanNumber: 4,
    moduleIndex: 1,
    title: 'Pekan 4: Isim Shahih, Maqshur, Manqush, dan Mamdud',
    arabicTitle: 'بِنْيَةُ الاِسْمِ: الصَّحِيحُ، المَقْصُورُ، المَنْقُوصُ، وَالمَمْدُودُ',
    kitabReference: "Al-Mabadi' An-Nahwiyyah — Jilid 1 (Bab 4)",
    youtubeVideoId: 'kuw9BKUZEGc',
    youtubeTitle: '_Tadribat Mukhtarat 3_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome: 'Mengenal struktur huruf akhir isim untuk menentukan kaidah penulisan dan tanda harakat.',
    summary:
      "Video Tadribat Mukhtarat 3 bersama Ustadz Irham Maulana (Abu Izza) diawali dengan kutipan Imam Asy-Syafi'i tentang keutamaan menguasai ilmu Nahwu sebagai kunci memahami seluruh ilmu syar'i, kemudian membedah pembagian Isim ditinjau dari bangunan huruf akhirnya menjadi empat jenis: Isim Maqshur (akhiran alif setelah fathah), Isim Manqush (akhiran ya' setelah kasrah berikut hukum pembuangan ya' saat tanpa ال), Isim Mamdud (akhiran hamzah setelah alif), dan Isim Shahih (selain ketiga jenis tersebut).",
    points: [
      "Mutiara hikmah Imam Asy-Syafi'i & Imam As-Suyuthi: menguasai ilmu Nahwu memudahkan pemahaman seluruh ilmu syar'i (Al-Qur'an, Hadits, Tafsir, dan Fikih)",
      "Isim Maqshur (المَقْصُورُ): isim berakhiran huruf alif tegak (ا) atau bengkok (ى) yang huruf sebelumnya berharakat fathah (contoh: العَصَا, المُرْتَضَى, مُسْتَشْفًى)",
      "Isim Manqush (المَنْقُوصُ): isim berakhiran huruf ya' (ي) setelah kasrah serta kaidah penghilangan ya' menjadi kasrahtain saat tanpa ال pada keadaan rafa'/jar (contoh: القَاضِي ← قَاضٍ)",
      "Isim Mamdud (المَمْدُودُ): isim berakhiran huruf hamzah (ء) yang didahului oleh huruf alif tambahan (contoh: حَمْرَاءُ, سَمَاءٌ, بِنَاءٌ)",
      "Isim Shahih (الصَّحِيحُ): isim terbanyak yang huruf akhirnya bukan alif maqshur, ya' manqush, maupun hamzah mamdud (contoh: نَجْمٌ, فَاطِمَةُ, رِجَالٌ)"
    ],
    rules: [
      "Isim Maqshur (المَقْصُورُ): setiap isim yang diakhiri alif (ا / ى) setelah harakat fathah; jika tanpa ال tetap ditulis alifnya dan dibaca tanwin fathah (seperti عَصًا، مُسْتَشْفًى).",
      "Isim Manqush (المَنْقُوصُ): setiap isim yang diakhiri ya' (ي) setelah harakat kasrah; jika tanpa ال dalam keadaan dhammah/kasrah huruf ya' dibuang dan diganti kasrahtain (قَاضٍ، هَادٍ), sedangkan saat fathah huruf ya' tetap muncul (قَاضِيًا، هَادِيًا).",
      "Isim Mamdud (المَمْدُودُ): setiap isim yang huruf akhirnya hamzah (ء) dan tepat sebelumnya terdapat alif tambahan (contoh: سَمَاءٌ، بِنَاءٌ، حَمْرَاءُ).",
      "Isim Shahih (الصَّحِيحُ): setiap isim yang tidak memenuhi ciri akhir Maqshur, Manqush, maupun Mamdud (contoh: نَجْمٌ، الشَّجَرَةُ، اللَّبَنُ)."
    ],
    examples: [
      {
        ar: 'العَصَا ← عَصًا | المُرْتَضَى ← مُرْتَضًى',
        tr: 'Tongkat — Orang yang diridhai (Isim Maqshur beralif tegak & bengkok)',
        breakdown: 'Keduanya diakhiri huruf alif (tegak pada العَصَا dan bengkok pada المُرْتَضَى) dengan harakat fathah sebelumnya; saat tanpa ال dibaca tanwin fathah dan alif tetap tertulis.'
      },
      {
        ar: 'مُسْتَشْفًى — فَتًى — الدُّنْيَا',
        tr: 'Rumah sakit — Pemuda — Dunia (Isim Maqshur)',
        breakdown: 'Contoh lanjutan Isim Maqshur: فَتًى dan مُسْتَشْفًى dibaca dengan tanwin fathah karena tanpa ال, sedangkan الدُّنْيَا diakhiri alif tegak setelah fathah.'
      },
      {
        ar: 'القَاضِي ← قَاضٍ | الهَادِي ← هَادٍ',
        tr: "Hakim — Pemberi petunjuk (Isim Manqush saat dhammah/kasrah tanpa ال)",
        breakdown: "Diakhiri huruf ي setelah kasrah; ketika ال dibuang dan berkeadaan rafa' (dhammah) atau jar (kasrah), huruf ي dihilangkan lalu diberi kasrahtain."
      },
      {
        ar: 'الدَّاعِي / المُرَبِّي ← دَاعِيًا / مُرَبِّيًا',
        tr: 'Penyeru / Pendidik (Isim Manqush saat nashab/fathah tanpa ال)',
        breakdown: 'Keistimewaan Isim Manqush: ketika berposisi nashab (fathah) meski tanpa ال, huruf ي tidak dibuang melainkan tetap dimunculkan dan difathah-tanwinkan.'
      },
      {
        ar: 'حَمْرَاءُ — سَمَاءٌ — بِنَاءٌ',
        tr: 'Merah — Langit — Bangunan (Isim Mamdud)',
        breakdown: 'Ketiganya disebut Isim Mamdud karena huruf akhirnya adalah hamzah (ء) yang didahului oleh alif tambahan (ا).'
      },
      {
        ar: 'نَجْمٌ — فَاطِمَةُ — الحِصَانُ — الشَّجَرَةُ — اللَّبَنُ — رِجَالٌ',
        tr: 'Bintang — Fatimah — Kuda — Pohon — Susu — Para laki-laki (Isim Shahih)',
        breakdown: "Kelompok isim terbanyak (Isim Shahih) karena tidak diakhiri alif maqshur setelah fathah, ya' manqush setelah kasrah, maupun hamzah mamdud setelah alif."
      }
    ],
    vocabularies: [
      { ar: 'العَصَا', id: 'Tongkat (Isim Maqshur)', type: 'Isim' },
      { ar: 'مُسْتَشْفًى', id: 'Rumah sakit (Isim Maqshur)', type: 'Isim' },
      { ar: 'القَاضِي', id: 'Hakim (Isim Manqush)', type: 'Isim' },
      { ar: 'الهَادِي', id: 'Pemberi petunjuk (Isim Manqush)', type: 'Isim' },
      { ar: 'المُرَبِّي', id: 'Pendidik / Pengasuh (Isim Manqush)', type: 'Isim' },
      { ar: 'سَمَاءٌ', id: 'Langit (Isim Mamdud)', type: 'Isim' },
      { ar: 'بِنَاءٌ', id: 'Bangunan (Isim Mamdud)', type: 'Isim' },
      { ar: 'نَجْمٌ', id: 'Bintang (Isim Shahih)', type: 'Isim' },
      { ar: 'الشَّجَرَةُ', id: 'Pohon (Isim Shahih)', type: 'Isim' },
      { ar: 'اللَّبَنُ', id: 'Susu (Isim Shahih)', type: 'Isim' }
    ]
  },
  5: {
    pekanNumber: 5,
    moduleIndex: 1,
    title: 'Pekan 5: Isim Mudzakkar (Maskulin)',
    arabicTitle: 'الاِسْمُ المُذَكَّرُ (الحَقِيقِيُّ وَالمَجَازِيُّ)',
    kitabReference: "Al-Mabadi' An-Nahwiyyah — Jilid 1 (Bab 5)",
    youtubeVideoId: 'oWj7vmvBZ0A',
    youtubeTitle: '_Tadribat Mukhtarat 4_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome: 'Memahami kaidah isim maskulin dan penyesuaian kata tunjuk serta kata sifat.',
    summary:
      "Video Tadribat Mukhtarat 4 bersama Ustadz Irham Maulana (Abu Izza) membahas Pasal ke-2 kitab Mukhtarot tentang pembagian Isim ditinjau dari jenisnya menjadi Mudzakkar (laki-laki/maskulin) dan Mu'annats (perempuan/feminin). Pembahasan mencakup pembedaan Mudzakkar & Mu'annats Haqiqi (manusia dan hewan) serta Majazi (benda mati), tiga tanda lafazh Mu'annats (ta' marbuthah, alif maqshurah, alif mamdudah), Isim Mu'annats tanpa tanda yang dibuktikan dengan kata tunjuk هَذِهِ (seperti شَمْسٌ dan أَرْضٌ), serta catatan nama laki-laki yang berakhir ta' marbuthah.",
    points: [
      "Penggolongan Isim dari jenisnya: seluruh isim dalam bahasa Arab terbagi menjadi Mudzakkar (maskulin) atau Mu'annats (feminin)",
      "Mudzakkar Haqiqi vs Majazi: Haqiqi untuk manusia/hewan jantan (طَالِبٌ، ثَوْرٌ), sedangkan Majazi untuk benda tak berjenis kelamin (قَلَمٌ، بَابٌ)",
      "Mu'annats Haqiqi vs Majazi: Haqiqi untuk manusia/hewan betina (طَالِبَةٌ، بَقَرَةٌ), sedangkan Majazi untuk benda seperti شَجَرَةٌ dan مَكْتَبَةٌ",
      "Tiga tanda huruf akhir Isim Mu'annats: Ta' Marbuthah (ة), Alif Maqshurah (صُغْرَى، كُبْرَى), dan Alif Mamdudah (حَمْرَاءُ، سَوْدَاءُ)",
      "Mu'annats Sima'i & Pengecualian: kata tanpa tanda namun tetap Mu'annats (شَمْسٌ، أَرْضٌ، نَارٌ memakai هَذِهِ), serta nama laki-laki berakhiran ة (حَمْزَةُ، طَلْحَةُ)"
    ],
    rules: [
      "Isim Mudzakkar (المُذَكَّرُ): terbagi dua yaitu Haqiqi (manusia/hewan jantan seperti رَجُلٌ، ثَوْرٌ) dan Majazi (benda yang digolongkan maskulin seperti كِتَابٌ، كُرْسِيٌّ).",
      "Isim Mu'annats (المُؤَنَّثُ): terbagi dua yaitu Haqiqi (manusia/hewan betina seperti فَاطِمَةُ، بَقَرَةٌ) dan Majazi (benda bertanda feminin seperti سَبُّورَةٌ، سَيَّارَةٌ).",
      "Tiga Tanda Mu'annats & Kata Tunjuk: Ciri utama Mu'annats adalah ة / ى / اء; penyesuaiannya memakai هَذَا untuk Mudzakkar dan هَذِهِ untuk Mu'annats.",
      "Kaidah Khusus: Sebagian kata tanpa tanda tetap Mu'annats secara penggunaan Arab (هَذِهِ شَمْسٌ، هَذِهِ أَرْضٌ), dan nama laki-laki berakhiran ة (مُعَاوِيَةُ، حَمْزَةُ) tetap dihukumi Mudzakkar."
    ],
    examples: [
      {
        ar: 'طَالِبٌ — مُحَمَّدٌ — ثَوْرٌ — رَجُلٌ',
        tr: 'Santri — Muhammad — Sapi jantan — Laki-laki dewasa (Mudzakkar Haqiqi)',
        breakdown: 'Termasuk Mudzakkar Haqiqi karena menunjuk manusia dan hewan yang secara nyata memiliki jenis kelamin laki-laki/jantan.'
      },
      {
        ar: 'الكُرْسِيُّ — قَلَمٌ — كِتَابٌ — بَابٌ',
        tr: 'Kursi — Pena — Buku — Pintu (Mudzakkar Majazi)',
        breakdown: 'Termasuk Mudzakkar Majazi karena bukan manusia/hewan dan tidak berjenis kelamin, tetapi digolongkan sebagai kata maskulin dalam bahasa Arab.'
      },
      {
        ar: 'طَالِبَةٌ — فَاطِمَةُ — بَقَرَةٌ',
        tr: "Santriwati — Fatimah — Sapi betina (Mu'annats Haqiqi)",
        breakdown: "Pasangan feminin dari Mudzakkar Haqiqi (طَالِبٌ ← طَالِبَةٌ، ثَوْرٌ ← بَقَرَةٌ) yang secara hakiki berjenis kelamin perempuan/betina."
      },
      {
        ar: 'شَجَرَةٌ — سَبُّورَةٌ — مَكْتَبَةٌ — سَيَّارَةٌ',
        tr: "Pohon — Papan tulis — Perpustakaan — Mobil (Mu'annats Majazi)",
        breakdown: "Benda mati/tumbuhan yang tidak berjenis kelamin namun digolongkan Mu'annats Majazi karena berakhiran tanda terkuat feminin, yaitu Ta' Marbuthah (ة)."
      },
      {
        ar: 'صُغْرَى — كُبْرَى — حُسْنَى | حَمْرَاءُ — سَوْدَاءُ',
        tr: 'Lebih kecil/besar/terbaik (Alif Maqshurah) | Merah/Hitam (Alif Mamdudah)',
        breakdown: "Contoh Isim Mu'annats selain Ta' Marbuthah: kelompok pertama berakhiran Alif Maqshurah (ى) dan kelompok kedua berakhiran Alif Mamdudah (اء)."
      },
      {
        ar: 'هَذِهِ شَمْسٌ — هَذِهِ أَرْضٌ | حَمْزَةُ — مُعَاوِيَةُ',
        tr: "Ini matahari — Ini bumi (Mu'annats tanpa tanda) | Hamzah — Mu'awiyah (Mudzakkar ber-ة)",
        breakdown: 'شَمْسٌ dan أَرْضٌ tetap memakai هَذِهِ walau tanpa tanda feminin; sebaliknya حَمْزَةُ dan مُعَاوِيَةُ tetap Mudzakkar karena merujuk nama laki-laki meski berakhiran ة.'
      }
    ],
    vocabularies: [
      { ar: 'ثَوْرٌ', id: 'Sapi jantan (Mudzakkar Haqiqi)', type: 'Isim' },
      { ar: 'بَقَرَةٌ', id: "Sapi betina (Mu'annats Haqiqi)", type: 'Isim' },
      { ar: 'قَلَمٌ', id: 'Pena (Mudzakkar Majazi)', type: 'Isim' },
      { ar: 'بَابٌ', id: 'Pintu (Mudzakkar Majazi)', type: 'Isim' },
      { ar: 'سَبُّورَةٌ', id: "Papan tulis (Mu'annats Majazi)", type: 'Isim' },
      { ar: 'مَكْتَبَةٌ', id: "Perpustakaan (Mu'annats Majazi)", type: 'Isim' },
      { ar: 'سَيَّارَةٌ', id: "Mobil (Mu'annats Majazi)", type: 'Isim' },
      { ar: 'شَمْسٌ', id: "Matahari (Mu'annats tanpa tanda)", type: 'Isim' },
      { ar: 'أَرْضٌ', id: "Bumi (Mu'annats tanpa tanda)", type: 'Isim' },
      { ar: 'نَارٌ', id: "Api (Mu'annats tanpa tanda)", type: 'Isim' }
    ]
  },
  6: {
    pekanNumber: 6,
    moduleIndex: 1,
    title: 'Pekan 6: Isim Mu\'annats (Feminin) & Tanda-Tandanya',
    arabicTitle: 'الاِسْمُ المُؤَنَّثُ وَعَلَامَاتُ التَّأْنِيثِ',
    kitabReference: "Al-Mabadi' An-Nahwiyyah — Jilid 1 (Bab 6)",
    youtubeVideoId: 'Od2aJ6iENVA',
    youtubeTitle: '_Tadribat Mukhtarat 5_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome: 'Mampu mendeteksi isim mu\'annats melalui ta\' marbuthah, alif maqshurah, alif mamdudah, dan makna sima\'i.',
    summary:
      "Video Tadribat Mukhtarat 5 bersama Ustadz Irham Maulana (Abu Izza) diawali mutiara hikmah Ibnu Taimiyah bahwa bahasa Arab adalah syiar Islam dan kaum muslimin, lalu mengupas secara mendalam 7 ketentuan tanda Isim Mu'annats beserta pengecualiannya: Ta' Marbuthah, Alif Maqshurah berwazan فُعْلَى dan فَعْلَى, Alif Mamdudah berwazan فَعْلَاءُ (warna/sifat), sifat serta nama khusus wanita, anggota tubuh berpasangan, jamak benda tidak berakal (jamak ghairu 'aqil), serta kata dan sifat tertentu yang boleh dihukumi Mudzakkar maupun Mu'annats.",
    points: [
      "Mutiara hikmah Ibnu Taimiyah (لِسَانُ العَرَبِ شِعَارُ الإِسْلَامِ وَأَهْلِهِ): mempelajari bahasa Arab bagian dari mengagungkan syiar Allah",
      "Ketentuan Ta' Marbuthah (ة): berlaku pada sifat/pelaku (مُدَرِّسٌ ← مُدَرِّسَةٌ), namun nama laki-laki tetap Mudzakkar dan hewan tertentu beda kata (جَمَلٌ ↔ نَاقَةٌ)",
      "Ketentuan Alif Maqshurah (ى): hanya menandai Mu'annats jika sifat berwazan فُعْلَى (صُغْرَى، كُبْرَى) atau فَعْلَى (كَسْلَى، غَضْبَى), bukan kata benda seperti مُسْتَشْفَى",
      "Ketentuan Alif Mamdudah (اء): menandai Mu'annats pada sifat berwazan فَعْلَاءُ dengan alif-hamzah tambahan (حَمْرَاءُ، سَوْدَاءُ), bukan hamzah asli seperti مَاءٌ",
      "Isim Mu'annats tanpa tanda: sifat khusus wanita (حَامِلٌ، حَائِضٌ، أُخْتٌ), anggota tubuh berpasangan (عَيْنٌ، يَدٌ، رِجْلٌ), jamak tak berakal (كُتُبٌ), serta kata netral (صَبُورٌ، طَرِيقٌ)"
    ],
    rules: [
      "Syarat Ta' Marbuthah & Pasangan Alami: ة menandai Mu'annats jika bukan nama laki-laki; pada sebagian hewan pasangan jantan-betinanya memiliki kosakata tersendiri (ثَوْرٌ/بَقَرَةٌ, جَمَلٌ/نَاقَةٌ).",
      "Wazan Alif Maqshurah Mu'annats: Sifat berwazan فُعْلَى (pasangan أَفْعَلُ: أَكْبَرُ ← كُبْرَى) dan فَعْلَى (pasangan فَعْلَانُ: كَسْلَانُ ← كَسْلَى) adalah Mu'annats, sedangkan benda seperti مُسْتَشْفَى tetap Mudzakkar.",
      "Wazan Alif Mamdudah & Sifat Khusus Wanita: Sifat berwazan فَعْلَاءُ (pasangan أَفْعَلُ: أَحْمَرُ ← حَمْرَاءُ) dan sifat khusus wanita (حَامِلٌ، حَائِضٌ، مُرْضِعٌ) termasuk Mu'annats tanpa perlu ة.",
      "Anggota Tubuh Ganda & Jamak Ghairu 'Aqil: Anggota badan berpasangan (عَيْنٌ، أُذُنٌ، يَدٌ، رِجْلٌ) serta jamak benda/hewan/tumbuhan tidak berakal (كُتُبٌ، بُيُوتٌ، أَخْلَاقٌ) dihukumi Mu'annats (memakai هَذِهِ)."
    ],
    examples: [
      {
        ar: 'مُدَرِّسٌ ← مُدَرِّسَةٌ | جَمَلٌ ↔ نَاقَةٌ',
        tr: 'Pak Guru ← Bu Guru | Unta jantan ↔ Unta betina',
        breakdown: "Kata sifat/pelaku cukup ditambah ة untuk menjadi Mu'annats (مُدَرِّسَةٌ), sedangkan nama jenis hewan tertentu memiliki pasangan kata yang berbeda (جَمَلٌ dan نَاقَةٌ, serta ثَوْرٌ dan بَقَرَةٌ)."
      },
      {
        ar: 'أَكْبَرُ ← كُبْرَى | أَحْسَنُ ← حُسْنَى | مُسْتَشْفَى (مُذَكَّرٌ)',
        tr: 'Terbesar (lk/pr) — Terbaik (lk/pr) — Rumah sakit (Mudzakkar)',
        breakdown: "كُبْرَى dan حُسْنَى adalah Mu'annats karena mengikuti wazan فُعْلَى (pasangan أَفْعَلُ); sedangkan مُسْتَشْفَى tetap Mudzakkar walau berakhiran alif maqshurah."
      },
      {
        ar: 'عَطْشَانُ ← عَطْشَى | كَسْلَانُ ← كَسْلَى | غَضْبَانُ ← غَضْبَى',
        tr: 'Haus (lk/pr) — Malas (lk/pr) — Marah (lk/pr)',
        breakdown: "Pasangan sifat berwazan فَعْلَانُ (Mudzakkar) dan فَعْلَى (Mu'annats) yang diakhiri Alif Maqshurah (contoh: رَجُلٌ كَسْلَانُ dan اِمْرَأَةٌ كَسْلَى)."
      },
      {
        ar: 'الحَجَرُ الأَسْوَدُ | الحَبَّةُ السَّوْدَاءُ | مَاءٌ (مُذَكَّرٌ)',
        tr: 'Hajar Aswad (Batu Hitam) | Habbatussauda (Jintan Hitam) | Air (Mudzakkar)',
        breakdown: "الأَسْوَدُ mengikuti sifat الحَجَرُ (Mudzakkar), sedangkan السَّوْدَاءُ (wazan فَعْلَاءُ) mengikuti الحَبَّةُ (Mu'annats); adapun مَاءٌ bukan Mu'annats karena hamzahnya asli."
      },
      {
        ar: 'اِمْرَأَةٌ حَامِلٌ — حَائِضٌ — مُرْضِعٌ | هَذِهِ عَيْنٌ — رِجْلٌ — يَدٌ',
        tr: 'Wanita hamil, haid, menyusui | Ini mata, kaki, tangan',
        breakdown: "Sifat khusus wanita tidak memerlukan ة; demikian pula anggota tubuh yang berpasangan (عَيْنٌ، رِجْلٌ، يَدٌ، أُذُنٌ) otomatis dihukumi Mu'annats."
      },
      {
        ar: 'هَذَا كِتَابٌ ← هَذِهِ كُتُبٌ | أَخْلَاقٌ حَسَنَةٌ | رَجُلٌ وَامْرَأَةٌ صَبُورٌ',
        tr: 'Ini buku ← Ini buku-buku | Akhlak yang baik | Pria/wanita yang penyabar',
        breakdown: "Jamak tidak berakal (كُتُبٌ، أَخْلَاقٌ) berubah hukumnya menjadi Mu'annats; sementara sifat berwazan فَعُولٌ (صَبُورٌ) dan فَعِيلٌ (قَتِيلٌ) berlaku sama bagi Mudzakkar maupun Mu'annats."
      }
    ],
    vocabularies: [
      { ar: 'نَاقَةٌ', id: 'Unta betina (pasangan جَمَلٌ)', type: 'Isim' },
      { ar: 'كُبْرَى', id: "Terbesar / lebih besar (mu'annats أَكْبَرُ)", type: 'Isim' },
      { ar: 'دُنْيَا', id: "Dunia / lebih dekat (mu'annats أَدْنَى)", type: 'Isim' },
      { ar: 'كَسْلَى', id: "Malas (mu'annats كَسْلَانُ)", type: 'Isim' },
      { ar: 'حَمْرَاءُ', id: "Merah (mu'annats أَحْمَرُ)", type: 'Isim' },
      { ar: 'سَوْدَاءُ', id: "Hitam (mu'annats أَسْوَدُ)", type: 'Isim' },
      { ar: 'حَامِلٌ', id: 'Wanita yang hamil (khusus perempuan)', type: 'Isim' },
      { ar: 'عَيْنٌ', id: 'Mata (anggota tubuh berpasangan)', type: 'Isim' },
      { ar: 'كُتُبٌ', id: 'Buku-buku (jamak tidak berakal)', type: 'Isim' },
      { ar: 'صَبُورٌ', id: 'Penyabar (berlaku untuk lk & pr)', type: 'Isim' }
    ]
  },
  7: {
    pekanNumber: 7,
    moduleIndex: 2,
    title: 'Pekan 7: Isim Mufrad, Mutsanna & Jamak (Al-\'Adad)',
    arabicTitle: 'العَدَدُ: المُفْرَدُ وَالمُثَنَّى وَالجَمْعُ',
    kitabReference: "Al-Mabadi' An-Nahwiyyah — Jilid 1 (Bab 7)",
    youtubeVideoId: 'qcGkHoq7ObM',
    youtubeTitle: '_Tadribat Mukhtarat 6_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome: 'Mampu membedakan dan membentuk Isim Mufrad, Mutsanna, serta tiga jenis Jamak (Mudzakkar Salim, Mu\'annats Salim, dan Taksir).',
    summary:
      "Video Tadribat Mukhtarat 6 bersama Ustadz Irham Maulana (Abu Izza) membahas Pasal ke-3 kitab Mukhtarot tentang pembagian Isim ditinjau dari jumlahnya (Al-'Adad): Mufrad (tunggal/satu), Mutsanna (dua), dan Jamak (lebih dari dua). Isim Jamak kemudian dirinci menjadi tiga kategori: Jamak Mudzakkar Salim (khusus laki-laki berakal dengan tambahan ـُونَ/ـِينَ), Jamak Mu'annats Salim (untuk perempuan dengan tambahan ـَاتٌ/ـَاتٍ), serta Jamak Taksir yang bentuk mufradnya berubah/pecah sehingga wajib merujuk kamus.",
    points: [
      "Pasal ke-3 kitab Mukhtarot: setiap Isim ditinjau dari bilangannya terbagi menjadi Mufrad (satu), Mutsanna (dua), dan Jamak (lebih dari dua)",
      "Isim Mufrad (المُفْرَدُ): menunjukkan jumlah satu/tunggal, mencakup Mudzakkar maupun Mu'annats (مُدَرِّسٌ، طَالِبٌ، بَقَرَةٌ، مُدَرِّسَةٌ)",
      "Isim Mutsanna (المُثَنَّى): menunjukkan jumlah dua dengan pola selalu beraturan, menambah ـَانِ atau ـَيْنِ (huruf sebelumnya difathahkan)",
      "Jamak Salim (السَّالِمُ): mufradnya selamat dari perubahan; terbagi Jamak Mudzakkar Salim (ـُونَ/ـِينَ untuk berakal) dan Mu'annats Salim (ـَاتٌ/ـَاتٍ)",
      "Jamak Taksir (جَمْعُ التَّكْسِيرِ): jamak yang bentuk mufradnya pecah/berubah tanpa pola baku (umumnya benda mati & sebagian berakal) dan harus melihat kamus"
    ],
    rules: [
      "Isim Mufrad & Mutsanna: Mufrad bermakna tunggal; Mutsanna bermakna dua yang dibentuk secara baku dengan menambah Alif-Nun kasrah (ـَانِ) atau Ya'-Nun kasrah (ـَيْنِ) setelah fathah.",
      "Jamak Mudzakkar Salim (جَمْعُ المُذَكَّرِ السَّالِمُ): Khusus untuk mudzakkar berakal lebih dari dua; struktur mufrad tetap selamat lalu ditambah Wawu-Nun fathah (ـُونَ) atau Ya'-Nun fathah (ـِينَ).",
      "Jamak Mu'annats Salim (جَمْعُ المُؤَنَّثِ السَّالِمُ): Untuk mu'annats lebih dari dua; ta' marbuthah asalnya dibuang/dibuka lalu ditambah Alif dan Ta' maftuhah (ـَاتٌ / ـَاتٍ, tidak berharakat fathah).",
      "Jamak Taksir (جَمْعُ التَّكْسِيرِ): Menunjukkan lebih dari dua dengan perubahan/pecahnya bentuk mufrad; tidak punya rumus tunggal sehingga bentuknya merujuk pada kamus bahasa Arab."
    ],
    examples: [
      {
        ar: 'مُدَرِّسٌ — طَالِبٌ — ثَوْرٌ | مُدَرِّسَةٌ — طَالِبَةٌ — بَقَرَةٌ',
        tr: 'Pak Guru — Santri — Sapi jantan | Ibu Guru — Santriwati — Sapi betina (Mufrad)',
        breakdown: "Isim Mufrad menunjukkan makna tunggal (satu), berlaku baik untuk jenis Mudzakkar maupun Mu'annats."
      },
      {
        ar: 'مُدَرِّسَانِ / مُدَرِّسَيْنِ | طَالِبَتَانِ / طَالِبَتَيْنِ | بَقَرَتَانِ',
        tr: 'Dua Pak Guru | Dua Santriwati | Dua ekor sapi betina (Mutsanna)',
        breakdown: "Isim Mutsanna dibentuk secara beraturan dengan menambah akhiran Alif + Nun kasrah (ـَانِ) atau Ya' sukun + Nun kasrah (ـَيْنِ) yang didahului harakat fathah."
      },
      {
        ar: 'مُسْلِمُونَ / مُسْلِمِينَ | مُدَرِّسُونَ | الصَّالِحُونَ | المُجَاهِدُونَ',
        tr: 'Kaum muslimin — Para guru — Orang-orang saleh — Para pejuang',
        breakdown: "Jamak Mudzakkar Salim khusus untuk laki-laki berakal; kata tunggalnya (مُسْلِمٌ، مُدَرِّسٌ) tetap selamat/utuh lalu ditambah ـُونَ atau ـِينَ."
      },
      {
        ar: 'مُدَرِّسَاتٌ | مُسْلِمَاتٌ | صَالِحَاتٌ | مُؤْمِنَاتٌ',
        tr: 'Para ibu guru — Kaum muslimat — Wanita-wanita salihah — Wanita-wanita mukminah',
        breakdown: "Jamak Mu'annats Salim dibentuk dengan membuang ta' marbuthah (مُؤْمِنَةٌ ← مُؤْمِنَاتٌ) lalu menambah akhiran Alif dan Ta' maftuhah (ـَاتٌ / ـَاتٍ)."
      },
      {
        ar: 'كِتَابٌ ← كُتُبٌ | قَلَمٌ ← أَقْلَامٌ | مَسْجِدٌ ← مَسَاجِدُ',
        tr: 'Buku ← Buku-buku | Pena ← Pena-pena | Masjid ← Masjid-masjid',
        breakdown: "Benda mati tidak berakal tidak memakai Jamak Mudzakkar Salim, melainkan Jamak Taksir yang susunan huruf mufradnya berubah/pecah."
      },
      {
        ar: 'عَالِمٌ ← عُلَمَاءُ | رَسُولٌ ← رُسُلٌ | اِمْرَأَةٌ ← نِسَاءٌ',
        tr: 'Orang berilmu ← Para ulama | Rasul ← Para rasul | Wanita ← Para wanita',
        breakdown: "Sebagian isim berakal juga memiliki bentuk Jamak Taksir yang berubah dari mufradnya (seperti اِمْرَأَةٌ menjadi نِسَاءٌ) dan diketahui melalui kamus."
      }
    ],
    vocabularies: [
      { ar: 'مُدَرِّسٌ', id: 'Seorang guru (Mufrad) / مُدَرِّسُونَ (Jamak)', type: 'Isim' },
      { ar: 'طَالِبَةٌ', id: 'Seorang santriwati (Mufrad) / طَالِبَتَانِ (Mutsanna)', type: 'Isim' },
      { ar: 'مُسْلِمُونَ', id: 'Kaum muslimin (Jamak Mudzakkar Salim)', type: 'Isim' },
      { ar: 'صَالِحَاتٌ', id: "Wanita-wanita salihah (Jamak Mu'annats Salim)", type: 'Isim' },
      { ar: 'مُؤْمِنَاتٌ', id: "Wanita-wanita mukminah (dari مُؤْمِنَةٌ)", type: 'Isim' },
      { ar: 'أَقْلَامٌ', id: 'Pena-pena (Jamak Taksir dari قَلَمٌ)', type: 'Isim' },
      { ar: 'مَسَاجِدُ', id: 'Masjid-masjid (Jamak Taksir dari مَسْجِدٌ)', type: 'Isim' },
      { ar: 'عُلَمَاءُ', id: 'Para ulama (Jamak Taksir dari عَالِمٌ)', type: 'Isim' },
      { ar: 'رُسُلٌ', id: 'Para rasul (Jamak Taksir dari رَسُولٌ)', type: 'Isim' },
      { ar: 'نِسَاءٌ', id: 'Para wanita (Jamak Taksir dari اِمْرَأَةٌ)', type: 'Isim' }
    ]
  },
  8: {
    pekanNumber: 8,
    moduleIndex: 2,
    title: 'Pekan 8: Isim Nakirah & 7 Macam Isim Ma\'rifah',
    arabicTitle: 'النَّكِرَةُ وَالمَعْرِفَةُ وَأَقْسَامُ المَعَارِفِ السَّبْعَةِ',
    kitabReference: "Al-Mabadi' An-Nahwiyyah — Jilid 1 (Bab 8–9)",
    youtubeVideoId: 'gCklkRDz0x4',
    youtubeTitle: '_Tadribat Mukhtarat 7_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome: 'Mampu membedakan Isim Nakirah (umum) dan 7 kategori Isim Ma\'rifah (khusus) beserta kaidah Idhafah.',
    summary:
      "Video Tadribat Mukhtarat 7 bersama Ustadz Irham Maulana (Abu Izza) diawali nasihat wajibnya menuntut ilmu agama dan mempelajari bahasa Arab sebagai sarana memahami Al-Qur'an, Hadits, serta bacaan shalat, lalu membahas Pasal ke-4 kitab Mukhtarot tentang Isim ditinjau dari kejelasannya: Isim Nakirah (bersifat umum) dan Isim Ma'rifah (tertentu/spesifik) beserta 7 kategorinya: Alif Lam (ال), Dhamir, Isim Isyarah, Isim Maushul, Munada, 'Alam, dan Mudhaf kepada Ma'rifah.",
    points: [
      "Nasihat pembuka: menuntut ilmu (termasuk bahasa Arab bagi penuntut ilmu, da'i, dan pemahaman shalat) wajib sesuai kebutuhan masing-masing",
      "Isim Nakirah (النَّكِرَةُ): kata benda bersifat umum dan belum tertunjuk bendanya secara spesifik seperti بَيْتٌ، كِتَابٌ، بَابٌ",
      "Isim Ma'rifah (المَعْرِفَةُ): kata benda yang sudah spesifik/diketahui pembicara dan pendengar, terdiri atas 7 kategori utama",
      "6 Ma'rifah pertama: ber-Alif Lam (المُدَرِّسُ), Dhamir (هُوَ), Isim Isyarah (هَذَا), Isim Maushul (الَّذِي), Munada (يَا أَحْمَدُ), dan 'Alam (مَكَّةُ)",
      "Ma'rifah ke-7 (Mudhaf ke Ma'rifah): isim nakirah menjadi ma'rifah bila disandarkan pada salah satu dari 6 ma'rifah di atas (قَلَمُ مُحَمَّدٍ)"
    ],
    rules: [
      "Nakirah vs Ma'rifah: Setiap isim yang tidak termasuk dalam 7 kategori Ma'rifah dihukumi sebagai Isim Nakirah (umum/belum tentu).",
      "Tanda Terkuat & Kata Tunjuk/Sambung: Alif Lam (ال) menandai Ma'rifah; Dhamir, Isyarah (هَذَا/ذَلِكَ/هَؤُلَاءِ), dan Maushul (الَّذِي/الَّتِي) selalu Ma'rifah.",
      "Munada & 'Alam: Isim yang dipanggil setelah huruf nida' (يَا + مُنَادَى) serta seluruh nama diri, gelar, tempat, kota, sungai, dan laut ('Alam) berstatus Ma'rifah.",
      "Kaidah Idhafah (Mudhaf & Mudhaf Ilaih): Dalam susunan penyandaran kepada Ma'rifah, kata pertama (Mudhaf) menjadi Ma'rifah tanpa tanwin dan kata kedua (Mudhaf Ilaih) selalu majrur (قَلَمُ مُحَمَّدٍ)."
    ],
    examples: [
      {
        ar: 'بَيْتٌ — كِتَابٌ — بَابٌ | البَيْتُ — الكِتَابُ — بَابُ المَسْجِدِ',
        tr: 'Rumah — Buku — Pintu (Nakirah) | Rumah itu — Buku itu — Pintu masjid (Ma\'rifah)',
        breakdown: "Kata bertanwin tanpa penunjuk (بَيْتٌ، كِتَابٌ، بَابٌ) masih umum (Nakirah), sedangkan penambahan ال atau penyandaran menjadikannya spesifik (Ma'rifah)."
      },
      {
        ar: 'مُدَرِّسٌ ← المُدَرِّسُ | طَالِبٌ ← الطَّالِبُ | بَقَرَةٌ ← البَقَرَةُ',
        tr: 'Seorang guru ← Pak guru itu | Seorang siswa ← Siswa itu | Sapi ← Sapi itu',
        breakdown: "Alif Lam (ال) adalah tanda Ma'rifah paling umum yang mengubah Isim Nakirah menjadi tertentu/diketahui."
      },
      {
        ar: 'هُوَ مُحَمَّدٌ — هُوَ طَالِبٌ | هَذَا كِتَابٌ — هَذِهِ سَبُّورَةٌ — ذَلِكَ رَجُلٌ',
        tr: 'Dia Muhammad — Dia siswa | Ini buku — Ini papan tulis — Itu laki-laki',
        breakdown: "Isim Dhamir (هُوَ، هِيَ، أَنْتَ) dan Isim Isyarah (هَذَا، هَذِهِ، ذَلِكَ، تِلْكَ، هَؤُلَاءِ، أُولَئِكَ) termasuk Isim Ma'rifah karena penunjukannya sudah jelas."
      },
      {
        ar: 'الرَّجُلُ الَّذِي فِي الفَصْلِ طَالِبٌ | يَا أَيُّهَا الَّذِينَ آمَنُوا',
        tr: 'Laki-laki yang ada di kelas itu adalah siswa | Wahai orang-orang yang beriman',
        breakdown: "Isim Maushul (الَّذِي، الَّذَانِ، الَّذِينَ، الَّتِي، اللَّتَانِ، اللَّاتِي) berfungsi sebagai kata penghubung ('yang') dan berstatus Ma'rifah."
      },
      {
        ar: 'يَا أَحْمَدُ — يَا رَسُولَ اللهِ | مَكَّةُ — أَبُو بَكْرٍ — نَهْرُ النِّيلِ — البَحْرُ الأَحْمَرُ',
        tr: 'Wahai Ahmad — Wahai Rasulullah | Makkah — Abu Bakar — Sungai Nil — Laut Merah',
        breakdown: "Munada setelah huruf panggilan (يَا) serta seluruh nama ('Alam) orang, kunyah, kota, sungai, dan laut tergolong Isim Ma'rifah."
      },
      {
        ar: 'قَلَمُ مُحَمَّدٍ — مَعْهَدُنَا — كِتَابُ اللهِ — صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ',
        tr: 'Pena Muhammad — Pesantren kita — Kitab Allah — Jalan orang-orang yang Engkau beri nikmat',
        breakdown: "Isim Nakirah (قَلَمٌ، مَعْهَدٌ، كِتَابٌ، صِرَاطٌ) menjadi Ma'rifah karena diidhafahkan ke Ma'rifah; Mudhaf kehilangan tanwinnya dan Mudhaf Ilaih wajib majrur."
      }
    ],
    vocabularies: [
      { ar: 'بَيْتٌ', id: 'Rumah (contoh Isim Nakirah)', type: 'Isim' },
      { ar: 'بَابٌ', id: 'Pintu (contoh Isim Nakirah)', type: 'Isim' },
      { ar: 'المُدَرِّسُ', id: 'Guru itu (Ma\'rifah dengan Alif Lam)', type: 'Isim' },
      { ar: 'سَبُّورَةٌ', id: 'Papan tulis (هَذِهِ سَبُّورَةٌ)', type: 'Isim' },
      { ar: 'الَّذِي', id: 'Yang (Isim Maushul tunggal mudzakkar)', type: 'Isim' },
      { ar: 'يَا رَسُولَ اللهِ', id: 'Wahai Rasulullah (contoh Munada Ma\'rifah)', type: 'Isim' },
      { ar: 'مَكَّةُ', id: 'Makkah (contoh Isim \'Alam nama kota)', type: 'Isim' },
      { ar: 'نَهْرُ النِّيلِ', id: 'Sungai Nil (contoh Isim \'Alam nama tempat)', type: 'Isim' },
      { ar: 'قَلَمُ مُحَمَّدٍ', id: 'Pena Muhammad (Mudhaf ke \'Alam)', type: 'Isim' },
      { ar: 'مَعْهَدُنَا', id: 'Pesantren kita (Mudhaf ke Dhamir نَا)', type: 'Isim' }
    ]
  },
  9: {
    pekanNumber: 9,
    moduleIndex: 2,
    title: 'Pekan 9: Isim Mu\'rab & 8 Macam Isim Mabni',
    arabicTitle: 'الإِعْرَابُ وَالبِنَاءُ: الاِسْمُ المُعْرَبُ وَالمَبْنِيُّ',
    kitabReference: "Al-Mabadi' An-Nahwiyyah — Jilid 1 (Bab 10–11)",
    youtubeVideoId: 'YMeHholNbVM',
    youtubeTitle: '_Tadribat Mukhtarat 8_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome: 'Mampu membedakan Isim Mu\'rab (berubah harakat akhir) dan 8 kelompok Isim Mabni (tetap harakat akhir).',
    summary:
      "Video Tadribat Mukhtarat 8 bersama Ustadz Irham Maulana (Abu Izza) membahas Pasal ke-5 kitab Mukhtarot tentang pembagian Isim ditinjau dari perubahan harakat akhirnya: Isim Mu'rab (harakat akhir berubah sesuai posisi kalimat, merupakan hukum asal semua isim) dan Isim Mabni (harakat akhir tetap tidak berubah). Dijelaskan pula 8 kelompok Isim Mabni agar pelajar mudah mengenali Isim Mu'rab selain ke-8 kelompok tersebut: Dhamir, Isyarah, Maushul, Syarat, Istifham, Isim Fi'il, sebagian Zharaf, dan bilangan 11–19 selain 12.",
    points: [
      "Pasal ke-5 kitab Mukhtarot: pembagian Isim berdasarkan perubahan harakat akhir menjadi Isim Mu'rab (berubah) dan Isim Mabni (tetap)",
      "Isim Mu'rab (المُعْرَبُ): hukum asal isim yang harakat akhirnya berubah mengikuti kedudukan/amil (اللهُ أَكْبَرُ ← إِنَّ اللهَ ← بِسْمِ اللهِ)",
      "Isim Mabni (المَبْنِيُّ): harakat akhirnya tetap di semua posisi kalimat meski didahului amil seperti إِنَّ atau huruf jar (هَذَا ← بِهَذَا)",
      "Lima kelompok awal Mabni: Isim Dhamir (هُوَ، أَنْتَ), Isyarah (هَذَا، ذَلِكَ), Maushul (الَّذِي), Syarat (مَنْ، مَا، مَتَى), dan Istifham (أَيْنَ، كَيْفَ)",
      "Tiga kelompok akhir Mabni: Isim Fi'il (هَيْهَاتَ، آمِينَ), sebagian Zharaf (حَيْثُ، الآنَ، أَمْسِ), serta bilangan 11–19 kecuali 12 (أَحَدَ عَشَرَ)"
    ],
    rules: [
      "Hukum Asal Mu'rab vs Mabni: Semua isim pada dasarnya Mu'rab kecuali jika termasuk ke dalam 8 kategori Isim Mabni.",
      "Ketahanan Harakat Isim Mabni: Huruf jar (إِلَى، مِنْ، بِـ) tetap bekerja secara makna, tetapi harakat akhir Isim Mabni tidak berubah (إِلَى أَيْنَ، مِنْ حَيْثُ).",
      "Pembedaan Syarat & Istifham: Kata seperti مَنْ، مَا، مَتَى bisa menjadi Isim Syarat jika menuntut dua kalimat sebab-akibat, atau Istifham jika untuk bertanya.",
      "Zharaf Mabni & Isim Fi'il: Zharaf tertentu tetap harakatnya (حَيْثُ dhammah, الآنَ fathah, أَمْسِ kasrah), sedangkan Isim Fi'il bermakna fi'il dengan akhir tetap (هَيْهَاتَ، آمِينَ).",
      "Bilangan Belasan 11–19: Kedua bagian bilangan 11 serta 13–19 selalu mabni fathah (أَحَدَ عَشَرَ), kecuali bilangan 12 yang bagian pertamanya Mu'rab (اِثْنَا عَشَرَ / اِثْنَيْ عَشَرَ)."
    ],
    examples: [
      {
        ar: 'اللهُ أَكْبَرُ — إِنَّ اللهَ — بِسْمِ اللهِ | هَذَا أَكْبَرُ — إِنَّ هَذَا — بِهَذَا',
        tr: 'Allah Maha Besar — Sesungguhnya Allah — Dengan nama Allah | Ini lebih besar — Sungguh ini — Dengan ini',
        breakdown: "Lafazh الله berubah harakat akhirnya (-u, -a, -i) sehingga disebut Mu'rab, sedangkan هَذَا tetap konstan dalam segala posisi sehingga disebut Mabni."
      },
      {
        ar: 'هُوَ — أَنْتَ — أَنَا — نَحْنُ | ذَلِكَ — تِلْكَ | الَّذِي — الَّذِينَ — الَّتِي',
        tr: 'Dia, Kamu, Saya, Kami (Dhamir) | Itu (Isyarah) | Yang (Maushul)',
        breakdown: "Tiga kelompok Mabni pertama (Dhamir, Isyarah, Maushul) selalu mempertahankan bentuk akhirnya di posisi subjek, objek, maupun setelah huruf jar."
      },
      {
        ar: 'مَنْ يَجْتَهِدْ يَنْجَحْ | مَا تَفْعَلُوا مِنْ خَيْرٍ تَجِدُوهُ',
        tr: 'Barang siapa bersungguh-sungguh pasti berhasil | Kebaikan apa saja yang kalian lakukan pasti mendapat balasannya',
        breakdown: "Isim Syarat (مَنْ، مَا، مَتَى، أَيْنَمَا) menghubungkan kalimat syarat dan jawab syarat (sebab-akibat) serta bersifat Mabni."
      },
      {
        ar: 'مَنْ هُوَ؟ — مَتَى تَذْهَبُ؟ — إِلَى أَيْنَ؟ — مَعَ مَنْ؟',
        tr: 'Siapa dia? — Kapan engkau pergi? — Ke mana? — Bersama siapa?',
        breakdown: "Isim Istifham (kata tanya) tetap Mabni; meskipun didahului huruf jar إِلَى atau مَعَ, harakat أَيْنَ tetap fathah dan مَنْ tetap sukun."
      },
      {
        ar: 'هَيْهَاتَ (بَعُدَ) — آمِينَ (اِسْتَجِبْ) | مِنْ حَيْثُ — إِلَى الآنَ — أَمْسِ',
        tr: 'Jauh sekali — Kabulkanlah (Isim Fi\'il) | Dari mana saja — Hingga kini — Kemarin (Zharaf Mabni)',
        breakdown: "Isim Fi'il memiliki makna kata kerja namun berstatus isim mabni; sementara sebagian Zharaf seperti حَيْثُ، الآنَ، أَمْسِ tidak pernah berubah harakat akhirnya."
      },
      {
        ar: 'جَاءَ أَحَدَ عَشَرَ — رَأَيْتُ أَحَدَ عَشَرَ | جَاءَ اِثْنَا عَشَرَ — رَأَيْتُ اِثْنَيْ عَشَرَ',
        tr: 'Sebelas orang datang — Saya melihat sebelas | Dua belas datang — Saya melihat dua belas',
        breakdown: "Bilangan 11 dan 13–19 tetap mabni fathah pada kedua katanya (أَحَدَ عَشَرَ), sedangkan bilangan 12 bagian pertamanya Mu'rab (اِثْنَا menjadi اِثْنَيْ saat objek)."
      }
    ],
    vocabularies: [
      { ar: 'مُعْرَبٌ', id: 'Isim yang harakat akhirnya dapat berubah', type: 'Isim' },
      { ar: 'مَبْنِيٌّ', id: 'Isim yang harakat akhirnya selalu tetap', type: 'Isim' },
      { ar: 'مَنْ', id: 'Barang siapa (Syarat) / Siapa (Istifham)', type: 'Isim' },
      { ar: 'مَتَى', id: 'Kapan pun (Syarat) / Kapan (Istifham)', type: 'Isim' },
      { ar: 'أَيْنَ', id: 'Di mana (Isim Istifham mabni fathah)', type: 'Isim' },
      { ar: 'هَيْهَاتَ', id: 'Jauh sekali / mustahil (Isim Fi\'il Madhi)', type: 'Isim' },
      { ar: 'آمِينَ', id: 'Kabulkanlah / اِسْتَجِبْ (Isim Fi\'il Amr)', type: 'Isim' },
      { ar: 'حَيْثُ', id: 'Di mana / sekiranya (Zharaf mabni dhammah)', type: 'Isim' },
      { ar: 'الآنَ', id: 'Sekarang (Zharaf mabni fathah)', type: 'Isim' },
      { ar: 'أَحَدَ عَشَرَ', id: 'Sebelas (bilangan 11–19 mabni fathah kecuali 12)', type: 'Isim' }
    ]
  },
  10: {
    pekanNumber: 10,
    moduleIndex: 3,
    title: 'Pekan 10: Isim Jamid & Isim Musytaq (Tasrif Istilahi)',
    arabicTitle: 'الاِسْمُ الجَامِدُ وَالمُشْتَقُّ وَأَقْسَامُهُمَا',
    kitabReference: "Al-Mabadi' An-Nahwiyyah — Jilid 1 (Bab 12)",
    youtubeVideoId: 'Ds55SPtnfM8',
    youtubeTitle: '_Tadribat Mukhtarat 9_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome: 'Mampu membedakan Isim Jamid (Isim Dzat & Mashdar) dengan Isim Musytaq (Fa\'il, Maf\'ul, Tafdhil, Zaman, Makan, Alat, Shifah Musyabbahah).',
    summary:
      "Video Tadribat Mukhtarat 9 bersama Ustadz Irham Maulana (Abu Izza) membahas Pasal ke-6 kitab Mukhtarot tentang pembagian Isim ditinjau dari penyusunnya atau asal-usulnya, diawali pengenalan Tasrif Istilahi (perubahan kata secara menyamping berdasarkan wazan ف-ع-ل). Isim terbagi menjadi Isim Jamid (berdiri sendiri, terbagi atas Isim Dzat yang tidak menurunkan kata lain dan Mashdar yang menjadi sumber kata turunan) serta Isim Musytaq (kata turunan dari Mashdar), mencakup Isim Fa'il, Isim Maf'ul, Isim Tafdhil, Isim Zaman, Isim Makan, Isim Alat, dan Shifah Musyabbahah.",
    points: [
      "Pengantar Tasrif Istilahi: perubahan satu kata secara menyamping mengikuti pola/wazan (ف-ع-ل) untuk melahirkan kata-kata turunan",
      "Isim Jamid (الجَامِدُ): isim yang berdiri sendiri dan bukan turunan dari kata lain, terbagi menjadi Isim Dzat dan Mashdar",
      "Isim Dzat vs Mashdar: Isim Dzat (بَيْتٌ، رَجُلٌ، بَابٌ) tidak menurunkan kata baru, sedangkan Mashdar (عِلْمٌ، كِتَابَةٌ) menjadi kata dasar turunan",
      "Isim Musytaq (المُشْتَقُّ): kata turunan dari Mashdar berupa Isim Fa'il (pelaku), Isim Maf'ul (objek), dan Isim Tafdhil (lebih/paling)",
      "Bentuk Musytaq lainnya: Isim Zaman (waktu), Isim Makan (tempat), Isim Alat (perkakas), dan Shifah Musyabbahah (sifat yang tetap)"
    ],
    rules: [
      "Isim Jamid vs Musytaq: Jamid adalah kata asli yang tidak diturunkan dari kata lain (Dzat atau Mashdar), sedangkan Musytaq adalah kata turunan yang berasal dari Mashdar.",
      "Rumus Isim Fa'il: Dari fi'il 3 huruf berwazan فَاعِلٌ (نَاصِرٌ، عَالِمٌ); dari 4+ huruf mengganti huruf mudhara'ah dengan مُـ dan mengkasrahkan huruf sebelum akhir (مُجَاهِدٌ).",
      "Rumus Isim Maf'ul: Dari fi'il 3 huruf berwazan مَفْعُولٌ (مَنْصُورٌ، مَعْلُومٌ); dari 4+ huruf sama seperti Isim Fa'il tetapi huruf sebelum akhir difathahkan (مُجَاهَدٌ).",
      "Tafdhil, Zaman, Makan & Alat: Isim Tafdhil berpola أَفْعَلُ (أَعْلَمُ، أَكْبَرُ); Isim Zaman/Makan berawalan مَـ (مَوْعِدٌ، مَدْرَسَةٌ); Isim Alat umumnya berawalan مِـ kasrah (مِفْتَاحٌ).",
      "Shifah Musyabbahah: Kata sifat turunan (sering dari fi'il berwazan فَعُلَ) yang menyerupai Isim Fa'il tetapi menunjukkan sifat yang menetap (حَسَنٌ، جَوْعَانُ، أَعْمَى)."
    ],
    examples: [
      {
        ar: 'بَيْتٌ — رَجُلٌ — بَابٌ (اِسْمُ ذَاتٍ) | كِتَابَةٌ — عِلْمٌ — قِرَاءَةٌ (مَصْدَرٌ)',
        tr: 'Rumah — Laki-laki — Pintu (Isim Dzat) | Penulisan — Ilmu — Bacaan (Mashdar)',
        breakdown: "Keduanya tergolong Isim Jamid; bedanya Isim Dzat tidak memiliki kata turunan, sedangkan Mashdar melahirkan berbagai kata turunan dalam tasrif."
      },
      {
        ar: 'حَكَمَ ← حَاكِمٌ | عَلِمَ ← عَالِمٌ | جَاهَدَ يُجَاهِدُ ← مُجَاهِدٌ | دَرَّسَ ← مُدَرِّسٌ',
        tr: 'Hakim (yang menghukumi) | Alim (yang berilmu) | Mujahid (yang berjihad) | Mudarris (yang mengajar)',
        breakdown: "Contoh Isim Fa'il (makna pelaku): fi'il 3 huruf mengikuti wazan فَاعِلٌ, sedangkan fi'il 4+ huruf memakai awalan مُـ dengan huruf sebelum akhir kasrah."
      },
      {
        ar: 'حَكَمَ ← مَحْكُومٌ | نَصَرَ ← مَنْصُورٌ | عَلِمَ ← مَعْلُومٌ | جَاهَدَ ← مُجَاهَدٌ',
        tr: 'Yang dihukumi — Yang ditolong — Yang diketahui — Yang diperjuangkan',
        breakdown: "Contoh Isim Maf'ul (makna objek): fi'il 3 huruf berwazan مَفْعُولٌ, sedangkan 4+ huruf berawalan مُـ dengan huruf sebelum akhir fathah."
      },
      {
        ar: 'عَلِمَ ← أَعْلَمُ | كَبُرَ ← أَكْبَرُ | حَسُنَ ← أَحْسَنُ',
        tr: 'Lebih/paling mengetahui — Lebih/paling besar — Lebih/paling baik',
        breakdown: "Isim Tafdhil mengikuti wazan أَفْعَلُ untuk menyatakan perbandingan lebih atau paling (superlatif)."
      },
      {
        ar: 'مَوْعِدٌ — مَغْرِبٌ (اِسْمُ زَمَانٍ) | مَلْعَبٌ — مَكْتَبٌ — مَحْكَمَةٌ — مَدْرَسَةٌ (اِسْمُ مَكَانٍ)',
        tr: 'Waktu janji — Waktu terbenam (Zaman) | Tempat main — Meja tulis — Pengadilan — Sekolah (Makan)',
        breakdown: "Isim Zaman menunjukkan waktu terjadinya perbuatan, sedangkan Isim Makan menunjukkan lokasi/tempat terjadinya perbuatan."
      },
      {
        ar: 'مِصْبَاحٌ — مِفْتَاحٌ — مِلْعَقَةٌ (اِسْمُ آلَةٍ) | جَوْعَانُ — حَسَنٌ — سَهْلٌ — أَعْمَى (صِفَةٌ مُشَبَّهَةٌ)',
        tr: 'Lampu — Kunci — Sendok (Alat) | Lapar — Baik — Mudah — Buta (Shifah Musyabbahah)',
        breakdown: "Isim Alat menunjukkan sarana/perkakas pekerjaan, sedangkan Shifah Musyabbahah menunjukkan sifat yang melekat/tetap pada diri."
      }
    ],
    vocabularies: [
      { ar: 'كِتَابَةٌ', id: 'Penulisan (Mashdar asal kata كَتَبَ/كَاتِبٌ)', type: 'Isim' },
      { ar: 'حَاكِمٌ', id: "Hakim / yang menghukumi (Isim Fa'il)", type: 'Isim' },
      { ar: 'مُجَاهِدٌ', id: "Yang berjihad (Isim Fa'il 4 huruf)", type: 'Isim' },
      { ar: 'مَعْلُومٌ', id: "Yang diketahui (Isim Maf'ul dari عَلِمَ)", type: 'Isim' },
      { ar: 'أَعْلَمُ', id: 'Lebih / paling mengetahui (Isim Tafdhil)', type: 'Isim' },
      { ar: 'مَوْعِدٌ', id: 'Waktu perjanjian (Isim Zaman)', type: 'Isim' },
      { ar: 'مَلْعَبٌ', id: 'Tempat bermain / lapangan (Isim Makan)', type: 'Isim' },
      { ar: 'مِفْتَاحٌ', id: 'Kunci / alat pembuka (Isim Alat)', type: 'Isim' },
      { ar: 'مِصْبَاحٌ', id: 'Lampu / alat penerang (Isim Alat)', type: 'Isim' },
      { ar: 'جَوْعَانُ', id: 'Lapar (Shifah Musyabbahah / sifat tetap)', type: 'Isim' }
    ]
  },
  11: {
    pekanNumber: 11,
    moduleIndex: 10,
    title: 'Pekan 11: Isim Ditinjau dari Pengecilannya (Tashghir)',
    arabicTitle: 'الِاسْمُ بِاعْتِبَارِ التَّصْغِيرِ',
    kitabReference: 'Mukhtarot Durusul Lughah — Fasal VII (Isim Tashghir)',
    youtubeVideoId: 'GTTl-AuQAjE',
    youtubeTitle: 'Isim Tasghir',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      'Mampu membentuk Isim Tashghir sesuai jumlah huruf asalnya (3, 4, atau 5 huruf) serta memahami 4 tujuan penggunaannya.',
    summary:
      "Video Isim Tasghir membahas Fasal ke-7 kitab Mukhtarot tentang pembagian Isim ditinjau dari pengecilannya (At-Tashghir), yakni mengubah bentuk isim ke pola tertentu untuk tujuan kasih sayang (seperti بُنَيَّ dari اِبْنٌ), menunjukkan ukuran/tingkatan lebih kecil (seperti حُسَيْنٌ dari حَسَنٌ), kedekatan waktu (قُبَيْلَ dari قَبْلُ), atau merendahkan/penghinaan (رُجَيْلٌ dari رَجُلٌ), dengan 3 wazan utama berdasarkan jumlah huruf isim (3, 4, atau 5 huruf).",
    points: [
      'Definisi Tashghir (التَّصْغِيرُ): perubahan bentuk isim dalam bahasa Arab untuk menunjukkan pengecilan makna kata benda',
      'Tujuan ke-1 & ke-2: mengungkapkan kasih sayang (بُنَيَّ = anakku tersayang) dan menunjukkan ukuran/posisi lebih kecil (حَسَنٌ ← حُسَيْنٌ)',
      'Tujuan ke-3 & ke-4: mendekatkan waktu kejadian (قَبْلُ ← قُبَيْلَ = sesaat sebelum) serta merendahkan/penghinaan (رَجُلٌ ← رُجَيْلٌ)',
      'Langkah pertama men-tashghir: menghitung jumlah huruf asli isim terlebih dahulu (3 huruf, 4 huruf, atau 5 huruf)',
      'Tiga wazan utama Tashghir: 3 huruf berpola فُعَيْلٌ, 4 huruf berpola فُعَيْعِلٌ, dan 5 huruf berpola فُعَيْعِيلٌ'
    ],
    rules: [
      'Pengertian Tashghir: Mengubah bentuk isim ke wazan pengecilan untuk makna kasih sayang, ukuran lebih kecil, dekatnya waktu, atau merendahkan.',
      'Wazan Isim 3 Huruf (فُعَيْلٌ): Huruf pertama didhammahkan, huruf kedua difathahkan, dan disisipkan ya\' sukun setelah huruf kedua (حَسَنٌ ← حُسَيْنٌ).',
      'Wazan Isim 4 Huruf (فُعَيْعِلٌ): Huruf pertama didhammahkan, huruf kedua difathahkan, disisipkan ya\' sukun, dan huruf ketiga dikasrahkan (مَكْتَبٌ ← مُكَيْتِبٌ).',
      'Wazan Isim 5 Huruf (فُعَيْعِيلٌ): Seperti pola 4 huruf dengan memanjangkan kasrah pada huruf keempat memakai ya\' sukun (مِصْبَاحٌ ← مُصَيْبِيحٌ).'
    ],
    examples: [
      {
        ar: 'اِبْنٌ ← بُنَيَّ',
        tr: 'Anak laki-laki ← Anakku tersayang',
        breakdown: 'Contoh tashghir untuk tujuan kasih sayang; bentuk asalnya اِبْنٌ lalu dikecilkan menjadi بُنَيَّ.'
      },
      {
        ar: 'حَسَنٌ ← حُسَيْنٌ',
        tr: 'Hasan ← Husain (bentuk lebih kecil dari Hasan)',
        breakdown: 'Isim 3 huruf (ح-س-ن) mengikuti wazan فُعَيْلٌ untuk menunjukkan ukuran atau urutan yang lebih kecil.'
      },
      {
        ar: 'قَبْلُ ← قُبَيْلَ',
        tr: 'Sebelum ← Sesaat sebelum / baru saja sebelum ini',
        breakdown: 'Contoh tashghir untuk tujuan mendekatkan waktu kejadian agar terasa lebih dekat.'
      },
      {
        ar: 'رَجُلٌ ← رُجَيْلٌ',
        tr: 'Laki-laki dewasa ← Pria kerdil / kekanak-kanakan',
        breakdown: 'Isim 3 huruf mengikuti wazan فُعَيْلٌ; dalam konteks ini digunakan untuk tujuan merendahkan atau penghinaan.'
      },
      {
        ar: 'مَكْتَبٌ ← مُكَيْتِبٌ | مَنْزِلٌ ← مُنَيْزِلٌ',
        tr: 'Meja/kantor ← Meja kecil | Rumah ← Rumah kecil',
        breakdown: 'Isim terdiri dari 4 huruf (م-ك-ت-ب dan م-ن-ز-ل) ditashghir mengikuti wazan فُعَيْعِلٌ.'
      },
      {
        ar: 'مِصْبَاحٌ ← مُصَيْبِيحٌ | عُصْفُورٌ ← عُصَيْفِيرٌ',
        tr: 'Lampu ← Lampu kecil | Burung pipit ← Burung pipit kecil',
        breakdown: 'Isim terdiri dari 5 huruf (م-ص-ب-ا-ح dan ع-ص-ف-و-ر) ditashghir mengikuti wazan فُعَيْعِيلٌ.'
      }
    ],
    vocabularies: [
      { ar: 'التَّصْغِيرُ', id: 'Pengecilan bentuk isim (Tashghir)', type: 'Isim' },
      { ar: 'اِبْنٌ', id: 'Anak laki-laki', type: 'Isim' },
      { ar: 'بُنَيَّ', id: 'Anakku tersayang (tashghir dari اِبْنٌ)', type: 'Isim' },
      { ar: 'حَسَنٌ', id: 'Baik / nama Hasan', type: 'Isim' },
      { ar: 'قَبْلُ', id: 'Sebelum', type: 'Isim' },
      { ar: 'قُبَيْلَ', id: 'Sesaat sebelum / baru saja', type: 'Isim' },
      { ar: 'رَجُلٌ', id: 'Laki-laki dewasa', type: 'Isim' },
      { ar: 'مَكْتَبٌ', id: 'Meja / kantor', type: 'Isim' },
      { ar: 'مَنْزِلٌ', id: 'Rumah / tempat tinggal', type: 'Isim' },
      { ar: 'مِصْبَاحٌ', id: 'Lampu / pelita', type: 'Isim' }
    ]
  },
  12: {
    pekanNumber: 12,
    moduleIndex: 11,
    title: 'Pekan 12: Isim Ditinjau dari Nisbahnya (Penisbatan)',
    arabicTitle: 'الِاسْمُ بِاعْتِبَارِ النِّسْبَةِ',
    kitabReference: 'Mukhtarot Durusul Lughah — Fasal VIII (Isim Nisbah)',
    youtubeVideoId: '-i8rpDFJ1qM',
    youtubeTitle: '_Tadribat Mukhtarat 11_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome:
      'Mampu membentuk Isim Nisbah dengan menambahkan ya\' bertasydid, memahami 5 tujuannya, serta menerapkan kaidah ta\' marbuthah dan isim 2 huruf.',
    summary:
      "Video Tadribat Mukhtarat 11 membahas Fasal ke-8 kitab Mukhtarot karya Ustadz Aunur Rofiq hafizhahullah tentang Isim ditinjau dari penggolongan atau penisbatannya (An-Nisbah). Dijelaskan definisi Nisbah yaitu menambahkan ya' bertasydid di akhir isim dengan huruf sebelumnya berharakat kasrah (untuk mudzakkar ـِيٌّ dan muannats ـِيَّةٌ), lima tujuan utamanya (kebangsaan, asal daerah, agama/idealisme, usaha/ekonomi, serta sifat), serta dua catatan pembentukan pada isim berakhiran ta' marbuthah dan isim dua huruf.",
    points: [
      "Definisi Nisbah (النِّسْبَةُ): penambahan huruf ya' bertasydid (يّ) di akhir isim dengan huruf sebelumnya berharakat kasrah",
      'Bentuk Mudzakkar & Muannats: mudzakkar diakhiri ـِيٌّ (عَرَبِيٌّ، إِسْلَامِيٌّ) sedangkan muannats ditambah ta\' marbuthah menjadi ـِيَّةٌ (عَرَبِيَّةٌ، إِسْلَامِيَّةٌ)',
      'Lima tujuan Nisbah: menunjukkan kebangsaan, asal daerah/kota/desa, agama/idealisme, bidang usaha/ekonomi, dan sifat sesuatu',
      "Catatan khusus: isim berakhiran ta' marbuthah dibuang dulu ta'-nya (مَكَّةُ ← مَكِّيٌّ), dan isim 2 huruf ditambah wawu (أَبٌ ← أَبَوِيٌّ)",
      "Tips kamus: saat mencari akar kata isim nisbah di kamus, lepaskan terlebih dahulu ya' bertasydid dan ta' marbuthah di akhirnya"
    ],
    rules: [
      "Rumus Dasar Nisbah: Tambahkan ya' bertasydid (يّ) di akhir isim dan kasrahkan huruf tepat sebelumnya (سَلَفٌ ← سَلَفِيٌّ / سَلَفِيَّةٌ).",
      'Lima Makna Nisbah: Digunakan untuk menisbatkan kebangsaan, asal kota/daerah, agama/pemikiran, bidang ekonomi/usaha, serta penyifatan.',
      "Kaidah Ta' Marbuthah: Apabila isim asalnya diakhiri ta' marbuthah (ة), buanglah ta' marbuthah tersebut sebelum menambah ya' nisbah (زِرَاعَةٌ ← زِرَاعِيٌّ).",
      "Kaidah Isim Dua Huruf: Apabila isim hanya tersusun dari dua huruf, tambahkan huruf wawu (و) sebelum ya' nisbah (أَبٌ ← أَبَوِيٌّ، يَدٌ ← يَدَوِيٌّ)."
    ],
    examples: [
      {
        ar: 'سَلَفٌ ← سَلَفِيٌّ / سَلَفِيَّةٌ | عَرَبٌ ← عَرَبِيٌّ / عَرَبِيَّةٌ',
        tr: 'Salaf ← Pengikut Salaf (lk/pr) | Arab ← Kebangsaan/berbahasa Arab (lk/pr)',
        breakdown: "Penambahan ya' nisbah bertasydid dengan kasrah sebelumnya untuk mudzakkar, dan penambahan ta' marbuthah untuk muannats."
      },
      {
        ar: 'صِينٌ ← صِينِيٌّ | بَغْدَادُ ← بَغْدَادِيٌّ',
        tr: 'Negeri Cina ← Warga Cina (kebangsaan) | Baghdad ← Orang Baghdad (asal kota)',
        breakdown: 'Menunjukkan nisbah kebangsaan (صِينِيٌّ) dan nisbah asal daerah atau kota kelahiran seseorang (بَغْدَادِيٌّ).'
      },
      {
        ar: 'إِسْلَامٌ ← إِسْلَامِيٌّ | يَهُودُ ← يَهُودِيٌّ | نَصْرَانُ ← نَصْرَانِيٌّ',
        tr: 'Islam ← Beragama/bersifat Islam | Yahudi ← Orang Yahudi | Nasrani ← Orang Nasrani',
        breakdown: 'Menunjukkan penisbatan kepada agama, keyakinan, atau idealisme tertentu.'
      },
      {
        ar: 'زِرَاعَةٌ ← زِرَاعِيٌّ | تِجَارَةٌ ← تِجَارِيٌّ',
        tr: 'Pertanian ← Bidang pertanian | Perdagangan ← Bidang perdagangan',
        breakdown: "Menunjukkan bidang usaha atau sektor ekonomi sekaligus menerapkan kaidah pembuangan ta' marbuthah."
      },
      {
        ar: 'حَدِيدٌ ← حَدِيدِيٌّ | ذَهَبٌ ← ذَهَبِيٌّ',
        tr: 'Besi ← Memiliki sifat besi | Emas ← Bersifat emas / keemasan',
        breakdown: 'Menunjukkan suatu sifat yang menyerupai atau mengandung unsur benda asalnya (misalnya ungkapan tinta emas).'
      },
      {
        ar: 'مَكَّةُ ← مَكِّيٌّ | أَبٌ ← أَبَوِيٌّ | يَدٌ ← يَدَوِيٌّ',
        tr: 'Makkah ← Berasal dari Makkah | Ayah ← Kebapakan | Tangan ← Manual/dengan tangan',
        breakdown: "مَكَّةُ dibuang ta' marbuthahnya, sedangkan أَبٌ dan يَدٌ yang hanya 2 huruf ditambah wawu (و) sebelum ya' nisbah."
      }
    ],
    vocabularies: [
      { ar: 'النِّسْبَةُ', id: 'Penisbatan / penggolongan', type: 'Isim' },
      { ar: 'عَرَبٌ', id: 'Arab', type: 'Isim' },
      { ar: 'صِينٌ', id: 'Negeri Cina / Tiongkok', type: 'Isim' },
      { ar: 'مَكَّةُ', id: 'Kota Makkah', type: 'Isim' },
      { ar: 'زِرَاعَةٌ', id: 'Pertanian', type: 'Isim' },
      { ar: 'تِجَارَةٌ', id: 'Perdagangan / perniagaan', type: 'Isim' },
      { ar: 'حَدِيدٌ', id: 'Besi', type: 'Isim' },
      { ar: 'ذَهَبٌ', id: 'Emas', type: 'Isim' },
      { ar: 'أَبٌ', id: 'Ayah / bapak', type: 'Isim' },
      { ar: 'يَدٌ', id: 'Tangan', type: 'Isim' }
    ]
  },
  13: {
    pekanNumber: 13,
    moduleIndex: 12,
    title: 'Pekan 13: Fi\'il Ditinjau dari Bangunan Hurufnya (Shahih & Mu\'tal)',
    arabicTitle: 'الْفِعْلُ بِاعْتِبَارِ الصِّحَّةِ وَالِاعْتِلَالِ',
    kitabReference: "Mulakhkhash Qawa'id al-Lughah al-'Arabiyyah (hal. 277–278) & Mukhtarot",
    youtubeVideoId: 'wa6vPXoRiaw',
    youtubeTitle: '_Tadribat Mukhtarat 12_',
    youtubeChannel: 'Aboezza_Official',
    targetOutcome:
      "Mampu membedakan Fi'il Shahih (Mahmuz, Mudha'af, Salim) dan Fi'il Mu'tal (Mitsal, Ajwaf, Naqish, serta Lafif) berdasarkan huruf aslinya.",
    summary:
      "Video Tadribat Mukhtarat 12 mengawali pembahasan bab Fi'il langsung dari kitab gundul Mulakhkhash Qawa'id al-Lughah al-'Arabiyyah (hal. 277–278) yang menjadi rujukan utama kitab Mukhtarot. Dibahas pembagian fi'il ditinjau dari bangunan huruf aslinya menjadi Fi'il Shahih (bebas dari huruf 'illah ا-و-ي: Mahmuz, Mudha'af Tsulatsi, dan Salim) serta Fi'il Mu'tal (mengandung huruf 'illah pada huruf aslinya: Mitsal, Ajwaf, Naqish), ditambah penjelasan Fi'il Lafif (Mafruq dan Maqrun) dari kitab Mukhtarot.",
    points: [
      "Pembagian Fi'il ditinjau dari bangunannya (بِنْيَتُهُ): terbagi menjadi Fi'il Shahih dan Fi'il Mu'tal dengan memeriksa fa', 'ain, dan lam fi'ilnya",
      "Fi'il Shahih (الصَّحِيحُ): fi'il yang seluruh huruf aslinya bukan huruf 'illah (ا، و، ي), terbagi menjadi Mahmuz, Mudha'af Tsulatsi, dan Salim",
      "Rincian Fi'il Shahih: Mahmuz berhuruf asli hamzah (أَخَذَ، سَأَلَ، قَرَأَ), Mudha'af 'ain & lam fi'ilnya sejenis (شَدَّ، رَدَّ), Salim bebas dari keduanya (كَتَبَ، فَتَحَ)",
      "Fi'il Mu'tal (المُعْتَلُّ): fi'il yang mengandung huruf 'illah pada huruf aslinya, terbagi menjadi Mitsal (awal), Ajwaf (tengah), dan Naqish (akhir)",
      'Tambahan dari kitab Mukhtarot: Fi\'il Lafif memiliki 2 huruf \'illah, terbagi menjadi Lafif Mafruq (وَقَى) dan Lafif Maqrun (رَوَى)'
    ],
    rules: [
      "Kriteria Fi'il Shahih: Seluruh huruf asli (fa', 'ain, dan lam fi'il) tidak mengandung huruf 'illah (Alif, Wawu, atau Ya').",
      "Tiga Jenis Fi'il Shahih: Mahmuz (ada hamzah asli), Mudha'af Tsulatsi ('ain dan lam fi'il sama/bertasydid), dan Salim (selamat dari hamzah dan tadh'if).",
      "Tiga Jenis Fi'il Mu'tal (Mulakhkhash): Mitsal (huruf 'illah di fa' fi'il), Ajwaf (huruf 'illah di 'ain fi'il), dan Naqish (huruf 'illah di lam fi'il).",
      "Fi'il Lafif (Mukhtarot): Fi'il mu'tal dengan dua huruf 'illah; Lafif Mafruq jika terpisah di fa' dan lam fi'il (وَقَى), Lafif Maqrun jika berdampingan di 'ain dan lam fi'il (رَوَى)."
    ],
    examples: [
      {
        ar: 'أَخَذَ — سَأَلَ — قَرَأَ',
        tr: 'Mengambil — Bertanya — Membaca',
        breakdown: "Contoh Fi'il Shahih Mahmuz karena salah satu huruf aslinya berupa hamzah (di awal, tengah, atau akhir)."
      },
      {
        ar: 'شَدَّ — رَدَّ — هَبَّ — مَدَّ',
        tr: 'Mengencangkan — Mengembalikan — Bertiup — Memanjangkan',
        breakdown: "Contoh Fi'il Shahih Mudha'af Tsulatsi karena huruf kedua ('ain fi'il) dan ketiga (lam fi'il) berasal dari huruf sejenis."
      },
      {
        ar: 'كَتَبَ — فَتَحَ — فَهِمَ — يَدْرُسُ — اُرْسُمْ',
        tr: 'Menulis — Membuka — Memahami — Sedang belajar — Gambarlah',
        breakdown: "Contoh Fi'il Shahih Salim karena seluruh huruf aslinya (misal د-ر-س dan ر-س-م) bebas dari huruf 'illah, hamzah, maupun penggandaan."
      },
      {
        ar: 'وَجَدَ — وَثَبَ — يَئِسَ',
        tr: 'Mendapati — Melompat — Berputus asa',
        breakdown: "Contoh Fi'il Mu'tal Mitsal karena huruf asli pertamanya (fa' fi'il) berupa huruf 'illah wawu atau ya'."
      },
      {
        ar: 'قَالَ — صَامَ — طَابَ',
        tr: 'Berkata — Berpuasa — Menjadi baik/harum',
        breakdown: "Contoh Fi'il Mu'tal Ajwaf karena huruf asli keduanya ('ain fi'il) merupakan huruf 'illah."
      },
      {
        ar: 'دَنَا — رَمَى — لَقِيَ | وَقَى (مَفْرُوقٌ) — رَوَى (مَقْرُونٌ)',
        tr: 'Mendekat — Melempar — Bertemu | Menjaga (Mafruq) — Meriwayatkan (Maqrun)',
        breakdown: 'دَنَا، رَمَى، لَقِيَ adalah Fi\'il Mu\'tal Naqish (huruf \'illah di akhir), sedangkan وَقَى dan رَوَى adalah contoh Fi\'il Lafif berhuruf \'illah ganda.'
      }
    ],
    vocabularies: [
      { ar: 'بِنْيَةٌ', id: 'Bangunan / struktur huruf kata', type: 'Isim' },
      { ar: 'حُرُوفُ الْعِلَّةِ', id: "Huruf-huruf 'illah (ا، و، ي)", type: 'Isim' },
      { ar: 'أَخَذَ', id: "Telah mengambil (Shahih Mahmuz)", type: "Fi'il" },
      { ar: 'سَأَلَ', id: 'Telah bertanya (Shahih Mahmuz)', type: "Fi'il" },
      { ar: 'شَدَّ', id: "Telah mengencangkan (Shahih Mudha'af)", type: "Fi'il" },
      { ar: 'فَتَحَ', id: 'Telah membuka (Shahih Salim)', type: "Fi'il" },
      { ar: 'صَامَ', id: "Telah berpuasa (Mu'tal Ajwaf)", type: "Fi'il" },
      { ar: 'رَمَى', id: "Telah melempar (Mu'tal Naqish)", type: "Fi'il" },
      { ar: 'وَقَى', id: 'Telah menjaga (Lafif Mafruq)', type: "Fi'il" },
      { ar: 'رَوَى', id: 'Telah meriwayatkan (Lafif Maqrun)', type: "Fi'il" }
    ]
  },
  14: {
    pekanNumber: 14,
    moduleIndex: 13,
    title: 'Pekan 14: Fi\'il Ditinjau dari Penyusunannya (Mujarrad & Mazid)',
    arabicTitle: 'الْفِعْلُ بِاعْتِبَارِ التَّجَرُّدِ وَالزِّيَادَةِ',
    kitabReference: 'Mukhtarot Durusul Lughah — Fasal II (hal. 41–42) & Tadribat',
    youtubeVideoId: 'a9beUUrEHUE',
    youtubeTitle: 'Materi 13 Fi il ditinjau dr penyusunannya',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      'Mampu membedakan Fi\'il Mujarrad (Tsulatsi & Ruba\'i) dan Fi\'il Mazid (+1, +2, atau +3 huruf) guna menemukan akar kata di kamus Arab.',
    summary:
      "Video Materi 13 membahas Fasal ke-2 kitab Mukhtarot Durusul Lughah (hal. 41–42) mengenai pembagian Fi'il ditinjau dari penyusunannya (At-Tarkib / At-Tajarrud waz-Ziyadah). Dijelaskan perbedaan antara Fi'il Mujarrad yang seluruh hurufnya asli (Tsulatsi 3 wazan: فَعَلَ، فَعِلَ، فَعُلَ dan Ruba'i 1 wazan: فَعْلَلَ) dengan Fi'il Mazid yang mendapat tambahan 1, 2, atau 3 huruf, serta pentingnya mengidentifikasi huruf asli (fa'-'ain-lam fi'il) untuk mencari makna kata di kamus.",
    points: [
      "Pembagian Fi'il ditinjau dari penyusunannya: terbagi menjadi Fi'il Mujarrad (murni huruf asli) dan Fi'il Mazid (mendapat huruf tambahan)",
      "Fi'il Tsulatsi Mujarrad (3 huruf asli): hanya memiliki 3 wazan madhi yaitu فَعَلَ، فَعِلَ، dan فَعُلَ (perbedaan pada harakat 'ain fi'il)",
      "Fi'il Ruba'i Mujarrad (4 huruf asli): hanya memiliki 1 wazan yaitu فَعْلَلَ seperti طَمْأَنَ، بَسْمَلَ، dan دَحْرَجَ",
      "Fi'il Tsulatsi Mazid: tambahan 1 huruf (3 wazan: أَفْعَلَ، فَاعَلَ، فَعَّلَ), tambahan 2 huruf (5 wazan), dan tambahan 3 huruf (4 wazan seperti اِسْتَفْعَلَ)",
      "Fi'il Ruba'i Mazid & tips kamus: Ruba'i mendapat tambahan 1 (تَفَعْلَلَ) atau 2 huruf (اِفْعَلَلَّ، اِفْعَنْلَلَ); lepaskan huruf tambahan untuk mencari akar kata di kamus"
    ],
    rules: [
      "Fi'il Mujarrad: Kata kerja yang seluruh huruf penyusunnya adalah huruf asli tanpa tambahan, baik 3 huruf (Tsulatsi) maupun 4 huruf (Ruba'i).",
      "Wazan Tsulatsi & Ruba'i Mujarrad: Tsulatsi berwazan فَعَلَ، فَعِلَ، فَعُلَ sedangkan Ruba'i berwazan فَعْلَلَ.",
      "Fi'il Tsulatsi Mazid: Fi'il 3 huruf asli yang mendapat tambahan 1 huruf (أَفْعَلَ، فَاعَلَ، فَعَّلَ), 2 huruf (اِنْفَعَلَ، اِفْتَعَلَ، تَفَعَّلَ، تَفَاعَلَ، اِفْعَلَّ), atau 3 huruf (اِسْتَفْعَلَ).",
      "Fi'il Ruba'i Mazid: Fi'il 4 huruf asli yang mendapat tambahan 1 huruf berwazan تَفَعْلَلَ atau tambahan 2 huruf berwazan اِفْعَلَلَّ dan اِفْعَنْلَلَ."
    ],
    examples: [
      {
        ar: 'نَصَرَ (فَعَلَ) — فَرِحَ (فَعِلَ) — حَسُنَ (فَعُلَ)',
        tr: 'Telah menolong — Telah gembira — Telah baik/bagus',
        breakdown: "Tiga contoh utama Fi'il Tsulatsi Mujarrad yang menunjukkan tiga variasi harakat 'ain fi'il pada bentuk madhi."
      },
      {
        ar: 'طَمْأَنَ — بَسْمَلَ — دَحْرَجَ (فَعْلَلَ)',
        tr: 'Menenangkan — Membaca basmalah — Menggelindingkan',
        breakdown: "Contoh Fi'il Ruba'i Mujarrad yang seluruh keempat hurufnya merupakan huruf asli mengikuti wazan فَعْلَلَ."
      },
      {
        ar: 'أَحْسَنَ (أَفْعَلَ) — فَرَّحَ (فَعَّلَ) — وَاعَدَ (فَاعَلَ)',
        tr: 'Berbuat baik — Menggembirakan — Saling berjanji',
        breakdown: 'Contoh Fi\'il Tsulatsi Mazid tambahan 1 huruf (hamzah di awal, tasydid pada \'ain fi\'il, atau alif setelah fa\' fi\'il).'
      },
      {
        ar: 'اِنْطَلَقَ — اِجْتَمَعَ — تَعَلَّمَ — تَبَاعَدَ — اِحْمَرَّ',
        tr: 'Berangkat — Berkumpul — Belajar — Saling menjauh — Memerah',
        breakdown: 'Lima contoh Fi\'il Tsulatsi Mazid tambahan 2 huruf (wazan اِنْفَعَلَ، اِفْتَعَلَ، تَفَعَّلَ، تَفَاعَلَ، dan اِفْعَلَّ).'
      },
      {
        ar: 'اِسْتَنْصَرَ — اِسْتَغْفَرَ — اِسْتَخْرَجَ (اِسْتَفْعَلَ)',
        tr: 'Meminta pertolongan — Memohon ampun — Mengeluarkan',
        breakdown: 'Contoh Fi\'il Tsulatsi Mazid tambahan 3 huruf (ا، س، ت di awal) dari wazan paling masyhur اِسْتَفْعَلَ.'
      },
      {
        ar: 'تَدَحْرَجَ (تَفَعْلَلَ) — اِطْمَأَنَّ / اِقْشَعَرَّ (اِفْعَلَلَّ)',
        tr: 'Bergelinding — Merasa tenang / merinding',
        breakdown: 'Contoh Fi\'il Ruba\'i Mazid tambahan 1 huruf (ت) dari دَحْرَجَ dan tambahan 2 huruf dari طَمْأَنَ.'
      }
    ],
    vocabularies: [
      { ar: 'المُجَرَّدُ', id: 'Fi\'il yang murni tanpa huruf tambahan', type: 'Isim' },
      { ar: 'المَزِيدُ', id: 'Fi\'il yang mendapat huruf tambahan', type: 'Isim' },
      { ar: 'ثُلَاثِيٌّ', id: 'Tersusun dari tiga huruf asli', type: 'Isim' },
      { ar: 'رُبَاعِيٌّ', id: 'Tersusun dari empat huruf asli', type: 'Isim' },
      { ar: 'نَصَرَ', id: 'Telah menolong', type: "Fi'il" },
      { ar: 'فَرِحَ', id: 'Telah gembira', type: "Fi'il" },
      { ar: 'حَسُنَ', id: 'Telah baik / bagus', type: "Fi'il" },
      { ar: 'دَحْرَجَ', id: 'Telah menggelindingkan (Ruba\'i Mujarrad)', type: "Fi'il" },
      { ar: 'اِجْتَمَعَ', id: 'Telah berkumpul (Tsulatsi Mazid +2)', type: "Fi'il" },
      { ar: 'اِسْتَغْفَرَ', id: 'Telah memohon ampun (Tsulatsi Mazid +3)', type: "Fi'il" }
    ]
  },
  15: {
    pekanNumber: 15,
    moduleIndex: 14,
    title: "Pekan 15: Fi'il Ditinjau dari Waktu Kejadiannya (Madhi, Mudhari', Amr)",
    arabicTitle: 'الْفِعْلُ بِاعْتِبَارِ زَمَنِ وُقُوعِهِ',
    kitabReference: 'Mukhtarot Durusul Lughah — Fasal III & Tadribat Fasal 3.a',
    youtubeVideoId: 'tNAOL83ZOz4',
    youtubeTitle: 'Materi 14 Fi il ditinjau dr waktu kejadiannya',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Mampu membedakan Fi'il Madhi, Mudhari', dan Amr berdasarkan waktu kejadiannya serta membentuk Fi'il Amr dari Fi'il Mudhari'.",
    summary:
      "Video Materi 14 membahas Fasal ke-3 kitab Mukhtarot tentang pembagian Fi'il ditinjau dari waktu kejadiannya menjadi tiga jenis: Fi'il Madhi (telah terjadi di waktu lampau), Fi'il Mudhari' (sedang atau akan terjadi, diawali huruf mudhara'ah أَنَيْتَ), dan Fi'il Amr (kata kerja perintah setelah waktu bicara). Disampaikan pula cara praktis membentuk Fi'il Amr dari Fi'il Mudhari' beserta kaidah harakat Hamzah Washal melalui latihan Tadribat Fasal 3.a.",
    points: [
      "Fi'il Madhi (الْمَاضِي): menunjukkan peristiwa di waktu lampau sebelum pembicaraan dengan kata kunci makna 'telah...'",
      "Fi'il Mudhari' (الْمُضَارِعُ): menunjukkan peristiwa saat berbicara atau sesudahnya ('sedang/akan...') dan diawali huruf mudhara'ah أَنَيْتَ (أ، ن، ي، ت)",
      "Fi'il Amr (الأَمْرُ): kata kerja yang menuntut pelaksanaan suatu perintah setelah waktu pembicaraan",
      "Rumus membentuk Fi'il Amr: ambil Fi'il Mudhari', buang huruf mudhara'ah, sukunkan huruf akhir, lalu beri Hamzah Washal jika huruf awalnya sukun",
      "Kaidah harakat Hamzah Washal pada Fi'il Amr: berharakat dhammah jika 'ain fi'il mudhari' dhammah (اُكْتُبْ), dan kasrah jika kasrah/fathah (اِغْسِلْ، اِسْمَعْ)"
    ],
    rules: [
      "Tiga Waktu Fi'il: Madhi untuk masa lampau (telah), Mudhari' untuk masa kini/mendatang (sedang/akan), dan Amr untuk tuntutan perintah.",
      "Ciri Huruf Mudhara'ah: Setiap Fi'il Mudhari' pasti diawali salah satu dari empat huruf أ، ن، ي، ت (أَنَيْتَ).",
      "Langkah Membentuk Fi'il Amr: Buang huruf mudhara'ah pada fi'il mudhari', sukunkan huruf akhir, dan tambahkan Hamzah Washal bila huruf pertamanya mati.",
      "Harakat Hamzah Washal: Dhammah bila 'ain fi'il mudhari' dhammah (يَكْتُبُ ← اُكْتُبْ), atau kasrah bila 'ain fi'il mudhari' kasrah atau fathah (يَغْسِلُ ← اِغْسِلْ، يَسْمَعُ ← اِسْمَعْ)."
    ],
    examples: [
      {
        ar: 'هَلْ أَتَاكَ حَدِيثُ الْغَاشِيَةِ | ذَهَبَ مُحَمَّدٌ إِلَى الْمَدْرَسَةِ قَبْلَ السَّاعَةِ',
        tr: 'Apakah telah datang kepadamu berita Al-Ghasyiyah? | Muhammad telah pergi ke sekolah satu jam lalu.',
        breakdown: "أَتَى dan ذَهَبَ adalah Fi'il Madhi karena menunjukkan peristiwa yang telah terjadi sebelum waktu berbicara."
      },
      {
        ar: 'الْآنَ تُغَادِرُ الطَّائِرَةُ الْمَطَارَ | فَيُعَذِّبُهُ اللَّهُ الْعَذَابَ الْأَكْبَرَ',
        tr: 'Sekarang pesawat itu sedang meninggalkan bandara | Maka Allah akan mengazabnya dengan azab yang besar.',
        breakdown: "تُغَادِرُ (sedang) dan يُعَذِّبُ (akan) adalah Fi'il Mudhari' yang diawali huruf mudhara'ah ت dan ي."
      },
      {
        ar: 'اِحْتَرِمْ وَالِدَيْكَ | فَذَكِّرْ إِنَّمَا أَنْتَ مُذَكِّرٌ',
        tr: 'Hormatilah kedua orang tuamu | Maka berilah peringatan, sesungguhnya engkau hanyalah pemberi peringatan.',
        breakdown: "اِحْتَرِمْ dan ذَكِّرْ adalah Fi'il Amr yang menuntut dilakukannya perbuatan setelah waktu bicara."
      },
      {
        ar: 'سَمِعَ — يَسْمَعُ — اِسْمَعْ',
        tr: 'Telah mendengar — Sedang mendengar — Dengarkanlah!',
        breakdown: "Latihan Tadribat No. 1: 'ain fi'il mudhari' berharakat fathah (يَسْمَعُ), sehingga Hamzah Washal pada Fi'il Amr dikasrahkan (اِسْمَعْ)."
      },
      {
        ar: 'كَتَبَ — يَكْتُبُ — اُكْتُبْ',
        tr: 'Telah menulis — Sedang menulis — Tulislah!',
        breakdown: "Latihan Tadribat No. 2: 'ain fi'il mudhari' berharakat dhammah (يَكْتُبُ), sehingga Hamzah Washal pada Fi'il Amr didhammahkan (اُكْتُبْ)."
      },
      {
        ar: 'غَسَلَ — يَغْسِلُ — اِغْسِلْ | رَجَعَ — يَرْجِعُ — اِرْجِعْ',
        tr: 'Mencuci — Sedang mencuci — Cucilah! | Kembali — Sedang kembali — Kembalilah!',
        breakdown: "Latihan Tadribat No. 3–4: 'ain fi'il mudhari' berharakat kasrah (يَغْسِلُ، يَرْجِعُ), sehingga Hamzah Washal berharakat kasrah."
      }
    ],
    vocabularies: [
      { ar: 'الزَّمَانُ', id: 'Waktu / zaman', type: 'Isim' },
      { ar: 'الْمَاضِي', id: 'Yang telah lampau', type: 'Isim' },
      { ar: 'الْمُضَارِعُ', id: 'Yang sedang / akan terjadi', type: 'Isim' },
      { ar: 'الْأَمْرُ', id: 'Perintah', type: 'Isim' },
      { ar: 'الطَّائِرَةُ', id: 'Pesawat terbang', type: 'Isim' },
      { ar: 'الْمَطَارُ', id: 'Bandara', type: 'Isim' },
      { ar: 'سَمِعَ', id: 'Telah mendengar', type: "Fi'il" },
      { ar: 'غَسَلَ', id: 'Telah mencuci', type: "Fi'il" },
      { ar: 'رَجَعَ', id: 'Telah kembali / pulang', type: "Fi'il" },
      { ar: 'اِحْتَرِمْ', id: 'Hormatilah!', type: "Fi'il" }
    ]
  },
  16: {
    pekanNumber: 16,
    moduleIndex: 15,
    title: "Pekan 16: Tashrif Lughawi Fi'il Madhi (14 Dhamir)",
    arabicTitle: 'التَّصْرِيفُ اللُّغَوِيُّ لِلْفِعْلِ الْمَاضِي',
    kitabReference: 'Auzan Mukhtarah (hal. 40) & Tadribat Fasal 3.c (hal. 67)',
    youtubeVideoId: 'iaD3BKFG4LI',
    youtubeTitle: 'Materi 14a Tashrif fiil madhi',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Menguasai perubahan bentuk Fi'il Madhi pada 14 dhamir beserta penyesuaiannya terhadap subjek isim zhahir dalam kalimat.",
    summary:
      "Video Materi 14a mengkaji secara rinci Tashrif Lughawi Fi'il Madhi dari kitab Auzan Mukhtarah (hal. 40) dan latihan Tadribat Fasal 3.c (hal. 67). Dijelaskan bahwa tashrif lughawi adalah perubahan bentuk fi'il secara vertikal dari atas ke bawah mengikuti 14 kata ganti (dhamir) pelaku, di mana semua wazan Tsulatsi (فَعَلَ، فَعِلَ، فَعُلَ) memiliki akhiran sufiks yang seragam dan wajib menyesuaikan jenis serta jumlah subjeknya dalam kalimat.",
    points: [
      'Definisi Tashrif Lughawi: perubahan bentuk kata kerja secara vertikal berdasarkan 14 kata ganti (dhamir) pelaku/subjek',
      'Perubahan Fi\'il Madhi terjadi di bagian akhir kata dengan akhiran tetap untuk ghaib (ـَ، ـَا، ـُوا، ـَتْ، ـَتَا، ـْنَ)',
      'Akhiran mukhathab & mutakallim: ـْتَ، ـْتُمَا، ـْتُمْ، ـْتِ، ـْتُمَا، ـْتُنَّ، serta ـْتُ (أَنَا) dan ـْنَا (نَحْنُ)',
      "Keseragaman wazan Tsulatsi: ketiga pola فَعَلَ (كَتَبَ)، فَعِلَ (فَهِمَ)، dan فَعُلَ (ثَقُلَ) memakai sufiks dhamir yang persis sama",
      'Kaidah penyesuaian subjek (Tadribat Fasal 3.c): fi\'il setelah subjek isim zhahir wajib cocok dengan jenis dan jumlah subjeknya'
    ],
    rules: [
      "Pola 14 Dhamir Fi'il Madhi: Ghaib (فَعَلَ، فَعَلَا، فَعَلُوا | فَعَلَتْ، فَعَلَتَا، فَعَلْنَ), Mukhathab (فَعَلْتَ، فَعَلْتُمَا، فَعَلْتُمْ | فَعَلْتِ، فَعَلْتُمَا، فَعَلْتُنَّ), Mutakallim (فَعَلْتُ، فَعَلْنَا).",
      'Konsistensi Akhiran Antar-Wazan: Perbedaan wazan فَعَلَ، فَعِلَ، dan فَعُلَ hanya pada harakat \'ain fi\'il, sedangkan akhiran dhamirnya identik.',
      'Kesesuaian Subjek (Mubtada\' + Fi\'il): Subjek di awal kalimat menentukan bentuk akhiran fi\'il setelahnya (tunggal, mutsanna ـَا, jamak lk ـُوا, atau jamak pr ـْنَ).'
    ],
    examples: [
      {
        ar: 'كَتَبَ — كَتَبَا — كَتَبُوا | كَتَبَتْ — كَتَبَتَا — كَتَبْنَ',
        tr: 'Dia (lk) / mereka berdua (lk) / mereka (lk) | dia (pr) / mereka berdua (pr) / mereka (pr) telah menulis',
        breakdown: "Enam bentuk dhamir orang ketiga (Ghaib & Ghaibah) pada Fi'il Madhi wazan فَعَلَ."
      },
      {
        ar: 'كَتَبْتَ — كَتَبْتُمَا — كَتَبْتُمْ | كَتَبْتِ — كَتَبْتُمَا — كَتَبْتُنَّ',
        tr: 'Kamu (lk) / kalian berdua / kalian (lk) | kamu (pr) / kalian berdua / kalian (pr) telah menulis',
        breakdown: "Enam bentuk dhamir orang kedua (Mukhathab & Mukhathabah) pada Fi'il Madhi."
      },
      {
        ar: 'كَتَبْتُ — كَتَبْنَا | فَهِمْتُ — فَهِمْنَا | ثَقُلَ — ثَقُلَتْ',
        tr: 'Saya/kami telah menulis | Saya/kami telah memahami | Ia telah berat',
        breakdown: "Dhamir Mutakallim (أَنَا/نَحْنُ) serta perbandingan tiga wazan Tsulatsi (فَعَلَ، فَعِلَ، فَعُلَ) dengan akhiran dhamir yang seragam."
      },
      {
        ar: 'الْأَوْلَادُ شَرِبُوا | الطَّالِبَاتُ قَرَأْنَ',
        tr: 'Anak-anak itu telah minum | Para siswi itu telah membaca',
        breakdown: 'Tadribat Fasal 3.c No. 1 & 4: subjek jamak mudzakkar (الْأَوْلَادُ) memakai ـُوا, sedangkan jamak muannats (الطَّالِبَاتُ) memakai ـْنَ.'
      },
      {
        ar: 'آمِنَةُ خَرَجَتْ | أَنَا سَمِعْتُ',
        tr: 'Aminah telah keluar | Saya telah mendengar',
        breakdown: 'Tadribat Fasal 3.c No. 2 & 3: subjek perempuan tunggal (آمِنَةُ) memakai تْ ta\'nits, dan dhamir أَنَا memakai تُ.'
      },
      {
        ar: 'مُحَمَّدٌ كَتَبَ | مُحَمَّدٌ وَأَحْمَدُ كَتَبَا | الطُّلَّابُ كَتَبُوا',
        tr: 'Muhammad telah menulis | Muhammad dan Ahmad berdua telah menulis | Para siswa telah menulis',
        breakdown: 'Contoh aplikasi penyesuaian fi\'il madhi terhadap subjek mufrad, mutsanna (ـَا), dan jamak mudzakkar (ـُوا).'
      }
    ],
    vocabularies: [
      { ar: 'الضَّمِيرُ', id: 'Kata ganti (dhamir)', type: 'Isim' },
      { ar: 'كَتَبَ', id: 'Telah menulis', type: "Fi'il" },
      { ar: 'فَهِمَ', id: 'Telah memahami', type: "Fi'il" },
      { ar: 'ثَقُلَ', id: 'Telah menjadi berat', type: "Fi'il" },
      { ar: 'شَرِبَ', id: 'Telah minum', type: "Fi'il" },
      { ar: 'خَرَجَ', id: 'Telah keluar', type: "Fi'il" },
      { ar: 'قَرَأَ', id: 'Telah membaca', type: "Fi'il" },
      { ar: 'الْأَوْلَادُ', id: 'Anak-anak (jamak dari وَلَدٌ)', type: 'Isim' },
      { ar: 'الطَّالِبَاتُ', id: 'Para siswi / mahasiswi', type: 'Isim' },
      { ar: 'نَحْنُ', id: 'Kami / kita', type: 'Isim' }
    ]
  },
  17: {
    pekanNumber: 17,
    moduleIndex: 16,
    title: "Pekan 17: Tashrif Lughawi Fi'il Mudhari' (14 Dhamir)",
    arabicTitle: 'التَّصْرِيفُ اللُّغَوِيُّ لِلْفِعْلِ الْمُضَارِعِ',
    kitabReference: "Tabel Rumus Tashrif Lughawi Fi'il Mudhari' & Tadribat Fasal 3.d (hal. 70)",
    youtubeVideoId: 'pikLLWAflT0',
    youtubeTitle: 'Materi 14b Tashrif Fiil Mudhari',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Menguasai pola awalan huruf mudhara'ah (أَنَيْتُ) dan akhiran 14 dhamir pada Tashrif Lughawi Fi'il Mudhari' di semua bab wazan.",
    summary:
      "Video Materi 14b mengulas Tashrif Lughawi Fi'il Mudhari' (bermakna sedang/akan berbuat) menggunakan Tabel 6.4 dan 6.5 serta latihan Tadribat Fasal 3.d (hal. 70). Berbeda dengan fi'il madhi yang hanya berubah di akhir, Fi'il Mudhari' mengalami perubahan di awal (huruf mudhara'ah أ، ن، ي، ت) sekaligus di akhir kata (ـَانِ، ـُونَ، ـِينَ، ـْنَ) sesuai 14 dhamir, dengan pola awalan-akhiran yang identik di seluruh bab wazan Mujarrad maupun Mazid.",
    points: [
      "Perbedaan dengan Fi'il Madhi: Fi'il Mudhari' mengalami perubahan di awal kata (huruf mudhara'ah أَنَيْتُ) sekaligus di akhir kata",
      "Rumus dhamir ghaib & mukhathab: tunggal memakai يَـ/تَـ tanpa akhiran tambahan, mutsanna ditambah ـَانِ, jamak lk ـُونَ, dan jamak pr ـْنَ",
      'Bentuk khusus أَنْتِ, أَنَا, dan نَحْنُ: أَنْتِ berpola تَفْعَلِينَ, أَنَا berpola أَفْعَلُ (awalan أَ), dan نَحْنُ berpola نَفْعَلُ (awalan نَـ)',
      "Variasi harakat 'ain fi'il antar-bab (يَفْعُلُ، يَفْعِلُ، يَفْعَلُ) dan fi'il mazid (يَسْتَفْعِلُ) tetap memakai rumus awalan-akhiran yang identik",
      "Aplikasi Tadribat Fasal 3.d (hal. 70): mencocokkan fi'il mudhari' dengan subjek isim zhahir seperti الْأَطِبَّاءُ يَقُولُونَ dan الْفَلَّاحُونَ يَحْلِقُونَ"
    ],
    rules: [
      "Huruf Mudhara'ah (أَنَيْتُ): يَـ untuk هُوَ/هُمَا/هُمْ/هُنَّ; تَـ untuk هِيَ/هُمَا(pr)/أَنْتَ/أَنْتُمَا/أَنْتُمْ/أَنْتِ/أَنْتُنَّ; أَ untuk أَنَا; dan نَـ untuk نَحْنُ.",
      "Pola Akhiran 14 Dhamir: Mutsanna ditambah ـَانِ (يَفْعَلَانِ/تَفْعَلَانِ), jamak mudzakkar ـُونَ (يَفْعَلُونَ/تَفْعَلُونَ), أَنْتِ ditambah ـِينَ (تَفْعَلِينَ), dan jamak muannats ditambah ـْنَ (يَفْعَلْنَ/تَفْعَلْنَ).",
      "Kesamaan Rumus Antar-Bab: Seluruh 6 bab Tsulatsi Mujarrad dan Fi'il Mazid (misal يَسْتَفْعِلُ) memakai pola awalan dan akhiran tashrif lughawi yang sama."
    ],
    examples: [
      {
        ar: 'مُحَمَّدٌ يَفْعَلُ | اثْنَانِ يَفْعَلَانِ | الْمُسْلِمُونَ يَفْعَلُونَ | عَائِشَةُ تَفْعَلُ',
        tr: 'Muhammad sedang berbuat | Berdua sedang berbuat | Kaum muslimin sedang berbuat | Aisyah sedang berbuat',
        breakdown: "Penerapan dasar dhamir ghaib/ghaibah ketika digantikan isim zhahir tunggal, berdua (ـَانِ), jamak (ـُونَ), dan perempuan (تَـ)."
      },
      {
        ar: 'يَكْتُبُ — يَكْتُبَانِ — يَكْتُبُونَ — تَكْتُبُ — تَكْتُبَانِ — يَكْتُبْنَ ... أَكْتُبُ — نَكْتُبُ',
        tr: 'Dia/mereka/saya/kami sedang menulis',
        breakdown: "Contoh tashrif lughawi Fi'il Mudhari' bab 1 ber-'ain fi'il dhammah (يَفْعُلُ) lengkap dengan perubahan awal dan akhir."
      },
      {
        ar: 'يَجْلِسُ — يَجْلِسَانِ — يَجْلِسُونَ — تَجْلِسُ — تَجْلِسِيْنَ — أَجْلِسُ — نَجْلِسُ',
        tr: 'Dia/mereka/kamu (pr)/saya/kami sedang duduk',
        breakdown: "Contoh Fi'il Mudhari' bab 2 ber-'ain fi'il kasrah (يَفْعِلُ) termasuk bentuk mukhathabah أَنْتِ (تَجْلِسِينَ)."
      },
      {
        ar: 'يَعْلَمُ — يَعْلَمَانِ — يَعْلَمُونَ — تَعْلَمُ — تَعْلَمْنَ — أَعْلَمُ — نَعْلَمُ',
        tr: 'Dia/mereka/kalian (pr)/saya/kami sedang mengetahui',
        breakdown: "Latihan cepat tashrif Fi'il Mudhari' ber-'ain fi'il fathah (يَفْعَلُ) termasuk bentuk jamak muannats (تَعْلَمْنَ)."
      },
      {
        ar: 'الْأَطِبَّاءُ يَقُولُونَ | الْفَلَّاحُونَ يَحْلِقُونَ',
        tr: 'Para dokter sedang berbicara | Para petani sedang mencukur/memotong',
        breakdown: 'Tadribat Fasal 3.d No. 1–2: subjek jamak mudzakkar (الْأَطِبَّاءُ dan الْفَلَّاحُونَ) membutuhkan bentuk dhamir هُمْ (يَـ...ـُونَ).'
      },
      {
        ar: 'يَمُوتُ أَبِي | يَبْحَثُ إِبْرَاهِيمُ',
        tr: 'Ayahku sedang/akan meninggal | Ibrahim sedang mencari/membahas',
        breakdown: 'Tadribat Fasal 3.d No. 3–4: fi\'il mudhari\' di awal kalimat sebelum subjek isim zhahir tunggal mudzakkar tetap memakai bentuk هُوَ (يَفْعَلُ).'
      }
    ],
    vocabularies: [
      { ar: 'التَّصْرِيفُ اللُّغَوِيُّ', id: 'Perubahan kata kerja berdasarkan 14 dhamir', type: 'Isim' },
      { ar: 'يَفْعَلُ', id: 'Sedang / akan berbuat', type: "Fi'il" },
      { ar: 'يَكْتُبُ', id: 'Sedang / akan menulis', type: "Fi'il" },
      { ar: 'يَجْلِسُ', id: 'Sedang / akan duduk', type: "Fi'il" },
      { ar: 'يَعْلَمُ', id: 'Sedang / akan mengetahui', type: "Fi'il" },
      { ar: 'يَقُولُ', id: 'Sedang / akan berkata', type: "Fi'il" },
      { ar: 'يَحْلِقُ', id: 'Sedang / akan mencukur', type: "Fi'il" },
      { ar: 'يَبْحَثُ', id: 'Sedang / akan mencari / membahas', type: "Fi'il" },
      { ar: 'الْأَطِبَّاءُ', id: 'Para dokter (jamak dari طَبِيبٌ)', type: 'Isim' },
      { ar: 'الْفَلَّاحُونَ', id: 'Para petani (jamak dari فَلَّاحٌ)', type: 'Isim' }
    ]
  },
  18: {
    pekanNumber: 18,
    moduleIndex: 17,
    title: "Pekan 18: Tashrif Lughawi Fi'il Amr (6 Dhamir Mukhathab)",
    arabicTitle: 'التَّصْرِيفُ اللُّغَوِيُّ لِفِعْلِ الْأَمْرِ',
    kitabReference: "Tabel Tashrif Lughawi Fi'il Amr & Tadribat Mukhtarot",
    youtubeVideoId: 'bGdqI-eXv3E',
    youtubeTitle: 'Materi 14c Tashrif Fiil Amr',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Menguasai 6 bentuk tashrif Fi'il Amr untuk orang kedua (Mukhathab/Mukhathabah) beserta kaidah pembentukannya dari Fi'il Mudhari'.",
    summary:
      "Video Materi 14c membahas Tashrif Lughawi Fi'il Amr (kata kerja perintah), menjelaskan bahwa Fi'il Amr hanya memiliki 6 bentuk untuk orang kedua (أَنْتَ، أَنْتُمَا، أَنْتُمْ، أَنْتِ، أَنْتُمَا، أَنْتُنَّ) karena perintah tidak ditujukan kepada orang ketiga atau diri sendiri. Dipaparkan langkah membentuk Fi'il Amr dari Fi'il Mudhari' beserta tiga wazan utamanya (أُفْعُلْ، اِفْعِلْ، اِفْعَلْ), contoh fi'il mazid (اِسْتَغْفِرْ), serta latihan Tadribat mengidentifikasi pelaku perintah.",
    points: [
      "Cakupan Dhamir Fi'il Amr: hanya berlaku untuk 6 dhamir orang kedua (أَنْتَ، أَنْتُمَا، أَنْتُمْ، أَنْتِ، أَنْتُمَا، أَنْتُنَّ), tidak ada ghaib maupun mutakallim",
      "Pembentukan dari Fi'il Mudhari': buang huruf mudhara'ah, sukunkan huruf akhir, lalu tambah Hamzah Washal bila huruf awalnya sukun",
      "Tiga wazan Mujarrad Fi'il Amr: أُفْعُلْ (dari يَفْعُلُ seperti اُكْتُبْ), اِفْعِلْ (dari يَفْعِلُ seperti اِجْلِسْ), dan اِفْعَلْ (dari يَفْعَلُ seperti اِعْلَمْ)",
      'Akhiran 6 dhamir Fi\'il Amr: أَنْتَ tanpa tambahan (sukun), أَنْتُمَا (ـَا), أَنْتُمْ (ـُوا), أَنْتِ (ـِي), dan أَنْتُنَّ (ـْنَ)',
      'Aplikasi latihan & Fi\'il Mazid: berlatih mentashrif اِرْفَعْ، اِفْهَمْ، اُدْرُسْ، اِسْتَغْفِرْ serta kalimat perintah seperti يَا بِنْتُ اُخْرُجِي'
    ],
    rules: [
      'Enam Bentuk Fi\'il Amr: Hanya ditashrif untuk dhamir Mukhathab (أَنْتَ، أَنْتُمَا، أَنْتُمْ) dan Mukhathabah (أَنْتِ، أَنْتُمَا، أَنْتُنَّ).',
      "Penentuan Harakat Hamzah Washal: Berharakat dhammah (اُ) jika 'ain fi'il mudhari' dhammah (أُفْعُلْ), atau berharakat kasrah (اِ) jika 'ain fi'il mudhari' kasrah atau fathah (اِفْعِلْ، اِفْعَلْ).",
      'Pola Akhiran Fi\'il Amr: أَنْتَ (sukun), أَنْتُمَا (alif ـَا), أَنْتُمْ (wawu jama\'ah ـُوا), أَنْتِ (ya\' mukhathabah ـِي), dan أَنْتُنَّ (nun niswah ـْنَ).'
    ],
    examples: [
      {
        ar: 'اُكْتُبْ — اُكْتُبَا — اُكْتُبُوا — اُكْتُبِي — اُكْتُبَا — اُكْتُبْنَ',
        tr: 'Tulislah! (kamu lk / berdua / kalian lk / kamu pr / berdua / kalian pr)',
        breakdown: "Tashrif lengkap 6 dhamir untuk wazan أُفْعُلْ yang berasal dari mudhari' يَكْتُبُ ('ain fi'il dhammah)."
      },
      {
        ar: 'اِجْلِسْ — اِجْلِسَا — اِجْلِسُوا — اِجْلِسِي — اِجْلِسَا — اِجْلِسْنَ',
        tr: 'Duduklah! (6 dhamir mukhathab & mukhathabah)',
        breakdown: "Tashrif lengkap 6 dhamir untuk wazan اِفْعِلْ yang berasal dari mudhari' يَجْلِسُ ('ain fi'il kasrah)."
      },
      {
        ar: 'اِعْلَمْ — اِعْلَمَا — اِعْلَمُوا — اِعْلَمِي — اِعْلَمَا — اِعْلَمْنَ',
        tr: 'Ketahuilah! (6 dhamir mukhathab & mukhathabah)',
        breakdown: "Tashrif lengkap 6 dhamir untuk wazan اِفْعَلْ yang berasal dari mudhari' يَعْلَمُ ('ain fi'il fathah)."
      },
      {
        ar: 'اِرْفَعْ — اِفْهَمْ — اُدْرُسْ — اِغْسِلْ — اِسْمَعْ',
        tr: 'Angkatlah — Pahamilah — Pelajarilah — Cucilah — Dengarkanlah',
        breakdown: 'Lima kata kerja dari Latihan I di layar untuk melatih perbedaan harakat Hamzah Washal (kasrah vs dhammah).'
      },
      {
        ar: 'اِسْتَغْفِرْ — اِسْتَغْفِرَا — اِسْتَغْفِرُوا — اِسْتَغْفِرِي — اِسْتَغْفِرْنَ',
        tr: 'Mohonlah ampun! (Fi\'il Mazid)',
        breakdown: "Contoh tashrif lughawi Fi'il Amr pada fi'il mazid yang tetap memakai akhiran 6 dhamir yang identik."
      },
      {
        ar: 'يَا بِنْتُ اُخْرُجِي | يَا أَخَوَاتِي اُسْجُدْنَ',
        tr: 'Wahai anak perempuan, keluarlah! | Wahai saudari-saudariku, sujudlah!',
        breakdown: "Latihan Tadribat No. 1–2: mengenali pelaku perintah tunggal perempuan (ـِي) dan jamak perempuan (ـْنَ)."
      }
    ],
    vocabularies: [
      { ar: 'اُكْتُبْ', id: 'Tulislah!', type: "Fi'il" },
      { ar: 'اِجْلِسْ', id: 'Duduklah!', type: "Fi'il" },
      { ar: 'اِعْلَمْ', id: 'Ketahuilah!', type: "Fi'il" },
      { ar: 'اِرْفَعْ', id: 'Angkatlah!', type: "Fi'il" },
      { ar: 'اُدْرُسْ', id: 'Pelajarilah!', type: "Fi'il" },
      { ar: 'اِسْتَغْفِرْ', id: 'Mohon ampunlah!', type: "Fi'il" },
      { ar: 'اُخْرُجْ', id: 'Keluarlah!', type: "Fi'il" },
      { ar: 'اُسْجُدْ', id: 'Sujudlah!', type: "Fi'il" },
      { ar: 'بِنْتٌ', id: 'Anak perempuan', type: 'Isim' },
      { ar: 'أَخَوَاتٌ', id: 'Saudari-saudari (jamak dari أُخْتٌ)', type: 'Isim' }
    ]
  },
  19: {
    pekanNumber: 19,
    moduleIndex: 18,
    title: "Pekan 19: Fi'il Ditinjau dari Objeknya (Lazim & Muta'addi)",
    arabicTitle: 'الْفِعْلُ بِاعْتِبَارِ مَعْمُولِهِ (اللَّازِمُ وَالْمُتَعَدِّي)',
    kitabReference: 'Mukhtarot Durusul Lughah — Fasal IV (Mind Map & Tadribat)',
    youtubeVideoId: 'nwFn2jIKMLg',
    youtubeTitle: 'Materi 15 Fiil Ditinjau Dari Objeknya',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Mampu membedakan Fi'il Lazim (intransitif) dan Fi'il Muta'addi (transitif 1, 2, atau 3 objek) serta memberi harakat manshub pada Maf'ul Bih.",
    summary:
      "Video Materi 15 membahas Fasal ke-4 kitab Mukhtarot tentang pembagian Fi'il ditinjau dari ma'mul atau objeknya (Al-Fi'lu bin-Nazhari ila Ma'mulihi). Dijelaskan perbedaan antara Fi'il Lazim (kata kerja intransitif yang sudah sempurna maknanya tanpa objek, seperti قَامَ زَيْدٌ) dengan Fi'il Muta'addi (kata kerja transitif yang membutuhkan Maf'ul Bih berstatus manshub), yang dirinci dalam peta konsep menjadi tiga kategori: butuh 1 objek, 2 objek, atau 3 objek.",
    points: [
      "Fasal ke-4 kitab Mukhtarot: pembagian Fi'il ditinjau dari objeknya (مَعْمُولُهُ) menjadi Fi'il Lazim dan Fi'il Muta'addi",
      "Fi'il Lazim (اللَّازِمُ): kata kerja yang tidak membutuhkan objek karena maknanya sudah lengkap dengan subjek (قَامَ زَيْدٌ، جَلَسَ الرَّجُلُ)",
      "Fi'il Muta'addi (الْمُتَعَدِّي): kata kerja yang membutuhkan objek (Maf'ul Bih) agar kalimat menjadi sempurna",
      "Hukum i'rab objek (Maf'ul Bih): setiap objek dalam kalimat wajib berstatus manshub (ditandai fathah pada isim mufrad/jamak taksir)",
      "Tiga macam Fi'il Muta'addi (Mind Map): butuh 1 objek (قَرَأَ، كَتَبَ), 2 objek (أَعْطَى، جَعَلَ، صَيَّرَ), dan 3 objek (أَخْبَرَ، حَدَّثَ)"
    ],
    rules: [
      "Fi'il Lazim: Kata kerja yang cukup dengan Fi'il + Fa'il (subjek) tanpa membutuhkan Maf'ul Bih (objek).",
      "Fi'il Muta'addi: Kata kerja yang melampaui subjek dan membutuhkan satu, dua, atau tiga Maf'ul Bih (objek).",
      "Hukum I'rab Maf'ul Bih: Objek pada kalimat Fi'il Muta'addi selalu berstatus manshub (الدَّرْسَ، الْكِتَابَ، الْكُرْسِيَّ).",
      "Klasifikasi Jumlah Objek: Muta'addi 1 objek (قَرَأَ، فَهِمَ), 2 objek (أَعْطَى، جَعَلَ، صَيَّرَ), dan 3 objek (أَخْبَرَ، حَدَّثَ)."
    ],
    examples: [
      {
        ar: 'قَامَ زَيْدٌ | حَضَرَ عَمْرٌو | جَلَسَ الرَّجُلُ',
        tr: 'Zaid telah berdiri | Amr telah hadir | Laki-laki itu telah duduk',
        breakdown: "Tiga contoh Fi'il Lazim; kalimat sudah lengkap dan dapat dipahami hanya dengan fi'il dan fa'il (subjek) tanpa objek."
      },
      {
        ar: 'فَهِمَ التَّلَامِيذُ الدَّرْسَ',
        tr: 'Murid-murid itu telah memahami pelajaran',
        breakdown: "Fi'il Muta'addi 1 objek; الدَّرْسَ berposisi sebagai Maf'ul Bih sehingga berharakat akhir fathah (manshub)."
      },
      {
        ar: 'قَرَأْتُ الْكِتَابَ | أَخَذَ مُحَمَّدٌ الْكُرْسِيَّ',
        tr: 'Aku telah membaca buku | Muhammad telah mengambil kursi itu',
        breakdown: "Fi'il Muta'addi 1 objek dengan الْكِتَابَ dan الْكُرْسِيَّ sebagai Maf'ul Bih yang berharakat manshub."
      },
      {
        ar: 'أَعْطَى مُحَمَّدٌ زَيْدًا هَدِيَّةً',
        tr: 'Muhammad memberi Zaid sebuah hadiah',
        breakdown: "Contoh Fi'il Muta'addi yang membutuhkan 2 objek sekaligus (زَيْدًا dan هَدِيَّةً), keduanya manshub."
      },
      {
        ar: 'جَعَلَ اللَّهُ إِبْرَاهِيمَ خَلِيلًا | صَيَّرَ مُحَمَّدٌ الطِّينَ إِبْرِيقًا',
        tr: 'Allah menjadikan Ibrahim kekasih(-Nya) | Muhammad menjadikan tanah liat itu kendi',
        breakdown: "Contoh Fi'il Muta'addi 2 objek dengan kata kerja جَعَلَ dan صَيَّرَ yang menashabkan kedua objeknya."
      },
      {
        ar: 'أَخْبَرَ مُحَمَّدٌ زَيْدًا الْأُسْتَاذَ حَاضِرًا',
        tr: 'Muhammad mengabarkan kepada Zaid bahwa ustadz telah hadir',
        breakdown: "Contoh Fi'il Muta'addi yang membutuhkan 3 objek (زَيْدًا، الْأُسْتَاذَ، dan حَاضِرًا)."
      }
    ],
    vocabularies: [
      { ar: 'قَامَ', id: 'Telah berdiri (Lazim)', type: "Fi'il" },
      { ar: 'حَضَرَ', id: 'Telah hadir / datang (Lazim)', type: "Fi'il" },
      { ar: 'أَعْطَى', id: 'Telah memberi (Muta\'addi 2 objek)', type: "Fi'il" },
      { ar: 'جَعَلَ', id: 'Telah menjadikan (Muta\'addi 2 objek)', type: "Fi'il" },
      { ar: 'صَيَّرَ', id: 'Telah mengubah / menjadikan (Muta\'addi 2 objek)', type: "Fi'il" },
      { ar: 'أَخْبَرَ', id: 'Telah mengabarkan (Muta\'addi 3 objek)', type: "Fi'il" },
      { ar: 'التَّلَامِيذُ', id: 'Para murid (jamak dari تِلْمِيذٌ)', type: 'Isim' },
      { ar: 'الْكُرْسِيُّ', id: 'Kursi', type: 'Isim' },
      { ar: 'هَدِيَّةٌ', id: 'Hadiah', type: 'Isim' },
      { ar: 'إِبْرِيقٌ', id: 'Kendi / tembikar', type: 'Isim' }
    ]
  },
  20: {
    pekanNumber: 20,
    moduleIndex: 19,
    title: "Pekan 20: Fi'il Ditinjau dari Subjeknya (Ma'lum & Majhul)",
    arabicTitle: 'الْفِعْلُ بِاعْتِبَارِ فَاعِلِهِ (الْمَعْلُومُ وَالْمَجْهُولُ)',
    kitabReference: 'Mukhtarot Durusul Lughah — Fasal V & Lembar Latihan',
    youtubeVideoId: '5aI_JiGJ04E',
    youtubeTitle: 'Materi 16 Fiil ditinjau dari subjeknya',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Mampu membedakan kalimat aktif (Ma'lum) dan pasif (Majhul) serta mengubah bentuk Fi'il Madhi dan Mudhari' Ma'lum menjadi Majhul.",
    summary:
      "Video Materi 16 membahas Fasal ke-5 kitab Mukhtarot tentang pembagian Fi'il ditinjau dari subjek atau pelakunya (Al-Fi'lu bin-Nazhari ila Fa'ilihi). Dijelaskan perbedaan antara Fi'il Mabni Ma'lum (pelakunya disebutkan/diketahui, kalimat aktif) dan Fi'il Mabni Majhul (pelakunya tidak disebutkan/tidak diketahui, kalimat pasif bermakna 'di-...'), beserta rumus perubahan harakat Fi'il Madhi (kasrah sebelum akhir, dhammah huruf berharakat sebelumnya) dan Fi'il Mudhari' (dhammah huruf pertama, fathah sebelum akhir).",
    points: [
      "Fasal ke-5 kitab Mukhtarot: pembagian Fi'il ditinjau dari diketahui atau tidaknya subjek/pelaku (Ma'lum dan Majhul)",
      "Fi'il Mabni Ma'lum (الْمَبْنِيُّ لِلْمَعْلُومِ): kata kerja aktif yang pelakunya disebutkan atau diketahui (قَرَأَ الْمُذِيعُ الْخَبَرَ)",
      "Fi'il Mabni Majhul (الْمَبْنِيُّ لِلْمَجْهُولِ): kata kerja pasif yang pelakunya tidak disebutkan sehingga objek menggantikan posisi subjek (قُرِئَ الْخَبَرُ)",
      "Rumus Majhul Fi'il Madhi: kasrahkan huruf sebelum akhir dan dhammahkan semua huruf berharakat sebelumnya (قَرَأَ ← قُرِئَ، اِسْتَغْفَرَ ← اُسْتُغْفِرَ)",
      "Rumus Majhul Fi'il Mudhari': dhammahkan huruf pertama (mudhara'ah) dan fathahkan huruf sebelum akhir (يَقْرَأُ ← يُقْرَأُ، يَسْتَغْفِرُ ← يُسْتَغْفَرُ)"
    ],
    rules: [
      "Ma'lum vs Majhul: Fi'il Ma'lum adalah kata kerja aktif yang menyebut subjek/pelaku, sedangkan Fi'il Majhul adalah kata kerja pasif (di-...) tanpa menyebut pelaku.",
      "Rumus Majhul Fi'il Madhi: Kasrahkan huruf sebelum terakhir dan dhammahkan setiap huruf berharakat sebelumnya (huruf sukun tetap sukun).",
      "Rumus Majhul Fi'il Mudhari': Dhammahkan huruf pertama (huruf mudhara'ah) dan fathahkan huruf sebelum terakhir.",
      'Perubahan Struktur Kalimat Pasif: Saat diubah ke Majhul, pelaku (Fa\'il) dihapus dan objeknya menggantikan posisi subjek berharakat rafa\'/dhammah.'
    ],
    examples: [
      {
        ar: 'قَرَأَ الْمُذِيعُ الْخَبَرَ ← قُرِئَ الْخَبَرُ',
        tr: 'Penyiar itu membacakan berita ← Berita itu dibacakan',
        breakdown: "Perubahan kalimat aktif (Ma'lum) dengan pelaku الْمُذِيعُ menjadi pasif (Majhul) tanpa pelaku dengan harakat قُرِئَ."
      },
      {
        ar: 'يَكْتُبُ مُحَمَّدٌ الدَّرْسَ ← يُكْتَبُ الدَّرْسُ',
        tr: 'Muhammad menulis pelajaran ← Pelajaran itu ditulis',
        breakdown: "Perubahan Fi'il Mudhari' Ma'lum (يَكْتُبُ) menjadi Majhul (يُكْتَبُ) dan kata الدَّرْسُ naik posisi menjadi subjek pasif (الدَّرْسُ)."
      },
      {
        ar: 'تَسَلَّمَ ← تُسُلِّمَ | قَطَّعَ ← قُطِّعَ | اِسْتَغْفَرَ ← اُسْتُغْفِرَ',
        tr: 'Menyerahkan ← Diserahkan | Memotong-motong ← Dipotong-potong | Meminta ampun ← Dimintakan ampun',
        breakdown: "Aplikasi rumus Majhul Fi'il Madhi pada fi'il mazid: huruf sukun (seperti س pada اِسْتَغْفَرَ) tetap sukun, huruf berharakat sebelumnya didhammahkan."
      },
      {
        ar: 'يَتَسَلَّمُ ← يُتَسَلَّمُ | يُقَطِّعُ ← يُقَطَّعُ | يَسْتَغْفِرُ ← يُسْتَغْفَرُ',
        tr: 'Sedang menyerahkan ← Diserahkan | Memotong ← Dipotong | Meminta ampun ← Dimintakan ampun',
        breakdown: "Aplikasi rumus Majhul Fi'il Mudhari': dhammahkan huruf pertama (يُـ) dan fathahkan huruf sebelum akhir."
      },
      {
        ar: 'قُتِلَ عَلِيٌّ رَضِيَ اللَّهُ عَنْهُ بِالْكُوفَةِ | سُرِقَ كِتَابِي يَا أُسْتَاذُ',
        tr: "Ali radhiyallahu 'anhu dibunuh di kota Kufah | Kitabku dicuri wahai Ustadz",
        breakdown: "Lembar Latihan No. 1 & 4: قُتِلَ dan سُرِقَ berpola فُعِلَ (Fi'il Madhi Majhul) bermakna pasif."
      },
      {
        ar: 'دَخَلَ الْمُدَرِّسُ فِي الْفَصْلِ | أَقَرَأْتُمْ دَرْسَ الْأَمْسِ',
        tr: 'Pak Guru masuk ke dalam kelas | Apakah kalian telah membaca pelajaran kemarin?',
        breakdown: "Lembar Latihan No. 2 & 3: contoh Fi'il Ma'lum karena pelakunya diketahui jelas (الْمُدَرِّسُ dan دَخَلَ/تُمْ)."
      }
    ],
    vocabularies: [
      { ar: 'الْمَعْلُومُ', id: 'Yang diketahui pelakunya (kalimat aktif)', type: 'Isim' },
      { ar: 'الْمَجْهُولُ', id: 'Yang tidak diketahui pelakunya (kalimat pasif)', type: 'Isim' },
      { ar: 'الْمُذِيعُ', id: 'Penyiar', type: 'Isim' },
      { ar: 'الْخَبَرُ', id: 'Berita / kabar', type: 'Isim' },
      { ar: 'تَسَلَّمَ', id: 'Menyerahkan / menerima', type: "Fi'il" },
      { ar: 'قَطَّعَ', id: 'Memotong-motong', type: "Fi'il" },
      { ar: 'قُتِلَ', id: 'Dibunuh (Majhul dari قَتَلَ)', type: "Fi'il" },
      { ar: 'دَخَلَ', id: 'Telah masuk', type: "Fi'il" },
      { ar: 'سُرِقَ', id: 'Dicuri (Majhul dari سَرَقَ)', type: "Fi'il" },
      { ar: 'الْأَمْسِ', id: 'Kemarin', type: 'Isim' }
    ]
  },
  21: {
    pekanNumber: 21,
    moduleIndex: 20,
    title: "Pekan 21: Fi'il Ditinjau dari Tashrifnya (Jamid & Mutasharrif)",
    arabicTitle: 'الْفِعْلُ بِاعْتِبَارِ التَّصَرُّفِ وَالْجُمُودِ',
    kitabReference: 'Mukhtarot Durusul Lughah — Fasal VI & Lembar Latihan',
    youtubeVideoId: 'N5D63ATEjuM',
    youtubeTitle: 'Materi 17 FIIL DITINJAU DARI TASRIFNYA',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Mampu membedakan Fi'il Jamid (tetap satu bentuk Madhi atau Amr) dan Fi'il Mutasharrif (Tam lengkap 3 bentuk maupun Naqish 2 bentuk).",
    summary:
      "Video Materi 17 membahas Fasal ke-6 kitab Mukhtarot tentang pembagian Fi'il ditinjau dari tashrif ishtilahinya (Al-Fi'lu bin-Nazhari ila Tashrifihi). Fi'il terbagi menjadi dua: Fi'il Jamid yang beku tidak bisa berubah ke bentuk fi'il lain (hanya berbentuk Madhi saja seperti لَيْسَ، عَسَى، نِعْمَ، بِئْسَ atau Amr saja seperti هَبْ، تَعَلَّمْ) dan Fi'il Mutasharrif yang bisa berubah bentuk, baik secara sempurna (Tam: Madhi-Mudhari'-Amr seperti كَتَبَ) maupun tidak sempurna (Naqish: Madhi-Mudhari' saja seperti كَادَ dan مَا زَالَ).",
    points: [
      "Fasal ke-6 kitab Mukhtarot: pembagian Fi'il ditinjau dari kemampuan perubahan bentuk antar-fi'il (Tashrif Ishtilahi)",
      "Fi'il Jamid (الْجَامِدُ): fi'il yang beku pada satu bentuk saja, baik senantiasa Fi'il Madhi (لَيْسَ، عَسَى، نِعْمَ، بِئْسَ) maupun senantiasa Fi'il Amr (هَبْ، تَعَلَّمْ)",
      "Penegasan penting: kata seperti لَيْسَ dan مَا دَامَ adalah fi'il (dapat ditashrif lughawi: لَيْسَ، لَيْسَا، لَيْسُوا), bukan isim ataupun huruf",
      "Fi'il Mutasharrif Tam (مُتَصَرِّفٌ تَامٌّ): dapat berubah sempurna menjadi Fi'il Madhi, Mudhari', dan Amr (كَتَبَ – يَكْتُبُ – اُكْتُبْ)",
      "Fi'il Mutasharrif Naqish (مُتَصَرِّفٌ نَاقِصٌ): hanya memiliki bentuk Fi'il Madhi dan Mudhari' tanpa Fi'il Amr (مَا زَالَ – مَا يَزَالُ، كَادَ – يَكَادُ)"
    ],
    rules: [
      "Fi'il Jamid: Kata kerja yang hanya memiliki satu bentuk tetap dan tidak mengalami tashrif ishtilahi (tidak memiliki bentuk lain).",
      "Dua Jenis Fi'il Jamid: Kelompok yang hanya berbentuk Madhi (لَيْسَ، مَا دَامَ، عَسَى، نِعْمَ، بِئْسَ، خَلَا، عَدَا) dan hanya berbentuk Amr (هَبْ، تَعَلَّمْ bermakna yakinilah).",
      "Mutasharrif Tam: Fi'il yang lengkap ketiga bentuk waktunya (Madhi, Mudhari', dan Amr), mencakup mayoritas kata kerja Arab.",
      "Mutasharrif Naqish: Fi'il yang hanya memiliki bentuk Madhi dan Mudhari' saja tanpa bentuk Amr (مَا زَالَ، مَا انْفَكَّ، مَا فَتِئَ، أَوْشَكَ، كَادَ، طَفِقَ)."
    ],
    examples: [
      {
        ar: 'لَيْسَ — مَا دَامَ — عَسَى — نِعْمَ — بِئْسَ',
        tr: 'Bukan/tidak — Selama — Semoga/bisa jadi — Sebaik-baik — Seburuk-buruk',
        breakdown: "Contoh Fi'il Jamid yang senantiasa berbentuk Fi'il Madhi dan tidak memiliki bentuk Mudhari' maupun Amr."
      },
      {
        ar: 'هَبْ (أَنْ...) — تَعَلَّمْ (أَنَّ...)',
        tr: 'Anggaplah / misalkanlah — Ketahuilah / yakinilah',
        breakdown: "Contoh Fi'il Jamid yang senantiasa berbentuk Fi'il Amr (dibedakan dari تَعَلَّمَ-يَتَعَلَّمُ-تَعَلَّمْ yang berarti belajar)."
      },
      {
        ar: 'كَتَبَ ← يَكْتُبُ ← اُكْتُبْ | جَلَسَ ← يَجْلِسُ ← اِجْلِسْ | فَتَحَ ← يَفْتَحُ ← اِفْتَحْ',
        tr: 'Menulis — Sedang menulis — Tulislah | Duduk | Membuka',
        breakdown: "Contoh Fi'il Mutasharrif Tam karena memiliki ketiga bentuk sempurna: Madhi, Mudhari', dan Amr."
      },
      {
        ar: 'مَا زَالَ ← مَا يَزَالُ | مَا انْفَكَّ ← مَا يَنْفَكُّ | مَا فَتِئَ ← مَا يَفْتَأُ',
        tr: 'Senantiasa / masih',
        breakdown: "Contoh Fi'il Mutasharrif Naqish karena hanya berubah antara Madhi dan Mudhari' tanpa memiliki bentuk Fi'il Amr."
      },
      {
        ar: 'كَادَ ← يَكَادُ | أَوْشَكَ ← يُوشِكُ | طَفِقَ ← يَطْفَقُ',
        tr: 'Hampir — Hampir — Mulai/berbuat',
        breakdown: "Contoh lain Fi'il Mutasharrif Naqish (Af'alul Muqarabah & Syuru') yang hanya memiliki bentuk Madhi dan Mudhari'."
      },
      {
        ar: 'تَعَلَّمَ ← يَتَعَلَّمُ ← تَعَلَّمْ | فَارَقَ ← يُفَارِقُ ← فَارِقْ',
        tr: 'Belajar — Sedang belajar — Belajarlah | Memisahkan — Berpisah — Pisahkanlah',
        breakdown: 'Lembar Latihan No. 1 & 3: keduanya termasuk Fi\'il Mutasharrif Tam karena memiliki ketiga bentuk fi\'il secara utuh.'
      }
    ],
    vocabularies: [
      { ar: 'الْجَامِدُ', id: 'Beku / tetap tidak berubah ke bentuk fi\'il lain', type: 'Isim' },
      { ar: 'الْمُتَصَرِّفُ', id: 'Dapat berubah bentuk ke fi\'il lain', type: 'Isim' },
      { ar: 'تَامٌّ', id: 'Sempurna (lengkap Madhi, Mudhari\', Amr)', type: 'Isim' },
      { ar: 'نَاقِصٌ', id: 'Tidak sempurna (hanya Madhi & Mudhari\')', type: 'Isim' },
      { ar: 'لَيْسَ', id: 'Bukan / tidak ada (Jamid Madhi)', type: "Fi'il" },
      { ar: 'عَسَى', id: 'Semoga / bisa jadi (Jamid Madhi)', type: "Fi'il" },
      { ar: 'نِعْمَ', id: 'Sebaik-baik (Jamid Madhi)', type: "Fi'il" },
      { ar: 'بِئْسَ', id: 'Seburuk-buruk (Jamid Madhi)', type: "Fi'il" },
      { ar: 'كَادَ', id: 'Hampir (Mutasharrif Naqish)', type: "Fi'il" },
      { ar: 'فَارَقَ', id: 'Memisahkan / berpisah (Mutasharrif Tam)', type: "Fi'il" }
    ]
  },
  22: {
    pekanNumber: 22,
    moduleIndex: 21,
    title: "Pekan 22: Fi'il Ditinjau dari Perubahannya (Mabni & Mu'rab)",
    arabicTitle: 'الْفِعْلُ بِاعْتِبَارِ الْإِعْرَابِ وَالْبِنَاءِ',
    kitabReference: 'Mukhtarot Durusul Lughah — Fasal VII (hal. 51) & Lembar Latihan',
    youtubeVideoId: '6fkb786TAfs',
    youtubeTitle: 'Materi 18 FIIL DITINJAU DARI PERUBAHANNYA',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Mampu membedakan Fi'il Mabni (semua Madhi, semua Amr, dan Mudhari' dengan Nun Niswah/Taukid) dengan Fi'il Mu'rab (Rafa', Nashab, Jazm).",
    summary:
      "Video Materi 18 membahas Fasal ke-7 kitab Mukhtarot (hal. 51) mengenai Fi'il ditinjau dari perubahan harakat akhirnya akibat masuknya 'amil (Al-Fi'lu bin-Nazhari ila Taghyirihi). Dijelaskan rincian Fi'il Mabni (harakat akhir tetap: seluruh Fi'il Madhi, seluruh Fi'il Amr, dan Fi'il Mudhari' yang bersambung langsung dengan Nun Niswah atau Nun Taukid) beserta tanda-tanda bina'nya, serta Fi'il Mu'rab yaitu Fi'il Mudhari' selain kondisi tersebut dengan tiga keadaan i'rab (Marfu', Manshub, Majzum) tanpa Majrur.",
    points: [
      "Fasal ke-7 kitab Mukhtarot (hal. 51): membedakan perubahan i'rab (akibat masuknya 'amil seperti لَنْ dan لَمْ) dengan perubahan tashrif",
      "Tiga kelompok Fi'il Mabni (الْمَبْنِيُّ): seluruh Fi'il Madhi, seluruh Fi'il Amr, dan Fi'il Mudhari' yang bersambung langsung dengan Nun Niswah atau Nun Taukid",
      "Tanda bina' Fi'il Madhi: mabni fathah (فَعَلَ، فَعَلَتْ، ضَرَبَهُ), mabni dhammah (فَعَلُوا dengan wawu jama'ah), dan mabni sukun (فَعَلْنَ، فَعَلْتَ، فَعَلْنَا)",
      "Tanda bina' Fi'il Amr: sukun (اِفْعَلْ، اِفْعَلْنَ), hadzfun nun (اِفْعَلَا، اِفْعَلُوا، اِفْعَلِي), hadzfu harfil 'illah (اُغْزُ), dan fathah (اِفْعَلَنَّ)",
      "Fi'il Mu'rab (الْمُعْرَبُ): hanya Fi'il Mudhari' yang tidak bersambung langsung dengan Nun Niswah/Taukid; ber-i'rab Rafa', Nashab, dan Jazm (tanpa Jar)"
    ],
    rules: [
      "Fi'il Mabni: Fi'il yang harakat akhirnya tidak berubah meski kemasukan 'amil; mencakup seluruh Madhi, seluruh Amr, dan Mudhari' yang bersambung langsung dengan Nun Niswah (sukun) atau Nun Taukid (fathah).",
      "Tanda Bina' Fi'il Madhi: Mabni fathah (asalnya, atau bersambung alif/ta' ta'nits/dhamir nashab), mabni dhammah (bersambung wawu jama'ah), dan mabni sukun (bersambung nun niswah, ta' fa'il, atau نَا).",
      "Tanda Bina' Fi'il Amr: Sukun (shahih akhir / nun niswah), membuang nun (alif itsnain, wawu jama'ah, ya' mukhathabah), membuang huruf 'illah (mu'tal akhir), dan fathah (nun taukid).",
      "Fi'il Mu'rab & 3 Keadaan I'rabnya: Fi'il Mudhari' yang bebas dari Nun Niswah dan Nun Taukid langsung dapat berubah menjadi Marfu' (يَرْجِعُ), Manshub (لَنْ يَرْجِعَ), dan Majzum (لَمْ يَرْجِعْ), serta tidak mengenal Jar/Majrur."
    ],
    examples: [
      {
        ar: 'فَعَلَ — فَعَلَا — فَعَلَتْ | فَعَلُوا | فَعَلْنَ — فَعَلْتَ — فَعَلْنَا',
        tr: 'Mabni Fathah | Mabni Dhammah (wawu jama\'ah) | Mabni Sukun (nun niswah, ta\' fa\'il, na)',
        breakdown: "Tiga tanda bina' pada Fi'il Madhi sesuai kata ganti yang bersambung di akhirnya."
      },
      {
        ar: 'يَكْتُبْنَ — لَنْ يَكْتُبْنَ — لَمْ يَكْتُبْنَ | يَكْتُبَنَّ — لَنْ يَكْتُبَنَّ',
        tr: 'Mereka (pr) menulis / tidak akan menulis / belum menulis | Dia benar-benar menulis / tidak akan menulis',
        breakdown: "Fi'il Mudhari' menjadi Mabni Sukun karena Nun Niswah dan Mabni Fathah karena Nun Taukid langsung sehingga kebal terhadap لَنْ dan لَمْ."
      },
      {
        ar: 'اِفْعَلْ / اِفْعَلْنَ | اِفْعَلَا / اِفْعَلُوا / اِفْعَلِي | اُغْزُ | اِفْعَلَنَّ',
        tr: 'Kerjakanlah! (Sukun) | (Buang Nun) | Berperanglah! (Buang huruf \'illah) | Benar-benar kerjakanlah! (Fathah)',
        breakdown: "Empat macam tanda bina' Fi'il Amr: sukun, hadzfun nun, hadzfu harfil 'illah (dari تَغْزُو), dan fathah."
      },
      {
        ar: 'هُوَ يَكْتُبُ — هُوَ لَنْ يَكْتُبَ — هُوَ لَمْ يَكْتُبْ',
        tr: 'Dia sedang menulis (Marfu\') — Tidak akan menulis (Manshub) — Belum menulis (Majzum)',
        breakdown: "Contoh Fi'il Mu'rab (Fi'il Mudhari' shahih akhir) yang harakat akhirnya berubah mengikuti 'amil رَفْعٌ، نَصْبٌ، جَزْمٌ."
      },
      {
        ar: 'يَرْجِعُ ← لَنْ يَرْجِعَ ← لَمْ يَرْجِعْ',
        tr: 'Dia kembali ← tidak akan kembali ← belum kembali',
        breakdown: "Contoh lisan pembicara yang menunjukkan Fi'il Mu'rab tidak memiliki keadaan majrur, melainkan hanya marfu', manshub, dan majzum."
      },
      {
        ar: 'يَقُولُونَ ← لَمْ يَقُولُوا / لَنْ يَقُولُوا | تَعَلَّمْتُ | يَحْلِقُ',
        tr: 'Mereka berkata (Mu\'rab Af\'alul Khamsah) | Aku telah belajar (Mabni Sukun) | Mencukur (Mu\'rab)',
        breakdown: "Lembar Latihan Fasal 7 No. 1, 2, dan 4: membedakan Fi'il Mu'rab (يَقُولُونَ، يَحْلِقُ) dan Fi'il Mabni (قَدَّمَ، تَعَلَّمْتُ)."
      }
    ],
    vocabularies: [
      { ar: 'التَّغْيِيرُ', id: 'Perubahan harakat akhir', type: 'Isim' },
      { ar: 'الْعَامِلُ', id: 'Faktor / kata yang mengubah harakat akhir', type: 'Isim' },
      { ar: 'نُونُ النِّسْوَةِ', id: 'Nun penunjuk jamak perempuan', type: 'Isim' },
      { ar: 'نُونُ التَّوْكِيدِ', id: 'Nun penegasan / penguat makna', type: 'Isim' },
      { ar: 'حَذْفُ النُّونِ', id: 'Membuang huruf nun', type: 'Isim' },
      { ar: 'مَرْفُوعٌ', id: 'Ber-i\'rob rafa\' (dhammah / tetapnya nun)', type: 'Isim' },
      { ar: 'مَنْصُوبٌ', id: 'Ber-i\'rob nashab (fathah / buang nun)', type: 'Isim' },
      { ar: 'مَجْزُومٌ', id: 'Ber-i\'rob jazm (sukun / buang nun / buang \'illah)', type: 'Isim' },
      { ar: 'يَرْجِعُ', id: 'Sedang kembali / pulang', type: "Fi'il" },
      { ar: 'اُغْزُ', id: 'Berperanglah / seranglah! (Fi\'il Amr mu\'tal)', type: "Fi'il" }
    ]
  }
};

export const LEVEL_2_PEKAN_MAP: Record<number, WeeklyPekanData> = {
  1: {
    pekanNumber: 1,
    moduleIndex: 0,
    title: 'Pekan 1: MATERI 1: Muqaddimah (Jumlah dan Syibhul Jumlah)',
    arabicTitle: 'مُقَدِّمَةٌ (الجُمْلَةُ وَشِبْهُ الجُمْلَة)',
    kitabReference: "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bagian 2: Kaidah-Kaidah Nahwu (hlm. 55)",
    youtubeVideoId: 'HNKuOGLoeok',
    originalYoutubeVideoId: '-nK8Mp5lLKU',
    youtubeTitle: 'VIDEO 1 Jumlah & Syibhul Jumlah (Motion Grafis)',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Memahami fungsi kaidah Nahwu serta mampu membedakan secara tepat antara Jumlah Ismiyyah, Jumlah Fi'liyyah, dan Syibhul Jumlah.",
    summary:
      "Video pengantar Bagian Kedua (Kaidah-Kaidah Nahwu) dari kitab Mukhtarot halaman 55 karya Al-Ustadz Aunur Rofiq hafizhahullah ini membahas Muqaddimah tentang Jumlah dan Syibhul Jumlah sebelum memasuki rincian kaidah Nahwu. Materi diawali dengan fungsi kaidah Nahwu untuk mengetahui kedudukan kata, harakat akhir, dan i'rab serta perbedaannya dengan ilmu Shorof, dilanjutkan dengan definisi Kalam (Jumlah Mufidah), pembagian kalimat menjadi Jumlah Ismiyyah dan Jumlah Fi'liyyah, penjelasan Syibhul Jumlah (susunan zharaf + mudhaf ilaih dan jar + majrur yang mirip kalimat namun belum bermakna sempurna), serta contoh latihan identifikasi kategori susunan kata.",
    points: [
      "Fungsi kaidah Nahwu: mengetahui tugas/kedudukan kata dalam kalimat, harakat akhir, dan perubahan harakat akhir (i'rab)",
      "Perbedaan fokus ilmu Nahwu (membahas kata setelah masuk dalam kalimat) dengan ilmu Shorof (membahas kata sebelum masuk dalam kalimat)",
      "Pengertian Kalam / Jumlah Mufidah: susunan kata-kata (kalimah) yang bermakna sempurna sehingga pendengar paham ketika pembicara diam",
      "Pembagian Jumlah menjadi dua: Jumlah Ismiyyah (diawali Isim / susunan Mubtada' dan Khabar) dan Jumlah Fi'liyyah (diawali Fi'il Madhi, Mudhari', atau Amr)",
      "Konsep Syibhul Jumlah (mirip kalimat): tersusun dari Zharaf + Mudhaf Ilaih atau Jar + Majrur, bukan kalimat karena belum memberi makna sempurna",
      "Latihan identifikasi kategori susunan kata (Jumlah Ismiyyah, Jumlah Fi'liyyah, atau Syibhul Jumlah) disertai latihan harakat, terjemah, dan kamus mufrodat"
    ],
    rules: [
      "Fungsi Ilmu Nahwu & I'rab (الإِعْرَابُ): Ilmu Nahwu membahas kedudukan kata, harakat akhir, dan perubahan harakat akhir (seperti اللَّهُ – اللَّهَ – اللَّهِ) ketika kata sudah berada di dalam kalimat.",
      "Kalam / Jumlah Mufidah (الكَلَامُ / الجُمْلَةُ المُفِيدَةُ): Susunan minimal dua kata yang memiliki makna sempurna (mufid), yakni ketika pembicara diam maka pendengar memahami maksudnya.",
      "Jumlah Ismiyyah (الجُمْلَةُ الاسْمِيَّةُ): Kalimat sempurna yang tersusun dari Mubtada' dan Khabar, atau kalimat yang diawali oleh Isim.",
      "Jumlah Fi'liyyah (الجُمْلَةُ الفِعْلِيَّةُ): Kalimat sempurna yang diawali oleh Fi'il, baik Fi'il Madhi, Fi'il Mudhari', maupun Fi'il Amr.",
      "Syibhul Jumlah (شِبْهُ الجُمْلَةِ): Ungkapan yang mirip kalimat karena tersusun dari dua kata atau lebih—berupa Zharaf (keterangan tempat/waktu) + Mudhaf Ilaih atau Huruf Jar + Isim Majrur—tetapi bukan kalimat karena maknanya belum sempurna."
    ],
    examples: [
      {
        ar: 'نَحْنُ مُجَاهِدُونَ',
        tr: 'Kami adalah orang-orang yang berjihad.',
        breakdown: "Jumlah Ismiyyah — diawali Isim نَحْنُ (Mubtada') + مُجَاهِدُونَ (Khabar)."
      },
      {
        ar: 'العِلْمُ نُورٌ',
        tr: 'Ilmu itu cahaya.',
        breakdown: "Jumlah Ismiyyah — diawali Isim العِلْمُ (Mubtada') + نُورٌ (Khabar)."
      },
      {
        ar: 'مُحَمَّدٌ طَالِبٌ',
        tr: 'Muhammad adalah seorang siswa.',
        breakdown: "Jumlah Ismiyyah — diawali Isim مُحَمَّدٌ (Mubtada') + طَالِبٌ (Khabar)."
      },
      {
        ar: 'يَكْتُبُ الطَّالِبُ الدَّرْسَ',
        tr: 'Siswa itu sedang menulis pelajaran.',
        breakdown: "Jumlah Fi'liyyah — diawali Fi'il Mudhari' يَكْتُبُ."
      },
      {
        ar: 'حَضَرَ الرَّجُلُ',
        tr: 'Laki-laki itu telah hadir.',
        breakdown: "Jumlah Fi'liyyah — diawali Fi'il Madhi حَضَرَ."
      },
      {
        ar: 'اُكْتُبِ الدَّرْسَ',
        tr: 'Tulislah pelajaran!',
        breakdown: "Jumlah Fi'liyyah — diawali Fi'il Amr اُكْتُبْ."
      },
      {
        ar: 'فَوْقَ الشَّجَرَةِ',
        tr: 'Di atas pohon',
        breakdown: "Syibhul Jumlah — Zharaf tempat فَوْقَ + Mudhaf Ilaih الشَّجَرَةِ (belum kalimat sempurna)."
      },
      {
        ar: 'قَبْلَ الظُّهْرِ',
        tr: 'Sebelum waktu Zhuhur',
        breakdown: "Syibhul Jumlah — Zharaf waktu قَبْلَ + Mudhaf Ilaih الظُّهْرِ."
      },
      {
        ar: 'فِي المَنْزِلِ',
        tr: 'Di dalam rumah',
        breakdown: "Syibhul Jumlah — Huruf Jar فِي + Isim Majrur المَنْزِلِ."
      },
      {
        ar: 'عَلَى المَكْتَبِ',
        tr: 'Di atas meja',
        breakdown: "Syibhul Jumlah — Huruf Jar عَلَى + Isim Majrur المَكْتَبِ."
      },
      {
        ar: 'البِنْتُ صَغِيرَةٌ',
        tr: 'Anak perempuan itu kecil.',
        breakdown: "Contoh Latihan 1 (Jumlah Ismiyyah) — diawali Isim البِنْتُ."
      },
      {
        ar: 'مِنَ القَرْيَةِ',
        tr: 'Dari desa',
        breakdown: "Contoh Latihan 2 (Syibhul Jumlah) — Huruf Jar مِنْ + Isim Majrur القَرْيَةِ."
      },
      {
        ar: 'خَرَجَ المُدَرِّسُ مِنَ الفَصْلِ',
        tr: 'Guru itu telah keluar dari kelas.',
        breakdown: "Contoh Latihan 3 (Jumlah Fi'liyyah) — diawali Fi'il Madhi خَرَجَ."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Susunan "فَوْقَ الشَّجَرَةِ" (Di atas pohon) termasuk ke dalam kategori apa?',
        arabicPrompt: 'فَوْقَ الشَّجَرَةِ',
        options: [
          'Syibhul Jumlah (Zharaf + Mudhaf Ilaih)',
          'Jumlah Ismiyyah',
          "Jumlah Fi'liyyah",
          'Kalam Mufid sempurna'
        ],
        correctIndex: 0,
        explanation:
          'فَوْقَ adalah Zharaf (keterangan tempat) dan الشَّجَرَةِ adalah Mudhaf Ilaih. Karena belum memberikan makna sempurna saat pembicara diam, susunan ini disebut Syibhul Jumlah.'
      },
      {
        id: 2,
        question: 'Kalimat "خَرَجَ المُدَرِّسُ مِنَ الفَصْلِ" termasuk jenis jumlah apa?',
        arabicPrompt: 'خَرَجَ المُدَرِّسُ مِنَ الفَصْلِ',
        options: [
          'Jumlah Ismiyyah',
          "Jumlah Fi'liyyah",
          'Syibhul Jumlah (Jar + Majrur)',
          'Syibhul Jumlah (Zharaf + Mudhaf Ilaih)'
        ],
        correctIndex: 1,
        explanation:
          "Kalimat ini diawali oleh Fi'il Madhi خَرَجَ (telah keluar), sehingga termasuk Jumlah Fi'liyyah."
      },
      {
        id: 3,
        question: 'Apa perbedaan utama antara ilmu Nahwu dan ilmu Shorof sebagaimana dijelaskan dalam video?',
        options: [
          'Nahwu membahas kata setelah masuk dalam kalimat, sedangkan Shorof membahas kata sebelum masuk dalam kalimat',
          'Nahwu hanya membahas huruf, sedangkan Shorof hanya membahas isim',
          'Nahwu membahas arti kosakata di kamus, sedangkan Shorof membahas tanda baca',
          'Tidak ada perbedaan antara keduanya'
        ],
        correctIndex: 0,
        explanation:
          "Ilmu Nahwu mempelajari kedudukan kata, harakat akhir, dan perubahan harakat akhir (i'rab) ketika kata sudah berada di dalam kalimat, sedangkan Shorof membahas bentuk kata sebelum masuk kalimat."
      }
    ],
    vocabularies: [
      { ar: 'الجُمْلَةُ', id: 'Kalimat', type: 'Isim' },
      { ar: 'شِبْهُ الجُمْلَةِ', id: 'Mirip kalimat', type: 'Isim' },
      { ar: 'الإِعْرَابُ', id: 'Perubahan harakat akhir kata', type: 'Isim' },
      { ar: 'الظَّرْفُ', id: 'Kata keterangan tempat / waktu', type: 'Isim' },
      { ar: 'العِلْمُ', id: 'Ilmu', type: 'Isim' },
      { ar: 'نُورٌ', id: 'Cahaya', type: 'Isim' },
      { ar: 'مُجَاهِدُونَ', id: 'Orang-orang yang berjihad', type: 'Isim' },
      { ar: 'طَالِبٌ', id: 'Siswa / penuntut ilmu', type: 'Isim' },
      { ar: 'الدَّرْسُ', id: 'Pelajaran', type: 'Isim' },
      { ar: 'الرَّجُلُ', id: 'Laki-laki', type: 'Isim' },
      { ar: 'الشَّجَرَةُ', id: 'Pohon', type: 'Isim' },
      { ar: 'الظُّهْرُ', id: 'Waktu Zhuhur', type: 'Isim' },
      { ar: 'المَنْزِلُ', id: 'Rumah', type: 'Isim' },
      { ar: 'المَكْتَبُ', id: 'Meja', type: 'Isim' },
      { ar: 'البِنْتُ', id: 'Anak perempuan', type: 'Isim' },
      { ar: 'صَغِيرَةٌ', id: "Kecil (mu'annats)", type: 'Isim' },
      { ar: 'القَرْيَةُ', id: 'Desa', type: 'Isim' },
      { ar: 'المُدَرِّسُ', id: 'Guru / pengajar', type: 'Isim' },
      { ar: 'الفَصْلُ', id: 'Kelas', type: 'Isim' },
      { ar: 'يَكْتُبُ', id: 'Sedang menulis', type: "Fi'il" },
      { ar: 'اُكْتُبْ', id: 'Tulislah!', type: "Fi'il" },
      { ar: 'حَضَرَ', id: 'Telah hadir', type: "Fi'il" },
      { ar: 'خَرَجَ', id: 'Telah keluar', type: "Fi'il" },
      { ar: 'فَوْقَ', id: 'Di atas (keterangan tempat)', type: 'Zharaf' },
      { ar: 'قَبْلَ', id: 'Sebelum (keterangan waktu)', type: 'Zharaf' },
      { ar: 'فِي', id: 'Di dalam', type: 'Huruf' },
      { ar: 'عَلَى', id: 'Di atas', type: 'Huruf' },
      { ar: 'مِنْ', id: 'Dari', type: 'Huruf' }
    ]
  },
  2: {
    pekanNumber: 2,
    moduleIndex: 1,
    title: 'Pekan 2: MATERI 2: Identifikasi Tarkib',
    arabicTitle: 'تَحْدِيدُ التَّرْكِيب',
    kitabReference: "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bagian 2: Kaidah-Kaidah Nahwu (hlm. 55)",
    youtubeVideoId: 'MOtY5QZOmFU',
    youtubeTitle: 'Video ke 2 Identifikasi Tarkib',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Mampu mengidentifikasi dan membedakan Tarkib Idhafah (Mudhaf–Mudhaf Ilaih), Syibhul Jumlah (Zharaf/Jar–Majrur), serta Tarkib Na'at Man'ut beserta kaidah dan kesesuaiannya.",
    summary:
      "Video lanjutan dari halaman 55 kitab Mukhtarot Qawa'id al-Lughah al-'Arabiyyah ini membahas Identifikasi Tarkib (susunan kata), berawal dari penjelasan ungkapan penulis tentang Zharaf dan Mudhaf Ilaih pada bab Syibhul Jumlah. Pembahasan menguraikan konsep Tarkib Idhafah (Mudhaf dan Mudhaf Ilaih), syarat Mudhaf serta hukum Mudhaf Ilaih (baik dari Isim zhahir maupun Dhamir), perbedaan antara susunan Idhafah biasa dengan Idhafah yang tergolong Syibhul Jumlah (ketika Mudhaf-nya berupa Zharaf), dua penyebab Isim menjadi majrur, hingga cara membedakan susunan Idhafah dengan Tarkib Na'at Man'ut beserta empat kesesuaiannya sebelum memasuki latihan di buku Tadribat.",
    points: [
      "Pengertian Tarkib Idhafah: penggabungan dua Isim yang terdiri atas Mudhaf (Isim pertama) dan Mudhaf Ilaih (Isim kedua) yang di antaranya bermakna kepemilikan",
      "Ketentuan Idhafah: Mudhaf harus nakirah (tanpa alif lam) dan tidak boleh bertanwin, sedangkan Mudhaf Ilaih wajib berstatus majrur",
      "Pembedaan Idhafah biasa (seperti كِتَابُ خَالِدٍ) dengan Syibhul Jumlah (seperti فَوْقَ الشَّجَرَةِ dan قَبْلَ الظُّهْرِ) yang Mudhaf-nya berupa Zharaf (keterangan tempat/waktu)",
      "Dua penyebab suatu Isim berstatus majrur: didahului Huruf Jar (فِي المَنْزِلِ) atau berkedudukan sebagai Mudhaf Ilaih (فَوْقَ الشَّجَرَةِ)",
      "Idhafah dengan Mudhaf Ilaih berupa Dhamir (seperti طَالِبُكَ): Dhamir tetap mabni namun menempati posisi majrur",
      "Pengertian Tarkib Na'at Man'ut dan cara membedakannya dengan Idhafah melalui kata kedua yang berupa kata sifat (bermakna \"yang ...\")",
      "Empat kesesuaian dalam Tarkib Na'at Man'ut: sama dalam jenis (mudzakkar/mu'annats), ma'rifah/nakirah, i'rab (marfu'/manshub/majrur), dan bilangan (mufrad/mutsanna/jamak)"
    ],
    rules: [
      "Tarkib Idhafah (الإِضَافَةُ): Penggabungan dua Isim di mana Isim pertama disebut Mudhaf (wajib tanpa ال dan tanpa tanwin) dan Isim kedua disebut Mudhaf Ilaih (wajib majrur).",
      "Idhafah vs Syibhul Jumlah: Tidak setiap susunan Mudhaf–Mudhaf Ilaih adalah Syibhul Jumlah; ia disebut Syibhul Jumlah hanya jika Mudhaf-nya berupa Zharaf (keterangan tempat/waktu, yang pada asalnya manshub).",
      "Dua Penyebab Isim Majrur: Suatu Isim menjadi majrur karena salah satu dari dua sebab, yaitu didahului Huruf Jar atau berkedudukan sebagai Mudhaf Ilaih.",
      "Mudhaf Ilaih Berupa Dhamir: Jika Mudhaf Ilaih berupa Dhamir (kata ganti) seperti pada طَالِبُكَ, bentuknya tetap mabni (tidak diubah menjadi kasrah) tetapi menempati posisi majrur.",
      "Tarkib Na'at Man'ut (النَّعْتُ وَالمَنْعُوتُ): Susunan dua Isim di mana kata kedua adalah kata sifat (dapat diawali kata \"yang ...\") yang wajib selaras dengan Man'ut-nya dalam 4 hal: jenis, ma'rifah/nakirah, i'rab, dan bilangan."
    ],
    examples: [
      {
        ar: 'كِتَابُ خَالِدٍ',
        tr: 'Buku milik Khalid',
        breakdown: "Tarkib Idhafah (bukan Syibhul Jumlah) — gabungan الكِتَابُ + خَالِدٌ; كِتَابُ Mudhaf (tanpa ال dan tanpa tanwin), خَالِدٍ Mudhaf Ilaih majrur dengan kasrah. Bukan Syibhul Jumlah karena كِتَابُ bukan Zharaf."
      },
      {
        ar: 'فَوْقَ الشَّجَرَةِ',
        tr: 'Di atas pohon',
        breakdown: "Idhafah sekaligus Syibhul Jumlah — فَوْقَ adalah Mudhaf berupa Zharaf tempat (manshub, tanpa ال dan tanwin) + الشَّجَرَةِ Mudhaf Ilaih majrur dengan kasrah."
      },
      {
        ar: 'قَبْلَ الظُّهْرِ',
        tr: 'Sebelum waktu Zhuhur',
        breakdown: "Idhafah sekaligus Syibhul Jumlah — قَبْلَ adalah Mudhaf berupa Zharaf waktu (manshub) + الظُّهْرِ Mudhaf Ilaih majrur dengan kasrah."
      },
      {
        ar: 'فِي المَنْزِلِ',
        tr: 'Di dalam rumah',
        breakdown: "Syibhul Jumlah (Jar + Majrur) — المَنْزِلِ majrur karena didahului Huruf Jar فِي (berbeda penyebabnya dengan Mudhaf Ilaih)."
      },
      {
        ar: 'عَلَى المَكْتَبِ',
        tr: 'Di atas meja',
        breakdown: "Syibhul Jumlah (Jar + Majrur) — المَكْتَبِ majrur karena didahului Huruf Jar عَلَى."
      },
      {
        ar: 'طَالِبُكَ',
        tr: 'Muridmu',
        breakdown: "Tarkib Idhafah dengan Dhamir — gabungan طَالِبٌ + أَنْتَ; طَالِبُ Mudhaf (tanpa tanwin) + كَ Mudhaf Ilaih berupa Dhamir mabni yang menempati posisi majrur (tidak dibaca thalibuki)."
      },
      {
        ar: 'رَجُلٌ طَوِيلٌ',
        tr: 'Seorang lelaki yang tinggi',
        breakdown: "Tarkib Na'at Man'ut — bukan Idhafah (bukan رَجُلُ طَوِيلٍ) karena طَوِيلٌ adalah kata sifat; keduanya sama-sama nakirah, mudzakkar, mufrad, dan marfu'."
      },
      {
        ar: 'رَجُلٍ طَوِيلٍ',
        tr: 'Seorang lelaki yang tinggi (majrur)',
        breakdown: "Tarkib Na'at Man'ut — kesesuaian i'rab ketika Man'ut majrur dengan kasratain, maka Na'at juga majrur dengan kasratain."
      },
      {
        ar: 'الرَّجُلُ الطَّوِيلُ',
        tr: 'Lelaki yang tinggi itu',
        breakdown: "Tarkib Na'at Man'ut — kesesuaian ma'rifah (keduanya memakai ال), mudzakkar, mufrad, dan marfu'."
      },
      {
        ar: 'رَجُلٌ جَمِيلٌ',
        tr: 'Seorang lelaki yang tampan',
        breakdown: "Tarkib Na'at Man'ut — رَجُلٌ sebagai Man'ut + جَمِيلٌ sebagai Na'at (kata sifat)."
      },
      {
        ar: 'امْرَأَةٌ طَوِيلَةٌ',
        tr: 'Seorang perempuan yang tinggi',
        breakdown: "Tarkib Na'at Man'ut — kesesuaian jenis (sama-sama mu'annats), nakirah, mufrad, dan marfu'."
      },
      {
        ar: 'رَجُلَانِ طَوِيلَانِ',
        tr: 'Dua orang lelaki yang tinggi',
        breakdown: "Tarkib Na'at Man'ut — kesesuaian bilangan (sama-sama mutsanna), mudzakkar, nakirah, dan marfu'."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Mengapa susunan "كِتَابُ خَالِدٍ" termasuk Tarkib Idhafah tetapi BUKAN Syibhul Jumlah?',
        arabicPrompt: 'كِتَابُ خَالِدٍ',
        options: [
          'Karena Mudhaf-nya (كِتَابُ) bukan berupa Zharaf (keterangan tempat/waktu)',
          'Karena خَالِدٍ tidak majrur dengan kasrah',
          'Karena كِتَابُ menggunakan alif lam',
          'Karena susunan tersebut adalah Tarkib Na\'at Man\'ut'
        ],
        correctIndex: 0,
        explanation:
          'Susunan Mudhaf–Mudhaf Ilaih hanya disebut Syibhul Jumlah apabila Mudhaf-nya berupa Zharaf (keterangan tempat atau waktu) seperti فَوْقَ الشَّجَرَةِ dan قَبْلَ الظُّهْرِ.'
      },
      {
        id: 2,
        question: 'Manakah dua penyebab utama suatu Isim berstatus majrur sebagaimana dijelaskan dalam video?',
        options: [
          'Didahului Huruf Jar atau berkedudukan sebagai Mudhaf Ilaih',
          'Berada di awal kalimat atau menjadi Mudhaf',
          'Berupa Fi\'il Madhi atau Fi\'il Amr',
          'Bertanwin atau memakai alif lam'
        ],
        correctIndex: 0,
        explanation:
          'Suatu Isim menjadi majrur karena salah satu dari dua sebab: didahului Huruf Jar (seperti فِي المَنْزِلِ) atau berkedudukan sebagai Mudhaf Ilaih (seperti فَوْقَ الشَّجَرَةِ).'
      },
      {
        id: 3,
        question: 'Susunan "رَجُلٌ طَوِيلٌ" (seorang lelaki yang tinggi) termasuk tarkib apa dan mengapa?',
        arabicPrompt: 'رَجُلٌ طَوِيلٌ',
        options: [
          "Tarkib Na'at Man'ut, karena kata keduanya (طَوِيلٌ) berupa kata sifat dan selaras dengan Man'ut-nya",
          'Tarkib Idhafah, karena tersusun dari dua Isim yang sama-sama bertanwin',
          'Syibhul Jumlah, karena menunjukkan keterangan tempat',
          'Jumlah Fi\'liyyah, karena diawali kata kerja'
        ],
        correctIndex: 0,
        explanation:
          "Kata kedua طَوِيلٌ adalah kata sifat (dapat diberi kata 'yang': yang tinggi), sehingga susunan ini merupakan Na'at Man'ut yang selaras dalam jenis, ma'rifah/nakirah, i'rab, dan bilangan."
      }
    ],
    vocabularies: [
      { ar: 'التَّرْكِيبُ', id: 'Susunan kata / tarkib', type: 'Isim' },
      { ar: 'الإِضَافَةُ', id: 'Penyandaran / gabungan dua isim', type: 'Isim' },
      { ar: 'المُضَافُ', id: 'Kata pertama yang disandarkan', type: 'Isim' },
      { ar: 'المُضَافُ إِلَيْهِ', id: 'Kata kedua tempat menyandarkan (majrur)', type: 'Isim' },
      { ar: 'النَّعْتُ', id: 'Kata sifat', type: 'Isim' },
      { ar: 'المَنْعُوتُ', id: 'Kata yang disifati', type: 'Isim' },
      { ar: 'مَعْرِفَةٌ', id: 'Isim tertentu / definitif', type: 'Isim' },
      { ar: 'نَكِرَةٌ', id: 'Isim umum / tidak tertentu', type: 'Isim' },
      { ar: 'مَجْرُورٌ', id: "Berstatus i'rab jar", type: 'Isim' },
      { ar: 'مَبْنِيٌّ', id: 'Tetap harakat akhirnya', type: 'Isim' },
      { ar: 'كِتَابٌ', id: 'Buku / kitab', type: 'Isim' },
      { ar: 'خَالِدٌ', id: 'Khalid (nama orang)', type: 'Isim' },
      { ar: 'طَالِبٌ', id: 'Murid / siswa', type: 'Isim' },
      { ar: 'أَنْتَ / ـكَ', id: 'Kamu (laki-laki) / -mu', type: 'Dhamir' },
      { ar: 'رَجُلٌ', id: 'Laki-laki (tunggal)', type: 'Isim' },
      { ar: 'رَجُلَانِ', id: 'Dua orang laki-laki', type: 'Isim' },
      { ar: 'امْرَأَةٌ', id: 'Perempuan', type: 'Isim' },
      { ar: 'طَوِيلٌ / طَوِيلَةٌ', id: 'Tinggi / panjang', type: 'Isim Sifat' },
      { ar: 'جَمِيلٌ', id: 'Tampan / indah', type: 'Isim Sifat' },
      { ar: 'فَوْقَ', id: 'Di atas (keterangan tempat)', type: 'Zharaf' },
      { ar: 'قَبْلَ', id: 'Sebelum (keterangan waktu)', type: 'Zharaf' },
      { ar: 'الشَّجَرَةُ', id: 'Pohon', type: 'Isim' },
      { ar: 'الظُّهْرُ', id: 'Waktu Zhuhur', type: 'Isim' },
      { ar: 'المَنْزِلُ', id: 'Rumah', type: 'Isim' },
      { ar: 'المَكْتَبُ', id: 'Meja', type: 'Isim' }
    ]
  },
  3: {
    pekanNumber: 3,
    moduleIndex: 2,
    title: "Pekan 3: MATERI 3: I'rab",
    arabicTitle: 'الإِعْرَاب',
    kitabReference: "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 1: Al-I'rab (hlm. 56)",
    youtubeVideoId: 'FT8Jk5HxjJY',
    youtubeTitle: 'VIDEO KE 3 I RAB',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Memahami pengertian I'rab dan 'Amil, pembagian 3 I'rab pada Isim dan 3 I'rab pada Fi'il beserta tanda asalnya, serta mampu menentukan kelas kata dan status I'rab suatu kata dalam kalimat.",
    summary:
      "Video Bab 1 (Al-I'rab) dari kitab Mukhtarot halaman 56 ini menjelaskan hakikat I'rab sebagai perubahan harakat akhir kata akibat pengaruh atau kemasukan 'Amil (faktor penyebab perubahan yang dapat berupa Isim, Fi'il, maupun Huruf). Pembahasan menegaskan bahwa I'rab hanya terjadi pada Isim dan Fi'il (tidak ada pada Huruf), memetakan tiga jenis I'rab pada Isim (Rafa'/Marfu', Nashab/Manshub, Jar/Majrur) serta tiga jenis I'rab pada Fi'il (Rafa'/Marfu', Nashab/Manshub, Jazm/Majzum) beserta tanda asalnya, lalu ditutup dengan contoh latihan analisis kelas kata dan status I'rab dari buku Tadribat halaman 13.",
    points: [
      "Pengertian I'rab (الإِعْرَابُ): perubahan harakat akhir kata karena pengaruh atau kemasukan 'Amil (seperti مُحَمَّدٌ – مُحَمَّدًا – مُحَمَّدٍ)",
      "Pengertian 'Amil (العَامِلُ): faktor penyebab berubahnya harakat akhir kata setelahnya, yang dapat berupa Isim, Fi'il (جَاءَ، رَأَيْتُ), maupun Huruf (Huruf Jar بِـ)",
      "Ruang lingkup I'rab: hanya terjadi pada Isim dan Fi'il saja, tidak ada I'rab pada Huruf",
      "Tiga jenis I'rab pada Isim beserta tanda asalnya: Rafa'/Marfu' (dhammah), Nashab/Manshub (fathah), dan Jar/Majrur (kasrah)",
      "Tiga jenis I'rab pada Fi'il beserta tanda asalnya: Rafa'/Marfu' (dhammah), Nashab/Manshub (fathah), dan Jazm/Majzum (sukun)",
      "Kekhususan I'rab: Jar khusus untuk Isim (tidak ada di Fi'il), sedangkan Jazm khusus untuk Fi'il (tidak ada di Isim)",
      "Latihan analisis dua langkah (buku Tadribat hlm. 13): terjemahkan kalimat, identifikasi kelas kata (Isim atau Fi'il), lalu tentukan status I'rab-nya"
    ],
    rules: [
      "Definisi I'rab & 'Amil: I'rab adalah perubahan harakat akhir suatu kata akibat pengaruh 'Amil (Isim, Fi'il, atau Huruf) yang mendahuluinya.",
      "Ruang Lingkup I'rab: I'rab hanya berlaku pada Isim dan Fi'il; Huruf tidak mengalami I'rab.",
      "Pembagian I'rab Isim (3 Jenis): Rafa'/Marfu' (tanda asal dhammah), Nashab/Manshub (tanda asal fathah), dan Jar/Majrur (tanda asal kasrah).",
      "Pembagian I'rab Fi'il (3 Jenis): Rafa'/Marfu' (tanda asal dhammah), Nashab/Manshub (tanda asal fathah), dan Jazm/Majzum (tanda asal sukun).",
      "Kekhususan Jar & Jazm: I'rab Jar khusus untuk Isim (tidak ada pada Fi'il), sedangkan I'rab Jazm khusus untuk Fi'il (tidak ada pada Isim)."
    ],
    examples: [
      {
        ar: 'جَاءَ مُحَمَّدٌ',
        tr: 'Muhammad telah datang.',
        breakdown: "I'rab Isim Rafa' (Marfu') — مُحَمَّدٌ berharakat dhammatain karena pengaruh 'Amil Fi'il جَاءَ."
      },
      {
        ar: 'رَأَيْتُ مُحَمَّدًا',
        tr: 'Aku melihat Muhammad.',
        breakdown: "I'rab Isim Nashab (Manshub) — مُحَمَّدًا berharakat fathatain karena pengaruh 'Amil Fi'il رَأَيْتُ."
      },
      {
        ar: 'بِمُحَمَّدٍ',
        tr: 'Dengan Muhammad',
        breakdown: "I'rab Isim Jar (Majrur) — مُحَمَّدٍ berharakat kasratain karena pengaruh 'Amil Huruf Jar بِـ."
      },
      {
        ar: 'اللَّهُ — إِنَّ اللَّهَ — بِسْمِ اللَّهِ',
        tr: 'Allah — Sesungguhnya Allah — Dengan nama Allah',
        breakdown: "Perbandingan tiga I'rab pada lafzhul jalalah: اللَّهُ (Marfu'), إِنَّ اللَّهَ (Manshub), dan بِسْمِ اللَّهِ (Majrur/Jar)."
      },
      {
        ar: 'يَجْلِسُ',
        tr: 'Ia sedang duduk.',
        breakdown: "I'rab Fi'il Rafa' (Marfu') — tanda asalnya dhammah pada akhir Fi'il Mudhari'."
      },
      {
        ar: 'لَنْ يَجْلِسَ',
        tr: 'Ia tidak akan duduk.',
        breakdown: "I'rab Fi'il Nashab (Manshub) — tanda asalnya fathah karena pengaruh 'Amil لَنْ."
      },
      {
        ar: 'لَمْ يَجْلِسْ',
        tr: 'Ia tidak / belum duduk.',
        breakdown: "I'rab Fi'il Jazm (Majzum) — tanda asalnya sukun karena pengaruh 'Amil لَمْ."
      },
      {
        ar: 'كَتَبَ المُدَرِّسُ الدَّرْسَ',
        tr: 'Pak guru telah menuliskan pelajaran.',
        breakdown: "Contoh Latihan 1: kata الدَّرْسَ berkelas kata Isim (berciri ال) dengan status I'rab Manshub (fathah)."
      },
      {
        ar: 'يَكْتُبُ المُدَرِّسُ الدَّرْسَ',
        tr: 'Pak guru sedang menuliskan pelajaran.',
        breakdown: "Contoh Latihan 2: kata يَكْتُبُ berkelas kata Fi'il dengan status I'rab Marfu' (dhammah)."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: "Jenis I'rab manakah yang khusus hanya ada pada Isim dan tidak terdapat pada Fi'il?",
        options: [
          'Jar (Majrur)',
          "Rafa' (Marfu')",
          'Nashab (Manshub)',
          'Jazm (Majzum)'
        ],
        correctIndex: 0,
        explanation:
          "I'rab Jar hanya terjadi pada Isim, sedangkan I'rab Jazm hanya terjadi pada Fi'il. Adapun Rafa' dan Nashab terdapat pada keduanya."
      },
      {
        id: 2,
        question: "Pada kalimat \"لَمْ يَجْلِسْ\", apa status I'rab Fi'il يَجْلِسْ dan tanda asalnya?",
        arabicPrompt: 'لَمْ يَجْلِسْ',
        options: [
          'Jazm (Majzum) dengan tanda asal sukun',
          "Rafa' (Marfu') dengan tanda asal dhammah",
          'Nashab (Manshub) dengan tanda asal fathah',
          'Jar (Majrur) dengan tanda asal kasrah'
        ],
        correctIndex: 0,
        explanation:
          "Karena kemasukan 'Amil لَمْ, Fi'il Mudhari' يَجْلِسْ ber-i'rab Jazm (Majzum) dengan tanda asal sukun."
      },
      {
        id: 3,
        question: "Pada kalimat \"كَتَبَ المُدَرِّسُ الدَّرْسَ\", apa kelas kata dan I'rab dari kata الدَّرْسَ?",
        arabicPrompt: 'كَتَبَ المُدَرِّسُ الدَّرْسَ',
        options: [
          'Isim — Manshub',
          "Fi'il — Marfu'",
          'Isim — Majrur',
          "Fi'il — Majzum"
        ],
        correctIndex: 0,
        explanation:
          "الدَّرْسَ adalah Isim (memiliki ciri alif lam ال) dan ber-i'rab Manshub dengan tanda fathah."
      }
    ],
    vocabularies: [
      { ar: 'الإِعْرَابُ', id: 'Perubahan harakat akhir kata', type: 'Isim' },
      { ar: 'العَامِلُ', id: 'Faktor penyebab perubahan harakat akhir', type: 'Isim' },
      { ar: 'الرَّفْعُ / مَرْفُوعٌ', id: "I'rab Rafa' (tanda asal dhammah)", type: 'Isim' },
      { ar: 'النَّصْبُ / مَنْصُوبٌ', id: "I'rab Nashab (tanda asal fathah)", type: 'Isim' },
      { ar: 'الجَرُّ / مَجْرُورٌ', id: "I'rab Jar khusus Isim (tanda asal kasrah)", type: 'Isim' },
      { ar: 'الجَزْمُ / مَجْزُومٌ', id: "I'rab Jazm khusus Fi'il (tanda asal sukun)", type: 'Isim' },
      { ar: 'جَاءَ', id: 'Telah datang', type: "Fi'il" },
      { ar: 'رَأَيْتُ', id: 'Aku telah melihat', type: "Fi'il" },
      { ar: 'يَجْلِسُ', id: 'Sedang duduk', type: "Fi'il" },
      { ar: 'لَنْ', id: "Tidak akan ('Amil Nashab)", type: 'Huruf' },
      { ar: 'لَمْ', id: "Tidak / belum ('Amil Jazm)", type: 'Huruf' },
      { ar: 'بِـ', id: "Dengan ('Amil Huruf Jar)", type: 'Huruf' },
      { ar: 'كَتَبَ', id: 'Telah menulis', type: "Fi'il" },
      { ar: 'يَكْتُبُ', id: 'Sedang menulis', type: "Fi'il" },
      { ar: 'المُدَرِّسُ', id: 'Pak guru / pengajar', type: 'Isim' },
      { ar: 'الدَّرْسُ', id: 'Pelajaran', type: 'Isim' }
    ]
  },
  4: {
    pekanNumber: 4,
    moduleIndex: 3,
    title: "Pekan 4: MATERI 4: I'rab dalam Isim",
    arabicTitle: 'الإِعْرَابُ فِي الاسْم',
    kitabReference: "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 1: Alamat I'rab Isim (hlm. 58–59)",
    youtubeVideoId: 'PVO4WBic5NI',
    youtubeTitle: 'Video ke 4 Alamat Irab Isim',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Menguasai tanda-tanda I'rab (Rafa', Nashab, dan Jar) pada 9 kategori Isim serta mampu menjelaskan tanda I'rab beserta alasannya sesuai jenis Isim.",
    summary:
      "Video Bab 2 Pasal 1 (Al-I'rab fil Ismi — 'Alamat I'rabil Ism) dari kitab Mukhtarot halaman 58–59 ini menguraikan tanda-tanda I'rab (Rafa', Nashab, dan Jar) pada 9 kategori Isim ('sembilan bahan pokok'): Isim Mufrad, Mutsanna, Jamak Mudzakkar Salim, Jamak Mu'annats Salim, Jamak Taksir, Al-Asma'ul Khamsah, Isim Maqshur, Isim Manqush, dan Al-Ismul Ladzi La Yansharif (Isim yang tidak boleh ditanwin). Pembahasan menyoroti perubahan tanda I'rab baik dengan harakat (zhahir maupun muqaddarah) maupun dengan huruf (Alif, Wawu, Ya'), menekankan keunikan tanda Nashab Jamak Mu'annats Salim (kasrah), Nashab Isim Manqush (fathah zhahir), dan Jar Isim Ghairu Munsharif (fathah), serta ditutup dengan contoh analisis tanda I'rab dan alasannya dari buku Tadribat.",
    points: [
      "Perbedaan istilah I'rab (Rafa'/Nashab/Jar) dengan 'Alamatul I'rab (tanda-tanda I'rab yang berbeda sesuai kategori Isim)",
      "Pengenalan 9 kategori Isim ('sembilan bahan pokok'): Mufrad, Mutsanna, Jamak Mudzakkar Salim, Jamak Mu'annats Salim, Jamak Taksir, Al-Asma'ul Khamsah, Maqshur, Manqush, dan Al-Ismul Ladzi La Yansharif",
      "Tanda I'rab dengan harakat sempurna (dhammah–fathah–kasrah): Isim Mufrad (وَلَدٌ) dan Jamak Taksir (أَوْلَادٌ)",
      "Tanda I'rab dengan huruf: Mutsanna (Alif saat rafa', Ya' saat nashab/jar), Jamak Mudzakkar Salim (Wawu saat rafa', Ya' saat nashab/jar), dan Al-Asma'ul Khamsah (Wawu–Alif–Ya': أَبُوكَ – أَبَاكَ – أَبِيكَ)",
      "Tanda I'rab unik yang perlu ditandai: Jamak Mu'annats Salim (nashab dengan kasrah: مُسْلِمَاتٍ / السَّمَاوَاتِ) dan Al-Ismul Ladzi La Yansharif (jar dengan fathah: عَنْ عَائِشَةَ)",
      "Tanda I'rab Muqaddarah (diperkirakan/tidak tampak): Isim Maqshur (مُوسَى: semua muqaddarah) dan Isim Manqush (القَاضِي: rafa' & jar muqaddarah, namun nashab tampak dengan fathah: القَاضِيَ)",
      "Latihan analisis 3 unsur (buku Tadribat): tentukan status I'rab (marfu'/manshub/majrur), tanda I'rab-nya, dan alasan berdasarkan kategori Isim-nya"
    ],
    rules: [
      "Isim Mufrad & Jamak Taksir: Tanda Rafa' dengan dhammah, Nashab dengan fathah, dan Jar dengan kasrah (وَلَدٌ – وَلَدًا – وَلَدٍ; أَوْلَادٌ – أَوْلَادًا – أَوْلَادٍ).",
      "Isim Mutsanna: Tanda Rafa' dengan Alif (وَلَدَانِ), sedangkan Nashab dan Jar dengan Ya' (وَلَدَيْنِ).",
      "Jamak Mudzakkar Salim: Tanda Rafa' dengan Wawu (مُسْلِمُونَ), sedangkan Nashab dan Jar dengan Ya' (مُسْلِمِينَ).",
      "Jamak Mu'annats Salim: Tanda Rafa' dengan dhammah (مُسْلِمَاتٌ), sedangkan Nashab dan Jar keduanya dengan kasrah (مُسْلِمَاتٍ).",
      "Al-Asma'ul Khamsah (أَبُو، أَخُو، حَمُو، فُو، ذُو): Tanda Rafa' dengan Wawu (أَبُوكَ), Nashab dengan Alif (أَبَاكَ), dan Jar dengan Ya' (أَبِيكَ).",
      "Isim Maqshur (berakhiran alif lazimah seperti مُوسَى): Tanda Rafa' dhammah muqaddarah, Nashab fathah muqaddarah, dan Jar kasrah muqaddarah.",
      "Isim Manqush (berakhiran ya' lazimah seperti القَاضِي): Tanda Rafa' dhammah muqaddarah dan Jar kasrah muqaddarah, tetapi Nashab tampak dengan fathah zhahirah (القَاضِيَ).",
      "Al-Ismul Ladzi La Yansharif (tidak boleh ditanwin seperti عَائِشَةُ): Tanda Rafa' dhammah, Nashab fathah, dan Jar dengan fathah (عَنْ عَائِشَةَ)."
    ],
    examples: [
      {
        ar: 'وَلَدٌ — وَلَدًا — وَلَدٍ',
        tr: "Seorang anak laki-laki (Rafa' – Nashab – Jar)",
        breakdown: "Isim Mufrad — tanda I'rab berturut-turut: dhammah (marfu'), fathah (manshub), kasrah (majrur)."
      },
      {
        ar: 'وَلَدَانِ — وَلَدَيْنِ — وَلَدَيْنِ',
        tr: "Dua anak laki-laki (Rafa' – Nashab – Jar)",
        breakdown: "Isim Mutsanna — tanda Rafa' dengan Alif, sedangkan tanda Nashab dan Jar dengan Ya'."
      },
      {
        ar: 'مُسْلِمُونَ — مُسْلِمِينَ — مُسْلِمِينَ',
        tr: "Kaum muslimin laki-laki (Rafa' – Nashab – Jar)",
        breakdown: "Jamak Mudzakkar Salim — tanda Rafa' dengan Wawu, sedangkan tanda Nashab dan Jar dengan Ya'."
      },
      {
        ar: 'مُسْلِمَاتٌ — مُسْلِمَاتٍ — مُسْلِمَاتٍ',
        tr: "Kaum muslimat perempuan (Rafa' – Nashab – Jar)",
        breakdown: "Jamak Mu'annats Salim — tanda Rafa' dengan dhammah, sedangkan Nashab (unik) dan Jar dengan kasrah."
      },
      {
        ar: 'أَوْلَادٌ — أَوْلَادًا — أَوْلَادٍ',
        tr: "Anak-anak laki-laki (Rafa' – Nashab – Jar)",
        breakdown: "Jamak Taksir — tanda I'rab sama seperti Isim Mufrad: dhammah, fathah, dan kasrah."
      },
      {
        ar: 'أَبُوكَ — أَبَاكَ — أَبِيكَ',
        tr: "Ayahmu (Rafa' – Nashab – Jar)",
        breakdown: "Al-Asma'ul Khamsah — perubahan huruf dari Wawu (marfu'), Alif (manshub), menjadi Ya' (majrur)."
      },
      {
        ar: 'مُوسَى — مُوسَى — مُوسَى',
        tr: "Nabi Musa (Rafa' – Nashab – Jar)",
        breakdown: "Isim Maqshur — ketiga tanda I'rabnya muqaddarah (dhammah, fathah, dan kasrah muqaddarah) karena berakhir dengan Alif."
      },
      {
        ar: 'القَاضِي — القَاضِيَ — القَاضِي',
        tr: "Hakim itu (Rafa' – Nashab – Jar)",
        breakdown: "Isim Manqush — Rafa' dhammah muqaddarah, Jar kasrah muqaddarah, tetapi Nashab tampak dengan fathah (القَاضِيَ)."
      },
      {
        ar: 'عَائِشَةُ — عَائِشَةَ — عَنْ عَائِشَةَ',
        tr: "Aisyah / Dari Aisyah (Rafa' – Nashab – Jar)",
        breakdown: "Al-Ismul Ladzi La Yansharif — tanpa tanwin; Rafa' dengan dhammah, Nashab dengan fathah, dan Jar dengan fathah (عَنْ عَائِشَةَ)."
      },
      {
        ar: 'جَاءَ المُدَرِّسُ',
        tr: 'Pak guru telah datang.',
        breakdown: "Contoh Latihan 1: المُدَرِّسُ ber-i'rab Marfu', tanda dhammah, karena Isim Mufrad."
      },
      {
        ar: 'سَأَلْتُ المُدَرِّسَ',
        tr: 'Aku bertanya kepada pak guru.',
        breakdown: "Contoh Latihan 2: المُدَرِّسَ ber-i'rab Manshub (objek), tanda fathah, karena Isim Mufrad."
      },
      {
        ar: 'خَلَقَ اللَّهُ السَّمَاوَاتِ',
        tr: 'Allah telah menciptakan langit-langit.',
        breakdown: "Contoh Latihan 3: السَّمَاوَاتِ ber-i'rab Manshub (objek), tanda kasrah, karena Jamak Mu'annats Salim."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: "Pada kalimat \"خَلَقَ اللَّهُ السَّمَاوَاتِ\", mengapa kata السَّمَاوَاتِ berharakat kasrah padahal berposisi objek (Manshub)?",
        arabicPrompt: 'خَلَقَ اللَّهُ السَّمَاوَاتِ',
        options: [
          "Karena السَّمَاوَاتِ adalah Jamak Mu'annats Salim yang tanda Nashab-nya kasrah",
          'Karena didahului Huruf Jar',
          'Karena termasuk Isim Mufrad',
          'Karena termasuk Al-Asma\'ul Khamsah'
        ],
        correctIndex: 0,
        explanation:
          "Jamak Mu'annats Salim memiliki keunikan tanda Nashab berupa kasrah (bukan fathah), seperti مُسْلِمَاتٍ dan السَّمَاوَاتِ."
      },
      {
        id: 2,
        question: "Apa tanda I'rab Rafa', Nashab, dan Jar pada Al-Asma'ul Khamsah (أَبُوكَ – أَبَاكَ – أَبِيكَ) secara berurutan?",
        arabicPrompt: 'أَبُوكَ — أَبَاكَ — أَبِيكَ',
        options: [
          "Wawu — Alif — Ya'",
          "Alif — Ya' — Ya'",
          'Dhammah — Fathah — Kasrah',
          'Dhammah — Kasrah — Kasrah'
        ],
        correctIndex: 0,
        explanation:
          "Al-Asma'ul Khamsah ber-i'rab dengan huruf: Rafa' dengan Wawu (أَبُوكَ), Nashab dengan Alif (أَبَاكَ), dan Jar dengan Ya' (أَبِيكَ)."
      },
      {
        id: 3,
        question: "Pada Isim Manqush seperti \"القَاضِي\", manakah tanda I'rab yang tampak jelas (tidak muqaddarah)?",
        arabicPrompt: 'القَاضِيَ',
        options: [
          'Nashab dengan fathah zhahirah (القَاضِيَ)',
          "Rafa' dengan dhammah zhahirah",
          'Jar dengan kasrah zhahirah',
          'Semua tandanya tampak jelas'
        ],
        correctIndex: 0,
        explanation:
          "Pada Isim Manqush, Rafa' (dhammah) dan Jar (kasrah) bersifat muqaddarah, sedangkan Nashab tampak jelas dengan fathah (القَاضِيَ)."
      }
    ],
    vocabularies: [
      { ar: 'عَلَامَاتُ الإِعْرَابِ', id: "Tanda-tanda I'rab", type: 'Isim' },
      { ar: 'مُقَدَّرَةٌ', id: 'Diperkirakan / tidak tampak secara lisan', type: 'Isim Sifat' },
      { ar: 'الأَسْمَاءُ الخَمْسَةُ', id: 'Isim yang lima (أَبُو، أَخُو، حَمُو، فُو، ذُو)', type: 'Isim' },
      { ar: 'الاِسْمُ المَقْصُورُ', id: 'Isim berakhiran alif lazimah', type: 'Isim' },
      { ar: 'الاِسْمُ المَنْقُوصُ', id: "Isim berakhiran ya' lazimah", type: 'Isim' },
      { ar: 'وَلَدٌ / أَوْلَادٌ', id: 'Anak laki-laki / anak-anak', type: 'Isim' },
      { ar: 'مُسْلِمُونَ', id: 'Kaum muslimin (laki-laki)', type: 'Isim' },
      { ar: 'مُسْلِمَاتٌ', id: 'Kaum muslimat (perempuan)', type: 'Isim' },
      { ar: 'أَبُوكَ', id: 'Ayahmu', type: 'Isim' },
      { ar: 'أَخُوكَ', id: 'Saudaramu', type: 'Isim' },
      { ar: 'القَاضِي', id: 'Hakim', type: 'Isim' },
      { ar: 'الهَادِي', id: 'Pemberi petunjuk', type: 'Isim' },
      { ar: 'الدُّنْيَا', id: 'Dunia (contoh Isim Maqshur)', type: 'Isim' },
      { ar: 'سَأَلْتُ', id: 'Aku telah bertanya', type: "Fi'il" },
      { ar: 'خَلَقَ', id: 'Telah menciptakan', type: "Fi'il" },
      { ar: 'السَّمَاوَاتُ', id: 'Langit-langit', type: 'Isim' }
    ]
  },
  5: {
    pekanNumber: 5,
    moduleIndex: 4,
    title: 'Pekan 5: MATERI 5: Isim yang Tidak Boleh Ditanwin',
    arabicTitle: 'المَمْنُوعُ مِنَ الصَّرْف',
    kitabReference: "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 2: Al-Mamnu' minash Sharf (hlm. 60)",
    youtubeVideoId: 'ArP61HG6hrM',
    youtubeTitle: 'video ke 6 Mamnu min sharf',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Mengenali 10 kriteria Isim Al-Mamnu' minash Sharf serta menerapkan dua ketentuan hukumnya: tidak menerima tanwin dan majrur dengan fathah.",
    summary:
      "Video Pasal Kedua dari kitab Mukhtarot halaman 60 karya Al-Ustadz Aunur Rofiq bin Ghufron hafizhahullah ini membedah secara khusus kategori kesembilan dari Isim Mu'rab, yaitu Al-Mamnu' minash Sharf (Isim yang tidak boleh ditanwin). Materi menjelaskan dua ciri utama keunikannya—tidak boleh menerima tanwin dan tanda Jar-nya menggunakan fathah (bukan kasrah)—serta merinci 10 kriteria/macam Isim Mamnu' minash Sharf sebagaimana disusun dalam kitab Mukhtarot, mulai dari nama wanita lebih dari 3 huruf, nama laki-laki berakhiran ta' marbuthah, nama non-Arab ('Ajami) termasuk faedah pengecualian nama para nabi, nama berakhiran alif-nun, wazan fi'il, wazan fu'al, sifat wazan fa'lan dan af'al, hitungan 1–10 wazan maf'al/fu'al, hingga shighah muntahal jumu'.",
    points: [
      "Dua keunikan utama Isim Al-Mamnu' minash Sharf (المَمْنُوعُ مِنَ الصَّرْفِ): tidak boleh ditanwin dan ketika majrur tandanya fathah (bukan kasrah)",
      "Kriteria 1 & 2: Nama wanita lebih dari tiga huruf (فَاطِمَةُ، خَدِيجَةُ، زَيْنَبُ) dan nama laki-laki berakhiran ta' marbuthah (مُعَاوِيَةُ، حَمْزَةُ، أُسَامَةُ، طَلْحَةُ)",
      "Kriteria 3: Nama non-Arab / 'Ajami (إِبْرَاهِيمُ، يَعْقُوبُ، إِدْرِيسُ، إِسْمَاعِيلُ) beserta faedah nama para Nabi (semuanya Mamnu' minash Sharf kecuali nama tertentu seperti مُحَمَّدٌ، شُعَيْبٌ، نُوحٌ، هُودٌ، صَالِحٌ)",
      "Kriteria 4, 5 & 6: Nama berakhiran Alif-Nun (مَرْوَانُ، عُثْمَانُ، سُلَيْمَانُ، عَفَّانُ), nama mengikuti wazan Fi'il (أَحْمَدُ، يَزِيدُ، يَثْرِبُ), dan nama mengikuti wazan فُعَلُ / 'adl (عُمَرُ، زُحَلُ، مُضَرُ)",
      "Kriteria 7 & 8: Kata sifat berakhiran Alif-Nun / wazan فَعْلَانُ (عَطْشَانُ، سَكْرَانُ، غَضْبَانُ، جَوْعَانُ) dan kata sifat wazan أَفْعَلُ (أَخْضَرُ، أَحْمَرُ، أَكْبَرُ، أَسْبَقُ، أَفْضَلُ)",
      "Kriteria 9 & 10: Hitungan 1–10 berwazan مَفْعَلُ / فُعَالُ (مَوْحَدُ، مَثْنَى، أُحَادُ، ثُنَاءُ، ثُلَاثُ، رُبَاعُ) serta Shighah Muntahal Jumu' (jamak ber-Alif di tengah diikuti 2–3 huruf seperti مَدَارِسُ)",
      "Penerapan tanda Jar fathah ketika didahului Huruf Jar (مِنْ زَيْنَبَ، عَنْ حَمْزَةَ، عَنْ عُمَرَ، كَإِبْرَاهِيمَ، لِعَطْشَانَ)"
    ],
    rules: [
      "Hukum Pokok Al-Mamnu' minash Sharf: Tidak boleh diberi tanwin (dhammatain/fathatain/kasratain), dan ketika berstatus majrur tandanya adalah fathah sebagai pengganti kasrah.",
      "Golongan Nama (Kriteria 1–6): Nama wanita lebih dari 3 huruf, nama laki-laki ber-ta' marbuthah, nama non-Arab ('Ajami), nama berakhiran Alif-Nun, nama berwazan Fi'il, dan nama berwazan فُعَلُ.",
      "Golongan Sifat & Bilangan (Kriteria 7–9): Kata sifat berwazan فَعْلَانُ (berakhiran Alif-Nun), kata sifat berwazan أَفْعَلُ, serta bilangan 1–10 berwazan مَفْعَلُ dan فُعَالُ.",
      "Shighah Muntahal Jumu' (Kriteria 10): Bentuk jamak yang di tengahnya terdapat Alif dan diikuti oleh dua atau tiga huruf (seperti مَدَارِسُ dan pola مَفَاعِيلُ / أَفَاعِيلُ).",
      "Faedah Nama Para Nabi: Seluruh nama Nabi termasuk Mamnu' minash Sharf (إِبْرَاهِيمُ، إِسْمَاعِيلُ، آدَمُ، إِدْرِيسُ، مُوسَى، عِيسَى), kecuali beberapa nama tertentu yang bertanwin (seperti مُحَمَّدٌ، شُعَيْبٌ، نُوحٌ، هُودٌ، صَالِحٌ)."
    ],
    examples: [
      {
        ar: 'مِنْ زَيْنَبَ — عَنْ زَيْنَبَ',
        tr: 'Dari Zainab',
        breakdown: "Kriteria 1 (nama wanita > 3 huruf): tanpa tanwin (زَيْنَبُ, bukan زَيْنَبٌ) dan majrur dengan fathah setelah Huruf Jar."
      },
      {
        ar: 'فَاطِمَةُ — خَدِيجَةُ — زَيْنَبُ',
        tr: 'Fatimah — Khadijah — Zainab',
        breakdown: 'Kriteria 1: nama wanita lebih dari tiga huruf tidak boleh diberi tanwin.'
      },
      {
        ar: 'عَنْ حَمْزَةَ — مِنْ مُعَاوِيَةَ',
        tr: "Dari Hamzah — Dari Mu'awiyah",
        breakdown: "Kriteria 2 (nama laki-laki berakhiran ta' marbuthah: مُعَاوِيَةُ، حَمْزَةُ، أُسَامَةُ، طَلْحَةُ), majrur dengan fathah."
      },
      {
        ar: 'عَلَى إِدْرِيسَ — كَإِبْرَاهِيمَ',
        tr: 'Atas Idris — Seperti Ibrahim',
        breakdown: "Kriteria 3 (nama non-Arab / 'Ajami: إِبْرَاهِيمُ، يَعْقُوبُ، إِدْرِيسُ، إِسْمَاعِيلُ), majrur dengan fathah."
      },
      {
        ar: 'عَنْ مَرْوَانَ',
        tr: 'Dari Marwan',
        breakdown: 'Kriteria 4 (nama berakhiran Alif dan Nun: مَرْوَانُ، عُثْمَانُ، سُلَيْمَانُ، عَفَّانُ), majrur dengan fathah.'
      },
      {
        ar: 'عَنْ أَحْمَدَ',
        tr: 'Dari Ahmad',
        breakdown: "Kriteria 5 (nama mengikuti wazan Fi'il: أَحْمَدُ، يَزِيدُ، يَثْرِبُ), tanpa tanwin dan majrur dengan fathah."
      },
      {
        ar: 'عَنْ عُمَرَ بْنِ الخَطَّابِ',
        tr: 'Dari Umar bin Al-Khaththab',
        breakdown: 'Kriteria 6 (nama mengikuti wazan فُعَلُ / \'adl: عُمَرُ، زُحَلُ، مُضَرُ), majrur dengan fathah.'
      },
      {
        ar: 'لِعَطْشَانَ',
        tr: 'Untuk orang yang haus',
        breakdown: 'Kriteria 7 (sifat berakhiran Alif-Nun / wazan فَعْلَانُ: عَطْشَانُ، سَكْرَانُ، غَضْبَانُ، جَوْعَانُ), majrur dengan fathah.'
      },
      {
        ar: 'أَخْضَرُ — أَحْمَرُ — أَكْبَرُ — أَفْضَلُ',
        tr: 'Hijau — Merah — Lebih besar — Lebih utama',
        breakdown: 'Kriteria 8 (sifat mengikuti wazan أَفْعَلُ): tidak boleh ditanwin (أَفْضَلُ, bukan أَفْضَلٌ).'
      },
      {
        ar: 'مَثْنَى — أُحَادُ — ثُنَاءُ — ثُلَاثُ — رُبَاعُ',
        tr: 'Dua-dua — Satu-satu — Dua-dua — Tiga-tiga — Empat-empat',
        breakdown: 'Kriteria 9 (hitungan 1–10 berwazan مَفْعَلُ dan فُعَالُ): tidak boleh ditanwin.'
      },
      {
        ar: 'مَدَارِسُ',
        tr: 'Sekolah-sekolah',
        breakdown: "Kriteria 10 (Shighah Muntahal Jumu'): bentuk jamak dengan Alif di tengah diikuti dua huruf (مَفَاعِلُ), tidak boleh ditanwin."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: "Apa dua ciri hukum utama dari Isim Al-Mamnu' minash Sharf?",
        options: [
          'Tidak boleh ditanwin, dan ketika majrur tandanya adalah fathah',
          'Wajib memakai alif lam, dan ketika marfu\' tandanya Alif',
          'Tidak boleh di-nashab-kan, dan majrur dengan kasrah',
          'Hanya terjadi pada Fi\'il Mudhari\' dan Fi\'il Amr'
        ],
        correctIndex: 0,
        explanation:
          "Isim Al-Mamnu' minash Sharf tidak boleh diberi tanwin dan apabila berstatus majrur maka tandanya fathah (seperti مِنْ زَيْنَبَ dan عَنْ عُمَرَ)."
      },
      {
        id: 2,
        question: "Mengapa nama \"أَحْمَدُ\" dan \"يَزِيدُ\" termasuk Al-Mamnu' minash Sharf?",
        arabicPrompt: 'أَحْمَدُ — يَزِيدُ',
        options: [
          "Karena merupakan nama yang mengikuti wazan Fi'il",
          "Karena berakhiran ta' marbuthah",
          'Karena berakhiran Alif dan Nun',
          "Karena termasuk Shighah Muntahal Jumu'"
        ],
        correctIndex: 0,
        explanation:
          "أَحْمَدُ (seperti Fi'il Mudhari' أَحْمَدُ) dan يَزِيدُ (seperti زَادَ يَزِيدُ) adalah nama yang mengikuti pola/wazan Fi'il."
      },
      {
        id: 3,
        question: "Manakah di antara nama-nama Nabi berikut yang BOLEH ditanwin (bukan Mamnu' minash Sharf)?",
        options: [
          'مُحَمَّدٌ dan نُوحٌ',
          'إِبْرَاهِيمُ dan إِسْمَاعِيلُ',
          'إِدْرِيسُ dan يَعْقُوبُ',
          'مُوسَى dan عِيسَى'
        ],
        correctIndex: 0,
        explanation:
          "Seluruh nama Nabi termasuk Mamnu' minash Sharf kecuali beberapa nama seperti مُحَمَّدٌ، شُعَيْبٌ، نُوحٌ، هُودٌ، dan صَالِحٌ."
      }
    ],
    vocabularies: [
      { ar: 'المَمْنُوعُ مِنَ الصَّرْفِ', id: 'Isim yang tidak boleh ditanwin', type: 'Isim' },
      { ar: 'عَجَمِيٌّ', id: "Nama non-Arab ('Ajam)", type: 'Isim Sifat' },
      { ar: 'العَدْلُ', id: 'Pengubahan wazan (seperti wazan فُعَلُ)', type: 'Isim' },
      { ar: 'صِيغَةُ مُنْتَهَى الجُمُوعِ', id: 'Bentuk jamak puncak (setelah Alif 2–3 huruf)', type: 'Isim' },
      { ar: 'عَطْشَانُ', id: 'Haus', type: 'Isim Sifat' },
      { ar: 'جَوْعَانُ', id: 'Lapar', type: 'Isim Sifat' },
      { ar: 'غَضْبَانُ', id: 'Marah', type: 'Isim Sifat' },
      { ar: 'سَكْرَانُ', id: 'Mabuk', type: 'Isim Sifat' },
      { ar: 'أَخْضَرُ', id: 'Hijau', type: 'Isim Sifat' },
      { ar: 'أَحْمَرُ', id: 'Merah', type: 'Isim Sifat' },
      { ar: 'أَكْبَرُ', id: 'Lebih besar', type: 'Isim Sifat' },
      { ar: 'أَسْبَقُ', id: 'Lebih dahulu', type: 'Isim Sifat' },
      { ar: 'أَفْضَلُ', id: 'Lebih utama', type: 'Isim Sifat' },
      { ar: 'مَثْنَى', id: 'Dua-dua', type: 'Isim' },
      { ar: 'ثُلَاثُ', id: 'Tiga-tiga', type: 'Isim' },
      { ar: 'رُبَاعُ', id: 'Empat-empat', type: 'Isim' },
      { ar: 'مَدَارِسُ', id: 'Sekolah-sekolah', type: 'Isim' }
    ]
  },
  6: {
    pekanNumber: 6,
    moduleIndex: 5,
    title: "Pekan 6: MATERI 6: Mubtada' dan Khabar",
    arabicTitle: 'المُبْتَدَأُ وَالخَبَر',
    kitabReference:
      "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 3: Al-Marfu'at (Mubtada' & Khabar) & Tatbiqat Mukhtarot (hlm. 31)",
    youtubeVideoId: 'po_dS-EnFC8',
    youtubeTitle: 'MUBTADA KHOBAR VIDEO KE 7',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Memahami definisi Mubtada' (rumus IMAM) dan Khabar sebagai penyusun Jumlah Ismiyah, syarat kesesuaian bilangan dan jenis, 3 bentuk Mubtada' (Mu'rab, Mabni, Mashdar Muawwal), 3 pengecualian Mubtada' Nakirah, serta praktik identifikasi I'rabnya.",
    summary:
      "Video Pasal Ketiga dari kitab Mukhtarot ini memulai pembahasan tujuh golongan Isim Marfu' (Al-Marfu'at minal Asma') dengan membedah Mubtada' dan Khabar sebagai penyusun utama Jumlah Ismiyah. Materi menjelaskan rumus mudah mengingat Mubtada' melalui akronim IMAM (Isim, Ma'rifah, Awal kalimat, Marfu'), peran Khabar sebagai penyempurna makna Mubtada', syarat kesesuaian antara Mubtada' dan Khabar dalam bilangan ('adad) dan jenis (nau'), tiga bentuk Mubtada' (Isim Mu'rab, Isim Mabni, dan Mashdar Muawwal), serta tiga pengecualian kapan Mubtada' boleh berupa Isim Nakirah. Di bagian akhir, video melatih identifikasi Mubtada' dan Khabar secara langsung dari buku Tatbiqat Mukhtarot halaman 31 sambil menegaskan bahwa status Marfu' ditentukan oleh kedudukan kata dalam kalimat, bukan semata harakat lahiriahnya.",
    points: [
      "Pengantar Pasal 3: Tujuh golongan Isim yang dihukumi Marfu' (Fa'il, Naibul Fa'il, Mubtada', Khabar, Isim Kaana, Khabar Inna, dan Tawabi': Na'at, Taukid, 'Athaf, Badal)",
      "Definisi Mubtada' (rumus huruf م di kitab Mukhtarot) dengan 4 ketentuan yang disingkat IMAM: Isim, Ma'rifah, Awal kalimat, dan Marfu'",
      "Definisi Khabar sebagai penyempurna makna Mubtada' serta penegasan bahwa Jumlah Ismiyah adalah kalimat yang terdiri dari Mubtada' dan Khabar",
      "Aturan penyusunan Mubtada' dan Khabar: wajib selaras dalam bilangan (Mufrad, Mutsanna, Jamak) dan jenis (Mudzakkar, Mu'annats), disertai contoh susunan benar dan keliru",
      "Tiga bentuk Mubtada': Isim Mu'rab (9 kategori Isim Mu'rab hlm. 58), Isim Mabni (Dhamir, Isyarah, Maushul, Syarth), dan Mashdar Muawwal (أَنْ + Fi'il Mudhari')",
      "Tiga pengecualian Mubtada' boleh berupa Isim Nakirah: didahului huruf Nafi (مَا) atau Istifham (أَ), disifati (memiliki Na'at), atau di-idhafahkan (sebagai Mudhaf)",
      "Latihan identifikasi Mubtada' dan Khabar dari buku Tatbiqat Mukhtarot halaman 31 (أَحْمَدُ طَالِبُ الجَامِعَةِ، أَنْتَ مُدَرِّسِي، اِسْمُ التَّاجِرِ مَحْمُودٌ)",
      "Prinsip penting penentuan I'rab: status Marfu' pada Mubtada' dan Khabar ditentukan oleh posisinya dalam kalimat, bukan semata-mata tampak tidaknya harakat dhammah"
    ],
    rules: [
      "Kaidah Mubtada' (IMAM): Mubtada' adalah Isim Ma'rifah di Awal kalimat yang hukumnya Marfu' (dilambangkan huruf م dalam kitab Mukhtarot).",
      "Kaidah Khabar & Jumlah Ismiyah: Setiap Mubtada' pasti membutuhkan Khabar sebagai penyempurna maknanya, dan susunan Mubtada' + Khabar membentuk Jumlah Ismiyah.",
      "Kaidah Kesesuaian (Muthabaqah): Mubtada' dan Khabar wajib sesuai dalam bilangan (عَدَدُهُمَا: Mufrad, Mutsanna, Jamak) dan jenis (نَوْعُهُمَا: Mudzakkar, Mu'annats).",
      "Kaidah Bentuk Mubtada': Mubtada' dapat berupa (1) Isim Mu'rab dari 9 kategori Isim Mu'rab, (2) Isim Mabni (Dhamir, Isyarah, Maushul, Syarth), atau (3) Mashdar Muawwal (أَنْ + Fi'il Mudhari').",
      "Kaidah Mubtada' Nakirah: Pada asalnya Mubtada' wajib Ma'rifah, tetapi boleh Nakirah jika didahului Nafi/Istifham, diberi sifat (Na'at), atau di-idhafahkan.",
      "Kaidah Penentuan I'rab: Penentuan status Marfu' pada Mubtada' dan Khabar dilihat dari kedudukannya dalam kalimat, bukan semata dari harakat akhir yang tampak."
    ],
    examples: [
      {
        ar: 'مُحَمَّدٌ قَائِمٌ — مُحَمَّدَانِ قَائِمَانِ — مُحَمَّدُونَ قَائِمُونَ',
        tr: 'Muhammad berdiri — Dua Muhammad berdiri — Para Muhammad berdiri',
        breakdown:
          "Contoh Mubtada' dan Khabar Mudzakkar yang selaras bilangannya (Mufrad, Mutsanna, dan Jamak Mudzakkar Salim); bentuk seperti مُحَمَّدٌ قَائِمَةٌ atau مُحَمَّدَانِ قَائِمٌ adalah keliru."
      },
      {
        ar: 'المُسْلِمَةُ قَائِمَةٌ — المُسْلِمَتَانِ قَائِمَتَانِ — المُسْلِمَاتُ قَائِمَاتٌ',
        tr: 'Muslimah itu berdiri — Dua muslimah itu berdiri — Para muslimah itu berdiri',
        breakdown:
          "Contoh Mubtada' dan Khabar Mu'annats yang selaras jenis dan bilangannya; susunan seperti المُسْلِمَاتُ قَائِمُونَ keliru karena berbeda jenis."
      },
      {
        ar: 'نَحْنُ مُسْلِمَانِ — هٰذَا فَضْلٌ مِنَ اللهِ',
        tr: 'Kami adalah dua orang muslim — Ini adalah karunia dari Allah',
        breakdown:
          "Mubtada' berupa Isim Mabni: نَحْنُ (Isim Dhamir) dengan Khabar مُسْلِمَانِ, serta هٰذَا (Isim Isyarah) dengan Khabar فَضْلٌ."
      },
      {
        ar: 'الَّذِي فِي البَيْتِ أُسْتَاذٌ — مَنْ يَزْرَعْ يَحْصُدْ',
        tr: 'Orang yang di dalam rumah itu adalah ustadz — Barang siapa menanam, ia akan menuai',
        breakdown:
          "Mubtada' berupa Isim Mabni: الَّذِي (Isim Maushul, Khabarnya أُسْتَاذٌ) dan مَنْ (Isim Syarth, Khabarnya يَزْرَعْ يَحْصُدْ)."
      },
      {
        ar: 'وَأَنْ تَصُومُوا خَيْرٌ لَكُمْ',
        tr: 'Dan berpuasa itu lebih baik bagi kalian',
        breakdown:
          "Mubtada' berupa Mashdar Muawwal (أَنْ + Fi'il Mudhari') yang ditakwil menjadi Mashdar صَوْمُكُمْ (puasa kalian), sedangkan خَيْرٌ sebagai Khabar."
      },
      {
        ar: 'مَا إِلٰهٌ ظَالِمٌ — أَإِلٰهٌ ظَالِمٌ',
        tr: 'Tidak ada tuhan yang zalim — Apakah ada tuhan yang zalim?',
        breakdown:
          "Pengecualian 1 Mubtada' Nakirah: إِلٰهٌ boleh Nakirah karena didahului huruf Nafi (مَا) atau Istifham (أَ)."
      },
      {
        ar: 'طَالِبٌ مُجْتَهِدٌ فِي الفَصْلِ — خَاتَمُ ذَهَبٍ حَرَامٌ',
        tr: 'Seorang siswa yang rajin ada di kelas — Cincin emas itu haram',
        breakdown:
          "Pengecualian 2 & 3 Mubtada' Nakirah: طَالِبٌ boleh Nakirah karena disifati (مُجْتَهِدٌ), dan خَاتَمُ boleh Nakirah karena di-idhafahkan kepada ذَهَبٍ."
      },
      {
        ar: 'أَحْمَدُ طَالِبُ الجَامِعَةِ',
        tr: 'Ahmad adalah mahasiswa universitas itu',
        breakdown:
          "Latihan 1 (hlm. 31): أَحْمَدُ sebagai Mubtada' (tanpa tanwin karena Mamnu' minash Sharf); طَالِبُ sebagai Khabar (tanpa tanwin karena menjadi Mudhaf kepada الجَامِعَةِ)."
      },
      {
        ar: 'أَنْتَ مُدَرِّسِي',
        tr: 'Kamu adalah guruku',
        breakdown:
          "Latihan 2 (hlm. 31): أَنْتَ sebagai Mubtada' (Isim Mabni, tetap berstatus Marfu') dan مُدَرِّسِي sebagai Khabar (tetap Marfu', berharakat kasrah karena bersambung dengan ya' mutakallim)."
      },
      {
        ar: 'اِسْمُ التَّاجِرِ مَحْمُودٌ',
        tr: 'Nama pedagang itu adalah Mahmud',
        breakdown:
          "Latihan 3 (hlm. 31): اِسْمُ sebagai Mubtada' (menjadi Ma'rifah dan tanpa tanwin karena di-idhafahkan kepada التَّاجِرِ) dan مَحْمُودٌ sebagai Khabar."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: "Apa empat ketentuan Mubtada' yang dirangkum dalam akronim IMAM?",
        options: [
          "Isim, Ma'rifah, Awal kalimat, dan Marfu'",
          "Isim, Manshub, Akhir kalimat, dan Mufrad",
          "Fi'il, Ma'rifah, Awal kalimat, dan Majrur",
          "Isim, Nakirah, Awal kalimat, dan Mabni"
        ],
        correctIndex: 0,
        explanation:
          "IMAM adalah singkatan dari Isim, Ma'rifah, Awal kalimat, dan Marfu' sebagai empat ketentuan dasar Mubtada'."
      },
      {
        id: 2,
        question: "Manakah susunan Mubtada' dan Khabar berikut yang BENAR sesuai kaidah kesesuaian bilangan dan jenis?",
        options: [
          'المُسْلِمَتَانِ قَائِمَتَانِ',
          'مُحَمَّدٌ قَائِمَةٌ',
          'مُحَمَّدَانِ قَائِمٌ',
          'المُسْلِمَاتُ قَائِمُونَ'
        ],
        correctIndex: 0,
        explanation:
          "المُسْلِمَتَانِ قَائِمَتَانِ sama-sama Mutsanna dan Mu'annats, sedangkan tiga pilihan lain menyelisihi bilangan atau jenisnya."
      },
      {
        id: 3,
        question: "Pada kalimat \"أَنْتَ مُدَرِّسِي\", mengapa أَنْتَ dan مُدَرِّسِي tetap dihukumi Marfu' meskipun tidak berharakat dhammah?",
        arabicPrompt: 'أَنْتَ مُدَرِّسِي',
        options: [
          "Karena status Marfu' ditentukan oleh kedudukannya sebagai Mubtada' dan Khabar (أَنْتَ Mabni dan مُدَرِّسِي di-idhafahkan ke ya' mutakallim)",
          "Karena keduanya termasuk Al-Mamnu' minash Sharf",
          "Karena keduanya merupakan Fi'il Mudhari'",
          'Karena keduanya didahului huruf Jar'
        ],
        correctIndex: 0,
        explanation:
          "Penentuan I'rab dilihat dari posisi dalam kalimat: أَنْتَ tetap Marfu' secara kedudukan (Isim Mabni) sebagai Mubtada', dan مُدَرِّسِي tetap Marfu' sebagai Khabar meski kasrah karena bersambung dengan ya' mutakallim."
      }
    ],
    vocabularies: [
      { ar: 'المُبْتَدَأُ', id: 'Subjek di awal Jumlah Ismiyah', type: 'Isim' },
      { ar: 'الخَبَرُ', id: "Predikat penyempurna makna Mubtada'", type: 'Isim' },
      { ar: 'الجُمْلَةُ الاِسْمِيَّةُ', id: "Kalimat nominal (Mubtada' + Khabar)", type: 'Isim' },
      { ar: 'التَّوَابِعُ', id: "Kata pengikut (Na'at, Taukid, 'Athaf, Badal)", type: 'Isim' },
      { ar: 'المَصْدَرُ المُؤَوَّلُ', id: "Mashdar takwilan (أَنْ + Fi'il Mudhari')", type: 'Isim' },
      { ar: 'قَائِمٌ', id: 'Berdiri', type: 'Isim' },
      { ar: 'فَضْلٌ', id: 'Karunia / keutamaan', type: 'Isim' },
      { ar: 'يَزْرَعُ', id: 'Menanam', type: "Fi'il Mudhari'" },
      { ar: 'يَحْصُدُ', id: 'Menuai / memanen', type: "Fi'il Mudhari'" },
      { ar: 'صَوْمٌ', id: 'Puasa', type: 'Isim' },
      { ar: 'ظَالِمٌ', id: 'Zalim', type: 'Isim Sifat' },
      { ar: 'مُجْتَهِدٌ', id: 'Rajin / bersungguh-sungguh', type: 'Isim Sifat' },
      { ar: 'خَاتَمُ ذَهَبٍ', id: 'Cincin emas', type: 'Idhafah' },
      { ar: 'طَالِبُ الجَامِعَةِ', id: 'Mahasiswa universitas', type: 'Idhafah' },
      { ar: 'مُدَرِّسٌ', id: 'Guru / pengajar', type: 'Isim' },
      { ar: 'التَّاجِرُ', id: 'Pedagang', type: 'Isim' }
    ]
  },
  7: {
    pekanNumber: 7,
    moduleIndex: 6,
    title: 'Pekan 7: MATERI 7: Macam-Macam Khabar',
    arabicTitle: 'أَنْوَاعُ الخَبَر',
    kitabReference:
      "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 3: Macam-Macam Khabar (hlm. 64)",
    youtubeVideoId: 'V2imLyCojWY',
    youtubeTitle: 'Macam  macam Khabar video ke 8',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Membedakan 3 macam Khabar (Isim Zhahir, Jumlah Ismiyah/Fi'liyah, dan Syibhul Jumlah) serta memahami kaidah Khabar Muqaddam dan Mubtada' Muakhkhar.",
    summary:
      "Video kedelapan dari kitab Mukhtarot ini membedah secara sistematis tiga macam Khabar dalam Jumlah Ismiyah: (1) Khabar Isim Zhahir yang berupa satu kata dari sembilan kategori Isim Mu'rab (hlm. 58), (2) Khabar Jumlah yang terbagi menjadi Jumlah Ismiyah (Mubtada' + Khabar) dan Jumlah Fi'liyah (Fi'il + Fa'il), serta (3) Khabar Syibhul Jumlah yang tersusun dari Zharaf + Majrur atau Jar + Majrur. Materi juga menjelaskan kaidah penting Khabar Muqaddam dan Mubtada' Muakhkhar—yaitu kewajiban mengedepankan Khabar Syibhul Jumlah ketika Mubtada'-nya Nakirah (sekaligus menjadi syarat keempat Mubtada' Nakirah), sementara jika Mubtada'-nya Ma'rifah maka susunannya bebas didahulukan atau diakhirkan—lalu ditutup dengan latihan identifikasi jenis Khabar.",
    points: [
      "Tiga macam Khabar dalam kitab Mukhtarot: Khabar Isim Zhahir (خَبَرُ اسْمٍ ظَاهِرٍ), Khabar Jumlah (خَبَرُ الجُمْلَةِ), dan Khabar Syibhul Jumlah (خَبَرُ شِبْهِ الجُمْلَةِ)",
      "Khabar Isim Zhahir: Khabar berupa satu kata tunggal dari 9 kategori Isim Mu'rab pada halaman 58 (seperti قَائِمٌ، نَاجِحٌ، حَرَامٌ)",
      "Khabar Jumlah Ismiyah: Khabar yang tersusun dari Mubtada' dan Khabar lagi (contoh: التِّلْمِيذُ أُمُّهُ مَرِيضَةٌ dan التِّلْمِيذَانِ أُمَّاهُمَا مَرِيضَتَانِ)",
      "Khabar Jumlah Fi'liyah: Khabar yang tersusun dari Fi'il dan Fa'il, baik Fa'il-nya Dhamir Mustatir (رَبُّكَ يَخْلُقُ مَا يَشَاءُ) maupun Dhamir Bariz (الطَّالِبَاتُ يَكْتُبْنَ الدَّرْسَ)",
      "Khabar Syibhul Jumlah: Susunan dua kata yang menyerupai jumlah, terdiri dari Zharaf + Majrur (الحَدِيقَةُ أَمَامَ المَنْزِلِ) atau Jar + Majrur (الحَمْدُ لِلّٰهِ)",
      "Kaidah Khabar Muqaddam & Mubtada' Muakhkhar (syarat ke-4 Mubtada' Nakirah): jika Khabar berupa Syibhul Jumlah dan Mubtada' Nakirah, Khabar wajib diawalkan (فِي البَيْتِ رَجُلٌ dan مَعَهُ كِتَابٌ)",
      "Jika Mubtada' berupa Isim Ma'rifah dengan Khabar Syibhul Jumlah, Khabar boleh diawalkan atau diakhirkan secara bebas (الرَّجُلُ فِي البَيْتِ atau فِي البَيْتِ الرَّجُلُ)",
      "Latihan identifikasi jenis Khabar: أَنْتَ مِنَ الصِّينِ (Syibhul Jumlah: Jar + Majrur) dan أَخِي اِسْمُهُ أُسَامَةُ (Jumlah Ismiyah)"
    ],
    rules: [
      "Kaidah Pembagian Khabar: Khabar terbagi menjadi tiga jenis utama, yaitu Isim Zhahir (satu kata), Jumlah (Ismiyah atau Fi'liyah), dan Syibhul Jumlah (Zharaf + Majrur atau Jar + Majrur).",
      "Kaidah Khabar Isim Zhahir: Berupa satu kata dari 9 golongan Isim Mu'rab (Isim Mufrad, Maqshur, Manqush, Mutsanna, Jamak Mudzakkar Salim, Jamak Mu'annats Salim, Jamak Taksir, Asma'ul Khamsah, dan Mamnu' minash Sharf).",
      "Kaidah Khabar Jumlah: Khabar Jumlah Ismiyah terdiri dari Mubtada' + Khabar, sedangkan Khabar Jumlah Fi'liyah terdiri dari Fi'il + Fa'il (baik Dhamir Mustatir maupun Dhamir Bariz).",
      "Kaidah Khabar Syibhul Jumlah: Tersusun dari dua kata berupa Zharaf + Majrur atau Huruf Jar + Isim Majrur yang menempati posisi Khabar.",
      "Kaidah Wajib Khabar Muqaddam: Apabila Khabar berupa Syibhul Jumlah dan Mubtada'-nya Nakirah, maka Khabar wajib dikedepankan dan Mubtada' diakhirkan (seperti فِي البَيْتِ رَجُلٌ, bukan رَجُلٌ فِي البَيْتِ).",
      "Kaidah Boleh Mengedepankan Khabar: Apabila Mubtada'-nya Ma'rifah dan Khabarnya Syibhul Jumlah, maka Khabar boleh diletakkan di depan maupun di belakang Mubtada'."
    ],
    examples: [
      {
        ar: 'قَائِمٌ — نَاجِحٌ — حَرَامٌ',
        tr: 'Berdiri — Sukses — Haram',
        breakdown:
          "Contoh Khabar Isim Zhahir: berupa satu kata tunggal dari 9 kategori Isim Mu'rab."
      },
      {
        ar: 'التِّلْمِيذُ أُمُّهُ مَرِيضَةٌ',
        tr: 'Murid itu ibunya sakit',
        breakdown:
          "Khabar Jumlah Ismiyah: التِّلْمِيذُ sebagai Mubtada' pertama, sedangkan أُمُّهُ (Mubtada') + مَرِيضَةٌ (Khabar) menjadi Khabar Jumlah Ismiyah."
      },
      {
        ar: 'التِّلْمِيذَانِ أُمَّاهُمَا مَرِيضَتَانِ',
        tr: 'Dua murid itu kedua ibu mereka sakit',
        breakdown:
          "Khabar Jumlah Ismiyah dalam bentuk Mutsanna: التِّلْمِيذَانِ sebagai Mubtada', dan أُمَّاهُمَا مَرِيضَتَانِ sebagai Khabar Jumlah Ismiyah."
      },
      {
        ar: 'رَبُّكَ يَخْلُقُ مَا يَشَاءُ',
        tr: 'Tuhanmu menciptakan apa yang Dia kehendaki',
        breakdown:
          "Khabar Jumlah Fi'liyah: رَبُّكَ sebagai Mubtada', dan يَخْلُقُ (Fi'il + Fa'il Dhamir Mustatir هُوَ) sebagai Khabar."
      },
      {
        ar: 'الطَّالِبَاتُ يَكْتُبْنَ الدَّرْسَ',
        tr: 'Para siswi itu sedang menulis pelajaran',
        breakdown:
          "Khabar Jumlah Fi'liyah dengan Fa'il Dhamir Bariz: الطَّالِبَاتُ (Mubtada'), يَكْتُبْنَ (Fi'il يَكْتُبْ + Fa'il نَ)."
      },
      {
        ar: 'الحَدِيقَةُ أَمَامَ المَنْزِلِ',
        tr: 'Taman itu di depan rumah',
        breakdown:
          "Khabar Syibhul Jumlah (Zharaf + Majrur): الحَدِيقَةُ (Mubtada'), أَمَامَ (Zharaf) + المَنْزِلِ (Majrur/Mudhaf Ilaih)."
      },
      {
        ar: 'الحَمْدُ لِلّٰهِ',
        tr: 'Segala puji bagi Allah',
        breakdown:
          "Khabar Syibhul Jumlah (Jar + Majrur): الحَمْدُ (Mubtada'), لِلّٰهِ terdiri dari dua kata yaitu Huruf Jar لِـ + Lafzhul Jalalah اللهِ."
      },
      {
        ar: 'فِي البَيْتِ رَجُلٌ — مَعَهُ كِتَابٌ',
        tr: 'Di dalam rumah itu ada seorang laki-laki — Bersamanya ada sebuah buku',
        breakdown:
          "Khabar Muqaddam wajib: فِي البَيْتِ (Jar-Majrur) dan مَعَهُ (Zharaf-Majrur) wajib didahulukan karena Mubtada'-nya Nakirah (رَجُلٌ dan كِتَابٌ)."
      },
      {
        ar: 'الرَّجُلُ فِي البَيْتِ / فِي البَيْتِ الرَّجُلُ',
        tr: 'Laki-laki itu di dalam rumah',
        breakdown:
          "Karena Mubtada' الرَّجُلُ sudah Ma'rifah, Khabar Syibhul Jumlah فِي البَيْتِ boleh diakhirkan maupun diawalkan."
      },
      {
        ar: 'أَنْتَ مِنَ الصِّينِ — أَخِي اِسْمُهُ أُسَامَةُ',
        tr: 'Kamu dari Cina — Saudaraku namanya Usamah',
        breakdown:
          "Latihan identifikasi: مِنَ الصِّينِ adalah Khabar Syibhul Jumlah (Jar + Majrur), sedangkan اِسْمُهُ أُسَامَةُ adalah Khabar Jumlah Ismiyah."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Apa jenis Khabar pada kalimat "الحَمْدُ لِلّٰهِ"?',
        arabicPrompt: 'الحَمْدُ لِلّٰهِ',
        options: [
          'Khabar Syibhul Jumlah (Jar dan Majrur)',
          'Khabar Isim Zhahir',
          'Khabar Jumlah Ismiyah',
          "Khabar Jumlah Fi'liyah"
        ],
        correctIndex: 0,
        explanation:
          'لِلّٰهِ terdiri dari dua kata: Huruf Jar لِـ dan Isim Majrur اللهِ, sehingga termasuk Khabar Syibhul Jumlah.'
      },
      {
        id: 2,
        question: 'Mengapa kalimat "فِي البَيْتِ رَجُلٌ" wajib mendahulukan Khabar daripada Mubtada\'-nya?',
        arabicPrompt: 'فِي البَيْتِ رَجُلٌ',
        options: [
          "Karena Khabarnya berupa Syibhul Jumlah dan Mubtada'-nya (رَجُلٌ) berupa Isim Nakirah",
          "Karena Mubtada'-nya berupa Isim Ma'rifah",
          "Karena Khabarnya berupa Jumlah Fi'liyah",
          "Karena رَجُلٌ termasuk Al-Mamnu' minash Sharf"
        ],
        correctIndex: 0,
        explanation:
          "Jika Khabar berupa Syibhul Jumlah dan Mubtada' berupa Isim Nakirah, Khabar wajib diawalkan (Khabar Muqaddam) dan Mubtada' diakhirkan (Mubtada' Muakhkhar)."
      },
      {
        id: 3,
        question: 'Pada kalimat "أَخِي اِسْمُهُ أُسَامَةُ", termasuk jenis apakah Khabar "اِسْمُهُ أُسَامَةُ"?',
        arabicPrompt: 'أَخِي اِسْمُهُ أُسَامَةُ',
        options: [
          'Khabar Jumlah Ismiyah',
          "Khabar Jumlah Fi'liyah",
          'Khabar Syibhul Jumlah',
          'Khabar Isim Zhahir'
        ],
        correctIndex: 0,
        explanation:
          "اِسْمُهُ أُسَامَةُ tersusun dari Mubtada' (اِسْمُهُ) dan Khabar (أُسَامَةُ), sehingga merupakan Khabar Jumlah Ismiyah."
      }
    ],
    vocabularies: [
      { ar: 'أَنْوَاعُ الخَبَرِ', id: 'Macam-macam Khabar', type: 'Idhafah' },
      { ar: 'خَبَرُ اسْمٍ ظَاهِرٍ', id: 'Khabar berupa satu kata (Isim Zhahir)', type: 'Isim' },
      { ar: 'شِبْهُ الجُمْلَةِ', id: 'Serupa kalimat (Jar-Majrur / Zharaf-Majrur)', type: 'Idhafah' },
      { ar: 'خَبَرٌ مُقَدَّمٌ', id: 'Khabar yang didahulukan', type: 'Isim' },
      { ar: 'مُبْتَدَأٌ مُؤَخَّرٌ', id: "Mubtada' yang diakhirkan", type: 'Isim' },
      { ar: 'التِّلْمِيذُ', id: 'Murid / siswa', type: 'Isim' },
      { ar: 'مَرِيضَةٌ', id: 'Sakit (mu\'annats)', type: 'Isim Sifat' },
      { ar: 'يَخْلُقُ', id: 'Menciptakan', type: "Fi'il Mudhari'" },
      { ar: 'يَكْتُبْنَ', id: 'Mereka (pr) menulis', type: "Fi'il Mudhari'" },
      { ar: 'الحَدِيقَةُ', id: 'Taman / kebun', type: 'Isim' },
      { ar: 'أَمَامَ المَنْزِلِ', id: 'Di depan rumah', type: 'Zharaf' },
      { ar: 'رَجُلٌ', id: 'Seorang laki-laki', type: 'Isim' },
      { ar: 'مَعَهُ', id: 'Bersamanya', type: 'Zharaf' },
      { ar: 'الصِّينُ', id: 'Cina / Tiongkok', type: 'Isim' }
    ]
  },
  8: {
    pekanNumber: 8,
    moduleIndex: 7,
    title: 'Pekan 8: MATERI 8: Isim Kaana',
    arabicTitle: 'اسْمُ كَانَ وَأَخَوَاتِهَا',
    kitabReference:
      "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 3: Isim Kaana dan Saudara-Saudaranya (hlm. 66)",
    youtubeVideoId: 'pneZakCnFMU',
    youtubeTitle: 'ISIM KAANA',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Memahami amalan Kaana dan 5 kelompok saudara-saudaranya (me-rafa'-kan Isim dan me-nashab-kan Khabar), kesesuaian bilangan/jenis, serta ragam bentuk Khabar Kaana.",
    summary:
      "Video pembahasan kitab Mukhtarot halaman 66 ini menguraikan golongan Isim Marfu' berikutnya, yaitu Isim Kaana dan saudara-saudaranya (rumus ا ك untuk Isim Kaana dan خ ك untuk Khabar Kaana). Materi menjelaskan bahwa Isim Kaana pada asalnya adalah Mubtada' dan Khabar Kaana asalnya adalah Khabar Mubtada', yang ketika dimasuki كَانَ atau saudaranya mengalami amalan me-rafa'-kan Isim dan me-nashab-kan Khabar dengan tetap menjaga kesesuaian bilangan dan jenis. Video ini juga merinci lima kelompok saudara-saudara كَانَ berdasarkan maknanya—waktu (أَصْبَحَ، أَضْحَى، ظَلَّ، أَمْسَى، بَاتَ), penafian (لَيْسَ), perubahan (صَارَ), keberlanjutan (مَا زَالَ، مَا بَرِحَ، مَا انْفَكَّ، مَا فَتِئَ), dan durasi (مَا دَامَ)—serta menegaskan bahwa macam-macam Khabar Kaana sama dengan 3 macam Khabar Mubtada' (hlm. 64), hanya saja berposisi Manshub.",
    points: [
      "Definisi & rumus kitab Mukhtarot hlm. 66: Isim Kaana (ا ك) adalah Mubtada' yang dimasuki كَانَ/saudaranya, dan Khabar Kaana (خ ك) adalah Khabar yang dimasuki كَانَ/saudaranya",
      "Amalan كَانَ dan saudara-saudaranya: me-rafa'-kan Isimnya (Isim Kaana Marfu') dan me-nashab-kan Khabarnya (Khabar Kaana Manshub)",
      "Perubahan I'rab Khabar ketika dimasuki كَانَ pada Isim Mufrad, Mutsanna (نَاجِحَانِ → نَاجِحَيْنِ), Jamak Mudzakkar Salim (حَاضِرُونَ → حَاضِرِينَ), Jamak Mu'annats Salim (مُتَعَلِّمَاتٌ → مُتَعَلِّمَاتٍ), dan Dhamir (أَنَا طَالِبٌ → كُنْتُ طَالِبًا)",
      "Kesesuaian bilangan dan jenis: sebagaimana Mubtada' dan Khabar, Isim Kaana dan Khabar Kaana tetap wajib selaras dalam bilangan dan jenisnya",
      "Kelompok 1 saudara كَانَ (menunjukkan waktu): أَصْبَحَ (pagi), أَضْحَى (dhuha), ظَلَّ (siang), أَمْسَى (sore), dan بَاتَ (malam)",
      "Kelompok 2 & 3 saudara كَانَ: لَيْسَ (menafikan/meniadakan) dan صَارَ (menunjukkan perubahan/menjadi)",
      "Kelompok 4 & 5 saudara كَانَ: مَا زَالَ، مَا بَرِحَ، مَا انْفَكَّ، مَا فَتِئَ (senantiasa, termasuk Fi'il Mudhari'-nya) serta مَا دَامَ (selama)",
      "Macam-macam Khabar Kaana sama persis dengan 3 macam Khabar Mubtada' (Isim Zhahir, Jumlah Ismiyah/Fi'liyah, dan Syibhul Jumlah), hanya saja posisinya Manshub"
    ],
    rules: [
      "Kaidah Amalan Kaana: كَانَ dan seluruh saudara-saudaranya masuk pada Jumlah Ismiyah, lalu me-rafa'-kan Mubtada' sebagai Isim Kaana dan me-nashab-kan Khabar sebagai Khabar Kaana.",
      "Kaidah Kesesuaian: Isim Kaana dan Khabar Kaana wajib selaras dalam bilangan (Mufrad, Mutsanna, Jamak) dan jenis (Mudzakkar, Mu'annats), termasuk penyesuaian Ta' Ta'nits pada fi'il-nya (seperti أَضْحَتِ الطَّالِبَاتُ).",
      "Kaidah Tanda Nashab Khabar Kaana: Tanda nashab menyesuaikan jenis Isim—Fathah untuk Isim Mufrad, Ya' untuk Mutsanna dan Jamak Mudzakkar Salim, serta Kasrah untuk Jamak Mu'annats Salim.",
      "Kaidah 5 Kelompok Saudara Kaana: (1) Waktu: أَصْبَحَ، أَضْحَى، ظَلَّ، أَمْسَى، بَاتَ; (2) Nafi: لَيْسَ; (3) Perubahan: صَارَ; (4) Senantiasa: مَا زَالَ، مَا بَرِحَ، مَا انْفَكَّ، مَا فَتِئَ; (5) Durasi: مَا دَامَ.",
      "Kaidah Jenis Khabar Kaana: Khabar Kaana dapat berbentuk Isim Zhahir, Jumlah (Ismiyah/Fi'liyah), atau Syibhul Jumlah sebagaimana Khabar Mubtada', namun berstatus Manshub."
    ],
    examples: [
      {
        ar: 'كَانَ مُحَمَّدٌ رَسُولَ اللهِ',
        tr: 'Muhammad adalah utusan Allah',
        breakdown:
          "Asalnya مُحَمَّدٌ رَسُولُ اللهِ; setelah dimasuki كَانَ, مُحَمَّدٌ menjadi Isim Kaana (Marfu') dan رَسُولَ menjadi Khabar Kaana (Manshub dengan Fathah)."
      },
      {
        ar: 'كَانَ الطَّالِبَانِ نَاجِحَيْنِ',
        tr: 'Dua pelajar itu sukses',
        breakdown:
          "Asalnya الطَّالِبَانِ نَاجِحَانِ; Khabar Kaana نَاجِحَيْنِ Manshub dengan tanda Ya' karena Isim Mutsanna."
      },
      {
        ar: 'كَانَ المُدَرِّسُونَ حَاضِرِينَ',
        tr: 'Para guru itu hadir',
        breakdown:
          "Asalnya المُدَرِّسُونَ حَاضِرُونَ; Khabar Kaana حَاضِرِينَ Manshub dengan tanda Ya' karena Jamak Mudzakkar Salim."
      },
      {
        ar: 'كُنْتُ طَالِبًا',
        tr: 'Aku dahulu adalah seorang pelajar',
        breakdown:
          "Asalnya أَنَا طَالِبٌ; dhamir تُ menjadi Isim Kaana, sedangkan طَالِبًا menjadi Khabar Kaana Manshub."
      },
      {
        ar: 'فَأَصْبَحَ فُؤَادُ أُمِّ مُوسَى فَارِغًا — أَضْحَتِ الطَّالِبَاتُ مُتَعَلِّمَاتٍ',
        tr: 'Hati ibu Musa menjadi kosong di waktu pagi — Para siswi itu menjadi para pelajar/pengajar',
        breakdown:
          "Saudara كَانَ penunjuk waktu: فَارِغًا Manshub (Fathah), dan مُتَعَلِّمَاتٍ Manshub dengan Kasrah karena Jamak Mu'annats Salim."
      },
      {
        ar: 'ظَلَّ وَجْهُ الكَافِرِ مُسْوَدًّا — أَمْسَى الغَنِيُّ فَقِيرًا — بَاتَ النَّجْمُ لَامِعًا',
        tr: 'Wajah orang kafir itu hitam pekat — Orang kaya itu menjadi fakir di waktu sore — Bintang itu berkelip di waktu malam',
        breakdown:
          "Tiga saudara كَانَ penunjuk waktu (ظَلَّ، أَمْسَى، بَاتَ): semuanya me-rafa'-kan Isimnya dan me-nashab-kan Khabarnya (مُسْوَدًّا، فَقِيرًا، لَامِعًا)."
      },
      {
        ar: 'لَيْسَ الظَّالِمُ مَحْبُوبًا — لَيْسَ النَّجَاحُ سَهْلًا',
        tr: 'Orang zalim tidak disukai — Kesuksesan itu tidak mudah',
        breakdown:
          "لَيْسَ bermakna menafikan; الظَّالِمُ dan النَّجَاحُ sebagai Isim Laisa (Marfu'), sedangkan مَحْبُوبًا dan سَهْلًا sebagai Khabar Laisa (Manshub)."
      },
      {
        ar: 'صَارَ الخَشَبُ رَمَادًا',
        tr: 'Kayu itu menjadi abu',
        breakdown:
          "صَارَ menunjukkan perubahan; الخَشَبُ sebagai Isim Shara (Marfu') dan رَمَادًا sebagai Khabar Shara (Manshub)."
      },
      {
        ar: 'لَا يَزَالُ اللهُ مُتَّصِفًا بِالعِلْمِ — لَنْ نَبْرَحَ عَلَيْهِ عَاكِفِينَ',
        tr: 'Allah senantiasa bersifat dengan ilmu — Kami akan tetap menyembahnya',
        breakdown:
          "Kelompok 'senantiasa' dalam bentuk Fi'il Mudhari': مُتَّصِفًا (Khabar لَا يَزَالُ Manshub) dan عَاكِفِينَ (Khabar لَنْ نَبْرَحَ Manshub dengan Ya', Isimnya dhamir mustatir نَحْنُ)."
      },
      {
        ar: 'لَا يَنْفَكُّ الكَافِرُونَ مَاكِرِينَ عَلَى الإِسْلَامِ — المُسْلِمُ يُصَلِّي مَا دَامَ حَيًّا',
        tr: 'Orang-orang kafir senantiasa berbuat makar terhadap Islam — Seorang muslim shalat selama ia hidup',
        breakdown:
          "لَا يَنْفَكُّ (Isim: الكَافِرُونَ, Khabar: مَاكِرِينَ) dan مَا دَامَ bermakna 'selama' (Isim: dhamir mustatir هُوَ, Khabar: حَيًّا Manshub)."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Apa amalan dari كَانَ dan saudara-saudaranya ketika masuk pada Jumlah Ismiyah?',
        options: [
          "Me-rafa'-kan Isimnya dan me-nashab-kan Khabarnya",
          "Me-nashab-kan Isimnya dan me-rafa'-kan Khabarnya",
          "Me-rafa'-kan Isim dan Khabarnya keduanya",
          "Me-majrur-kan Isimnya dan me-nashab-kan Khabarnya"
        ],
        correctIndex: 0,
        explanation:
          "كَانَ dan saudara-saudaranya berfungsi me-rafa'-kan Mubtada' (menjadi Isim Kaana) dan me-nashab-kan Khabar (menjadi Khabar Kaana)."
      },
      {
        id: 2,
        question: 'Bagaimana perubahan kalimat "المُدَرِّسُونَ حَاضِرُونَ" ketika dimasuki كَانَ?',
        arabicPrompt: 'المُدَرِّسُونَ حَاضِرُونَ',
        options: [
          'كَانَ المُدَرِّسُونَ حَاضِرِينَ',
          'كَانَ المُدَرِّسِينَ حَاضِرُونَ',
          'كَانَ المُدَرِّسُونَ حَاضِرُونَ',
          'كَانَ المُدَرِّسِينَ حَاضِرِينَ'
        ],
        correctIndex: 0,
        explanation:
          "المُدَرِّسُونَ tetap Marfu' (dengan Wawu) sebagai Isim Kaana, sedangkan حَاضِرُونَ berubah menjadi حَاضِرِينَ (Manshub dengan Ya') sebagai Khabar Kaana."
      },
      {
        id: 3,
        question: 'Pada kalimat "أَضْحَتِ الطَّالِبَاتُ مُتَعَلِّمَاتٍ", mengapa مُتَعَلِّمَاتٍ berharakat kasrah?',
        arabicPrompt: 'أَضْحَتِ الطَّالِبَاتُ مُتَعَلِّمَاتٍ',
        options: [
          "Karena menjadi Khabar Adhha yang Manshub, dan tanda nashab Jamak Mu'annats Salim adalah kasrah",
          'Karena didahului Huruf Jar',
          'Karena menjadi Mudhaf Ilaih',
          "Karena termasuk Al-Mamnu' minash Sharf"
        ],
        correctIndex: 0,
        explanation:
          "مُتَعَلِّمَاتٍ adalah Khabar Adhha (saudara كَانَ) yang berstatus Manshub, dan tanda nashab bagi Jamak Mu'annats Salim adalah kasrah."
      }
    ],
    vocabularies: [
      { ar: 'كَانَ وَأَخَوَاتُهَا', id: 'Kaana dan saudara-saudaranya', type: "Fi'il Naqish" },
      { ar: 'أَصْبَحَ', id: 'Menjadi di waktu pagi', type: "Fi'il Madhi" },
      { ar: 'أَضْحَى', id: 'Menjadi di waktu dhuha', type: "Fi'il Madhi" },
      { ar: 'ظَلَّ', id: 'Menjadi di waktu siang', type: "Fi'il Madhi" },
      { ar: 'أَمْسَى', id: 'Menjadi di waktu sore', type: "Fi'il Madhi" },
      { ar: 'بَاتَ', id: 'Menjadi di waktu malam', type: "Fi'il Madhi" },
      { ar: 'لَيْسَ', id: 'Bukan / tidak (nafi)', type: "Fi'il Naqish" },
      { ar: 'صَارَ', id: 'Menjadi (perubahan)', type: "Fi'il Madhi" },
      { ar: 'مَا زَالَ / لَا يَزَالُ', id: 'Senantiasa / terus-menerus', type: "Fi'il Naqish" },
      { ar: 'مَا دَامَ', id: 'Selama', type: "Fi'il Naqish" },
      { ar: 'فَارِغًا', id: 'Kosong / sunyi', type: 'Isim Sifat' },
      { ar: 'مُسْوَدًّا', id: 'Hitam pekat / muram', type: 'Isim Sifat' },
      { ar: 'لَامِعًا', id: 'Berkelip / bersinar', type: 'Isim Sifat' },
      { ar: 'النَّجَاحُ', id: 'Kesuksesan', type: 'Isim' },
      { ar: 'الخَشَبُ', id: 'Kayu', type: 'Isim' },
      { ar: 'رَمَادًا', id: 'Abu', type: 'Isim' },
      { ar: 'مَاكِرِينَ', id: 'Orang-orang yang berbuat makar', type: 'Isim' }
    ]
  },
  9: {
    pekanNumber: 9,
    moduleIndex: 8,
    title: 'Pekan 9: MATERI 9: Khabar Inna',
    arabicTitle: 'خَبَرُ إِنَّ وَأَخَوَاتِهَا',
    kitabReference:
      "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 3: Khabar Inna dan Saudara-Saudaranya (hlm. 69)",
    youtubeVideoId: 'ebhpEZ2jJZE',
    youtubeTitle: 'KHABAR INNA',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Memahami amalan Inna dan 6 saudara-saudaranya (me-nashab-kan Isim dan me-rafa'-kan Khabar), makna masing-masing huruf, efek Ma Zaa'idah (إِنَّمَا), serta kaidah pembacaan hamzah إِنَّ vs أَنَّ.",
    summary:
      "Video pembahasan kitab Mukhtarot halaman 69 ini menjelaskan golongan keempat Isim Marfu', yaitu Khabar Inna dan saudara-saudaranya (rumus خ إ untuk Khabar Inna dan ا إ untuk Isim Inna). Materi menegaskan bahwa amalan إِنَّ adalah kebalikan dari كَانَ—yaitu me-nashab-kan Isimnya dan me-rafa'-kan Khabarnya—dengan tetap menjaga kesesuaian bilangan dan jenis. Video membedah tujuh huruf yang beramal demikian beserta maknanya (إِنَّ، أَنَّ، كَأَنَّ، لٰكِنَّ، لَعَلَّ، لَيْتَ، dan لَا النَّافِيَةُ لِلْجِنْسِ), persamaan bentuk Khabar Inna dengan 3 macam Khabar Mubtada' (termasuk Khabar Muqaddam seperti إِنَّ مَعَ العُسْرِ يُسْرًا), batalnya amalan jika bersambung dengan مَا Zaa'idah (إِنَّمَا), serta empat posisi wajib membaca hamzah dengan kasrah (إِنَّ) dibanding fathah (أَنَّ).",
    points: [
      "Definisi & rumus kitab Mukhtarot hlm. 69: Khabar Inna (خ إ) adalah Khabar Mubtada' yang dimasuki إِنَّ/saudaranya (Marfu'), sedangkan Isim Inna (ا إ) adalah Mubtada'-nya (Manshub)",
      "Amalan إِنَّ dan saudara-saudaranya (kebalikan dari كَانَ): me-nashab-kan Isimnya dan me-rafa'-kan Khabarnya, dengan tetap menjaga kesesuaian bilangan dan jenis",
      "Penerapan pada berbagai jenis Isim: Mufrad (إِنَّ مُحَمَّدًا رَسُولُ اللهِ), Mutsanna (إِنَّ الطَّالِبَيْنِ نَاجِحَانِ), Jamak Mudzakkar Salim (إِنَّ المُدَرِّسِينَ حَاضِرُونَ), Dhamir (إِنَّنِي طَالِبٌ، إِنَّكُمْ مُسْلِمُونَ), dan Isim Isyarah Mutsanna (إِنَّ هٰذَيْنِ كِتَابَا مُحَمَّدٍ)",
      "Tujuh huruf penashab Isim dan perafa' Khabar beserta maknanya: إِنَّ (ta'kid/sesungguhnya), أَنَّ (ta'kid di tengah kalam), كَأَنَّ (seakan-akan), لٰكِنَّ (akan tetapi), لَعَلَّ (mudah-mudahan), لَيْتَ (aduhai seandainya), dan لَا النَّافِيَةُ لِلْجِنْسِ (meniadakan seluruh jenis)",
      "Bentuk Khabar Inna sama persis dengan 3 macam Khabar Mubtada', termasuk Khabar Muqaddam Syibhul Jumlah dengan Isim Inna diakhirkan (إِنَّ مَعَ العُسْرِ يُسْرًا dan إِنَّ فِي غُرْفَةِ الضُّيُوفِ تِلْفَازًا كَبِيرًا)",
      "Hukum مَا Zaa'idah (tambahan): jika إِنَّ bersambung dengan مَا menjadi إِنَّمَا, maka amalannya batal dan kalimat kembali menjadi Mubtada'–Khabar yang sama-sama Marfu' (إِنَّمَا زَيْدٌ جَالِسٌ)",
      "Kaidah membaca hamzah kasrah (إِنَّ) vs fathah (أَنَّ): dibaca إِنَّ di awal kalimat, setelah huruf sumpah (وَاللهِ), setelah fi'il قَالَ, dan setelah حَيْثُ; selain itu di tengah kalimat dibaca أَنَّ",
      "Latihan Tadribat Mukhtarot: identifikasi Khabar Inna pada إِنَّ اللهَ غَفُورٌ dan Khabar Muqaddam + Isim Inna Muakhkhar pada إِنَّ فِي غُرْفَةِ الضُّيُوفِ تِلْفَازًا كَبِيرًا"
    ],
    rules: [
      "Kaidah Amalan Inna: إِنَّ dan saudara-saudaranya me-nashab-kan Isimnya (Isim Inna) dan me-rafa'-kan Khabarnya (Khabar Inna)—berkebalikan dengan amalan كَانَ.",
      "Kaidah 7 Huruf Inna & Saudaranya: إِنَّ dan أَنَّ (penegasan/ta'kid), كَأَنَّ (penyerupaan), لٰكِنَّ (perlawanan/istidrak), لَعَلَّ (harapan), لَيْتَ (angan-angan), dan لَا النَّافِيَةُ لِلْجِنْسِ (meniadakan seluruh jenis).",
      "Kaidah Khabar Inna Muqaddam: Khabar Inna bisa berupa Syibhul Jumlah yang didahulukan di depan Isim Inna yang Nakirah, sementara Isim Inna tetap Manshub di belakang (seperti إِنَّ مَعَ العُسْرِ يُسْرًا).",
      "Kaidah Batalnya Amalan (مَا Zaa'idah): Apabila إِنَّ dan saudaranya bersambung dengan مَا tambahan (إِنَّمَا), amalannya gugur dan susunannya kembali menjadi Mubtada' (Marfu') dan Khabar (Marfu').",
      "Kaidah Hamzah إِنَّ vs أَنَّ: Hamzah wajib dibaca kasrah (إِنَّ) jika terletak di awal kalimat, setelah huruf Qasam (sumpah), setelah fi'il قَالَ, atau setelah حَيْثُ; di posisi tengah lainnya dibaca fathah (أَنَّ)."
    ],
    examples: [
      {
        ar: 'إِنَّ مُحَمَّدًا رَسُولُ اللهِ — إِنَّ الحَمْدَ لِلّٰهِ',
        tr: 'Sesungguhnya Muhammad adalah utusan Allah — Sesungguhnya segala puji bagi Allah',
        breakdown:
          "مُحَمَّدًا dan الحَمْدَ menjadi Isim Inna (Manshub dengan Fathah), sedangkan رَسُولُ (Marfu', tanpa tanwin karena Mudhaf) dan لِلّٰهِ menjadi Khabar Inna."
      },
      {
        ar: 'إِنَّ الطَّالِبَيْنِ نَاجِحَانِ — إِنَّ المُدَرِّسِينَ حَاضِرُونَ',
        tr: 'Sesungguhnya dua pelajar itu sukses — Sesungguhnya para guru itu hadir',
        breakdown:
          "الطَّالِبَيْنِ (Mutsanna) dan المُدَرِّسِينَ (Jamak Mudzakkar Salim) Manshub dengan Ya' sebagai Isim Inna; نَاجِحَانِ (Alif) dan حَاضِرُونَ (Wawu) tetap Marfu' sebagai Khabar Inna."
      },
      {
        ar: 'إِنَّنِي طَالِبٌ — إِنَّكُمْ مُسْلِمُونَ — إِنَّ هٰذَيْنِ كِتَابَا مُحَمَّدٍ',
        tr: 'Sesungguhnya aku seorang pelajar — Sesungguhnya kalian muslim — Sesungguhnya dua ini adalah kitab Muhammad',
        breakdown:
          "Isim Inna berupa Dhamir (ي dan كُمْ, fi mahalli nashbin) dan Isim Isyarah Mutsanna yang Mu'rab (هٰذَانِ → هٰذَيْنِ); كِتَابَا Marfu' dengan Alif (nun dihapus karena Mudhaf)."
      },
      {
        ar: 'قَدْ تَعْلَمُونَ أَنِّي رَسُولُ اللهِ — وَاعْلَمُوا أَنَّ اللهَ شَدِيدُ العِقَابِ',
        tr: 'Sungguh kalian mengetahui bahwa aku utusan Allah — Dan ketahuilah bahwa Allah amat keras siksaan-Nya',
        breakdown:
          "أَنَّ bermakna ta'kid seperti إِنَّ namun harus didahului kalam sebelumnya; Isimnya ي dan اللهَ, Khabarnya رَسُولُ dan شَدِيدُ."
      },
      {
        ar: 'كَأَنَّ عَلِيًّا أَسَدٌ — كَأَنَّ زَيْدًا شَمْسٌ',
        tr: 'Seakan-akan Ali itu singa — Seakan-akan Zaid itu matahari',
        breakdown:
          "كَأَنَّ bermakna 'seakan-akan'; عَلِيًّا dan زَيْدًا Manshub sebagai Isim Ka'anna, sedangkan أَسَدٌ dan شَمْسٌ Marfu' sebagai Khabarnya."
      },
      {
        ar: 'مُحَمَّدٌ غَنِيٌّ لٰكِنَّ أَخَاهُ فَقِيرٌ — الكِتَابُ صَغِيرٌ لٰكِنَّهُ مُفِيدٌ',
        tr: 'Muhammad kaya, akan tetapi saudaranya fakir — Buku itu kecil, akan tetapi bermanfaat',
        breakdown:
          "لٰكِنَّ untuk perlawanan ('tetapi'); أَخَاهُ Manshub dengan Alif (Asma'ul Khamsah), dan هُ (dhamir nashab dari هُوَ) sebagai Isim Lakinna."
      },
      {
        ar: 'لَعَلَّ الكِتَابَ رَخِيصٌ — لَيْتَ وَقْتَ الشَّبَابِ عَائِدٌ',
        tr: 'Mudah-mudahan buku itu murah — Aduhai seandainya waktu muda itu kembali',
        breakdown:
          "لَعَلَّ untuk harapan (الكِتَابَ Isim, رَخِيصٌ Khabar) dan لَيْتَ untuk angan-angan mustahil (وَقْتَ Isim, عَائِدٌ Khabar)."
      },
      {
        ar: 'لَا فَاعِلَ خَيْرٍ مَكْرُوهٌ',
        tr: 'Tidak ada seorang pun pelaku kebaikan yang dibenci',
        breakdown:
          "لَا النَّافِيَةُ لِلْجِنْسِ meniadakan seluruh jenis; فَاعِلَ sebagai Isim La (Manshub + Mudhaf kepada خَيْرٍ) dan مَكْرُوهٌ sebagai Khabar La (Marfu')."
      },
      {
        ar: 'إِنَّ مَعَ العُسْرِ يُسْرًا — إِنَّ فِي غُرْفَةِ الضُّيُوفِ تِلْفَازًا كَبِيرًا',
        tr: 'Sesungguhnya bersama kesulitan ada kemudahan — Sesungguhnya di ruang tamu ada televisi yang besar',
        breakdown:
          "Khabar Muqaddam Syibhul Jumlah (مَعَ العُسْرِ dan فِي غُرْفَةِ الضُّيُوفِ) dengan Isim Inna Muakhkhar yang tetap Manshub (يُسْرًا dan تِلْفَازًا)."
      },
      {
        ar: 'إِنَّ زَيْدًا جَالِسٌ → إِنَّمَا زَيْدٌ جَالِسٌ',
        tr: 'Sesungguhnya Zaid sedang duduk → Hanyalah Zaid sedang duduk',
        breakdown:
          "Masuknya مَا Zaa'idah membatalkan amalan إِنَّ sehingga زَيْدٌ kembali menjadi Mubtada' Marfu' dan جَالِسٌ menjadi Khabar Marfu'."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Apa perbedaan amalan antara كَانَ dan إِنَّ ketika masuk pada Jumlah Ismiyah?',
        options: [
          "كَانَ me-rafa'-kan Isim & me-nashab-kan Khabar, sedangkan إِنَّ me-nashab-kan Isim & me-rafa'-kan Khabar",
          "Keduanya sama-sama me-nashab-kan Isim dan Khabar",
          "إِنَّ me-rafa'-kan Isim & me-nashab-kan Khabar, sedangkan كَانَ sebaliknya",
          "Keduanya hanya masuk pada Jumlah Fi'liyah"
        ],
        correctIndex: 0,
        explanation:
          "Amalan إِنَّ dan saudaranya adalah kebalikan persis dari كَانَ: Isim Inna menjadi Manshub, sedangkan Khabar Inna tetap Marfu'."
      },
      {
        id: 2,
        question: 'Apa yang terjadi pada kalimat "إِنَّ زَيْدًا جَالِسٌ" jika إِنَّ bersambung dengan مَا Zaa\'idah (إِنَّمَا)?',
        arabicPrompt: 'إِنَّمَا زَيْدٌ جَالِسٌ',
        options: [
          "Amalan إِنَّ batal, sehingga زَيْدٌ kembali Marfu' sebagai Mubtada' dan جَالِسٌ Marfu' sebagai Khabar",
          'زَيْدًا tetap Manshub dan جَالِسًا ikut Manshub',
          'Hanya Khabarnya yang berubah menjadi Majrur',
          'Kalimat berubah menjadi Jumlah Fi\'liyah'
        ],
        correctIndex: 0,
        explanation:
          "Bersambungnya مَا Zaa'idah pada إِنَّ (إِنَّمَا) membatalkan amalannya sehingga susunannya kembali menjadi Mubtada' dan Khabar yang sama-sama Marfu'."
      },
      {
        id: 3,
        question: 'Manakah posisi yang mewajibkan hamzah dibaca kasrah (إِنَّ), bukan fathah (أَنَّ)?',
        options: [
          'Di awal kalimat, setelah huruf sumpah (Qasam), setelah fi\'il قَالَ, dan setelah حَيْثُ',
          'Hanya jika berada di akhir kalimat',
          'Setiap kali didahului Fi\'il Mudhari\' apa pun',
          'Hanya jika Isimnya berupa Jamak Mudzakkar Salim'
        ],
        correctIndex: 0,
        explanation:
          "Hamzah dibaca kasrah (إِنَّ) pada awal kalimat, setelah huruf Qasam (وَاللهِ), setelah fi'il قَالَ, dan setelah حَيْثُ; selain itu di tengah kalimat dibaca أَنَّ."
      }
    ],
    vocabularies: [
      { ar: 'إِنَّ / أَنَّ', id: 'Sesungguhnya / bahwa (penegasan)', type: 'Huruf' },
      { ar: 'كَأَنَّ', id: 'Seakan-akan / seolah-olah', type: 'Huruf' },
      { ar: 'لٰكِنَّ', id: 'Akan tetapi', type: 'Huruf' },
      { ar: 'لَعَلَّ', id: 'Mudah-mudahan / semoga', type: 'Huruf' },
      { ar: 'لَيْتَ', id: 'Aduhai seandainya', type: 'Huruf' },
      { ar: 'لَا النَّافِيَةُ لِلْجِنْسِ', id: 'La penafi seluruh jenis', type: 'Huruf' },
      { ar: 'إِنَّمَا', id: 'Sesungguhnya hanyalah (إِنَّ + مَا Zaa\'idah)', type: 'Huruf' },
      { ar: 'أَسَدٌ', id: 'Singa', type: 'Isim' },
      { ar: 'شَمْسٌ', id: 'Matahari', type: 'Isim' },
      { ar: 'رَخِيصٌ', id: 'Murah', type: 'Isim Sifat' },
      { ar: 'الجَوُّ مُعْتَدِلٌ', id: 'Cuaca cerah / sejuk', type: 'Jumlah' },
      { ar: 'الشَّبَابُ', id: 'Masa muda', type: 'Isim' },
      { ar: 'مَكْرُوهٌ', id: 'Dibenci', type: 'Isim Maf\'ul' },
      { ar: 'العُسْرُ / اليُسْرُ', id: 'Kesulitan / Kemudahan', type: 'Isim' },
      { ar: 'غُرْفَةُ الضُّيُوفِ', id: 'Ruang tamu', type: 'Idhafah' },
      { ar: 'تِلْفَازٌ', id: 'Televisi', type: 'Isim' }
    ]
  },
  10: {
    pekanNumber: 10,
    moduleIndex: 9,
    title: "Pekan 10: MATERI 10: Fa'il",
    arabicTitle: 'الفَاعِل',
    kitabReference:
      "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 3: Al-Fa'il (hlm. 72)",
    youtubeVideoId: 'YU0jde_cu4Q',
    youtubeTitle: 'Fail bagian pertama',
    youtubeChannel: 'Tadribul Lughah',
    videoItems: [
      {
        id: 'l2-p10-v1',
        youtubeVideoId: 'YU0jde_cu4Q',
        title: "Bagian 1: Pengertian, Syarat & 3 Bentuk Fa'il",
        channel: 'Tadribul Lughah'
      },
      {
        id: 'l2-p10-v2',
        youtubeVideoId: 'A1NcgkkGuwk',
        title: "Bagian 2: Fi'il Tetap Mufrad & Hukum Ta' Ta'nits",
        channel: 'Tadribul Lughah'
      }
    ],
    targetOutcome:
      "Memahami 3 syarat dan 3 bentuk Fa'il (Isim Mu'rab, Mabni, Mashdar Muawwal), kaidah Fi'il tetap Mufrad saat Fa'il Mutsanna/Jamak, serta hukum wajib dan bolehnya Ta' Ta'nits pada Fi'il.",
    summary:
      "Dua video pembahasan kitab Mukhtarot halaman 72 ini menguraikan golongan kelima dari Isim Marfu', yaitu Al-Fa'il (pelaku/subjek perbuatan). Bagian pertama membedah tiga syarat mutlak Fa'il—Isim Marfu', jatuh setelah Fi'il Mabni Ma'lum, dan menjadi pelaku—serta praktik I'rabnya pada berbagai tanda rafa' dan tiga bentuk Fa'il (Isim Mu'rab, Isim Mabni, dan Mashdar Muawwal). Bagian kedua melengkapi kaidah penyusunan Jumlah Fi'liyah: Fi'il wajib tetap Mufrad meski Fa'il-nya Mutsanna atau Jamak, dua kondisi wajib memberi Ta' Ta'nits pada Fi'il (Fa'il Mu'annats Haqiqi tanpa pemisah dan Dhamir Mustatir takdir هِيَ), tiga kondisi boleh memilih pakai atau tanpa Ta' Ta'nits (ada pemisah, Mu'annats Majazi, dan Jamak Taksir), serta prinsip bahwa setiap Fi'il Ma'lum pasti memiliki Fa'il yang terletak setelahnya.",
    points: [
      "Definisi & 3 syarat mutlak Fa'il (hlm. 72): (1) Isim Marfu', (2) jatuh setelah Fi'il Mabni Ma'lum (aktif), dan (3) merupakan pelaku/subjek dari perbuatan tersebut",
      "Posisi Fa'il selalu setelah Fi'il: jika Isim diletakkan sebelum Fi'il (seperti زَيْدٌ قَامَ atau الشَّمْسُ طَلَعَتْ), maka Isim di depan itu adalah Mubtada', bukan Fa'il",
      "Praktik I'rab Fa'il dengan tanda rafa'nya: Dhammah (Mufrad, Jamak Mu'annats Salim, Jamak Taksir), Alif (Mutsanna), dan Wawu (Jamak Mudzakkar Salim & Asma'ul Khamsah)",
      "Tiga bentuk Fa'il: (1) Isim Mu'rab (9 kategori Isim Mu'rab), (2) Isim Mabni (Isim Isyarah, Dhamir, Isim Maushul — fi mahalli raf'in), dan (3) Mashdar Muawwal (أَنْ + Fi'il Mudhari' atau أَنَّ + Isim & Khabarnya)",
      "Kaidah Fi'il tetap Mufrad: apabila Fa'il berupa Isim Zhahir Mutsanna atau Jamak, Fi'il tetap Mufrad tanpa tambahan Alif atau Wawu (قَامَ الرَّجُلَانِ dan قَامَ الرِّجَالُ, bukan قَامُوا الرِّجَالُ)",
      "Dua kondisi WAJIB memberi Ta' Ta'nits (تْ / تَـ) pada Fi'il: (1) Fa'il Mu'annats Haqiqi bersambung langsung (حَضَرَتْ زَيْنَبُ، تَحْضُرُ زَيْنَبُ), dan (2) Fa'il Dhamir Mustatir takdir هِيَ (الشَّمْسُ طَلَعَتْ، الشَّمْسُ تَطْلُعُ)",
      "Tiga kondisi BOLEH (tidak wajib) memberi Ta' Ta'nits pada Fi'il: (1) Mu'annats Haqiqi yang dipisah kata lain, (2) Fa'il Mu'annats Majazi, dan (3) Fa'il berupa Jamak Taksir",
      "Prinsip emas Jumlah Fi'liyah: di mana pun ada Fi'il Mabni Ma'lum, pasti ada Fa'il setelahnya (baik tampak sebagai Isim Zhahir/Dhamir Bariz maupun tersembunyi sebagai Dhamir Mustatir)"
    ],
    rules: [
      "Kaidah 3 Syarat Fa'il: Fa'il adalah Isim Marfu' yang jatuh setelah Fi'il Mabni Ma'lum dan berperan sebagai pelaku perbuatan.",
      "Kaidah 3 Bentuk Fa'il: Fa'il dapat berupa (1) Isim Mu'rab (9 kategori Isim Mu'rab), (2) Isim Mabni (fi mahalli raf'in), atau (3) Mashdar Muawwal (أَنْ + Fi'il Mudhari' / أَنَّ + Isim-Khabarnya).",
      "Kaidah Fi'il Tetap Mufrad: Jika Fa'il berupa Isim Zhahir Mutsanna atau Jamak, Fi'il tetap berbentuk Mufrad tanpa imbuhan Alif Tatsniyah atau Wawu Jama'ah.",
      "Kaidah Wajib Ta' Ta'nits: Fi'il wajib diberi Ta' Ta'nits apabila (1) Fa'il-nya Mu'annats Haqiqi tanpa pemisah, atau (2) Fa'il-nya Dhamir Mustatir yang kembali kepada Mu'annats (takdir هِيَ).",
      "Kaidah Boleh Ta' Ta'nits: Fi'il boleh diberi atau tanpa Ta' Ta'nits apabila (1) ada pemisah antara Fi'il dan Fa'il Mu'annats Haqiqi, (2) Fa'il-nya Mu'annats Majazi, atau (3) Fa'il-nya Jamak Taksir.",
      "Kaidah Keberadaan Fa'il: Setiap Fi'il Mabni Ma'lum wajib memiliki Fa'il setelahnya; jika tidak tampak Isim Zhahir, maka Fa'il-nya adalah Dhamir Mustatir."
    ],
    examples: [
      {
        ar: 'قَامَ زَيْدٌ — جَاءَتِ المُؤْمِنَاتُ — قَالَتِ الأَعْرَابُ آمَنَّا',
        tr: 'Zaid telah berdiri — Para mukminah telah datang — Orang-orang Arab badui berkata: Kami beriman',
        breakdown:
          "Fa'il Isim Mu'rab Marfu' dengan Dhammah: زَيْدٌ (Mufrad), المُؤْمِنَاتُ (Jamak Mu'annats Salim), dan الأَعْرَابُ (Jamak Taksir)."
      },
      {
        ar: 'ذَهَبَ الطَّالِبَانِ إِلَى المَدْرَسَةِ — صَامَ المُسْلِمُونَ شَهْرَ رَمَضَانَ — قَدِمَ أَبُو بَكْرٍ مِنْ مَكَّةَ',
        tr: 'Dua siswa pergi ke sekolah — Kaum muslimin berpuasa di bulan Ramadhan — Abu Bakar datang dari Makkah',
        breakdown:
          "Fa'il Isim Mu'rab dengan tanda rafa' huruf: الطَّالِبَانِ (Alif, Mutsanna), المُسْلِمُونَ (Wawu, Jamak Mudzakkar Salim), dan أَبُو (Wawu, Asma'ul Khamsah)."
      },
      {
        ar: 'نَجَحَ هٰذَا الطَّالِبُ — جَلَسْتُ — قَامَ الَّذِي...',
        tr: 'Siswa ini telah lulus — Aku telah duduk — Telah berdiri orang yang...',
        breakdown:
          "Fa'il berupa Isim Mabni (fi mahalli raf'in): هٰذَا (Isim Isyarah), تُ (Dhamir), dan الَّذِي (Isim Maushul)."
      },
      {
        ar: 'يَنْبَغِي أَنَّكَ فَائِزٌ — يَنْبَغِي أَنْ تَفُوزَ (تَأْوِيلُهُ: يَنْبَغِي فَوْزُكَ)',
        tr: 'Selayaknya engkau menang (takwil: selayaknya kemenanganmu)',
        breakdown:
          "Fa'il berupa Mashdar Muawwal setelah Fi'il Ma'lum يَنْبَغِي, baik dari أَنَّ + Isim-Khabar maupun أَنْ + Fi'il Mudhari' (begitu pula أَنَّكَ نَاجِحٌ / أَنْ تَنْجَحَ = نَجَاحُكَ)."
      },
      {
        ar: 'قَامَ الرَّجُلَانِ — قَامَ الرِّجَالُ',
        tr: 'Dua laki-laki itu telah berdiri — Para laki-laki itu telah berdiri',
        breakdown:
          "Fi'il قَامَ tetap Mufrad meski Fa'il-nya Mutsanna (الرَّجُلَانِ) atau Jamak (الرِّجَالُ); bentuk قَامُوا الرِّجَالُ keliru karena memunculkan dua Fa'il."
      },
      {
        ar: 'حَضَرَتْ زَيْنَبُ — تَحْضُرُ زَيْنَبُ',
        tr: 'Zainab telah hadir — Zainab sedang hadir',
        breakdown:
          "Wajib Ta' Ta'nits (kondisi 1): Fa'il زَيْنَبُ adalah Mu'annats Haqiqi yang langsung bersambung dengan Fi'il (salah jika حَضَرَ زَيْنَبُ)."
      },
      {
        ar: 'الشَّمْسُ طَلَعَتْ — الشَّمْسُ تَطْلُعُ',
        tr: 'Matahari itu telah terbit — Matahari itu sedang terbit',
        breakdown:
          "Wajib Ta' Ta'nits (kondisi 2): الشَّمْسُ adalah Mubtada', sedangkan Fa'il-nya adalah Dhamir Mustatir takdir هِيَ (salah jika الشَّمْسُ طَلَعَ)."
      },
      {
        ar: 'سَافَرَ / سَافَرَتِ اليَوْمَ فَاطِمَةُ — يَذْهَبُ / تَذْهَبُ الآنَ زَيْنَبُ إِلَى السُّوقِ',
        tr: 'Hari ini Fatimah bepergian — Sekarang Zainab pergi ke pasar',
        breakdown:
          "Boleh Ta' Ta'nits (kondisi 1): meski Fa'il-nya Mu'annats Haqiqi, ada pemisah (اليَوْمَ / الآنَ) antara Fi'il dan Fa'il."
      },
      {
        ar: 'طَلَعَ / طَلَعَتِ الشَّمْسُ — سَمِعَ / سَمِعَتْ أُذُنَايَ',
        tr: 'Matahari telah terbit — Kedua telingaku telah mendengar',
        breakdown:
          "Boleh Ta' Ta'nits (kondisi 2): Fa'il berupa Mu'annats Majazi (الشَّمْسُ dan أُذُنَايَ), sehingga boleh memakai Ta' Ta'nits maupun tidak."
      },
      {
        ar: 'قَالَ / قَالَتِ الأَعْرَابُ — قَالَ / قَالَتْ نِسْوَةٌ',
        tr: 'Orang-orang Arab badui berkata — Para wanita berkata',
        breakdown:
          "Boleh Ta' Ta'nits (kondisi 3): Fa'il berupa Jamak Taksir (الأَعْرَابُ dan نِسْوَةٌ), sehingga boleh pakai Ta' Ta'nits atau tanpa Ta' Ta'nits."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Manakah susunan Jumlah Fi\'liyah berikut yang BENAR ketika Fa\'il-nya berupa Isim Zhahir Jamak?',
        options: [
          'قَامَ الرِّجَالُ',
          'قَامُوا الرِّجَالُ',
          'قَامَا الرِّجَالُ',
          'الرِّجَالُ قَامَ (dengan الرِّجَالُ disebut Fa\'il)'
        ],
        correctIndex: 0,
        explanation:
          "Jika Fa'il berupa Isim Zhahir Mutsanna atau Jamak, Fi'il wajib tetap Mufrad (قَامَ الرِّجَالُ) tanpa tambahan Wawu Jama'ah."
      },
      {
        id: 2,
        question: 'Mengapa kalimat "الشَّمْسُ طَلَعَتْ" WAJIB menggunakan Ta\' Ta\'nits, berbeda dengan "طَلَعَ الشَّمْسُ" yang BOLEH tanpa Ta\' Ta\'nits?',
        arabicPrompt: 'الشَّمْسُ طَلَعَتْ  vs  طَلَعَ الشَّمْسُ',
        options: [
          "Karena pada الشَّمْسُ طَلَعَتْ Fa'il-nya adalah Dhamir Mustatir takdir هِيَ (wajib Ta' Ta'nits), sedangkan pada طَلَعَ الشَّمْسُ Fa'il-nya Isim Zhahir Mu'annats Majazi (boleh)",
          'Karena الشَّمْسُ termasuk Mu\'annats Haqiqi',
          'Karena طَلَعَ adalah Fi\'il Majhul',
          'Karena الشَّمْسُ adalah Jamak Taksir'
        ],
        correctIndex: 0,
        explanation:
          "Fa'il berupa Dhamir Mustatir yang kembali kepada Mu'annats (takdir هِيَ) mewajibkan Ta' Ta'nits pada Fi'il, sedangkan Fa'il Zhahir Mu'annats Majazi hukumnya boleh."
      },
      {
        id: 3,
        question: 'Pada kalimat "يَنْبَغِي أَنْ تَفُوزَ", manakah yang menjadi Fa\'il bagi Fi\'il يَنْبَغِي?',
        arabicPrompt: 'يَنْبَغِي أَنْ تَفُوزَ',
        options: [
          'Mashdar Muawwal "أَنْ تَفُوزَ" (ditakwil menjadi فَوْزُكَ)',
          'Huruf أَنْ saja',
          'Dhamir Mustatir takdir هُوَ',
          'Tidak memiliki Fa\'il'
        ],
        correctIndex: 0,
        explanation:
          "أَنْ + Fi'il Mudhari' membentuk Mashdar Muawwal yang dapat menempati posisi Fa'il (ditakwil menjadi فَوْزُكَ)."
      }
    ],
    vocabularies: [
      { ar: 'الفَاعِلُ', id: 'Pelaku / subjek setelah Fi\'il Ma\'lum', type: 'Isim' },
      { ar: 'فِعْلٌ مَبْنِيٌّ لِلْمَعْلُومِ', id: 'Kata kerja aktif (diketahui pelakunya)', type: "Fi'il" },
      { ar: 'تَاءُ التَّأْنِيثِ', id: "Huruf Ta' penanda Mu'annats pada Fi'il", type: 'Huruf' },
      { ar: 'مُؤَنَّثٌ حَقِيقِيٌّ', id: "Mu'annats biologis (manusia/hewan betina)", type: 'Isim' },
      { ar: 'مُؤَنَّثٌ مَجَازِيٌّ', id: "Mu'annats kiasan (benda/anggota tubuh)", type: 'Isim' },
      { ar: 'ضَمِيرٌ مُسْتَتِرٌ', id: 'Kata ganti tersembunyi (tidak tampak)', type: 'Isim' },
      { ar: 'قَامَ', id: 'Berdiri', type: "Fi'il Madhi" },
      { ar: 'قَدِمَ', id: 'Datang / tiba', type: "Fi'il Madhi" },
      { ar: 'يَنْبَغِي', id: 'Selayaknya / sepantasnya', type: "Fi'il Mudhari'" },
      { ar: 'فَوْزٌ', id: 'Kemenangan / keberhasilan', type: 'Isim' },
      { ar: 'الشَّمْسُ', id: 'Matahari', type: 'Isim' },
      { ar: 'طَلَعَتْ', id: 'Telah terbit', type: "Fi'il Madhi" },
      { ar: 'أُذُنَايَ', id: 'Kedua telingaku', type: 'Isim Mutsanna' },
      { ar: 'الأَعْرَابُ', id: 'Orang-orang Arab badui', type: 'Jamak Taksir' },
      { ar: 'نِسْوَةٌ', id: 'Para wanita', type: 'Jamak Taksir' }
    ]
  },
  11: {
    pekanNumber: 11,
    moduleIndex: 10,
    title: "Pekan 11: MATERI 11: Naibul Fa'il",
    arabicTitle: 'نَائِبُ الفَاعِل',
    kitabReference:
      "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 4: Naibul Fa'il (hlm. 75–76)",
    youtubeVideoId: 'NB1sS6M3hYM',
    youtubeTitle: 'NAIBUL FAIL bagian 1',
    youtubeChannel: 'Tadribul Lughah',
    videoItems: [
      {
        id: 'l2-p11-v1',
        youtubeVideoId: 'NB1sS6M3hYM',
        title: "Bagian 1: Pengertian, Pembentukan & 4 Bentuk Naibul Fa'il",
        channel: 'Tadribul Lughah'
      },
      {
        id: 'l2-p11-v2',
        youtubeVideoId: 'QUaIcO1lyLs',
        title: "Bagian 2: Fi'il Tetap Mufrad & Hukum Ta' Ta'nits pada Fi'il Majhul",
        channel: 'Tadribul Lughah'
      }
    ],
    targetOutcome:
      "Memahami definisi, cara pembentukan, dan 4 bentuk Naibul Fa'il (Isim Mu'rab, Mabni, Mashdar Muawwal, dan Mashdar Sharih), serta kaidah Fi'il Majhul tetap Mufrad dan hukum Ta' Ta'nits.",
    summary:
      "Dua video pembahasan kitab Mukhtarot halaman 75–76 ini menguraikan golongan keenam dari Isim Marfu', yaitu Naibul Fa'il (pengganti pelaku, dengan rumus kitab ن ف). Bagian pertama menjelaskan hakikat Naibul Fa'il sebagai Isim Marfu' yang jatuh setelah Fi'il Mabni Majhul (pasif) untuk menempati posisi Fa'il yang dibuang, cara mengubah kalimat aktif menjadi pasif (termasuk Fi'il yang memiliki lebih dari satu Maf'ul Bih), serta empat bentuk Naibul Fa'il: Isim Mu'rab, Isim Mabni, Mashdar Muawwal, dan Mashdar Sharih (Maf'ul Muthlaq). Bagian kedua menegaskan bahwa ketentuan Naibul Fa'il sejajar dengan Fa'il: Fi'il Majhul wajib tetap Mufrad ketika Naibul Fa'il-nya Zhahir Mutsanna atau Jamak, terdapat 2 kondisi wajib Ta' Ta'nits dan 3 kondisi boleh Ta' Ta'nits, serta setiap Fi'il Majhul pasti memiliki Naibul Fa'il setelahnya.",
    points: [
      "Definisi & rumus Naibul Fa'il (hlm. 75, rumus ن ف): Isim Marfu' yang jatuh setelah Fi'il Mabni Majhul (pasif) dan menempati posisi Fa'il yang dibuang karena sudah diketahui atau tidak diketahui",
      "Proses pembentukan kalimat pasif: Fa'il dibuang, Fi'il diubah menjadi Mabni Majhul, dan Maf'ul Bih (yang semula Manshub) dirafa' menjadi Naibul Fa'il (misal قَضَى اللهُ الأَمْرَ menjadi قُضِيَ الأَمْرُ)",
      "Fi'il dengan lebih dari satu Maf'ul Bih: hanya Maf'ul Bih pertama yang dirafa' menjadi Naibul Fa'il, sedangkan Maf'ul Bih kedua tetap Manshub (أُعْطِيَ النَّاجِحُ جَائِزَةً)",
      "Empat bentuk Naibul Fa'il: (1) Isim Mu'rab (9 kategori Isim Mu'rab), (2) Isim Mabni (Dhamir & Isim Maushul, fi mahalli raf'in), (3) Mashdar Muawwal (أَنَّ/أَنْ), dan (4) Mashdar Sharih / Maf'ul Muthlaq (نَفْخَةٌ وَاحِدَةٌ)",
      "Kaidah Fi'il Majhul tetap Mufrad (hlm. 76): jika Naibul Fa'il berupa Isim Zhahir Mutsanna atau Jamak, Fi'il tetap Mufrad (ضُرِبَ الوَلَدَانِ dan ضُرِبَ الأَوْلَادُ, bukan ضُرِبُوا الأَوْلَادُ)",
      "Dua kondisi WAJIB Ta' Ta'nits pada Fi'il Majhul: (1) Naibul Fa'il Mu'annats Haqiqi langsung tanpa pemisah (نُصِرَتْ زَيْنَبُ، تُنْصَرُ زَيْنَبُ), dan (2) Naibul Fa'il Dhamir Mustatir takdir هِيَ (الحَقِيبَةُ سُرِقَتْ)",
      "Tiga kondisi BOLEH (tidak wajib) Ta' Ta'nits pada Fi'il Majhul: (1) Mu'annats Haqiqi yang dipisah kata lain, (2) Mu'annats Majazi (قُطِفَ / قُطِفَتِ الوَرْدَةُ), dan (3) Jamak Taksir (بُنِيَ / بُنِيَتِ المَصَانِعُ)",
      "Prinsip dasar Jumlah Fi'liyah Pasif: setiap Fi'il Mabni Majhul wajib memiliki Naibul Fa'il setelahnya (baik Isim Zhahir, Dhamir Bariz, maupun Dhamir Mustatir)"
    ],
    rules: [
      "Kaidah Naibul Fa'il: Isim Marfu' yang jatuh setelah Fi'il Mabni Majhul dan menempati kedudukan Fa'il yang dibuang.",
      "Kaidah Dua Maf'ul Bih: Apabila Fi'il memiliki dua Maf'ul Bih lalu dimajhulkan, Maf'ul Bih pertama menjadi Naibul Fa'il (Marfu') dan Maf'ul Bih kedua tetap menjadi Maf'ul Bih (Manshub).",
      "Kaidah 4 Bentuk Naibul Fa'il: Naibul Fa'il dapat berupa (1) Isim Mu'rab, (2) Isim Mabni (fi mahalli raf'in), (3) Mashdar Muawwal, atau (4) Mashdar Sharih (Maf'ul Muthlaq).",
      "Kaidah Fi'il Majhul Tetap Mufrad: Jika Naibul Fa'il berupa Isim Zhahir Mutsanna atau Jamak, Fi'il tetap berbentuk Mufrad; tanda Jamak hanya dipakai bila Isim didahulukan sebagai Mubtada' (الأَوْلَادُ ضُرِبُوا).",
      "Kaidah Wajib Ta' Ta'nits pada Fi'il Majhul: Wajib memakai Ta' Ta'nits jika Naibul Fa'il berupa Mu'annats Haqiqi tanpa pemisah atau Dhamir Mustatir takdir هِيَ.",
      "Kaidah Boleh Ta' Ta'nits pada Fi'il Majhul: Boleh memakai atau tanpa Ta' Ta'nits jika Naibul Fa'il Mu'annats Haqiqi yang dipisah, Mu'annats Majazi, atau Jamak Taksir."
    ],
    examples: [
      {
        ar: 'قُضِيَ الأَمْرُ — قُتِلَ أَصْحَابُ الأُخْدُودِ — صِيدَ الغَزَالُ',
        tr: 'Urusan itu telah diputuskan — Binasalah orang-orang yang membuat parit — Rusa itu telah diburu',
        breakdown:
          "Naibul Fa'il Isim Mu'rab Marfu' dengan Dhammah setelah Fi'il Madhi Majhul (asal aktif: قَضَى اللهُ الأَمْرَ، قَتَلَ اللهُ أَصْحَابَ الأُخْدُودِ، صَادَ الصَّائِدُ الغَزَالَ)."
      },
      {
        ar: 'تُقْرَأُ سُورَةُ البَقَرَةِ فِي البَيْتِ — تُكْتَبُ الرِّسَالَةُ — تُقَامُ دَوْرَةُ اللُّغَةِ العَرَبِيَّةِ',
        tr: 'Surat Al-Baqarah dibaca di rumah — Surat itu ditulis — Kursus bahasa Arab diselenggarakan',
        breakdown:
          "Fi'il Mudhari' Majhul memakai huruf Mudhara'ah تُـ karena Naibul Fa'il-nya Mu'annats (سُورَةُ، الرِّسَالَةُ، دَوْرَةُ)."
      },
      {
        ar: 'أُعْطِيَ النَّاجِحُ جَائِزَةً',
        tr: 'Orang yang lulus itu diberi hadiah',
        breakdown:
          "Asalnya أَعْطَى الأُسْتَاذُ النَّاجِحَ جَائِزَةً; Maf'ul Bih pertama (النَّاجِحُ) dirafa' sebagai Naibul Fa'il, sedangkan Maf'ul Bih kedua (جَائِزَةً) tetap Manshub."
      },
      {
        ar: 'ضُرِبْتُمْ — ضُرِبْتُ — يُقَاتَلُ الَّذِينَ كَفَرُوا',
        tr: 'Kalian telah dipukul — Aku telah dipukul — Orang-orang kafir itu diperangi',
        breakdown:
          "Naibul Fa'il berupa Isim Mabni (fi mahalli raf'in): Dhamir تُمْ dan تُ (asal ضَرَبَكُمُ / ضَرَبَنِي الرَّجُلُ) serta Isim Maushul الَّذِينَ."
      },
      {
        ar: 'يُعْرَفُ أَنَّكَ نَاجِحٌ / يُعْرَفُ أَنْ تَنْجَحَ — عُلِمَ أَنَّ مُحَمَّدًا صَابِرٌ',
        tr: 'Diketahui bahwa engkau lulus (takwil: نَجَاحُكَ) — Diketahui bahwa Muhammad sabar (takwil: صَبْرُ مُحَمَّدٍ)',
        breakdown:
          "Naibul Fa'il berupa Mashdar Muawwal dari أَنَّ + Isim-Khabarnya atau أَنْ + Fi'il Mudhari'."
      },
      {
        ar: 'فَإِذَا نُفِخَ فِي الصُّورِ نَفْخَةٌ وَاحِدَةٌ',
        tr: 'Maka apabila sangkakala ditiup dengan sekali tiupan',
        breakdown:
          "Naibul Fa'il berupa Mashdar Sharih / Maf'ul Muthlaq (نَفْخَةٌ, asalnya Manshub نَفْخَةً setelah نَفَخَ إِسْرَافِيلُ)."
      },
      {
        ar: 'ضُرِبَ الوَلَدَانِ — ضُرِبَ الأَوْلَادُ (الأَوْلَادُ ضُرِبُوا)',
        tr: 'Dua anak itu dipukul — Anak-anak itu dipukul',
        breakdown:
          "Fi'il Majhul tetap Mufrad bila Naibul Fa'il-nya Isim Zhahir Mutsanna/Jamak (salah: ضُرِبُوا الأَوْلَادُ); tanda Jamak dipakai jika didahulukan sebagai Mubtada' (الأَوْلَادُ ضُرِبُوا)."
      },
      {
        ar: 'نُصِرَتْ زَيْنَبُ / تُنْصَرُ زَيْنَبُ — الحَقِيبَةُ سُرِقَتْ / تُسْرَقُ',
        tr: 'Zainab ditolong — Tas itu dicuri',
        breakdown:
          "Dua kondisi WAJIB Ta' Ta'nits pada Fi'il Majhul: Mu'annats Haqiqi tanpa pemisah (زَيْنَبُ) dan Naibul Fa'il Dhamir Mustatir takdir هِيَ (kembali ke الحَقِيبَةُ)."
      },
      {
        ar: 'نُصِرَ / نُصِرَتْ أَمْسِ المَرِيضَةُ — قُطِفَ / قُطِفَتِ الوَرْدَةُ — بُنِيَ / بُنِيَتِ المَصَانِعُ',
        tr: 'Kemarin pasien wanita itu ditolong — Mawar itu dipetik — Pabrik-pabrik itu dibangun',
        breakdown:
          "Tiga kondisi BOLEH Ta' Ta'nits: Mu'annats Haqiqi ada pemisah (أَمْسِ), Mu'annats Majazi (الوَرْدَةُ), dan Jamak Taksir (المَصَانِعُ; begitu pula يُكْرَمُ / تُكْرَمُ الضُّيُوفُ)."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Jika kalimat aktif "أَعْطَى الأُسْتَاذُ النَّاجِحَ جَائِزَةً" diubah menjadi kalimat pasif (Majhul), manakah bentuk yang BENAR?',
        arabicPrompt: 'أَعْطَى الأُسْتَاذُ النَّاجِحَ جَائِزَةً',
        options: [
          'أُعْطِيَ النَّاجِحُ جَائِزَةً',
          'أُعْطِيَ النَّاجِحُ جَائِزَةٌ',
          'أُعْطِيَ النَّاجِحَ جَائِزَةٌ',
          'أُعْطِيَ الأُسْتَاذُ النَّاجِحُ جَائِزَةً'
        ],
        correctIndex: 0,
        explanation:
          "Fa'il (الأُسْتَاذُ) dibuang, Maf'ul Bih pertama (النَّاجِحُ) dirafa' sebagai Naibul Fa'il, dan Maf'ul Bih kedua (جَائِزَةً) tetap Manshub."
      },
      {
        id: 2,
        question: 'Manakah kalimat berikut yang termasuk contoh Naibul Fa\'il berupa Mashdar Sharih (Maf\'ul Muthlaq)?',
        options: [
          'فَإِذَا نُفِخَ فِي الصُّورِ نَفْخَةٌ وَاحِدَةٌ',
          'يُعْرَفُ أَنَّكَ نَاجِحٌ',
          'يُقَاتَلُ الَّذِينَ كَفَرُوا',
          'صِيدَ الغَزَالُ'
        ],
        correctIndex: 0,
        explanation:
          "نَفْخَةٌ adalah Mashdar Sharih (asalnya Maf'ul Muthlaq نَفْخَةً) yang dirafa' menempati posisi Naibul Fa'il."
      },
      {
        id: 3,
        question: 'Pada kondisi manakah Fi\'il Majhul HANYA BOLEH (tidak wajib) diberi Ta\' Ta\'nits?',
        options: [
          'بُنِيَ / بُنِيَتِ المَصَانِعُ (Naibul Fa\'il berupa Jamak Taksir)',
          'نُصِرَتْ زَيْنَبُ (Mu\'annats Haqiqi langsung setelah Fi\'il)',
          'الحَقِيبَةُ سُرِقَتْ (Dhamir Mustatir takdir هِيَ)',
          'تُنْصَرُ زَيْنَبُ (Mu\'annats Haqiqi langsung setelah Fi\'il)'
        ],
        correctIndex: 0,
        explanation:
          "Jamak Taksir (المَصَانِعُ), Mu'annats Majazi, dan Mu'annats Haqiqi yang dipisah kata lain termasuk tiga kondisi yang membolehkan pakai atau tanpa Ta' Ta'nits."
      }
    ],
    vocabularies: [
      { ar: 'نَائِبُ الفَاعِلِ', id: "Pengganti pelaku setelah Fi'il Majhul", type: 'Isim' },
      { ar: 'فِعْلٌ مَبْنِيٌّ لِلْمَجْهُولِ', id: 'Kata kerja pasif', type: "Fi'il" },
      { ar: 'قُضِيَ', id: 'Telah diputuskan', type: "Fi'il Madhi Majhul" },
      { ar: 'الأُخْدُودُ', id: 'Parit', type: 'Isim' },
      { ar: 'الغَزَالُ', id: 'Rusa / kijang', type: 'Isim' },
      { ar: 'دَوْرَةٌ', id: 'Kursus / daurah', type: 'Isim' },
      { ar: 'جَائِزَةٌ', id: 'Hadiah', type: 'Isim' },
      { ar: 'الصُّورُ', id: 'Sangkakala', type: 'Isim' },
      { ar: 'نَفْخَةٌ', id: 'Satu tiupan', type: 'Mashdar' },
      { ar: 'الحَقِيبَةُ', id: 'Tas', type: 'Isim' },
      { ar: 'سُرِقَتْ', id: 'Telah dicuri', type: "Fi'il Madhi Majhul" },
      { ar: 'الوَرْدَةُ', id: 'Bunga mawar', type: 'Isim' },
      { ar: 'المَصَانِعُ', id: 'Pabrik-pabrik', type: 'Jamak Taksir' },
      { ar: 'الضُّيُوفُ', id: 'Para tamu', type: 'Jamak Taksir' }
    ]
  },
  12: {
    pekanNumber: 12,
    moduleIndex: 11,
    title: "Pekan 12: MATERI 12: Pengikut Isim yang Marfu' Bagian Na'at",
    arabicTitle: 'التَّوَابِعُ المَرْفُوعَةُ (النَّعْت)',
    kitabReference:
      "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 5: At-Tawabi' (An-Na'at, hlm. 78)",
    youtubeVideoId: '4OwoJNEEVq0',
    youtubeTitle: 'naat manut bagian 1',
    youtubeChannel: 'Tadribul Lughah',
    videoItems: [
      {
        id: 'l2-p12-v1',
        youtubeVideoId: '4OwoJNEEVq0',
        title: "Bagian 1: Pengertian, Na'at Haqiqi & 3 Bentuknya",
        channel: 'Tadribul Lughah'
      },
      {
        id: 'l2-p12-v2',
        youtubeVideoId: 'oJ2vTriQm_0',
        title: "Bagian 2: Na'at Sababi, Rumus NIAT & Faidah Latihan",
        channel: 'Tadribul Lughah'
      }
    ],
    targetOutcome:
      "Memahami kedudukan Na'at sebagai Tawabi' pertama, membedakan Na'at Haqiqi (rumus NIAT dan 3 bentuknya) dengan Na'at Sababi beserta kaidah kesesuaian dan rabith-nya.",
    summary:
      "Dua video pembahasan kitab Mukhtarot halaman 78 ini mengawali bab At-Tawabi' lil-Ism al-Marfu' (4 pengikut I'rab: Na'at, 'Athaf, Taukid, Badal) dengan fokus pada Na'at (rumus kitab ن). Bagian pertama menjelaskan pengertian Na'at sebagai pengikut I'rab yang memberi sifat pada Isim sebelumnya (Man'ut), syarat kesesuaian Na'at Haqiqi dalam 4 hal—yang diringkas dengan akronim NIAT (Nau', I'rab, 'Adad, Ta'yin)—serta tiga bentuk Na'at Haqiqi (Isim Zhahir/Mufrad, Syibhul Jumlah, dan Jumlah setelah Isim Nakirah). Bagian kedua membedah Na'at Sababi yang mensifati Isim Marfu' setelahnya yang berhubungan dengan Man'ut lewat Dhamir pengikat (rabith), disertai kaidah khususnya (selalu Mufrad, ikut Man'ut pada I'rab & Ta'yin, dan ikut Isim Marfu' setelahnya pada Nau'/jenis) serta berbagai faidah latihan seperti Jamak Taksir ghairu 'aqil, Na'at berbilang, dan Na'at dari Isim Jamid/Mashdar/Nisbah.",
    points: [
      "Kedudukan Na'at (hlm. 78, rumus ن): pengikut I'rab (Tawabi') pertama yang berfungsi memberi sifat kepada Isim sebelumnya (Man'ut); jika Man'ut Marfu', Na'at ikut Marfu'",
      "Pembagian Na'at ada dua: Na'at Haqiqi (mensifati Man'ut itu sendiri) dan Na'at Sababi (mensifati Isim Marfu' setelahnya yang masih terkait dengan Man'ut)",
      "Rumus kesesuaian Na'at Haqiqi — NIAT: wajib cocok dengan Man'ut dalam 4 aspek, yaitu Nau' (jenis Mudzakkar/Mu'annats), I'rab (Rafa'/Nashab/Jar), 'Adad (Mufrad/Mutsanna/Jamak), dan Ta'yin (Ma'rifah/Nakirah)",
      "Tiga bentuk Na'at Haqiqi: (1) Isim Zhahir/Mufrad (عَمَلٌ نَافِعٌ), (2) Syibhul Jumlah setelah Isim Nakirah (رَجُلٌ مِنْ بَنِي إِسْرَائِيلَ / تَحْتَ الشَّجَرَةِ), dan (3) Jumlah Fi'liyah atau Ismiyah setelah Isim Nakirah (عَمَلٌ يُفِيدُ / يَوْمٌ بَرْدُهُ شَدِيدٌ)",
      "Pembeda penting Na'at vs Hal: Jumlah atau Syibhul Jumlah setelah Isim Nakirah berstatus Na'at, sedangkan setelah Isim Ma'rifah (seperti جَاءَ عَلِيٌّ يَحْمِلُ كِتَابًا) berstatus Hal, bukan Na'at",
      "Empat kaidah Na'at Sababi: (1) selalu Mufrad (دَائِمًا مُفْرَدٌ), (2) mengikuti Man'ut dalam I'rab & Ta'yin, (3) mengikuti Isim Marfu' setelahnya dalam Nau'/jenis, dan (4) Isim Marfu' setelahnya wajib memiliki Dhamir pengikat (rabith) yang kembali kepada Man'ut",
      "Faidah khusus Jamak Taksir ghairu 'aqil: diperlakukan sebagai Mufrad Mu'annats sehingga Na'at-nya Mufrad Mu'annats (الأَقْلَامُ المَكْسُورَةُ عَلَى المَكْتَبِ)",
      "Faidah variasi Na'at: Na'at boleh berbilang untuk satu Man'ut, serta dapat berasal dari Isim Mashdar/Jamid bermakna sifat (ثِقَةٌ، عَدْلٌ), Isim Isyarah (هٰذَا), maupun Isim Nisbah (عَرَبِيًّا، مِصْرِيًّا)"
    ],
    rules: [
      "Kaidah Na'at Haqiqi (NIAT): Na'at Haqiqi wajib sesuai dengan Man'ut dalam 4 hal sekaligus — Nau' (jenis), I'rab, 'Adad (bilangan), dan Ta'yin (Ma'rifah/Nakirah).",
      "Kaidah Na'at Jumlah & Syibhul Jumlah: Jumlah (Fi'liyah/Ismiyah) dan Syibhul Jumlah hanya menjadi Na'at apabila Man'ut-nya berupa Isim Nakirah; bila setelah Ma'rifah, statusnya adalah Hal.",
      "Kaidah Na'at Sababi: Na'at Sababi selalu berbentuk Mufrad, mengikuti Man'ut dalam I'rab dan Ta'yin, mengikuti Isim Marfu' setelahnya dalam Nau' (Mudzakkar/Mu'annats), dan Isim Marfu' tersebut wajib membawa Dhamir yang kembali kepada Man'ut.",
      "Kaidah Jamak Taksir Ghairu 'Aqil: Jamak Taksir untuk benda tidak berakal dihukumi Mufrad Mu'annats sehingga disifati dengan Na'at Mufrad Mu'annats."
    ],
    examples: [
      {
        ar: 'جَاءَ الرَّجُلُ الفَاضِلُ — عَلَى المَكْتَبِ كِتَابٌ جَيِّدٌ',
        tr: 'Laki-laki yang utama itu telah datang — Di atas meja ada buku yang bagus',
        breakdown:
          "Na'at Haqiqi bentuk Isim Mufrad: الفَاضِلُ (Ma'rifah, Marfu') mensifati الرَّجُلُ, dan جَيِّدٌ (Nakirah, Marfu') mensifati كِتَابٌ."
      },
      {
        ar: 'رَجُلٌ فَاضِلٌ — رَجُلَانِ فَاضِلَانِ — رِجَالٌ فُضَلَاءُ — نِسَاءٌ فَاضِلَاتٌ',
        tr: 'Seorang laki-laki utama — Dua laki-laki utama — Para laki-laki utama — Para wanita utama',
        breakdown:
          "Penerapan lengkap kesesuaian NIAT pada Na'at Haqiqi dalam Mufrad, Mutsanna, dan Jamak (salah: نِسَاءٌ فَاضِلٌ karena tidak sesuai jenis dan bilangan)."
      },
      {
        ar: 'جَاءَ رَجُلٌ مِنْ بَنِي إِسْرَائِيلَ — رَجُلٌ تَحْتَ الشَّجَرَةِ',
        tr: 'Datang seorang laki-laki dari Bani Israil — Seorang laki-laki di bawah pohon',
        breakdown:
          "Na'at Haqiqi bentuk Syibhul Jumlah (Jar-Majrur dan Zharaf) yang jatuh setelah Isim Nakirah (رَجُلٌ)."
      },
      {
        ar: 'هٰذَا عَمَلٌ يُفِيدُ — يَوْمٌ بَرْدُهُ شَدِيدٌ',
        tr: 'Ini adalah amal yang bermanfaat — Suatu hari yang dinginnya sangat menyengat',
        breakdown:
          "Na'at Haqiqi bentuk Jumlah Fi'liyah (يُفِيدُ) dan Jumlah Ismiyah (بَرْدُهُ شَدِيدٌ) setelah Man'ut Nakirah (عَمَلٌ dan يَوْمٌ)."
      },
      {
        ar: 'جَاءَ الرَّجُلُ الفَاضِلُ أَخُوهُ — جَاءَ الرَّجُلُ الفَاضِلَةُ أُمُّهُ',
        tr: 'Telah datang laki-laki yang saudaranya utama — Telah datang laki-laki yang ibunya utama',
        breakdown:
          "Na'at Sababi: الفَاضِلُ (Mudzakkar mengikuti أَخُوهُ) dan الفَاضِلَةُ (Mu'annats mengikuti أُمُّهُ); keduanya tetap Marfu' dan Ma'rifah mengikuti الرَّجُلُ."
      },
      {
        ar: 'جَاءَتِ النِّسَاءُ الفَاضِلُ أَبُوهُنَّ — جَاءَ الطُّلَّابُ الكَرِيمَةُ أُمَّهَاتُهُمْ',
        tr: 'Telah datang para wanita yang ayah mereka utama — Telah datang para siswa yang ibu-ibu mereka mulia',
        breakdown:
          "Na'at Sababi selalu Mufrad (الفَاضِلُ / الكَرِيمَةُ, bukan فَاضِلَاتٌ) meski Man'ut-nya Jamak; jenisnya ikut Isim Marfu' setelahnya dan Dhamir هُنَّ / هُمْ kembali ke Man'ut."
      },
      {
        ar: 'الأَقْلَامُ المَكْسُورَةُ عَلَى المَكْتَبِ — هٰذَا رَجُلٌ عَدْلٌ / ثِقَةٌ',
        tr: 'Pena-pena yang patah itu di atas meja — Ini laki-laki yang adil / terpercaya',
        breakdown:
          "Faidah latihan: الأَقْلَامُ (Jamak Taksir ghairu 'aqil) memakai Na'at Mufrad Mu'annats (المَكْسُورَةُ), serta Mashdar (عَدْلٌ / ثِقَةٌ) dapat menjadi Na'at."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Apa kepanjangan rumus NIAT sebagai 4 aspek kesesuaian antara Na\'at Haqiqi dan Man\'ut-nya?',
        options: [
          "Nau' (jenis), I'rab, 'Adad (bilangan), dan Ta'yin (Ma'rifah/Nakirah)",
          "Nakirah, Idhafah, 'Amil, dan Tamyiz",
          "Nisbah, Isyarah, 'Athaf, dan Taukid",
          "Naibul Fa'il, I'rab, 'Adad, dan Ta'nits"
        ],
        correctIndex: 0,
        explanation:
          "Na'at Haqiqi wajib mencocoki Man'ut pada 4 hal yang disingkat NIAT: Nau' (jenis), I'rab, 'Adad (bilangan), dan Ta'yin (Ma'rifah/Nakirah)."
      },
      {
        id: 2,
        question: 'Manakah susunan Na\'at Sababi berikut yang BENAR secara kaidah?',
        options: [
          'جَاءَتِ النِّسَاءُ الفَاضِلُ أَبُوهُنَّ',
          'جَاءَتِ النِّسَاءُ الفَاضِلَاتُ أَبُوهُنَّ',
          'جَاءَ الرِّجَالُ الفَاضِلُ أُمُّهُ',
          'جَاءَ الرَّجُلُ الفَاضِلُ أُمُّهُ'
        ],
        correctIndex: 0,
        explanation:
          "Na'at Sababi wajib selalu Mufrad (الفَاضِلُ), jenisnya mengikuti Isim Marfu' setelahnya (أَبُو = Mudzakkar), dan Dhamir هُنَّ kembali ke Man'ut (النِّسَاءُ)."
      },
      {
        id: 3,
        question: 'Mengapa klausa "يَحْمِلُ كِتَابًا" pada kalimat "جَاءَ عَلِيٌّ يَحْمِلُ كِتَابًا" BUKAN Na\'at melainkan Hal?',
        arabicPrompt: 'جَاءَ عَلِيٌّ يَحْمِلُ كِتَابًا',
        options: [
          "Karena Isim sebelumnya (عَلِيٌّ) adalah Isim Ma'rifah, sedangkan Jumlah menjadi Na'at hanya setelah Isim Nakirah",
          "Karena يَحْمِلُ adalah Fi'il Mudhari'",
          "Karena كِتَابًا berstatus Manshub",
          "Karena Jumlah Fi'liyah tidak pernah bisa menjadi Na'at"
        ],
        correctIndex: 0,
        explanation:
          "Jumlah atau Syibhul Jumlah setelah Isim Nakirah berkedudukan sebagai Na'at, sedangkan setelah Isim Ma'rifah berkedudukan sebagai Hal."
      }
    ],
    vocabularies: [
      { ar: 'النَّعْتُ / المَنْعُوتُ', id: 'Kata sifat / kata yang disifati', type: 'Isim' },
      { ar: 'النَّعْتُ الحَقِيقِيُّ', id: "Na'at yang mensifati Man'ut secara langsung", type: 'Isim' },
      { ar: 'النَّعْتُ السَّبَبِيُّ', id: "Na'at yang mensifati Isim setelahnya yang terkait Man'ut", type: 'Isim' },
      { ar: 'الفَاضِلُ', id: 'Yang utama / mulia', type: 'Isim' },
      { ar: 'فُضَلَاءُ', id: 'Orang-orang yang utama', type: 'Jamak Taksir' },
      { ar: 'عَمَلٌ نَافِعٌ', id: 'Amal yang bermanfaat', type: 'Idhafah / Sifat' },
      { ar: 'بَرْدٌ شَدِيدٌ', id: 'Dingin yang sangat menyengat', type: 'Isim' },
      { ar: 'المَكْسُورَةُ', id: 'Yang patah / pecah', type: "Isim Maf'ul" },
      { ar: 'ثِقَةٌ', id: 'Terpercaya', type: 'Mashdar' },
      { ar: 'عَدْلٌ', id: 'Adil', type: 'Mashdar' },
      { ar: 'طَبِيبَةٌ شَهِيرَةٌ', id: 'Dokter wanita yang terkenal', type: 'Isim' },
      { ar: 'الكَرِيمُ', id: 'Yang mulia / dermawan', type: 'Isim' }
    ]
  },
  13: {
    pekanNumber: 13,
    moduleIndex: 12,
    title: "Pekan 13: MATERI 13: Pengikut Isim yang Marfu' Bagian Athaf",
    arabicTitle: 'التَّوَابِعُ المَرْفُوعَةُ (العَطْف)',
    kitabReference:
      "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 5: At-Tawabi' (Al-'Athaf)",
    youtubeVideoId: '3sRl1PFzwWM',
    youtubeTitle: 'Athaf lv 2',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Memahami definisi 'Athaf (Ma'thuf dan Ma'thuf 'Alaih), membedakan makna serta syarat penggunaan 9 huruf 'Athaf (وَ، فَ، ثُمَّ، أَوْ، أَمْ، لَا، لٰكِنْ، بَلْ، حَتَّى), dan mengenali 'Athaf antar-jumlah.",
    summary:
      "Video pembahasan kitab Mukhtarot ini menguraikan Tawabi' yang kedua, yaitu Al-'Athaf — pengikut I'rab (Ma'thuf) yang dihubungkan dengan kata sebelumnya (Ma'thuf 'Alaih) melalui salah satu huruf 'Athaf. Penjelasan difokuskan pada 9 huruf 'Athaf beserta nuansa makna dan syaratnya masing-masing: وَ (sekadar menggabungkan tanpa urutan), فَ (berurutan langsung/singkat), ثُمَّ (berurutan dengan selang waktu lama), أَوْ (pilihan atau keraguan), أَمْ (menuntut penentuan dengan istifham أَ), لَا (menafikan hukum dari Ma'thuf), لٰكِنْ (istidrak/tetapi dengan 3 syarat ketat agar tidak tertukar dengan لٰكِنَّ), بَلْ ('bahkan' setelah kalimat positif atau 'tetapi' setelah kalimat negatif), dan حَتَّى (ghayah/hingga, dibedakan dari حَتَّى huruf Jar). Di akhir materi juga diperlihatkan bahwa 'Athaf mengikuti status I'rabnya (bukan selalu sama tandanya) serta dapat menghubungkan Jumlah dengan Jumlah.",
    points: [
      "Definisi 'Athaf: pengikut I'rab (Ma'thuf) yang diantarai oleh salah satu huruf 'Athaf antara dirinya dan kata yang diikuti (Ma'thuf 'Alaih); yang diikuti adalah status I'rabnya (bukan harus sama alamat/tandanya, misal أَبُو بَكْرٍ فَعُمَرُ)",
      "Tiga huruf gabungan & urutan: وَ (مُطْلَقُ الجَمْعِ — sekadar menggabungkan tanpa urutan), فَ (التَّرْتِيبُ وَالتَّعْقِيبُ — berurutan langsung/singkat), dan ثُمَّ (التَّرْتِيبُ وَالتَّرَاخِي — berurutan dengan selang waktu lama)",
      "Perbedaan أَوْ dan أَمْ: أَوْ untuk pilihan (التَّخْيِير) atau keraguan (الشَّكّ) dan boleh didahului هَلْ/أَ, sedangkan أَمْ untuk menuntut penentuan (طَلَبُ التَّعْيِين) dan hanya dipakai bersama hamzah istifham (أَ), bukan هَلْ",
      "Huruf لَا ('Athaf): menafikan hukum yang ditetapkan pada Ma'thuf 'Alaih agar tidak berlaku pada Ma'thuf (نَضِجَ البِطِّيخُ لَا العِنَبُ)",
      "Tiga syarat لٰكِنْ (sukun, tanpa tasydid) menjadi huruf 'Athaf (الِاسْتِدْرَاك): (1) didahului Nafi/Nahi, (2) Ma'thuf-nya satu kata (mufrad), bukan Jumlah, dan (3) tidak didahului huruf وَ (jika وَلٰكِنْ maka bukan 'Athaf)",
      "Perbedaan makna بَلْ: diterjemahkan 'bahkan' (klimaks) jika jatuh setelah kalimat positif (البُرْتُقَالُ حُلْوٌ بَلْ لَذِيذٌ), dan diterjemahkan 'tetapi' jika jatuh setelah kalimat negatif/Nafi (مَا جَاءَ عَلِيٌّ بَلِ ابْنُهُ)",
      "Perbedaan حَتَّى 'Athaf vs حَتَّى huruf Jar: حَتَّى 'Athaf (لِلْغَايَة) bermakna setara وَ sehingga kata setelahnya ikut tercakup hukum (فَرَّ العَدُوُّ حَتَّى القَائِدُ), sedangkan حَتَّى huruf Jar memajrurkan kata setelahnya dan bermakna batas awal (حَتَّى مَطْلَعِ الفَجْرِ)",
      "'Athaf juga bisa menghubungkan Jumlah dengan Jumlah, seperti وَصَلَتِ الحَافِلَةُ إِلَى المَحَطَّةِ فَخَرَجَ الرُّكَّابُ"
    ],
    rules: [
      "Kaidah 'Athaf: Ma'thuf wajib mengikuti status I'rab Ma'thuf 'Alaih (Rafa'/Nashab/Jar), meskipun tanda I'rabnya bisa berbeda sesuai jenis Isimnya.",
      "Kaidah 9 Huruf 'Athaf: وَ (gabungan mutlak), فَ (urutan langsung), ثُمَّ (urutan berselang lama), أَوْ (pilihan/ragu), أَمْ (penentuan bersama أَ), لَا (penafian), لٰكِنْ (istidrak), بَلْ (bahkan/tetapi), dan حَتَّى (puncak/hingga).",
      "Kaidah 3 Syarat لٰكِنْ 'Athaf: Harus dibaca sukun (لٰكِنْ), didahului Nafi/Nahi, diikuti kata tunggal (bukan Jumlah), dan tidak diawali huruf وَ.",
      "Kaidah Makna بَلْ: Setelah kalimat positif bermakna 'bahkan' (peningkatan/peralihan), sedangkan setelah kalimat negatif (Nafi/Nahi) bermakna 'tetapi'.",
      "Kaidah Pembeda حَتَّى: Sebagai huruf 'Athaf, kata setelahnya ikut I'rab Ma'thuf 'Alaih dan tercakup hukum; sebagai huruf Jar, kata setelahnya Majrur."
    ],
    examples: [
      {
        ar: 'جَاءَ مُحَمَّدٌ وَحَسَنٌ وَسَعِيدٌ — وَإِذْ يَرْفَعُ إِبْرَاهِيمُ القَوَاعِدَ مِنَ البَيْتِ وَإِسْمَاعِيلُ',
        tr: 'Telah datang Muhammad, Hasan, dan Said — Dan ingatlah ketika Ibrahim meninggikan pondasi Baitullah bersama Ismail',
        breakdown:
          "Huruf وَ (مُطْلَقُ الجَمْعِ): حَسَنٌ، سَعِيدٌ، إِسْمَاعِيلُ semuanya Ma'thuf Marfu' mengikuti Fa'il sebelumnya tanpa menunjukkan urutan kedatangan."
      },
      {
        ar: 'دَخَلَ المُتَّهَمُ فَالمُحَامِي — تَوَلَّى الخِلَافَةَ أَبُو بَكْرٍ فَعُمَرُ',
        tr: 'Terdakwa itu masuk lalu pengacaranya — Abu Bakar memegang kekhilafahan lalu Umar',
        breakdown:
          "Huruf فَ (urutan langsung): المُحَامِي Marfu' dengan Dhammah Muqaddarah; عُمَرُ Marfu' dengan Dhammah meski Ma'thuf 'Alaih-nya (أَبُو) Marfu' dengan Wawu."
      },
      {
        ar: 'مَاتَ الرَّشِيدُ ثُمَّ المَأْمُونُ — مَاتَ عَلِيٌّ ثُمَّ ابْنُهُ',
        tr: 'Ar-Rasyid wafat kemudian Al-Ma\'mun — Ali wafat kemudian anaknya',
        breakdown:
          "Huruf ثُمَّ (التَّرْتِيبُ وَالتَّرَاخِي): menunjukkan urutan peristiwa dengan selang waktu yang cukup lama."
      },
      {
        ar: 'نَقَلَ الخَبَرَ مُحَمَّدٌ أَوْ عَلِيٌّ — أَكَتَبَ هٰذَا المَقَالَ عُمَرُ أَمْ مَحْمُودٌ؟',
        tr: 'Berita itu dinukil oleh Muhammad atau Ali — Apakah yang menulis makalah ini Umar ataukah Mahmud?',
        breakdown:
          "أَوْ menunjukkan keraguan (الشَّكّ) atau pilihan (seperti اِشْرَبِ القَهْوَةَ أَوِ الشَّايَ), sedangkan أَمْ menuntut penentuan (التَّعْيِين) dan wajib memakai istifham أَ."
      },
      {
        ar: 'نَضِجَ البِطِّيخُ لَا العِنَبُ',
        tr: 'Semangka itu sudah matang, bukan anggur',
        breakdown:
          "Huruf لَا menafikan hukum matang dari Ma'thuf (العِنَبُ), sementara العِنَبُ tetap Marfu' mengikuti البِطِّيخُ."
      },
      {
        ar: 'مَا نَجَحَ عَلِيٌّ لٰكِنْ أَخُوهُ — مَا أَكَلْتُ لَحْمَيْنِ لٰكِنْ سَمَكَيْنِ',
        tr: 'Ali tidak lulus, akan tetapi saudaranya — Aku tidak makan dua daging, tetapi dua ikan',
        breakdown:
          "Huruf لٰكِنْ (الِاسْتِدْرَاك) memenuhi 3 syarat: didahului Nafi (مَا), diikuti satu kata, dan tanpa وَ; أَخُوهُ Marfu' dengan Wawu dan سَمَكَيْنِ Manshub dengan Ya'."
      },
      {
        ar: 'البُرْتُقَالُ حُلْوٌ بَلْ لَذِيذٌ — مَا جَاءَ عَلِيٌّ بَلِ ابْنُهُ',
        tr: 'Jeruk itu manis bahkan lezat — Ali tidak datang tetapi anaknya',
        breakdown:
          "بَلْ setelah kalimat positif bermakna 'bahkan' (begitu pula ظَهَرَ عَلَى الأَمْوَاجِ زَوْرَقٌ بَلْ بَاخِرَةٌ), sedangkan setelah Nafi bermakna 'tetapi'."
      },
      {
        ar: 'فَرَّ العَدُوُّ حَتَّى القَائِدُ — أَكَلْتُ السَّمَكَةَ حَتَّى رَأْسَهَا / حَتَّى رَأْسِهَا',
        tr: 'Musuh berlari bahkan hingga pemimpinnya — Aku makan ikan hingga kepalanya (ikut dimakan / tidak ikut dimakan)',
        breakdown:
          "حَتَّى sebagai huruf 'Athaf (رَأْسَهَا Manshub, القَائِدُ Marfu') memasukkan Ma'thuf ke dalam hukum; sebagai huruf Jar (رَأْسِهَا Majrur) kepala tidak ikut dimakan."
      },
      {
        ar: 'وَصَلَتِ الحَافِلَةُ إِلَى المَحَطَّةِ فَخَرَجَ الرُّكَّابُ',
        tr: 'Bus itu sampai di terminal lalu para penumpang pun keluar',
        breakdown:
          "Contoh 'Athaf Jumlah dengan Jumlah: Jumlah Fi'liyah خَرَجَ الرُّكَّابُ di-'athaf-kan kepada وَصَلَتِ الحَافِلَةُ dengan huruf فَ."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Apa perbedaan utama antara huruf \'Athaf فَ dan ثُمَّ?',
        options: [
          'فَ menunjukkan urutan langsung (waktu singkat), sedangkan ثُمَّ menunjukkan urutan dengan selang waktu yang lama',
          'فَ tidak menunjukkan urutan, sedangkan ثُمَّ menunjukkan urutan',
          'فَ hanya untuk kalimat negatif, sedangkan ثُمَّ untuk kalimat positif',
          'فَ memajrurkan kata setelahnya, sedangkan ثُمَّ merafa\'kan'
        ],
        correctIndex: 0,
        explanation:
          "Keduanya bermakna urutan (التَّرْتِيب), namun فَ disertai langsung/waktu singkat (التَّعْقِيب) sedangkan ثُمَّ disertai selang waktu (التَّرَاخِي)."
      },
      {
        id: 2,
        question: 'Manakah kalimat berikut yang memenuhi syarat penggunaan لٰكِنْ sebagai huruf \'Athaf?',
        options: [
          'مَا نَجَحَ عَلِيٌّ لٰكِنْ أَخُوهُ',
          'نَجَحَ عَلِيٌّ لٰكِنْ أَخُوهُ',
          'مَا نَجَحَ عَلِيٌّ وَلٰكِنْ أَخُوهُ نَجَحَ',
          'مَا نَجَحَ عَلِيٌّ لٰكِنَّ أَخَاهُ نَاجِحٌ'
        ],
        correctIndex: 0,
        explanation:
          "لٰكِنْ menjadi huruf 'Athaf bila dibaca sukun, didahului Nafi/Nahi (مَا), diikuti satu kata tunggal (أَخُوهُ), dan tidak didahului huruf وَ."
      },
      {
        id: 3,
        question: 'Bagaimana perbedaan makna antara "أَكَلْتُ السَّمَكَةَ حَتَّى رَأْسَهَا" dan "حَتَّى رَأْسِهَا"?',
        arabicPrompt: 'حَتَّى رَأْسَهَا  vs  حَتَّى رَأْسِهَا',
        options: [
          "رَأْسَهَا (حَتَّى 'Athaf) berarti kepalanya ikut dimakan; رَأْسِهَا (حَتَّى huruf Jar) berarti makan sampai ujung kepala tanpa memakan kepalanya",
          'Keduanya memiliki makna yang persis sama',
          'رَأْسِهَا berarti kepalanya saja yang dimakan',
          'رَأْسَهَا adalah bentuk yang salah secara Nahwu'
        ],
        correctIndex: 0,
        explanation:
          "Pada حَتَّى 'Athaf (رَأْسَهَا Manshub mengikuti السَّمَكَةَ), kepalanya ikut dimakan; pada حَتَّى huruf Jar (رَأْسِهَا Majrur), makan berhenti di batas permulaan kepala."
      }
    ],
    vocabularies: [
      { ar: 'العَطْفُ / المَعْطُوفُ', id: "Kata sambung / kata yang di-'athaf-kan", type: 'Isim' },
      { ar: 'حُرُوفُ العَطْفِ', id: "Huruf-huruf penyambung ('Athaf)", type: 'Huruf' },
      { ar: 'المُتَّهَمُ', id: 'Terdakwa', type: "Isim Maf'ul" },
      { ar: 'المُحَامِي', id: 'Pengacara', type: 'Isim Manqush' },
      { ar: 'المَقَالُ', id: 'Makalah / artikel', type: 'Isim' },
      { ar: 'البِطِّيخُ', id: 'Semangka', type: 'Isim' },
      { ar: 'العِنَبُ', id: 'Anggur', type: 'Isim' },
      { ar: 'البُرْتُقَالُ', id: 'Jeruk', type: 'Isim' },
      { ar: 'زَوْرَقٌ', id: 'Sampan / perahu kecil', type: 'Isim' },
      { ar: 'بَاخِرَةٌ', id: 'Kapal besar / kapal api', type: 'Isim' },
      { ar: 'القَائِدُ', id: 'Pemimpin / komandan', type: 'Isim' },
      { ar: 'الحَافِلَةُ', id: 'Bus', type: 'Isim' },
      { ar: 'المَحَطَّةُ', id: 'Terminal / stasiun', type: 'Isim' },
      { ar: 'الرُّكَّابُ', id: 'Para penumpang', type: 'Jamak Taksir' }
    ]
  },
  14: {
    pekanNumber: 14,
    moduleIndex: 13,
    title: "Pekan 14: MATERI 14: Pengikut Isim yang Marfu' Bagian Taukid",
    arabicTitle: 'التَّوَابِعُ المَرْفُوعَةُ (التَّوْكِيد)',
    kitabReference:
      "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 5: At-Tawabi' (At-Taukid)",
    youtubeVideoId: '21TUCxCouPk',
    youtubeTitle: 'TAUKID',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Memahami fungsi Taukid untuk menghilangkan keraguan/tawahhum, membedakan Taukid Lafzhi dan Taukid Ma'nawi, serta menguasai lafaz-lafaz Taukid Ma'nawi beserta syarat Dhamir pengikatnya.",
    summary:
      "Video pembahasan kitab Mukhtarot ini menguraikan Tawabi' yang ketiga, yaitu At-Taukid (disebut juga At-Ta'kid) — pengikut I'rab yang berfungsi menguatkan Isim sebelumnya (Muakkad) guna menghilangkan keraguan atau kemungkinan penafsiran lain (tawahhum). Taukid terbagi dua: pertama, Taukid Lafzhi dengan mengulang lafaz Muakkad (Isim, Fi'il, Huruf, maupun Jumlah) atau menggunakan sinonimnya seperti جَاءَ أَتَى عَلِيٌّ; kedua, Taukid Ma'nawi dengan menggunakan lafaz-lafaz khusus yang wajib bersambung dengan Dhamir pengikat sesuai Muakkad-nya, yaitu نَفْسٌ dan عَيْنٌ untuk Mufrad, كِلَا (Mudzakkar) / كِلْتَا (Mu'annats) atau أَنْفُسٌ / أَعْيُنٌ untuk Mutsanna, serta أَنْفُسٌ / أَعْيُنٌ / كُلٌّ / جَمِيعٌ / عَامَّةٌ (dan penguat tambahan أَجْمَعُونَ) untuk Jamak. Turut dijelaskan syarat pengidhafahan كِلَا/كِلْتَا kepada Dhamir, contoh kesalahan umum, dan kaidah ke-ma'rifah-an Muakkad.",
    points: [
      "Definisi & fungsi Taukid: pengikut I'rab (mengikuti Rafa'/Nashab/Jar dari Muakkad) untuk menguatkan makna dan menolak keraguan atau salah persepsi (التَّوَهُّم)",
      "Pembagian Taukid ada dua: Taukid Lafzhi (penguatan lewat pengulangan lafaz/sinonim) dan Taukid Ma'nawi (penguatan lewat lafaz-lafaz khusus)",
      "Taukid Lafzhi: mengulang kata yang sama (بَكَى طِفْلٌ طِفْلٌ، جَاءَ الوَزِيرُ الوَزِيرُ), mengulang dengan sinonim (جَاءَ أَتَى عَلِيٌّ), mengulang Jumlah (قَامَ المُدَرِّسُ قَامَ المُدَرِّسُ), atau mengulang huruf jawab (لَا لَا / نَعَمْ نَعَمْ); huruf Jar harus diulang bersama Majrur-nya (فِي البَيْتِ فِي البَيْتِ)",
      "Lafaz Taukid Ma'nawi sesuai bilangan Muakkad: Mufrad memakai نَفْسٌ dan عَيْنٌ; Mutsanna memakai كِلَا (Mudzakkar), كِلْتَا (Mu'annats), atau wazan أَفْعُلٌ (أَنْفُسُهُمَا / أَعْيُنُهُمَا); Jamak memakai أَنْفُسٌ، أَعْيُنٌ، كُلٌّ، جَمِيعٌ، عَامَّةٌ",
      "Syarat mutlak Taukid Ma'nawi: wajib bersambung dengan Dhamir (rabith) yang sesuai jenis dan bilangan Muakkad-nya (contoh salah: هِنْدٌ نَفْسُهُ seharusnya نَفْسُهَا; مُحَمَّدَانِ نَفْسُهُمَا seharusnya أَنْفُسُهُمَا)",
      "Kaidah khusus كِلَا dan كِلْتَا: hanya berstatus Taukid jika diidhafahkan kepada Dhamir (الرَّجُلَانِ كِلَاهُمَا — I'rab mulhaq bil-mutsanna); jika diidhafahkan kepada Isim Zhahir (كِلَا الطَّالِبَيْنِ جَدِيدَانِ), maka bukan Taukid melainkan Mubtada'",
      "Penguat berlapis (Taqwiyah at-Taukid): lafaz أَجْمَعُونَ sering ditambahkan setelah كُلُّهُمْ untuk penguatan berlipat (جَاءَ الرِّجَالُ كُلُّهُمْ أَجْمَعُونَ) dan bisa pula berdiri tanpa كُلٌّ tanpa membutuhkan Dhamir",
      "Kaidah Muakkad: pada asalnya Muakkad harus berupa Isim Ma'rifah; sebagian ulama membolehkan Nakirah jika terbatas/terukur (مُحَدَّد), seperti صُمْتُ شَهْرًا كُلَّهُ"
    ],
    rules: [
      "Kaidah Taukid: Taukid selalu mengikuti I'rab Muakkad (Marfu', Manshub, atau Majrur) dan berfungsi menghilangkan kemungkinan salah tafsir (tawahhum).",
      "Kaidah Taukid Lafzhi: Dilakukan dengan mengulang lafaz Muakkad (kata, huruf jawab, atau Jumlah) maupun mendatangkan sinonimnya; huruf selain huruf jawab diulang bersama kata yang bersambung dengannya.",
      "Kaidah Taukid Ma'nawi: Menggunakan نَفْسٌ/عَيْنٌ (Mufrad), كِلَا/كِلْتَا atau أَنْفُسٌ/أَعْيُنٌ (Mutsanna), serta أَنْفُسٌ/أَعْيُنٌ/كُلٌّ/جَمِيعٌ/عَامَّةٌ (Jamak), dan WAJIB bersambung dengan Dhamir yang cocok dengan Muakkad.",
      "Kaidah كِلَا dan كِلْتَا: Menjadi Taukid hanya bila bersambung dengan Dhamir (كِلَاهُمَا / كِلْتَاهُمَا), bukan bila bersambung dengan Isim Zhahir.",
      "Kaidah Ke-Ma'rifah-an Muakkad: Muakkad pada asalnya berupa Isim Ma'rifah (tidak Nakirah, kecuali Nakirah yang terbatas/terukur menurut sebagian ulama)."
    ],
    examples: [
      {
        ar: 'بَكَى طِفْلٌ طِفْلٌ — جَاءَ الوَزِيرُ الوَزِيرُ',
        tr: 'Seorang anak kecil benar-benar menangis — Menteri itu sungguh telah datang',
        breakdown:
          "Taukid Lafzhi dengan pengulangan lafaz Isim; kata kedua (طِفْلٌ / الوَزِيرُ) Marfu' sebagai Taukid mengikuti Fa'il sebelumnya."
      },
      {
        ar: 'جَاءَ أَتَى عَلِيٌّ — قَامَ المُدَرِّسُ قَامَ المُدَرِّسُ',
        tr: 'Ali sungguh-sungguh telah datang — Guru itu benar-benar telah berdiri',
        breakdown:
          "Taukid Lafzhi menggunakan sinonim (أَتَى menguatkan جَاءَ) dan pengulangan Jumlah Fi'liyah secara utuh."
      },
      {
        ar: 'أَلْقَى الشَّاعِرُ نَفْسُهُ قَصِيدَتَهُ — حَضَرَتْ فَاطِمَةُ عَيْنُهَا',
        tr: 'Penyair itu sendiri menyampaikan qasidahnya — Fatimah sendiri telah hadir',
        breakdown:
          "Taukid Ma'nawi untuk Mufrad dengan نَفْسُهُ (Dhamir هُ kembali ke الشَّاعِرُ) dan عَيْنُهَا (Dhamir هَا kembali ke فَاطِمَةُ)."
      },
      {
        ar: 'جَاءَ الأُسْتَاذَانِ كِلَاهُمَا / أَنْفُسُهُمَا — جَاءَ الرَّجُلَانِ كِلَاهُمَا',
        tr: 'Kedua ustadz itu keduanya telah datang — Kedua laki-laki itu keduanya telah datang',
        breakdown:
          "Taukid Ma'nawi untuk Mutsanna memakai كِلَاهُمَا (Marfu' dengan Alif karena mulhaq bil-mutsanna) atau wazan أَفْعُلٌ (أَنْفُسُهُمَا / أَعْيُنُهُمَا)."
      },
      {
        ar: 'حَضَرَتِ النِّسَاءُ كُلُّهُنَّ / جَمِيعُهُنَّ — الأُمَّةُ المُسْلِمَةُ جَمِيعُهَا قَلْبٌ وَاحِدٌ',
        tr: 'Para wanita itu seluruhnya telah hadir — Umat Islam seluruhnya satu hati',
        breakdown:
          "Taukid Ma'nawi bermakna menyeluruh dengan كُلٌّ dan جَمِيعٌ disertai Dhamir yang sesuai dengan Muakkad (هُنَّ dan هَا)."
      },
      {
        ar: 'جَاءَ الرِّجَالُ كُلُّهُمْ أَجْمَعُونَ — الطُّلَّابُ حَضَرُوا كُلُّهُمْ أَجْمَعُونَ',
        tr: 'Para laki-laki itu datang seluruhnya tanpa terkecuali — Para siswa hadir seluruhnya',
        breakdown:
          "Penguatan berlipat (Taqwiyah at-Taukid): أَجْمَعُونَ memperkuat كُلُّهُمْ (Marfu' dengan Wawu, tanpa memerlukan Dhamir)."
      },
      {
        ar: 'قَرَأَ الطِّفْلُ الكِتَابَ كُلَّهُ — سَلَّمْتُ عَلَى الطُّلَّابِ فِي المَدْرَسَةِ كُلِّهِمْ',
        tr: 'Anak itu membaca seluruh buku itu — Aku menyalami seluruh santri di sekolah',
        breakdown:
          "Penerapan Taukid pada I'rab Manshub (كُلَّهُ mengikuti الكِتَابَ) dan Majrur (كُلِّهِمْ mengikuti الطُّلَّابِ)."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Manakah kalimat berikut yang BENAR untuk mentaukidkan Muakkad Mutsanna dengan lafaz نَفْسٌ?',
        options: [
          'المُحَمَّدَانِ أَنْفُسُهُمَا قَادِمَانِ',
          'المُحَمَّدَانِ نَفْسُهُمَا قَادِمَانِ',
          'المُحَمَّدَانِ نَفْسُهُ قَادِمَانِ',
          'المُحَمَّدَانِ أَنْفُسُهُمْ قَادِمَانِ'
        ],
        correctIndex: 0,
        explanation:
          "Untuk Muakkad Mutsanna, lafaz نَفْسٌ/عَيْنٌ wajib dijamakkan ke wazan أَفْعُلٌ (أَنْفُسٌ/أَعْيُنٌ) lalu disambung Dhamir Mutsanna هُمَا."
      },
      {
        id: 2,
        question: 'Pada kalimat "كِلَا الطَّالِبَيْنِ جَدِيدَانِ", apakah kedudukan kata كِلَا?',
        arabicPrompt: 'كِلَا الطَّالِبَيْنِ جَدِيدَانِ',
        options: [
          "Mubtada' (bukan Taukid), karena diidhafahkan kepada Isim Zhahir bukan Dhamir",
          "Taukid Ma'nawi",
          'Taukid Lafzhi',
          "Fa'il Marfu'"
        ],
        correctIndex: 0,
        explanation:
          "كِلَا dan كِلْتَا hanya menjadi Taukid apabila diidhafahkan kepada Dhamir (seperti الطَّالِبَانِ كِلَاهُمَا)."
      },
      {
        id: 3,
        question: 'Bagaimana cara yang TEPAT membuat Taukid Lafzhi pada huruf Jar dalam kalimat "مُحَمَّدٌ فِي البَيْتِ"?',
        arabicPrompt: 'مُحَمَّدٌ فِي البَيْتِ',
        options: [
          'مُحَمَّدٌ فِي البَيْتِ فِي البَيْتِ',
          'مُحَمَّدٌ فِي فِي البَيْتِ',
          'مُحَمَّدٌ فِي البَيْتِ البَيْتِ',
          'مُحَمَّدٌ البَيْتِ فِي فِي'
        ],
        correctIndex: 0,
        explanation:
          "Huruf selain huruf jawab (seperti huruf Jar فِي) harus diulang bersama kata yang bersambung dengannya (فِي البَيْتِ فِي البَيْتِ)."
      }
    ],
    vocabularies: [
      { ar: 'التَّوْكِيدُ / المُؤَكَّدُ', id: 'Penguat / kata yang dikuatkan', type: 'Isim' },
      { ar: 'التَّوْكِيدُ اللَّفْظِيُّ', id: 'Penguatan dengan mengulang lafaz/sinonim', type: 'Isim' },
      { ar: 'التَّوْكِيدُ المَعْنَوِيُّ', id: 'Penguatan dengan lafaz khusus ber-dhamir', type: 'Isim' },
      { ar: 'الشَّاعِرُ', id: 'Penyair', type: 'Isim' },
      { ar: 'أَلْقَى', id: 'Menyampaikan / melantunkan', type: "Fi'il Madhi" },
      { ar: 'قَصِيدَةٌ', id: 'Qasidah / syair', type: 'Isim' },
      { ar: 'الوَزِيرُ', id: 'Menteri', type: 'Isim' },
      { ar: 'نَفْسُهُ / عَيْنُهُ', id: 'Dirinya sendiri', type: 'Taukid' },
      { ar: 'كِلَاهُمَا / كِلْتَاهُمَا', id: 'Keduanya (Mudzakkar / Mu\'annats)', type: 'Taukid' },
      { ar: 'كُلُّهُمْ / جَمِيعُهُمْ', id: 'Seluruhnya / semuanya', type: 'Taukid' },
      { ar: 'أَجْمَعُونَ', id: 'Seluruhnya tanpa terkecuali', type: 'Taukid' },
      { ar: 'التَّوَهُّمُ', id: 'Salah sangka / penafsiran keliru', type: 'Mashdar' }
    ]
  },
  15: {
    pekanNumber: 15,
    moduleIndex: 14,
    title: "Pekan 15: MATERI 15: Pengikut Isim yang Marfu' Bagian Badal",
    arabicTitle: 'التَّوَابِعُ المَرْفُوعَةُ (البَدَل)',
    kitabReference:
      "Mukhtarot Qawa'id al-Lughah al-'Arabiyyah — Bab 2 Pasal 5: At-Tawabi' (Al-Badal)",
    youtubeVideoId: 'Nadrn63La5c',
    youtubeTitle: 'BADAL lv 2',
    youtubeChannel: 'Tadribul Lughah',
    targetOutcome:
      "Memahami definisi Badal dan Mubdal Minhu, sifat kelonggaran Ta'yin pada Badal dibanding Na'at, serta membedakan 3 jenis Badal (Muthabiq/Kull min Kull, Ba'dh min Kull, dan Isytimal) beserta syarat Dhamir rabith-nya.",
    summary:
      "Video penutup bab At-Tawabi' dari kitab Mukhtarot ini membahas pengikut I'rab keempat, yaitu Al-Badal — kata pengganti/penjelas yang mengikuti I'rab Isim sebelumnya (Mubdal Minhu) dan justru menjadi sasaran maksud utama pembicara, meski kalimat tetap dapat dipahami tanpa kehadirannya. Berbeda dengan Na'at yang ketat pada kesesuaian Ma'rifah-Nakirah, Badal lebih longgar dari sisi Ta'yin asalkan I'rabnya sama (boleh Ma'rifah-Ma'rifah, Nakirah-Nakirah, Nakirah-Ma'rifah, maupun Ma'rifah-Nakirah yang disifati). Materi membedah tiga macam Badal secara runtut: (1) Badal Muthabiq / Kull min Kull (pengganti keseluruhan yang identik dengan Mubdal Minhu), (2) Badal Ba'dh min Kull (pengganti sebagian fisik dari Mubdal Minhu), dan (3) Badal Isytimal (pengganti kandungan/sifat maknawi yang terkait dengan Mubdal Minhu), dengan penekanan bahwa jenis kedua dan ketiga wajib bersambung dengan Dhamir pengikat (rabith) yang sesuai dengan Mubdal Minhu.",
    points: [
      "Definisi Badal: pengikut I'rab (mengikuti Rafa'/Nashab/Jar dari Mubdal Minhu) yang berperan sebagai pengganti atau penjelas dari kata sebelumnya dan menjadi maksud utama pembicaraan",
      "Uji cepat Badal: apabila Badal dihilangkan, struktur kalimat sebenarnya masih utuh dan dapat dipahami (misal الأُسْتَاذُ [مُحَمَّدٌ] فِي المَدْرَسَةِ atau الحَمْدُ لِلّٰهِ [رَبِّ العَالَمِينَ])",
      "Kelonggaran Ta'yin (Ma'rifah/Nakirah) pada Badal: tidak harus sama seperti Na'at — boleh Ma'rifah diikuti Ma'rifah (أَخِي هَارُونُ), Nakirah diikuti Nakirah (طَالِبَانِ طَالِبٌ ذَكِيٌّ وَطَالِبٌ غَبِيٌّ), Nakirah diikuti Ma'rifah (رَجُلٌ هَارُونُ), maupun Ma'rifah diikuti Nakirah yang disifati (هَارُونُ رَجُلٌ كَرِيمٌ)",
      "Jenis 1 — Badal Muthabiq (بَدَلُ كُلٍّ مِنْ كُلٍّ): Badal menggantikan keseluruhan dan identik dengan Mubdal Minhu-nya (الأُسْتَاذُ مُحَمَّدٌ، الخَلِيفَةُ هَارُونُ الرَّشِيدُ، المُحَاضِرُ أَحْمَدُ، أُمُّ المُؤْمِنِينَ عَائِشَةُ)",
      "Jenis 2 — Badal Ba'dh min Kull (بَدَلُ بَعْضٍ مِنْ كُلٍّ): Badal merupakan bagian fisik/sebagian dari Mubdal Minhu-nya (جَاءَ التَّلَامِيذُ ثُلُثُهَا، كُتِبَ الدَّرْسُ نِصْفُهُ، طُبِعَ الكِتَابُ جُزْؤُهُ الأَوَّلُ)",
      "Jenis 3 — Badal Isytimal (بَدَلُ الِاشْتِمَال): Badal bukan bagian fisik, melainkan kandungan/atribut/sifat yang tercakup dalam Mubdal Minhu (جَاءَ عَلِيٌّ رِسَالَتُهُ، سَرَّنِي الشَّارِعُ نَظَافَتُهُ)",
      "Syarat wajib Rabith (Dhamir pengikat): Badal Ba'dh min Kull dan Badal Isytimal WAJIB bersambung dengan Dhamir yang kembali dan sesuai dengan Mubdal Minhu-nya (seperti هَا pada ثُلُثُهَا dan هُ pada نِصْفُهُ / نَظَافَتُهُ)"
    ],
    rules: [
      "Kaidah Badal: Badal wajib mengikuti status I'rab Mubdal Minhu (Marfu', Manshub, atau Majrur), dan menjadi maksud utama dari pembicaraan.",
      "Kaidah Kelonggaran Ta'yin: Berbeda dengan Na'at, Badal dan Mubdal Minhu tidak wajib sama dalam hal Ma'rifah dan Nakirah asalkan I'rabnya sama.",
      "Kaidah 3 Jenis Badal: (1) Badal Muthabiq / Kull min Kull (identik keseluruhan), (2) Badal Ba'dh min Kull (bagian fisik/sebagian), dan (3) Badal Isytimal (kandungan/sifat maknawi).",
      "Kaidah Dhamir Rabith: Badal Ba'dh min Kull dan Badal Isytimal wajib bersambung dengan Dhamir yang sesuai dengan Mubdal Minhu-nya."
    ],
    examples: [
      {
        ar: 'الأُسْتَاذُ مُحَمَّدٌ فِي المَدْرَسَةِ — جَاءَ المُحَاضِرُ أَحْمَدُ',
        tr: 'Ustadz Muhammad berada di sekolah — Pembicara itu, Ahmad, telah datang',
        breakdown:
          "Badal Muthabiq (Kull min Kull): مُحَمَّدٌ Marfu' mengikuti Mubtada' (الأُسْتَاذُ), dan أَحْمَدُ Marfu' mengikuti Fa'il (المُحَاضِرُ)."
      },
      {
        ar: 'كَرَّمَ الخَلِيفَةُ هَارُونُ الرَّشِيدُ العُلَمَاءَ',
        tr: 'Khalifah Harun Ar-Rasyid memuliakan para ulama',
        breakdown:
          "Badal Muthabiq: هَارُونُ Marfu' sebagai Badal dari الخَلِيفَةُ (Fa'il) karena keduanya merujuk pada sosok yang sama."
      },
      {
        ar: 'الحَمْدُ لِلّٰهِ رَبِّ العَالَمِينَ — عَنْ أُمِّ المُؤْمِنِينَ عَائِشَةَ رَضِيَ اللهُ عَنْهَا',
        tr: 'Segala puji bagi Allah Rabb semesta alam — Dari Ummul Mukminin Aisyah radhiyallahu \'anha',
        breakdown:
          "Contoh Badal Muthabiq pada I'rab Majrur: رَبِّ Majrur mengikuti لِلّٰهِ, dan عَائِشَةَ Majrur dengan Fathah (Mamnu' minash-Sharf) mengikuti أُمِّ."
      },
      {
        ar: 'ذَهَبَ أَخِي هَارُونُ — ذَهَبَ هَارُونُ رَجُلٌ كَرِيمٌ',
        tr: 'Saudaraku Harun telah pergi — Harun, seorang laki-laki mulia, telah pergi',
        breakdown:
          "Kelonggaran Ta'yin Badal: Ma'rifah-Ma'rifah (أَخِي هَارُونُ) maupun Ma'rifah diikuti Nakirah yang disifati (هَارُونُ رَجُلٌ كَرِيمٌ) sama-sama sah."
      },
      {
        ar: 'جَاءَ التَّلَامِيذُ ثُلُثُهَا — كُتِبَ الدَّرْسُ نِصْفُهُ — طُبِعَ الكِتَابُ جُزْؤُهُ الأَوَّلُ',
        tr: 'Para murid datang sepertiganya — Pelajaran itu ditulis setengahnya — Buku itu dicetak jilid pertamanya',
        breakdown:
          "Badal Ba'dh min Kull: ثُلُثُ، نِصْفُ، جُزْءُ adalah sebagian dari Mubdal Minhu dan wajib membawa Dhamir pengikat (هَا / هُ)."
      },
      {
        ar: 'جَاءَ عَلِيٌّ رِسَالَتُهُ — سَرَّنِي الشَّارِعُ نَظَافَتُهُ',
        tr: 'Ali datang (yakni) suratnya — Jalan itu menggembirakanku (yakni) kebersihannya',
        breakdown:
          "Badal Isytimal: رِسَالَتُهُ dan نَظَافَتُهُ bukan bagian fisik melainkan kandungan/sifat dari Mubdal Minhu, Marfu' dan bersambung dengan Dhamir هُ."
      }
    ],
    quizzes: [
      {
        id: 1,
        question: 'Termasuk jenis Badal apakah kata "نَظَافَتُهُ" pada kalimat "سَرَّنِي الشَّارِعُ نَظَافَتُهُ"?',
        arabicPrompt: 'سَرَّنِي الشَّارِعُ نَظَافَتُهُ',
        options: [
          'Badal Isytimal (kandungan/sifat yang bukan bagian fisik jalan)',
          'Badal Muthabiq (Kull min Kull)',
          "Badal Ba'dh min Kull (bagian fisik)",
          "Taukid Ma'nawi"
        ],
        correctIndex: 0,
        explanation:
          "Kebersihan (نَظَافَة) bukan bagian fisik dari jalan melainkan sifat/kandungan yang melekat padanya, sehingga disebut Badal Isytimal."
      },
      {
        id: 2,
        question: 'Jenis Badal manakah yang WAJIB bersambung dengan Dhamir pengikat (rabith) yang kembali kepada Mubdal Minhu?',
        options: [
          "Badal Ba'dh min Kull dan Badal Isytimal",
          'Hanya Badal Muthabiq (Kull min Kull)',
          'Semua jenis Badal tanpa terkecuali',
          'Tidak ada jenis Badal yang memerlukan Dhamir'
        ],
        correctIndex: 0,
        explanation:
          "Badal Ba'dh min Kull (seperti نِصْفُهُ، ثُلُثُهَا) dan Badal Isytimal (seperti نَظَافَتُهُ، رِسَالَتُهُ) wajib memiliki Dhamir pengikat yang sesuai dengan Mubdal Minhu."
      },
      {
        id: 3,
        question: 'Bagaimana aturan Ta\'yin (Ma\'rifah/Nakirah) pada Badal dibandingkan dengan Na\'at Haqiqi?',
        options: [
          "Badal lebih longgar — tidak harus sama Ma'rifah/Nakirah-nya dengan Mubdal Minhu asalkan I'rabnya sama",
          "Badal selalu wajib sama persis dalam Ma'rifah/Nakirah seperti Na'at",
          'Badal hanya boleh berupa Isim Nakirah',
          'Badal tidak mengikuti I\'rab Mubdal Minhu'
        ],
        correctIndex: 0,
        explanation:
          "Berbeda dengan Na'at Haqiqi yang wajib sama dalam 4 hal (NIAT), Badal boleh berbeda Ta'yin dengan Mubdal Minhu asalkan status I'rabnya sama."
      }
    ],
    vocabularies: [
      { ar: 'البَدَلُ / المُبْدَلُ مِنْهُ', id: 'Kata pengganti / kata yang digantikan', type: 'Isim' },
      { ar: 'بَدَلُ كُلٍّ مِنْ كُلٍّ', id: 'Badal Muthabiq (pengganti keseluruhan)', type: 'Idhafah' },
      { ar: 'بَدَلُ بَعْضٍ مِنْ كُلٍّ', id: 'Badal sebagian fisik', type: 'Idhafah' },
      { ar: 'بَدَلُ الِاشْتِمَالِ', id: 'Badal kandungan / sifat maknawi', type: 'Idhafah' },
      { ar: 'المُحَاضِرُ', id: 'Pembicara / pemateri', type: 'Isim' },
      { ar: 'الخَلِيفَةُ', id: 'Khalifah', type: 'Isim' },
      { ar: 'كَرَّمَ', id: 'Memuliakan', type: "Fi'il Madhi" },
      { ar: 'التَّلَامِيذُ', id: 'Para murid', type: 'Jamak Taksir' },
      { ar: 'ثُلُثٌ / نِصْفٌ', id: 'Sepertiga / setengah', type: 'Isim' },
      { ar: 'جُزْءٌ', id: 'Bagian / jilid', type: 'Isim' },
      { ar: 'طُبِعَ', id: 'Telah dicetak', type: "Fi'il Madhi Majhul" },
      { ar: 'سَرَّنِي', id: 'Membuatku senang / gembira', type: "Fi'il Madhi" },
      { ar: 'الشَّارِعُ', id: 'Jalan raya', type: 'Isim' },
      { ar: 'نَظَافَةٌ', id: 'Kebersihan', type: 'Mashdar' }
    ]
  }
};

export const CUSTOM_MATERI_STORAGE_KEY = 'tadribul_lughah_custom_materi_v1';

export function extractOptionalYouTubeId(input?: string): string {
  const trimmed = (input || '').trim();
  if (!trimmed) return '';

  // 1. Standar YouTube formats: watch, embed, v, live, shorts, youtu.be
  const match = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|live\/|shorts\/))([\w-]{11})/i
  );
  if (match && match[1]) {
    return match[1];
  }

  // 2. Query param v=
  const vMatch = trimmed.match(/[?&]v=([\w-]{11})/i);
  if (vMatch && vMatch[1]) {
    return vMatch[1];
  }

  // 3. Exact 11 character ID
  if (/^[\w-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  return '';
}

export function extractYouTubeId(input: string): string {
  return extractOptionalYouTubeId(input) || input.trim() || 'fC9zKq38_54';
}

export function isValidYouTubeVideoInput(input?: string): boolean {
  return extractOptionalYouTubeId(input).length === 11;
}

export interface GoogleDriveMediaInfo {
  isGoogleDrive: boolean;
  fileId: string;
  previewUrl: string;
  viewUrl: string;
  directUrl: string;
}

export type GoogleDriveAudioInfo = GoogleDriveMediaInfo;
export type GoogleDriveVideoInfo = GoogleDriveMediaInfo;

/**
 * Ekstrak File ID Google Drive dari berbagai format URL (/file/d/<ID>/view, open?id=<ID>, uc?id=<ID>, /preview)
 * atau File ID mentah.
 */
export function extractGoogleDriveFileId(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();

  // Format: https://drive.google.com/file/d/<ID>/view... atau /preview
  const filePathMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/i);
  if (filePathMatch && filePathMatch[1]) {
    return filePathMatch[1];
  }

  // Format: ?id=<ID> atau &id=<ID> (open?id=..., uc?id=..., docs.google.com/...)
  const queryIdMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/i);
  if (queryIdMatch && queryIdMatch[1]) {
    return queryIdMatch[1];
  }

  // Format Google Drive File ID mentah (tidak mengandung spasi/protocol; Drive ID >= 20 karakter)
  if (!/^https?:\/\//i.test(trimmed) && /^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return '';
}

export function getGoogleDriveMediaInfo(input: string): GoogleDriveMediaInfo {
  const trimmed = (input || '').trim();
  const fileId = extractGoogleDriveFileId(trimmed);
  if (fileId) {
    return {
      isGoogleDrive: true,
      fileId,
      previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      viewUrl: `https://drive.google.com/file/d/${fileId}/view?usp=sharing`,
      directUrl: `https://drive.google.com/uc?export=download&id=${fileId}`
    };
  }
  return {
    isGoogleDrive: false,
    fileId: '',
    previewUrl: '',
    viewUrl: trimmed,
    directUrl: trimmed
  };
}

export const getGoogleDriveAudioInfo = getGoogleDriveMediaInfo;

export function getPekanYouTubeId(pekan?: Partial<WeeklyPekanData> | null): string {
  if (!pekan) return '';
  const direct = extractOptionalYouTubeId(pekan.youtubeVideoId);
  if (direct) return direct;
  if (Array.isArray(pekan.videoItems)) {
    for (const item of pekan.videoItems) {
      const id = extractOptionalYouTubeId(item?.youtubeVideoId);
      if (id) return id;
    }
  }
  return '';
}

export function getNormalizedPekanVideoItems(pekan?: Partial<WeeklyPekanData> | null): WeeklyVideoItem[] {
  if (!pekan) return [];
  const list: WeeklyVideoItem[] = Array.isArray(pekan.videoItems)
    ? pekan.videoItems
        .map((item, idx) => {
          const parsedId = extractOptionalYouTubeId(item?.youtubeVideoId);
          if (!parsedId) return null;
          return {
            id: (item?.id || '').trim() || `pekan-${pekan.pekanNumber || 1}-video-${idx + 1}`,
            youtubeVideoId: parsedId,
            title: (item?.title || '').trim() || `Video Materi Bagian ${idx + 1}`,
            channel: (item?.channel || '').trim() || pekan.youtubeChannel || 'Tadribul Lughah',
            notes: item?.notes
          } as WeeklyVideoItem;
        })
        .filter((v): v is WeeklyVideoItem => v !== null)
    : [];

  if (list.length > 0) {
    return list;
  }

  const singleId = extractOptionalYouTubeId(pekan.youtubeVideoId);
  if (singleId) {
    return [
      {
        id: `pekan-${pekan.pekanNumber || 1}-video-1`,
        youtubeVideoId: singleId,
        title: (pekan.youtubeTitle || pekan.videoTitle || '').trim() || `Simak Video Materi: ${pekan.title || `Pekan ${pekan.pekanNumber || 1}`}`,
        channel: (pekan.youtubeChannel || pekan.videoInstructor || '').trim() || 'Tadribul Lughah Official'
      }
    ];
  }

  return [];
}

export function getPekanVideoSource(pekan?: Partial<WeeklyPekanData> | null): string {
  return getPekanYouTubeId(pekan);
}

export function getNormalizedPekanAudioItems(pekan?: Partial<WeeklyPekanData> | null): WeeklyAudioItem[] {
  if (!pekan) return [];
  const items: WeeklyAudioItem[] = Array.isArray(pekan.audioItems)
    ? pekan.audioItems.filter((item) => item && item.driveUrl && item.driveUrl.trim().length > 0)
    : [];

  if (items.length > 0) {
    return items;
  }

  if (pekan.audioDriveUrl && pekan.audioDriveUrl.trim().length > 0) {
    return [
      {
        id: `pekan-${pekan.pekanNumber || 1}-main-audio`,
        title: (pekan.audioTitle || '').trim() || `Audio Mendengar (Istima') — Pekan ${pekan.pekanNumber || 1}`,
        arabicTitle: pekan.arabicTitle || 'دَرْسُ الاسْتِمَاعِ',
        driveUrl: pekan.audioDriveUrl.trim()
      }
    ];
  }

  return [];
}

export function getAllCustomMateriOverrides(): Record<string, WeeklyPekanData> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(CUSTOM_MATERI_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export interface MateriSyncResult {
  syncedToServer: boolean;
  error?: string;
}

function normalizeServerMateriMap(raw: unknown): Record<string, WeeklyPekanData> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const result: Record<string, WeeklyPekanData> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      result[k] = v as WeeklyPekanData;
    }
  }
  return result;
}

export async function syncCustomMateriFromServer(): Promise<void> {
  if (typeof window === 'undefined') return;
  const cacheBuster = `_t=${Date.now()}`;
  try {
    const res = await fetch(`./api.php?entity=materi&${cacheBuster}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
    });
    if (res.ok) {
      const serverData = normalizeServerMateriMap(await res.json());
      if (serverData !== null) {
        // Server (custom_materi.json via api.php) adalah sumber kebenaran bersama antar-perangkat
        localStorage.setItem(CUSTOM_MATERI_STORAGE_KEY, JSON.stringify(serverData));
        window.dispatchEvent(new Event('materi-updated'));
        window.dispatchEvent(new Event('storage'));
        return;
      }
    }
  } catch {
    // If api.php is unreachable, fallback to custom_materi.json
  }

  try {
    const resJson = await fetch(`./custom_materi.json?${cacheBuster}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
    });
    if (resJson.ok) {
      const jsonData = normalizeServerMateriMap(await resJson.json());
      if (jsonData !== null && Object.keys(jsonData).length > 0) {
        localStorage.setItem(CUSTOM_MATERI_STORAGE_KEY, JSON.stringify(jsonData));
        window.dispatchEvent(new Event('materi-updated'));
        window.dispatchEvent(new Event('storage'));
      }
    }
  } catch {
    // Ignore fallback errors
  }
}

async function postCustomMateriToApi(
  querySuffix: string,
  bodyPayload: Record<string, unknown>,
  fallbackError: string
): Promise<MateriSyncResult> {
  try {
    const res = await fetch(`./api.php?entity=materi${querySuffix}&_t=${Date.now()}`, {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
      body: JSON.stringify(bodyPayload)
    });
    const text = await res.text();
    let parsed: { status?: string; message?: string } | null = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
    if (!res.ok || !parsed || parsed.status !== 'ok') {
      const msg = parsed?.message || `HTTP ${res.status} — ${fallbackError}`;
      console.warn('Sync to cPanel api.php failed:', msg);
      return { syncedToServer: false, error: msg };
    }
    return { syncedToServer: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('Sync to cPanel api.php notice:', msg);
    return { syncedToServer: false, error: msg };
  }
}

export async function saveCustomMateriOverride(
  programId: string,
  pekanNumber: number,
  data: WeeklyPekanData
): Promise<MateriSyncResult> {
  if (typeof window === 'undefined') {
    return { syncedToServer: false, error: 'Browser window unavailable' };
  }
  const key = `${programId}-pekan-${pekanNumber}`;
  const payload: WeeklyPekanData = {
    ...data,
    pekanNumber,
    youtubeVideoId: extractOptionalYouTubeId(data.youtubeVideoId) || (data.youtubeVideoId || '').trim(),
    youtubeTitle: (data.youtubeTitle || data.videoTitle || '').trim(),
    youtubeChannel: (data.youtubeChannel || data.videoInstructor || '').trim(),
    videoDriveUrl: '',
    videoTitle: '',
    videoInstructor: ''
  };
  try {
    const current = getAllCustomMateriOverrides();
    current[key] = payload;
    localStorage.setItem(CUSTOM_MATERI_STORAGE_KEY, JSON.stringify(current));
    window.dispatchEvent(new Event('materi-updated'));
  } catch (err) {
    console.error('Failed to save local custom materi cache:', err);
  }

  return postCustomMateriToApi('', { [key]: payload }, 'gagal menyimpan ke server cPanel (api.php)');
}

export async function resetCustomMateriOverride(
  programId: string,
  pekanNumber: number
): Promise<MateriSyncResult> {
  if (typeof window === 'undefined') {
    return { syncedToServer: false, error: 'Browser window unavailable' };
  }
  const key = `${programId}-pekan-${pekanNumber}`;
  try {
    const current = getAllCustomMateriOverrides();
    delete current[key];
    localStorage.setItem(CUSTOM_MATERI_STORAGE_KEY, JSON.stringify(current));
    window.dispatchEvent(new Event('materi-updated'));
  } catch (err) {
    console.error('Failed to reset custom materi override:', err);
  }

  return postCustomMateriToApi(
    `&action=delete&key=${encodeURIComponent(key)}`,
    { action: 'delete', key },
    'gagal mereset materi di server cPanel'
  );
}

export const PEKAN_UNLOCK_STORAGE_KEY = 'tadribul_lughah_pekan_unlock_map_v1';

function parseLevelNum(raw: string): number {
  const match = String(raw || '').match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 1;
}

export function getAllPekanUnlockStates(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(PEKAN_UNLOCK_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function hasScheduleUnlockConfig(
  map: Record<string, boolean>,
  scheduleId: string
): boolean {
  const prefix = `${scheduleId}-pekan-`;
  return Object.keys(map).some(
    (k) => k.startsWith(prefix) && typeof map[k] === 'boolean'
  );
}

export function isPekanUnlocked(
  programId: string,
  pekanNumber: number,
  scheduleId?: string
): boolean {
  const num = Math.max(1, pekanNumber || 1);
  const progId = programId || 'tl-level-1';
  const levelNum = parseLevelNum(progId);
  const map = getAllPekanUnlockStates();
  const cleanScheduleId = (scheduleId || '').trim();

  if (cleanScheduleId) {
    const schedKey = `${cleanScheduleId}-pekan-${num}`;
    if (typeof map[schedKey] === 'boolean') {
      return map[schedKey];
    }
    // If this schedule already has explicit per-schedule settings for other pekans,
    // do not leak another schedule's or legacy program state; default to Pekan 1 ON.
    if (hasScheduleUnlockConfig(map, cleanScheduleId)) {
      return num === 1;
    }
  }

  const candidateKeys = [
    `${progId}-pekan-${num}`,
    `tl-level-${levelNum}-pekan-${num}`,
    `level-${levelNum}-pekan-${num}`,
    `${levelNum}-pekan-${num}`
  ];

  for (const k of candidateKeys) {
    if (typeof map[k] === 'boolean') {
      return map[k];
    }
  }

  const overrides = getAllCustomMateriOverrides();
  const materiKey = `${progId}-pekan-${num}`;
  if (overrides[materiKey] && typeof overrides[materiKey].isUnlocked === 'boolean') {
    return overrides[materiKey].isUnlocked!;
  }

  // Default: Pekan 1 is open (Muqaddimah), subsequent pekans locked until Superadmin unlocks
  return num === 1;
}

export function savePekanUnlockState(
  programId: string,
  pekanNumber: number,
  isUnlocked: boolean,
  scheduleId?: string
): void {
  if (typeof window === 'undefined') return;
  try {
    const num = Math.max(1, pekanNumber || 1);
    const progId = programId || 'tl-level-1';
    const levelNum = parseLevelNum(progId);
    const current = getAllPekanUnlockStates();
    const cleanScheduleId = (scheduleId || '').trim();
    const payload: Record<string, boolean> = {};

    if (cleanScheduleId) {
      const totalPekans = getProgramTotalPekan(progId);
      if (!hasScheduleUnlockConfig(current, cleanScheduleId)) {
        for (let i = 1; i <= totalPekans; i++) {
          const fallbackOpen = isPekanUnlocked(progId, i);
          const schedKey = `${cleanScheduleId}-pekan-${i}`;
          current[schedKey] = fallbackOpen;
          payload[schedKey] = fallbackOpen;
        }
      }
      const targetKey = `${cleanScheduleId}-pekan-${num}`;
      current[targetKey] = isUnlocked;
      payload[targetKey] = isUnlocked;
    } else {
      const keys = [
        `${progId}-pekan-${num}`,
        `tl-level-${levelNum}-pekan-${num}`,
        `level-${levelNum}-pekan-${num}`,
        `${levelNum}-pekan-${num}`
      ];
      for (const k of keys) {
        current[k] = isUnlocked;
      }
      payload[`${progId}-pekan-${num}`] = isUnlocked;
    }

    localStorage.setItem(PEKAN_UNLOCK_STORAGE_KEY, JSON.stringify(current));
    window.dispatchEvent(new Event('pekan-unlock-updated'));
    window.dispatchEvent(new Event('storage'));

    // Asynchronously push to cPanel api.php
    try {
      fetch('./api.php?entity=pekan_unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch((e) => console.warn('Pekan unlock sync warning:', e));
    } catch {
      // Ignore background fetch error
    }
  } catch (err) {
    console.error('Failed to save pekan unlock state:', err);
  }
}

export function getProgramTotalPekan(programId: string): number {
  if (programId === 'tl-level-1') return LEVEL_1_MATERI_TABLE.length;
  if (programId === 'tl-level-2') return LEVEL_2_MATERI_TABLE.length;
  return 16;
}

export function setPekanUnlockBatch(
  programId: string,
  maxPekanOpen: number,
  totalPekans: number = getProgramTotalPekan(programId || 'tl-level-1'),
  scheduleId?: string
): void {
  if (typeof window === 'undefined') return;
  try {
    const progId = programId || 'tl-level-1';
    const levelNum = parseLevelNum(progId);
    const current = getAllPekanUnlockStates();
    const cleanScheduleId = (scheduleId || '').trim();
    const payload: Record<string, boolean> = {};

    for (let i = 1; i <= totalPekans; i++) {
      const isOpen = i <= maxPekanOpen;
      if (cleanScheduleId) {
        const k = `${cleanScheduleId}-pekan-${i}`;
        current[k] = isOpen;
        payload[k] = isOpen;
      } else {
        const keys = [
          `${progId}-pekan-${i}`,
          `tl-level-${levelNum}-pekan-${i}`,
          `level-${levelNum}-pekan-${i}`,
          `${levelNum}-pekan-${i}`
        ];
        for (const k of keys) {
          current[k] = isOpen;
        }
        payload[`${progId}-pekan-${i}`] = isOpen;
      }
    }

    localStorage.setItem(PEKAN_UNLOCK_STORAGE_KEY, JSON.stringify(current));
    window.dispatchEvent(new Event('pekan-unlock-updated'));
    window.dispatchEvent(new Event('storage'));

    try {
      fetch('./api.php?entity=pekan_unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch((e) => console.warn('Batch pekan unlock sync warning:', e));
    } catch {
      // Ignore background fetch error
    }
  } catch (err) {
    console.error('Failed to set batch pekan unlock:', err);
  }
}

export function setAllPekansUnlockState(
  programId: string,
  isUnlocked: boolean,
  totalPekans: number = getProgramTotalPekan(programId || 'tl-level-1'),
  scheduleId?: string
): void {
  if (typeof window === 'undefined') return;
  try {
    const progId = programId || 'tl-level-1';
    const levelNum = parseLevelNum(progId);
    const current = getAllPekanUnlockStates();
    const cleanScheduleId = (scheduleId || '').trim();
    const payload: Record<string, boolean> = {};

    for (let i = 1; i <= totalPekans; i++) {
      if (cleanScheduleId) {
        const k = `${cleanScheduleId}-pekan-${i}`;
        current[k] = isUnlocked;
        payload[k] = isUnlocked;
      } else {
        const keys = [
          `${progId}-pekan-${i}`,
          `tl-level-${levelNum}-pekan-${i}`,
          `level-${levelNum}-pekan-${i}`,
          `${levelNum}-pekan-${i}`
        ];
        for (const k of keys) {
          current[k] = isUnlocked;
        }
        payload[`${progId}-pekan-${i}`] = isUnlocked;
      }
    }

    localStorage.setItem(PEKAN_UNLOCK_STORAGE_KEY, JSON.stringify(current));
    window.dispatchEvent(new Event('pekan-unlock-updated'));
    window.dispatchEvent(new Event('storage'));

    try {
      fetch('./api.php?entity=pekan_unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch((e) => console.warn('All pekan unlock sync warning:', e));
    } catch {
      // Ignore background fetch error
    }
  } catch (err) {
    console.error('Failed to set all pekans unlock:', err);
  }
}

export async function syncPekanUnlockFromServer(): Promise<void> {
  if (typeof window === 'undefined') return;
  const cacheBuster = `_t=${Date.now()}`;
  try {
    const res = await fetch(`./api.php?entity=pekan_unlock&${cacheBuster}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
    });
    if (res.ok) {
      const serverData = await res.json();
      if (serverData && typeof serverData === 'object' && Object.keys(serverData).length > 0) {
        const current = getAllPekanUnlockStates();
        const merged = { ...current, ...serverData };
        localStorage.setItem(PEKAN_UNLOCK_STORAGE_KEY, JSON.stringify(merged));
        window.dispatchEvent(new Event('pekan-unlock-updated'));
        window.dispatchEvent(new Event('storage'));
        return;
      }
    }
  } catch {
    // If api.php fails, fallback to pekan_unlock.json
  }

  try {
    const resJson = await fetch(`./pekan_unlock.json?${cacheBuster}`, {
      cache: 'no-store'
    });
    if (resJson.ok) {
      const jsonData = await resJson.json();
      if (jsonData && typeof jsonData === 'object' && Object.keys(jsonData).length > 0) {
        const current = getAllPekanUnlockStates();
        const merged = { ...current, ...jsonData };
        localStorage.setItem(PEKAN_UNLOCK_STORAGE_KEY, JSON.stringify(merged));
        window.dispatchEvent(new Event('pekan-unlock-updated'));
        window.dispatchEvent(new Event('storage'));
      }
    }
  } catch {
    // Ignore fallback errors
  }
}

export function getWeeklyPekanContent(
  programId: string,
  pekanNumber: number,
  scheduleId?: string
): WeeklyPekanData {
  const safeProgId = programId || 'tl-level-1';
  const maxPekan = getProgramTotalPekan(safeProgId);
  const safePekan = Math.max(1, Math.min(maxPekan, pekanNumber || 1));
  const key = `${safeProgId}-pekan-${safePekan}`;
  const unlocked = isPekanUnlocked(safeProgId, safePekan, scheduleId);

  // Check if superadmin has saved custom overrides for this pekan
  const overrides = getAllCustomMateriOverrides();
  if (overrides[key]) {
    return {
      ...overrides[key],
      isUnlocked: unlocked
    };
  }

  if (safeProgId === 'tl-level-1') {
    if (LEVEL_1_PEKAN_MAP[safePekan]) {
      return {
        ...LEVEL_1_PEKAN_MAP[safePekan],
        isUnlocked: unlocked
      };
    }
    // Dynamic generation for Pekan 13–22 in Level 1 from LEVEL_1_MATERI_TABLE
    const tableItem = LEVEL_1_MATERI_TABLE[safePekan - 1];
    if (tableItem) {
      return {
        pekanNumber: safePekan,
        moduleIndex: safePekan - 1,
        title: `${tableItem.pekan}: ${tableItem.title}`,
        arabicTitle: tableItem.arabicTerm,
        kitabReference: `Modul Tadribul Lughah Jilid 1 — ${tableItem.code}`,
        youtubeVideoId: '',
        youtubeTitle: `${tableItem.title} (${tableItem.arabicTerm})`,
        youtubeChannel: 'Tadribul Lughah Official',
        targetOutcome: `Memahami dan menguasai kaidah ${tableItem.title} (${tableItem.category}) secara menyeluruh dan aplikatif.`,
        summary: `Pembahasan silabus kurikulum Tadribul Lughah Level 1 pada ${tableItem.pekan} (${tableItem.code}) yang mendalami kaidah ${tableItem.title} (${tableItem.arabicTerm}).`,
        points: [
          `Pengenalan konsep dasar ${tableItem.title}`,
          `Kaidah penulisan dan tanda identifikasi ${tableItem.arabicTerm}`,
          `Contoh kalimat aplikatif dari ayat-ayat Al-Qur'an dan percakapan harian`,
          `Latihan pembentukan dan analisis struktur kalimat (I'rab & Shighah)`
        ],
        rules: [
          `Definisi & Konsep Kaidah: Memahami esensi ${tableItem.title} (${tableItem.arabicTerm}) dan fungsinya dalam struktur tata bahasa fusha.`,
          `Kaidah Aplikatif & Ketentuan I'rab: Penerapan praktis kaidah ${tableItem.arabicTerm} pada pola kalimat sempurna (Jumlah Mufidah).`,
          `Ketentuan Karakteristik & Ciri: Mengenal tanda-tanda identifikasi kaidah dalam kategori ${tableItem.category}.`
        ],
        examples: [
          {
            ar: 'قَرَأَ الطَّالِبُ الكِتَابَ قِرَاءَةً صَحِيحَةً',
            tr: 'Siswa itu membaca buku dengan bacaan yang benar.',
            breakdown: `Aplikasi kaidah ${tableItem.arabicTerm} dalam jumlah mufidah.`
          },
          {
            ar: 'يَتَعَلَّمُ المُسْلِمُونَ اللُّغَةَ العَرَبِيَّةَ لِفَهْمِ القُرْآنِ',
            tr: 'Kaum muslimin mempelajari bahasa Arab untuk memahami Al-Qur’an.',
            breakdown: 'Contoh kalimat aplikatif kaidah bahasa Arab terstruktur.'
          }
        ],
        quizzes: [
          {
            id: 1,
            question: `Apa pokok bahasan utama pada materi ${tableItem.title}?`,
            arabicPrompt: tableItem.arabicTerm,
            options: [
              `Kaidah seputar ${tableItem.arabicTerm}`,
              'Pembahasan tanda baca umum',
              'Pengenalan huruf hijaiyyah',
              'Sejarah perkembangan bahasa'
            ],
            correctIndex: 0,
            explanation: `Materi ${tableItem.code} berfokus secara spesifik pada kaidah ${tableItem.title} (${tableItem.arabicTerm}).`
          },
          {
            id: 2,
            question: `Termasuk dalam kategori apakah pembahasan ${tableItem.code}?`,
            arabicPrompt: tableItem.category,
            options: [
              tableItem.category,
              'Ilmu Balaghah Lanjutan',
              'Ilmu Bayan',
              'Khat & Imla'
            ],
            correctIndex: 0,
            explanation: `Sesuai silabus resmi Tadribul Lughah Level 1, materi ini masuk ke dalam ${tableItem.category}.`
          }
        ],
        vocabularies: [
          { ar: 'دَرْسٌ', id: 'Pelajaran', type: 'Isim' },
          { ar: 'قَاعِدَةٌ', id: 'Kaidah / Hukum', type: 'Isim' },
          { ar: 'فَهْمٌ', id: 'Pemahaman', type: 'Isim' },
          { ar: 'تَطْبِيقٌ', id: 'Aplikasi / Penerapan', type: 'Isim' }
        ],
        isUnlocked: unlocked
      };
    }
  }

  if (safeProgId === 'tl-level-2') {
    if (LEVEL_2_PEKAN_MAP[safePekan]) {
      return {
        ...LEVEL_2_PEKAN_MAP[safePekan],
        isUnlocked: unlocked
      };
    }
    const tableItem = LEVEL_2_MATERI_TABLE[safePekan - 1];
    if (tableItem) {
      return {
        pekanNumber: safePekan,
        moduleIndex: safePekan - 1,
        title: `${tableItem.pekan}: ${tableItem.title}`,
        arabicTitle: tableItem.arabicTerm,
        kitabReference: `Modul Tadribul Lughah Jilid 2 — ${tableItem.code}`,
        youtubeVideoId: '',
        youtubeTitle: `${tableItem.title} (${tableItem.arabicTerm})`,
        youtubeChannel: 'Tadribul Lughah Official',
        targetOutcome: `Memahami dan menguasai kaidah ${tableItem.title} (${tableItem.category}) secara menyeluruh dan aplikatif.`,
        summary: `Pembahasan silabus kurikulum Tadribul Lughah Level 2 pada ${tableItem.pekan} (${tableItem.code}) yang mendalami kaidah ${tableItem.title} (${tableItem.arabicTerm}).`,
        points: [
          `Pengenalan konsep utama ${tableItem.title}`,
          `Tanda identifikasi dan ketentuan I'rab pada ${tableItem.arabicTerm}`,
          `Contoh penerapan kalimat bahasa Arab fusha dan ayat Al-Qur'an`,
          `Latihan analisis tarkib dan kedudukan kata dalam jumlah mufidah`
        ],
        rules: [
          `Definisi & Konsep Kaidah: Memahami esensi ${tableItem.title} (${tableItem.arabicTerm}) dalam susunan kalimat bahasa Arab.`,
          `Ketentuan I'rab & Tarkib: Penerapan hukum ${tableItem.arabicTerm} secara tepat pada kalimat sempurna.`,
          `Cakupan Pembahasan: Bagian dari kelompok kaidah ${tableItem.category} pada Level 2 Tadribul Lughah.`
        ],
        examples: [
          {
            ar: 'العِلْمُ نُورٌ يَهْدِي الطَّالِبَ إِلَى الحَقِّ',
            tr: 'Ilmu adalah cahaya yang membimbing penuntut ilmu menuju kebenaran.',
            breakdown: `Aplikasi kaidah ${tableItem.arabicTerm} dalam jumlah mufidah.`
          },
          {
            ar: 'كَانَ الطَّالِبُ مُجْتَهِدًا فِي دِرَاسَتِهِ',
            tr: 'Santri itu senantiasa bersungguh-sungguh dalam pelajarannya.',
            breakdown: 'Contoh analisis tarkib dan kedudukan isim marfu’ dalam kalimat.'
          }
        ],
        quizzes: [
          {
            id: 1,
            question: `Apa pokok bahasan utama pada ${tableItem.code} Level 2?`,
            arabicPrompt: tableItem.arabicTerm,
            options: [
              `Kaidah seputar ${tableItem.arabicTerm}`,
              'Pengenalan huruf hijaiyyah dasar',
              'Ilmu Arudh dan Qafiyah',
              'Sejarah aksara Arab kuno'
            ],
            correctIndex: 0,
            explanation: `${tableItem.code} pada Level 2 berfokus secara khusus pada ${tableItem.title} (${tableItem.arabicTerm}).`
          },
          {
            id: 2,
            question: `Termasuk kelompok bahasan apakah ${tableItem.code} pada silabus Level 2?`,
            arabicPrompt: tableItem.category,
            options: [
              tableItem.category,
              'Ilmu Balaghah',
              'Ilmu Mantiq',
              'Khat & Kaligrafi'
            ],
            correctIndex: 0,
            explanation: `Sesuai silabus resmi Tadribul Lughah Level 2, materi ini termasuk kelompok ${tableItem.category}.`
          }
        ],
        vocabularies: [
          { ar: 'تَرْكِيبٌ', id: 'Susunan / Tarkib Kalimat', type: 'Isim' },
          { ar: 'إِعْرَابٌ', id: 'Perubahan Harakat Akhir', type: 'Isim' },
          { ar: 'مَرْفُوعٌ', id: 'Berstatus Rafa’', type: 'Isim' },
          { ar: 'تَابِعٌ', id: 'Kata Pengikut (Tawabi’)', type: 'Isim' }
        ],
        isUnlocked: unlocked
      };
    }
  }

  // Fallback for Level 3 & 4 with authentic level-specific contents
  const modIdx = Math.floor((safePekan - 1) / 3);
  const titlesLevel2 = [
    'Marfu\'atul Asma & Fa\'il (Pekan 1)',
    'Naibul Fa\'il (Pekan 2)',
    'Pendalaman Subjek Kalimat (Pekan 3)',
    'Mubtada\' dan Khobar (Pekan 4)',
    'Amil Nawasikh: Kaana (Pekan 5)',
    'Amil Nawasikh: Inna (Pekan 6)',
    'Maf\'ul Bih (Pekan 7)',
    'Maf\'ul Fih / Zhorof (Pekan 8)',
    'Haal dan Tamyiz (Pekan 9)',
    'Isim Majrur & Idhafah (Pekan 10)',
    'At-Tawabi\': Na\'at & Athaf (Pekan 11)',
    'At-Tawabi\': Taukid & Badal (Pekan 12)'
  ];

  const titlesLevel4 = [
    'Wazan Tsulatsi Mujarrad Bab 1–2 (Pekan 1)',
    'Wazan Tsulatsi Mujarrad Bab 3–4 (Pekan 2)',
    'Wazan Tsulatsi Mujarrad Bab 5–6 (Pekan 3)',
    'Tashrif Tsulatsi Mazid bi Harfin (Pekan 4)',
    'Tashrif Tsulatsi Mazid bi Harfain (Pekan 5)',
    'Tashrif Tsulatsi Mazid bi Tsalatsah (Pekan 6)',
    'Fi\'il Bina\' Mitsal (Pekan 7)',
    'Fi\'il Bina\' Ajwaf (Pekan 8)',
    'Fi\'il Bina\' Naqis (Pekan 9)',
    'Tashrif Lughawi 14 Dhamir (Pekan 10)',
    'Teknik Membuka Kamus Al-Munawwir (Pekan 11)',
    'Ujian Komprehensif Tashrif (Pekan 12)'
  ];

  const title =
    programId === 'tl-level-4'
      ? titlesLevel4[safePekan - 1] || `Pekan ${safePekan}: Kajian Ilmu Shorof`
      : titlesLevel2[safePekan - 1] || `Pekan ${safePekan}: Pembahasan Materi Level`;

  return {
    pekanNumber: safePekan,
    moduleIndex: modIdx,
    title: `Pekan ${safePekan}: ${title}`,
    arabicTitle: `دِرَاسَةُ الأُسْبُوعِ ${safePekan} · بَرْنَامَجُ تَدْرِيبِ اللُّغَةِ`,
    kitabReference: programId === 'tl-level-4' ? 'Al-Amtsilah At-Tashrifiyyah' : 'Al-Ajurrumiyyah & Mukhtashar Jiddan',
    youtubeVideoId: '',
    youtubeTitle: `Video Pembahasan Materi ${title}`,
    youtubeChannel: 'Tadribul Lughah Official',
    targetOutcome: `Mampu menguasai materi pekan ke-${safePekan} secara terfokus dan mengaplikasikannya di kelas malam.`,
    summary: `Materi khusus Pekan ke-${safePekan} berfokus pada ${title} dengan pendalaman kaidah, contoh terapan, dan latihan mandiri.`,
    points: [
      `Fokus bahasan khusus Pekan ${safePekan}`,
      'Penerapan kaidah tata bahasa pada teks Arab',
      'Latihan mandiri sebelum sesi live Zoom malam hari'
    ],
    rules: [
      `Kaidah utama Pekan ${safePekan}: Memahami kedudukan kata dan harakat akhir secara presisi.`
    ],
    examples: [
      {
        ar: 'تَعَلَّمْ فَإِنَّ العِلْمَ زَيْنٌ لِأَهْلِهِ',
        tr: 'Belajarlah, sesungguhnya ilmu adalah perhiasan bagi pemiliknya.'
      }
    ],
    vocabularies: [
      { ar: 'دَرْسٌ', id: 'Pelajaran', type: 'Isim' },
      { ar: 'أُسْبُوعٌ', id: 'Pekan / Minggu', type: 'Isim' }
    ],
    isUnlocked: unlocked
  };
}

export function getProgramPekanList(
  programId: string,
  scheduleId?: string
): WeeklyPekanData[] {
  const result: WeeklyPekanData[] = [];
  const total = getProgramTotalPekan(programId);
  for (let i = 1; i <= total; i++) {
    result.push(getWeeklyPekanContent(programId, i, scheduleId));
  }
  return result;
}
