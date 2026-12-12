import type { MutholaahItem, MutholaahSeasonMeta } from './mutolaahLevel1';

const DEFAULT_LV2_TASKS: string[] = [
  'Bacalah teks (bahan bacaan) pada setiap materi pelajaran dengan suara yang lantang sesuai dengan kriteria membaca yang baik.',
  'Lengkapi harakat akhir kata-kata pada teks dan analisis semua isim-isim marfu\' (Mubtada, Khabar, Fa\'il, Naib Fa\'il, Isim Kaana, Khabar Inna, dan Tawabi\').',
  'Tulis ulang teks-teksnya guna menajamkan kemampuan menulis bahasa Arab, baiknya dibantu teman atau guru dalam mendiktekannya.',
  'Terjemahkan dengan baik dan benar dengan merujuk kepada kitab Durus al-Lughat al-Arabiyyah dan Mukhtarat.'
];

export const MUTHOLAAH_LEVEL_2_SEASONS: MutholaahSeasonMeta[] = [
  {
    season: 1,
    title: 'Season 3 · Bagian 1',
    subtitle: 'Teks 1–20 · Analisis Isim Marfu\'',
    pages: 'Halaman 103–108',
    description:
      'Teks-teks berbahasa Arab pada sesi ini banyak mengambil faidah dari kitab "Durus al-Lughah Li Ghair An-Nathiqina biha" dan buku-buku muthola\'ah lainnya. Umumnya kata-kata yang disusun tergolong mudah hingga tingkat menengah, serta mulai banyak menggunakan kata kerja dan susunan isim marfu\'.',
    tasks: DEFAULT_LV2_TASKS
  },
  {
    season: 2,
    title: 'Season 3 · Bagian 2',
    subtitle: 'Teks 21–40 · Analisis Isim Marfu\'',
    pages: 'Halaman 109–112',
    description:
      'Lanjutan teks bacaan Muthola\'ah Season 3 (Teks 21–40) untuk memantapkan kemampuan membaca kitab gundul, melengkapi harakat, menerjemahkan, serta menganalisis isim-isim yang dirafa\' dan tawabi\' di dalam paragraf.',
    tasks: DEFAULT_LV2_TASKS
  }
];

const DEFAULT_LV2_INSTRUCTION =
  "Baca dan lengkapi harakatnya & analisis semua isim-isim marfu'nya!";

export const MUTHOLAAH_LEVEL_2_ITEMS: MutholaahItem[] = [
  // ==================== SEASON 3 · BAGIAN 1 (TEKS 1–20) ====================
  {
    id: 'lv2-s3-1',
    season: 1,
    numberLabel: '1',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'دَخَلَ المُدِيرُ الصَّفَّ وَمَعَهُ مُدَرِّسٌ جَدِيدٌ. وَقَفَ التَّلاَمِيذُ وَالمُدِيرُ قَالَ: هَذَا مُدَرِّسُ اللُّغَةِ العَرَبِيَّةِ الجَدِيدُ، اِسمُهُ حَسَنٌ وَهُوَ سُعُودِيٌّ؛ جَاءَ مِنَ السُّعُودِيَّةِ، وَهُوَ مُدَرِّسٌ جَدِيدٌ. خَرَجَ المُدِيرُ مِنَ الصَّفِّ وَجَلَسَ التَّلاَمِيذُ عَلَى الكُرسِيِّ. قَالَ المُدَرِّسُ: اللُّغَةُ العَرَبِيَّةُ أَربَعُ حِصَصٍ فِي الأُسبُوعِ وَحِصَّةُ اليَومِ قِرَاءَةٌ.',
    translation:
      'Kepala sekolah masuk ke kelas bersama seorang guru baru. Para murid berdiri dan kepala sekolah berkata: "Ini adalah guru bahasa Arab yang baru, namanya Hasan dan beliau orang Saudi; beliau datang dari Arab Saudi, dan beliau guru baru." Kepala sekolah keluar dari kelas lalu para murid duduk di atas kursi. Guru berkata: "Pelajaran bahasa Arab ada empat jam dalam sepekan dan jam hari ini adalah membaca (qira\'ah)."'
  },
  {
    id: 'lv2-s3-2',
    season: 1,
    numberLabel: '2',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'أَبُوكَ ذَهَبَ إِلَى السُّوقِ. أُمُّكَ ذَهَبَت إِلَى خَالَتِكَ زَينَبَ. وَإِخوَتُكَ ذَهَبُوا إِلَى الجَامِعَةِ. وَأَخَوَاتُكَ ذَهَبنَ إِلَى المَدرَسَةِ. أَمَّا أَنَا فَذَهَبتُ إِلَى المَدرَسَةِ اليَومَ وَرَجَعتُ بَعدَ الحِصَّةِ الأُولَى، لأَنَّنِي مَرِيضٌ.',
    translation:
      'Ayahmu pergi ke pasar. Ibumu pergi ke rumah bibimu Zainab. Saudara-saudara laki-lakimu pergi ke universitas. Dan saudara-saudara perempuanmu pergi ke sekolah. Adapun aku, hari ini aku pergi ke sekolah lalu pulang setelah jam pelajaran pertama karena aku sedang sakit.'
  },
  {
    id: 'lv2-s3-3',
    season: 1,
    numberLabel: '3',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'رَجَعتُ مِنَ المَدرَسَةِ قَبلَ نِصفِ سَاعَةٍ، قَرَأتُ اليَومَ دَرسًا جَدِيدًا فِي الفِقهِ، وَفَهِمتُهُ جَيِّدًا. قَرَأتُ سُورَةَ الرَّحمَنِ وَحَفِظتُهَا. فَفَرِحَ بِيَ المُدَرِّسُ كَثِيرًا وَقَالَ: إِنَّكَ أَحسَنُ طَالِبٍ فِي الفَصلِ، زَادَكَ اللهُ عِلمًا يَا بُنَيَّ.',
    translation:
      'Aku pulang dari sekolah setengah jam yang lalu. Hari ini aku membaca pelajaran baru tentang fikih dan memahaminya dengan baik. Aku membaca Surah Ar-Rahman dan menghafalnya. Maka guru sangat senang kepadaku dan berkata: "Sesungguhnya kamu adalah murid terbaik di kelas, semoga Allah menambah ilmu kepadamu, wahai anakku."'
  },
  {
    id: 'lv2-s3-4',
    season: 1,
    numberLabel: '4',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'يَا عَلِيُّ، لاَ تَظُنَّ أَنَّنِي غَافِلٌ عَمَّا تَعمَلُ. إِنَّكَ لاَ تَكتُبُ الدَّرسَ. إِنَّمَا كَتَبتَ رِسَالَةً. أَلَيسَ كَذَلِكَ؟ اُكتُبِ الدَّرسَ. أَرجُو أَن لَن تَعُودَ لِمِثلِهِ أَبَدًا، أَفَهِمتَ؟',
    translation:
      'Wahai Ali, jangan mengira bahwa aku lalai dari apa yang kamu perbuat. Kamu tidak sedang menulis pelajaran, melainkan kamu menulis surat. Bukankah begitu? Tulislah pelajaran! Aku berharap kamu tidak mengulangi perbuatan seperti itu lagi selamanya, apakah kamu paham?'
  },
  {
    id: 'lv2-s3-5',
    season: 1,
    numberLabel: '5',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'كَتَبَ المُدَرِّسُ الأَسئِلَةَ عَلَى السَّبُّورَةِ. وَلَكِن مَا كَتَبَ فَيصَلٌ الأَجوِبَةَ لأَنَّهُ مَا فَهِمَ الأَسئِلَةَ. وَمَا كَتَبَ حَمزَةُ الأَجوِبَةَ لأَنَّ قَلَمَهُ مَكسُورٌ.',
    translation:
      'Guru menuliskan soal-soal di papan tulis. Akan tetapi Faisal tidak menulis jawabannya karena ia tidak memahami soal-soal tersebut. Dan Hamzah juga tidak menulis jawabannya karena penanya patah.'
  },
  {
    id: 'lv2-s3-6',
    season: 1,
    numberLabel: '6',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'ذَهَبنَا إِلَى المَلعَبِ، وَلَعِبنَا اليَومَ كُرَةَ القَدَمِ. لَعِبنَا كُرَةَ السَّلَّةِ فِي الأُسبُوعِ المَاضِي. ذَهَبنَا أَيضًا إِلَى المَكتَبَةِ، قَرَأنَا الصُّحُفَ وَسَمِعنَا الأَخبَارَ مِنَ الإِذَاعَةِ، سَمِعنَا مِن ثَلاَثِ إِذَاعَاتٍ: مِن إِذَاعَةِ الرِّيَاضِ وَإِذَاعَةِ القَاهِرَةِ وَإِذَاعَةِ لَندَنَ.',
    translation:
      'Kami pergi ke lapangan dan hari ini kami bermain sepak bola. Pekan lalu kami bermain bola basket. Kami juga pergi ke perpustakaan, membaca koran-koran, dan mendengarkan berita dari radio. Kami mendengarkan dari tiga stasiun radio: Radio Riyadh, Radio Kairo, dan Radio London.'
  },
  {
    id: 'lv2-s3-7',
    season: 1,
    numberLabel: '7',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'هِشَامٌ يَذهَبُ مَعَ وَالِدِهِ إِلَى السُّوقِ مَسَاءَ الثُّلاَثَاءِ، هِشَامٌ يُسَاعِدُ وَالِدَهُ وَيَحمِلُ مَعَهُ الأَشيَاءَ، الوَالِدُ يَأخُذُ مَعَهُ حَقِيبَةً كَبِيرَةً وَهِشَامٌ يَأخُذُ مَعَهُ حَقِيبَةً صَغِيرَةً، الوَالِدُ يَشتَرِي صَحِيفَةً وَمَجَلَّةً وَزُجَاجَةَ حِبرٍ.',
    translation:
      'Hisyam pergi bersama ayahnya ke pasar pada sore hari Selasa. Hisyam membantu ayahnya dan ikut membawakan barang-barang. Sang ayah membawa tas besar dan Hisyam membawa tas kecil. Sang ayah membeli koran, majalah, dan sebotol tinta.'
  },
  {
    id: 'lv2-s3-8',
    season: 1,
    numberLabel: '8',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'خَرَجتُ مِنَ المَدرَسَةِ بَعدَ صَلاَةِ الظُّهرِ. أَنَا حَفِظتُ سُورَةَ الحَدِيدِ اليَومَ وَهِيَ أَطوَلُ مِن سُورَةِ الرَّحمَنِ. وَكَذَلِكَ حَفِظتُ سِتَّ عَشرَةَ آيَةً مِن سُورَةِ النَّبَإِ. وَقَرَأتُ مَجَلَّةً أَيضًا مِن بَاكِستَانَ اسمُهَا "الإِسلاَمُ". هِيَ بِاللُّغَةِ الإِنكِلِيزِيَّةِ.',
    translation:
      'Aku keluar dari sekolah setelah shalat Dzuhur. Hari ini aku menghafal Surah Al-Hadid, dan ia lebih panjang daripada Surah Ar-Rahman. Aku juga menghafal enam belas ayat dari Surah An-Naba\'. Selain itu aku membaca majalah dari Pakistan berjudul "Al-Islam" yang berbahasa Inggris.'
  },
  {
    id: 'lv2-s3-9',
    season: 1,
    numberLabel: '9',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'دَخَلَ المُدَرِّسُ الفَصلَ وَوَجَدَ فِيهِ خَمسَةَ عَشَرَ طَالِبًا فَقَط، فَقَالَ لَهُم: أَينَ الطُّلاَّبُ الجُدُدُ الخَمسَةُ الَّذِينَ جَاءُوا أَمسِ؟ قَالَ عَلِيٌّ: حَضَرُوا اليَومَ وَخَرَجُوا قَبلَ قَلِيلٍ. أَظُنُّ أَنَّهُم ذَهَبُوا إِلَى المُدِيرِ. رَجَعَ الطُّلاَّبُ الخَمسَةُ بَعدَ قَلِيلٍ، فَقَالَ لَهُمُ المُدَرِّسُ: أَإِلَى المُدِيرِ ذَهَبتُم؟ قَالُوا: نَعَم. ذَهَبنَا إِلَيهِ لأَنَّنَا مَا وَجَدنَا أَسمَاءَنَا فِي القَائِمَةِ.',
    translation:
      'Guru masuk ke kelas dan hanya mendapati lima belas siswa di sana, lalu ia bertanya kepada mereka: "Di mana lima siswa baru yang datang kemarin?" Ali menjawab: "Mereka hadir hari ini dan keluar beberapa saat lalu. Aku kira mereka pergi menemui kepala sekolah." Tak lama kemudian kelima siswa itu kembali, lalu guru bertanya: "Apakah kalian pergi ke kepala sekolah?" Mereka menjawab: "Ya, kami pergi menemuinya karena nama kami tidak ada di daftar."'
  },
  {
    id: 'lv2-s3-10',
    season: 1,
    numberLabel: '10',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'حَامِدٌ يَذهَبُ دَائِمًا إِلَى السُّوقِ بَعدَ صَلاَةِ الفَجرِ. يَرجِعُ فِي السَّاعَةِ السَّابِعَةِ، وَأَحيَانًا فِي السَّاعَةِ الثَّامِنَةِ. فِي البَيتِ يَقرَأُ الصُّحُفَ وَيَسمَعُ الأَخبَارَ مِنَ الإِذَاعَةِ. يَذهَبُ إِلَى المَصنَعِ فِي السَّاعَةِ التَّاسِعَةِ وَالنِّصفِ. يَرجِعُ فِي السَّاعَةِ الوَاحِدَةِ وَالنِّصفِ أَوِ الثَّانِيَةِ.',
    translation:
      'Hamid selalu pergi ke pasar setelah shalat Subuh. Ia pulang pukul tujuh, dan terkadang pukul delapan. Di rumah ia membaca koran dan mendengarkan berita dari radio. Ia berangkat ke pabrik pukul setengah sepuluh, dan pulang pukul setengah dua atau pukul dua.'
  },
  {
    id: 'lv2-s3-11',
    season: 1,
    numberLabel: '11',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'السَّاعَةُ تُبَيِّنُ الوَقتَ لِدُخُولِ المَدرَسَةِ وَلِلطَّعَامِ وَلِلنَّومِ. نَدخُلُ المَدرَسَةَ فِي السَّاعَةِ السَّابِعَةِ، وَنَستَرِيحُ فِي مُنتَصَفِ السَّاعَةِ التَّاسِعَةِ، وَنَخرُجُ فِي مُنتَصَفِ السَّاعَةِ الوَاحِدَةِ، وَنَتَغَدَّى فِي مُنتَصَفِ السَّاعَةِ الثَّانِيَةِ ظُهرًا، وَنَتَعَشَّى فِي السَّاعَةِ السَّابِعَةِ مَسَاءً، وَنَنَامُ فِي السَّاعَةِ العَاشِرَةِ لَيلاً، وَنَصحُو فِي مُنتَصَفِ السَّاعَةِ الرَّابِعَةِ فَجرًا.',
    translation:
      'Jam menunjukkan waktu untuk masuk sekolah, makan, dan tidur. Kami masuk sekolah pukul tujuh, beristirahat pukul setengah sepuluh (09.30), pulang pukul setengah dua siang (13.30), makan siang pukul setengah tiga siang (14.30), makan malam pukul tujuh malam, tidur pukul sepuluh malam, dan bangun tidur pukul setengah lima subuh (04.30).'
  },
  {
    id: 'lv2-s3-12',
    season: 1,
    numberLabel: '12',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'هِشَامٌ يَشتَرِي مِسطَرَةً وَطَبَاشِيرَ وَعُلبَةَ أَلوَانٍ، عَلِيٌّ يَحمِلُ السُّكَّرَ وَالدَّجَاجَ وَالزَّيتَ، وَهِشَامٌ يَحمِلُ الحَلوَى وَالفَاكِهَةَ وَالشَّايَ، عَلِيٌّ يَحمِلُ أَشيَاءَ كَثِيرَةً وَهِشَامٌ يَحمِلُ أَشيَاءَ كَثِيرَةً.',
    translation:
      'Hisyam membeli penggaris, kapur tulis, dan sekotak cat warna. Ali membawa gula, ayam, dan minyak. Sedangkan Hisyam membawa manisan, buah-buahan, dan teh. Ali membawa banyak barang dan Hisyam juga membawa banyak barang.'
  },
  {
    id: 'lv2-s3-13',
    season: 1,
    numberLabel: '13',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'قَالَ المُدَرِّسُ لِعَلِيٍّ: اِقرَأِ الدَّرسَ يَا عَلِيُّ. وَقَالَ لِهِشَامٍ: اِفتَحِ النَّوَافِذَ، ثُمَّ قَالَ لِحَامِدٍ: اِذهَب إِلَى الحَمَّامِ وَاغسِل يَدَيكَ. وَقَالَ لِعَلِيٍّ: اِحفَظ سُورَةَ النَّبَإِ.',
    translation:
      'Guru berkata kepada Ali: "Bacalah pelajaran, wahai Ali!" Dan berkata kepada Hisyam: "Bukalah jendela-jendela!" Kemudian berkata kepada Hamid: "Pergilah ke kamar mandi dan cucilah kedua tanganmu!" Lalu berkata kepada Ali: "Hafalkanlah Surah An-Naba\'!"'
  },
  {
    id: 'lv2-s3-14',
    season: 1,
    numberLabel: '14',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'تَحَدَّثَ طَالِبٌ عَن نَفسِهِ، فَقَالَ: اِسمِي خَالِدٌ، أَنَا مِن سُورَابَايَا، أُرِيدُ أَن أَتَعَلَّمَ اللُّغَةَ العَرَبِيَّةَ بِهَذَا المَعهَدِ، وَالآنَ الحَمدُ لِلَّهِ قَد تَعَلَّمتُ كَثِيرًا مِنَ العُلُومِ، وَسَأَعُودُ إِلَى مَدِينَتِي لأُعَلِّمَ النَّاسَ الإِسلاَمَ وَاللُّغَةَ العَرَبِيَّةَ.',
    translation:
      'Seorang pelajar bercerita tentang dirinya: "Namaku Khalid, aku berasal dari Surabaya. Aku ingin mempelajari bahasa Arab di ma\'had ini. Alhamdulillah sekarang aku telah mempelajari banyak ilmu, dan aku akan kembali ke kotaku untuk mengajarkan Islam dan bahasa Arab kepada masyarakat."'
  },
  {
    id: 'lv2-s3-15',
    season: 1,
    numberLabel: '15',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'حَجَّ زُمَلاَئِي كُلُّهُم وَلَكِنَّنِي مَا حَجَجتُ هَذَا العَامَ. مَرِضتُ أَيَّامَ الحَجِّ فَبَقِيتُ هُنَا بِالمَدِينَةِ المُنَوَّرَةِ. لَكِنَّنِي حَجَجتُ قَبلَ هَذَا خَمسَ مَرَّاتٍ وَالحَمدُ لِلَّهِ.',
    translation:
      'Semua teman-temanku telah menunaikan haji, namun aku tidak berhaji tahun ini. Aku sakit pada hari-hari haji sehingga aku tinggal di sini di Madinah Al-Munawwarah. Akan tetapi sebelum ini aku sudah berhaji lima kali, alhamdulillah.'
  },
  {
    id: 'lv2-s3-16',
    season: 1,
    numberLabel: '16',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'أَنَا أَشُمُّ رَائِحَةً كَرِيهَةً. أَمَا تَشُمُّونَ رَائِحَةً يَا إِخوَانُ؟ أَظُنُّهَا مِنَ الحَمَّامِ. إِنَّ القُمَامَةَ الَّتِي رَمَاهَا أَحَدُ النَّاسِ سَدَّتِ البَالُوعَةَ.',
    translation:
      'Aku mencium bau tidak sedap. Tidakkah kalian mencium bau itu, wahai saudara-saudara? Aku kira baunya berasal dari kamar mandi. Sesungguhnya sampah yang dibuang oleh seseorang telah menyumbat saluran pembuangan.'
  },
  {
    id: 'lv2-s3-17',
    season: 1,
    numberLabel: '17',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'يَرِنُّ الجَرَسُ فَيَقُومُ مَروَانُ يَفتَحُ البَابَ وَتَدخُلُ أَخَوَاتُهُ، هُنَّ ذَهَبنَ لِزِيَارَةِ المُدِيرَةِ. مَشَينَ لأَنَّ بَيتَ المُدِيرَةِ قَرِيبٌ مِن مَدرَسَتِهِنَّ. هُوَ بَينَ المَسجِدِ وَالمَدرَسَةِ. وَجَدنَهَا. جَلَسنَ عِندَهَا ثُلُثَ سَاعَةٍ وَخَرَجنَ مِن بَيتِهَا فِي السَّاعَةِ الخَامِسَةِ.',
    translation:
      'Bel berbunyi, maka Marwan bangkit membuka pintu dan saudari-saudarinya pun masuk. Mereka baru saja pergi mengunjungi ibu kepala sekolah. Mereka berjalan kaki karena rumah ibu kepala sekolah dekat dari sekolah mereka, letaknya di antara masjid dan sekolah. Mereka menemuinya, duduk di sana selama sepertiga jam (20 menit), lalu keluar dari rumahnya pada pukul lima.'
  },
  {
    id: 'lv2-s3-18',
    season: 1,
    numberLabel: '18',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'إِخوَتِي فَكُلُّهُم يَدرُسُونَ فِي الجَامِعَةِ. عِيسَى – وَهُوَ أَكبَرُ مِنِّي – يَدرُسُ فِي كُلِّيَّةِ الطِّبِّ. وَإِبرَاهِيمُ يَدرُسُ فِي كُلِّيَّةِ التِّجَارَةِ. وَإِسحَاقُ يَدرُسُ فِي كُلِّيَّةِ الآدَابِ. وَإِسمَاعِيلُ يَدرُسُ فِي كُلِّيَّةِ العُلُومِ. وَهَؤُلاَءِ الثَّلاَثَةُ أَصغَرُ مِنِّي. وَأَمَّا الأَخَوَاتُ فَيَدرُسنَ فِي المَدرَسَةِ المُتَوَسِّطَةِ. زَينَبُ تَدرُسُ فِي السَّنَةِ الأُولَى وَسَلمَى تَدرُسُ فِي السَّنَةِ الثَّانِيَةِ وَلَيلَى تَدرُسُ فِي السَّنَةِ الثَّالِثَةِ.',
    translation:
      'Saudara-saudara laki-lakiku semuanya kuliah di universitas. Isa—ia lebih tua dariku—kuliah di Fakultas Kedokteran. Ibrahim di Fakultas Ekonomi/Perdagangan, Ishaq di Fakultas Sastra, dan Ismail di Fakultas Sains; ketiganya lebih muda dariku. Adapun saudari-saudariku bersekolah di tingkat menengah (SMP): Zainab kelas satu, Salma kelas dua, dan Laila kelas tiga.'
  },
  {
    id: 'lv2-s3-19',
    season: 1,
    numberLabel: '19',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'هَؤُلاَءِ الفِتيَةُ الَّذِينَ مَعِي يَسكُنُونَ فِي مَهَاجِعِ الجَامِعَةِ. أَمَّا أَنَا فَأَسكُنُ مَعَ قَرِيبٍ لِي. أَدرُسُ فِي كُلِّيَّةِ الهَندَسَةِ. هَؤُلاَءِ يَدرُسُونَ فِي كُلِّيَّةِ الطِّبِّ. أَنَا مُتَزَوِّجٌ، وَهَؤُلاَءِ لَيسُوا بِمُتَزَوِّجِينَ.',
    translation:
      'Para pemuda yang bersamaku ini tinggal di asrama universitas. Adapun aku tinggal bersama seorang kerabatku. Aku kuliah di Fakultas Teknik, sedangkan mereka kuliah di Fakultas Kedokteran. Aku sudah menikah, sementara mereka belum menikah.'
  },
  {
    id: 'lv2-s3-20',
    season: 1,
    numberLabel: '20',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'نَدرُسُ الآنَ حَدِيثًا. أَكتُبُهُ عَلَى السَّبُّورَةِ. فَاكتُبُوهُ فِي دَفَاتِرِكُم. (يَكتُبُ) "عَن أَنَسٍ رَضِيَ اللهُ عَنهُ قَالَ: مَا مَسِستُ دِيبَاجًا وَلاَ حَرِيرًا أَليَنَ مِن كَفِّ رَسُولِ اللهِ صَلَّى اللهُ عَلَيهِ وَسَلَّمَ وَلاَ شَمِمتُ رَائِحَةً قَطُّ أَطيَبَ مِن رَائِحَةِ رَسُولِ اللهِ صَلَّى اللهُ عَلَيهِ وَسَلَّمَ..." (بَعدَ هُنَيهَةٍ) كَتَبتُم يَا أَبنَائِي؟',
    translation:
      'Sekarang kita mempelajari sebuah hadits. Aku akan menuliskannya di papan tulis, maka catatlah di buku tulis kalian. (Menulis) "Dari Anas radhiyallahu \'anhu, ia berkata: Aku belum pernah menyentuh kain dibaj maupun sutra yang lebih lembut daripada telapak tangan Rasulullah shallallahu \'alaihi wa sallam, dan tidak pernah pula mencium wewangian yang lebih harum daripada aroma Rasulullah shallallahu \'alaihi wa sallam..." (Setelah sejenak) Sudah kalian tulis, wahai anak-anakku?'
  },

  // ==================== SEASON 3 · BAGIAN 2 (TEKS 21–40) ====================
  {
    id: 'lv2-s3-21',
    season: 2,
    numberLabel: '21',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'عَبدُ اللهِ يَدرُسُ بِجَامِعَةِ الرِّيَاضِ وَإِخوَتُهُ أَيضًا يَدرُسُونَ بِجَامِعَةِ الرِّيَاضِ. وَأَخَوَاتُهُ يَدرُسنَ بِالمَدرَسَةِ المُتَوَسِّطَةِ. زَينَبُ تَدرُسُ فِي السَّنَةِ الأُولَى.',
    translation:
      'Abdullah kuliah di Universitas Riyadh dan saudara-saudara laki-lakinya juga kuliah di Universitas Riyadh. Sedangkan saudari-saudarinya belajar di sekolah menengah (SMP); Zainab duduk di kelas satu.'
  },
  {
    id: 'lv2-s3-22',
    season: 2,
    numberLabel: '22',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'إِندُونِيسيَا هِيَ وَطَنِي العَزِيزُ، أُحِبُّهَا حُبَّ أَبِي وَأُمِّي. الوَطَنُ هُوَ الأَرضُ الَّتِي يُولَدُ الإِنسَانُ فِيهَا وَيَستَوطِنُهَا. كُلُّ فَردٍ يُحِبُّ وَطَنَهُ، لأَنَّهُ سَعِيدٌ بِسَعَادَتِهِ وَشَقِيٌّ بِشَقَائِهِ. وَحُبُّ الوَطَنِ أَن يَقُومَ كُلُّ فَردٍ بِوَاجِبِهِ، فَالتِّلمِيذُ يَجِدُّ فِي تَحصِيلِ العُلُومِ، وَالوَالِدُ يُحسِنُ تَربِيَةَ ابنِهِ، وَالزَّارِعُ يَجتَهِدُ فِي عَمَلِهِ، وَالصَّانِعُ يُتقِنُ صِنَاعَتَهُ. الوَلَدُ النَّجِيبُ يَجتَهِدُ صَغِيرًا لِيَكُونَ نَافِعًا لِوَطَنِهِ كَبِيرًا.',
    translation:
      'Indonesia adalah tanah airku tercinta, aku mencintainya sebagaimana cinta kepada ayah dan ibuku. Tanah air adalah negeri tempat seseorang dilahirkan dan menetap. Setiap orang mencintai tanah airnya, karena ia bahagia saat negerinya sejahtera dan sedih saat negerinya kesusahan. Cinta tanah air diwujudkan dengan setiap orang menunaikan kewajibannya: pelajar bersungguh-sungguh menuntut ilmu, orang tua mendidik anaknya dengan baik, petani tekun dalam pekerjaannya, dan perajin menyempurnakan karyanya. Anak yang cerdas bersungguh-sungguh sejak kecil agar bermanfaat bagi negerinya saat dewasa.'
  },
  {
    id: 'lv2-s3-23',
    season: 2,
    numberLabel: '23',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'اِستَيقَظَ عُمَرُ مِنَ النَّومِ مُبَكِّرًا يَومَ الأَحَدِ، فَقَامَ مِنَ السَّرِيرِ وَرَتَّبَهُ، ثُمَّ تَوَضَّأَ وَلَبِسَ ثَوبَهُ وَذَهَبَ إِلَى المَسجِدِ لأَدَاءِ صَلاَةِ الفَجرِ مَعَ الجَمَاعَةِ. وَبَعدَ الصَّلاَةِ جَلَسَ يَذكُرُ اللهَ تَعَالَى وَيَقرَأُ القُرآنَ الكَرِيمَ إِلَى أَن تَطلُعَ الشَّمسُ، فَصَلَّى صَلاَةَ الشُّرُوقِ رَكعَتَينِ ثُمَّ عَادَ إِلَى مَنزِلِهِ وَخَلَعَ ثَوبَهُ.',
    translation:
      'Umar bangun tidur pagi-pagi sekali pada hari Ahad. Ia bangkit dari ranjang dan merapikannya, lalu berwudhu, mengenakan pakaiannya, dan pergi ke masjid untuk menunaikan shalat Subuh berjamaah. Setelah shalat ia duduk berdzikir kepada Allah Ta\'ala dan membaca Al-Qur\'an Al-Karim hingga matahari terbit, lalu shalat Syuruq dua rakaat, kemudian pulang ke rumahnya dan menanggalkan pakaiannya.'
  },
  {
    id: 'lv2-s3-24',
    season: 2,
    numberLabel: '24',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'المُعَلِّمُ يُعَلِّمُ التَّلاَمِيذَ. التَّلاَمِيذُ يَتَعَلَّمُونَ العُلُومَ. الأُمُّ تُرَبِّي الأَطفَالَ. الأَبُ يُنفِقُ عَلَى الأُسرَةِ. الوَلَدُ يَحتَرِمُ الوَالِدَينِ، وَيُعَظِّمُ المُدَرِّسِينَ. البَوَّابُ يَحرُسُ البَابَ. الخَادِمُ يَقضِي اللَّوَازِمَ. الخَادِمَةُ تَكنُسُ البَيتَ وَتُنَظِّفُ الأَثَاثَ. الطَّبَّاخَةُ تُهَيِّئُ الطَّعَامَ. البُستَانِيُّ يُحَافِظُ عَلَى البُستَانِ. الحُوذِيُّ يَسُوقُ العَرَبَةَ. البَزَّازُ يَبِيعُ الثِّيَابَ.',
    translation:
      'Guru mengajar para murid. Para murid mempelajari berbagai ilmu. Ibu mendidik anak-anak. Ayah menafkahi keluarga. Anak menghormati kedua orang tuanya dan memuliakan para guru. Penjaga pintu menjaga gerbang. Pelayan mengurus keperluan. Pembantu perempuan menyapu rumah dan membersihkan perabotan. Juru masak menyiapkan makanan. Tukang kebun merawat kebun. Kusir mengemudikan kereta. Pedagang kain menjual pakaian.'
  },
  {
    id: 'lv2-s3-25',
    season: 2,
    numberLabel: '25',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'تَحَدَّثَ مَروَانُ عَن نَفسِهِ: أَينَ الكِتَابُ ذُو الغِلاَفِ الأَحمَرِ الَّذِي كَانَ فِي غُرفَتِي؟ أَنَا أَخَذتُهُ البَارِحَةَ مِن مَكتَبَتِي وَقَرَأتُ نِصفَهُ. وَأَينَ المَجَلَّةُ ذَاتُ الغِلاَفِ الأَصفَرِ الَّتِي كَانَت تَحتَ ذَاكَ الكِتَابِ؟ هَل أَخَذَهَا السَّارِقُ؟',
    translation:
      'Marwan berbicara tentang dirinya: "Di mana buku bersampul merah yang tadi ada di kamarku? Kemarin malam aku mengambilnya dari perpustakaanku dan sudah membaca separuhnya. Dan di mana majalah bersampul kuning yang berada di bawah buku itu? Apakah pencuri mengambilnya?"'
  },
  {
    id: 'lv2-s3-26',
    season: 2,
    numberLabel: '26',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'يُفتَحُ المَطعَمُ كُلَّ يَومٍ السَّاعَةَ السَّادِسَةَ إِلاَّ رُبُعًا. وَاليَومَ فُتِحَ مُتَأَخِّرًا، فُتِحَ السَّاعَةَ السَّادِسَةَ.',
    translation:
      'Restoran/kantin itu buka setiap hari pukul enam kurang seperempat (05.45). Namun hari ini dibuka terlambat, yaitu pada pukul enam tepat.'
  },
  {
    id: 'lv2-s3-27',
    season: 2,
    numberLabel: '27',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'سُرِقَ كِتَابِي البَارِحَةَ مِن غُرفَتِي وَأَنَا غَائِبَةٌ عَنهَا. وَسُرِقَت مَعَهُ أَشيَاءُ أُخَرُ: سَاعَتِي وَحِذَائِي وَمُعظَمُ مَلاَبِسِي. عَوَّضَنِي اللهُ مِنهَا.',
    translation:
      'Bukuku dicuri semalam dari kamarku saat aku sedang tidak berada di sana. Bersama buku itu ikut dicuri barang-barang lain: jam tanganku, sepatuku, dan sebagian besar pakaianku. Semoga Allah menggantinya untukku.'
  },
  {
    id: 'lv2-s3-28',
    season: 2,
    numberLabel: '28',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'يُصنَعُ الكِتَابُ مِنَ الوَرَقِ. يُصنَعُ الوَرَقُ مِنَ الخِرَقِ. يُصنَعُ المَكتَبُ مِنَ الخَشَبِ. يُصنَعُ السُّكَّرُ مِنَ القَصَبِ. تُصنَعُ المَلاَبِسُ مِنَ القُطنِ. يُصنَعُ الشَّمعُ مِنَ الدُّهنِ. يُصنَعُ الصَّابُونُ مِنَ الزَّيتِ. يُصنَعُ الحِذَاءُ مِنَ الجِلدِ. يُصنَعُ الكُوبُ مِنَ الزُّجَاجِ. يُصنَعُ الزُّجَاجُ مِنَ الرِّمَالِ.',
    translation:
      'Buku dibuat dari kertas. Kertas dibuat dari serat kain. Meja dibuat dari kayu. Gula dibuat dari tebu. Pakaian dibuat dari kapas. Lilin dibuat dari lemak. Sabun dibuat dari minyak. Sepatu dibuat dari kulit. Gelas dibuat dari kaca. Kaca dibuat dari pasir.'
  },
  {
    id: 'lv2-s3-29',
    season: 2,
    numberLabel: '29',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'مَا جَاءَتِ المُدِيرَةُ اليَومَ. أَنَا مَا رَأَيتُهَا اليَومَ، أَظُنُّ أَنَّهَا ذَهَبَت إِلَى مَكَّةَ. إِنَّهَا مُدِيرَةٌ مُجتَهِدَةٌ. أَنَا مَسرُورَةٌ بِهَا.',
    translation:
      'Ibu kepala sekolah tidak datang hari ini. Aku tidak melihatnya hari ini; aku kira beliau pergi ke Makkah. Sungguh beliau kepala sekolah yang tekun, aku senang dengannya.'
  },
  {
    id: 'lv2-s3-30',
    season: 2,
    numberLabel: '30',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'يَومُ الأَحَدِ هُوَ يَومُ العُطلَةِ الأُسبُوعِيَّةِ، قَامَ عُمَرُ بِتَنظِيفِ غُرفَتِهِ وَتَرتِيبِهَا؛ فَتَحَ النَّافِذَةَ لِيَدخُلَ ضَوءُ الشَّمسِ وَيَتَغَيَّرَ الهَوَاءُ، ثُمَّ كَنَسَهَا وَمَسَحَهَا وَرَتَّبَهَا أَحسَنَ تَرتِيبٍ. وَبَعدَ ذَلِكَ سَاعَدَ عُمَرُ وَالِدَيهِ فِي تَنظِيفِ البَيتِ وَتَرتِيبِهِ، وَمَعَهُ أَخُوهُ الصَّغِيرُ وَأُختُهُ الصَّغِيرَةُ، حَتَّى يَصِيرَ البَيتُ نَظِيفًا وَمُرَتَّبًا.',
    translation:
      'Hari Ahad adalah hari libur pekanan. Umar membersihkan dan merapikan kamarnya; ia membuka jendela agar cahaya matahari masuk dan udara berganti, lalu menyapu, mengepel, dan menatanya dengan sangat rapi. Setelah itu Umar membantu kedua orang tuanya membersihkan dan merapikan rumah bersama adik laki-laki dan adik perempuannya hingga rumah menjadi bersih dan rapi.'
  },
  {
    id: 'lv2-s3-31',
    season: 2,
    numberLabel: '31',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'المُدَرِّسُ: أَنَا أُحِبُّكَ كَثِيرًا يَا هَاشِمُ. إِنَّكَ طَالِبٌ ذَكِيٌّ وَمُجتَهِدٌ وَذُو خُلُقٍ. إِنَّ سَاعَتَكَ جَمِيلَةٌ، أَغَالِيَةٌ هِيَ أَم رَخِيصَةٌ؟ هَاشِمٌ: وَأَنَا أُحِبُّكَ كَثِيرًا يَا أُستَاذُ، لَعَلَّكَ بِخَيرٍ. هَذِهِ سَاعَةٌ رَخِيصَةٌ جِدًّا. إِنَّهَا بِمِائَةِ رُوبِيَّةٍ فَقَط يَا أُستَاذِي.',
    translation:
      'Guru: "Aku sangat menyayangimu wahai Hasyim. Kamu murid yang cerdas, rajin, dan berakhlak mulia. Jam tanganmu bagus, apakah mahal atau murah?" Hasyim: "Aku juga sangat menyayangi Anda wahai Ustadz, semoga Anda dalam keadaan baik. Ini jam yang sangat murah, harganya hanya seratus rupee wahai Ustadzku."'
  },
  {
    id: 'lv2-s3-32',
    season: 2,
    numberLabel: '32',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'الكَلبُ حَيَوَانٌ أَمِينٌ، يَحرُسُ المَنَازِلَ وَالمَزَارِعَ، وَيُسَاعِدُ الصَّيَّادَ وَقتَ الصَّيدِ، وَيُحِبُّ صَاحِبَهُ وَيُطِيعُهُ.',
    translation:
      'Anjing adalah hewan yang setia; ia menjaga rumah-rumah dan ladang, membantu pemburu saat berburu, serta menyayangi dan mematuhi pemiliknya.'
  },
  {
    id: 'lv2-s3-33',
    season: 2,
    numberLabel: '33',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'خَلَقَ اللهُ الأَشجَارَ، وَخَلَقَ فِي الأَشجَارِ الأَورَاقَ وَالأَزهَارَ، وَالأَزهَارُ كَثِيرَةُ الأَنوَاعِ، وَأَلوَانُهَا مُختَلِفَةٌ، فَمِنهَا الأَحمَرُ، وَمِنهَا الأَصفَرُ، وَمِنهَا الأَبيَضُ، وَرَوَائِحُهَا عَطِرَةٌ، وَأَشكَالُهَا بَدِيعَةٌ. فَوَائِدُ الأَزهَارِ كَثِيرَةٌ، فَمِنهَا تَخرُجُ الثِّمَارُ، وَالشَّرَابُ، وَالعِطرُ، وَالدَّوَاءُ. نَحنُ نُحِبُّ الأَزهَارَ.',
    translation:
      'Allah menciptakan pepohonan, dan menciptakan dedaunan serta bunga-bunga pada pohon. Bunga sangat beragam jenis dan warnanya: ada yang merah, kuning, dan putih; aromanya harum dan bentuknya indah. Manfaat bunga sangat banyak: darinya tumbuh buah-buahan, minuman, parfum, dan obat-obatan. Kami menyukai bunga-bunga.'
  },
  {
    id: 'lv2-s3-34',
    season: 2,
    numberLabel: '34',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'اِسمِي هِشَامٌ. أَنَا مِنَ الوِلاَيَاتِ المُتَّحِدَةِ. إِنِّي مِن نِيُويُوركَ. إِنِّي مُتَزَوِّجٌ، زَوجَتِي لَيسَت بِمُسلِمَةٍ. لِي سِتَّةُ أَبنَاءٍ؛ بَعضُهُم تُجَّارٌ وَبَعضُهُم مُهَندِسُونَ. وَلِي خَمسُ بَنَاتٍ، بَعضُهُنَّ فِي المَدرَسَةِ الاِبتِدَائِيَّةِ وَبَعضُهُنَّ فِي المَدرَسَةِ المُتَوَسِّطَةِ.',
    translation:
      'Namaku Hisyam. Aku berasal dari Amerika Serikat, dari New York. Aku sudah menikah, istriku bukan seorang muslimah. Aku memiliki enam anak laki-laki; sebagian pedagang dan sebagian insinyur. Aku juga memiliki lima anak perempuan; sebagian di sekolah dasar (SD) dan sebagian di sekolah menengah (SMP).'
  },
  {
    id: 'lv2-s3-35',
    season: 2,
    numberLabel: '35',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'جَلَسَ المُدَرِّسُ وَقَالَ: أَقَرَأتُم دَرسَ الأَمسِ يَا أَبنَائِي؟ قَالَ الطُّلاَّبُ: نَعَم، قَرَأنَاهُ وَكَتَبنَاهُ وَحَفِظنَاهُ. قَالَ المُدَرِّسُ: أَفَهِمتُمُوهُ؟ قَالُوا: نَعَم، فَهِمنَاهُ جَيِّدًا. مَا أَسهَلَ هَذَا الدَّرسَ! قَالَ عَبدُ الرَّحمَنِ: أَنَا مَا فَهِمتُ فِيهِ ثَلاَثَ كَلِمَاتٍ. قَالَ المُدَرِّسُ: مَا هِيَ؟ قَالَ عَبدُ الرَّحمَنِ: قَرَأنَا فِي الدَّرسِ هَذِهِ الجُملَةَ: "عَادَ جَدِّي مِنَ الخُرطُومِ". فَمَا مَعنَى هَذِهِ الكَلِمَاتِ الثَّلاَثِ؟ قَالَ المُدَرِّسُ: (عَادَ) مَعنَاهَا (رَجَعَ) وَ(الجَدُّ) مَعنَاهَا (أَبُو الأَبِ أَو أَبُو الأُمِّ)، وَ(الخُرطُومُ) (عَاصِمَةُ السُّودَانِ). أَفَهِمتَ؟ قَالَ عَبدُ الرَّحمَنِ: الآنَ فَهِمتُ.',
    translation:
      'Guru duduk lalu bertanya: "Apakah kalian sudah membaca pelajaran kemarin, anak-anakku?" Para murid menjawab: "Ya, kami sudah membacanya, menulisnya, dan menghafalnya." Guru bertanya: "Apakah kalian memahaminya?" Mereka menjawab: "Ya, kami memahaminya dengan baik. Betapa mudah pelajaran ini!" Abdurrahman berkata: "Ada tiga kata yang belum aku pahami." Guru bertanya: "Apa saja?" Abdurrahman menjawab: "Di pelajaran tertulis kalimat: \'Aada jaddii minal-Khurthuum\'. Apa arti tiga kata itu?" Guru menjelaskan: "(Aada) artinya (kembali/pulang), (Al-Jaddu) artinya (ayah dari ayah atau ayah dari ibu/kakek), dan (Al-Khurthuum) adalah (ibu kota Sudan). Paham?" Abdurrahman menjawab: "Sekarang aku paham."'
  },
  {
    id: 'lv2-s3-36',
    season: 2,
    numberLabel: '36',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'قَالَ حَامِدٌ: مَاذَا تَفعَلِينَ يَا أُمَّ أَحمَدَ؟ أَجَابَت أُمُّ أَحمَدَ: أَبحَثُ عَنِ الدَّوَاءِ الَّذِي أَخَذتُهُ مِنَ المُستَشفَى أَمسِ. قَالَ: هُوَ عَلَى المَكتَبِ فِي غُرفَتِي، كَيفَ حَالُكِ اليَومَ؟ لَعَلَّكِ اليَومَ أَحسَنُ. قَالَت: نَعَم، أَنَا اليَومَ أَحسَنُ وَالحَمدُ لِلَّهِ. قَالَ: مَتَى تَذهَبِينَ إِلَى المُستَشفَى؟ قَالَت: سَأَذهَبُ بَعدَ سَاعَةٍ إِن شَاءَ اللهُ.',
    translation:
      'Hamid bertanya: "Apa yang sedang kamu lakukan wahai Ummu Ahmad?" Ummu Ahmad menjawab: "Aku mencari obat yang kuambil dari rumah sakit kemarin." Hamid berkata: "Obat itu ada di atas meja di kamarku. Bagaimana keadaanmu hari ini? Semoga hari ini lebih baik." Ia menjawab: "Ya, hari ini aku lebih baik, alhamdulillah." Hamid bertanya: "Kapan kamu pergi ke rumah sakit?" Ia menjawab: "Aku akan pergi sejam lagi insyaAllah."'
  },
  {
    id: 'lv2-s3-37',
    season: 2,
    numberLabel: '37',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'تَجِدُونَ المُعجَمَ فِي المَكتَبَةِ الكَبِيرَةِ الَّتِي أَمَامَ المَسجِدِ. تَجِدُونَ فِيهَا مَعَاجِمَ عَرَبِيَّةً وَأَجنَبِيَّةً وَمَصَاحِفَ مِن بِلاَدٍ مُختَلِفَةٍ وَصُحُفًا مِن أَنحَاءِ العَالَمِ.',
    translation:
      'Kalian dapat menemukan kamus di perpustakaan besar yang berada di depan masjid. Di sana kalian akan menemukan kamus-kamus berbahasa Arab dan asing, mushaf-mushaf dari berbagai negeri, serta surat kabar dari seluruh penjuru dunia.'
  },
  {
    id: 'lv2-s3-38',
    season: 2,
    numberLabel: '38',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'أَبِي العَزِيزُ... بَارَكَ اللهُ فِيكُم. السَّلاَمُ عَلَيكُم وَرَحمَةُ اللهِ وَبَرَكَاتُهُ. أُرسِلُ إِلَيكُم رِسَالَتِي بَعدَ أَن وَصَلتُ إِلَى جَاكَرتَا، وَالتَحَقتُ بِمَعهَدِ تَعلِيمِ اللُّغَةِ العَرَبِيَّةِ وَالعُلُومِ الإِسلاَمِيَّةِ. المَعهَدُ نَظِيفٌ، وَالمُدَرِّسُونَ مَاهِرُونَ، وَالكُتُبُ مُفِيدَةٌ، وَأَنَا سَعِيدٌ؛ لأَنِّي أَدرُسُ مَعَ زُمَلاَئِي فِي الفَصلِ، وَهُم حَضَرُوا مِن مُدُنٍ مُختَلِفَةٍ لِلدِّرَاسَةِ فِي المَعهَدِ. أَبِي العَزِيزُ، أَنَا بِخَيرٍ وَالحَمدُ لِلَّهِ، وَأَرجُو أَن تَدعُوَ اللهَ لِي بِالخَيرِ، وَإِن شَاءَ اللهُ سَأَتَعَلَّمُ كَثِيرًا مِنَ اللُّغَةِ العَرَبِيَّةِ وَالعُلُومِ الإِسلاَمِيَّةِ، وَسَأَعُودُ إِلَى مَدِينَتِي لأُعَلِّمَ مَا تَعَلَّمتُهُ لِلنَّاسِ، بَلِّغ أُمِّي سَلاَمِي.',
    translation:
      'Ayahku tercinta... Semoga Allah memberkahi kalian. Assalamu\'alaikum warahmatullahi wabarakatuh. Aku mengirimkan surat ini setelah tiba di Jakarta dan bergabung di ma\'had pendidikan bahasa Arab dan ilmu-ilmu Islam. Ma\'hadnya bersih, para gurunya mahir, buku-bukunya bermanfaat, dan aku bahagia karena belajar bersama teman-teman sekelasku yang datang dari berbagai kota. Ayahku tercinta, aku baik-baik saja alhamdulillah, mohon doakan kebaikan untukku. InsyaAllah aku akan mempelajari banyak ilmu bahasa Arab dan keislaman, lalu kembali ke kotaku untuk mengajarkannya kepada masyarakat. Sampaikan salamku untuk Ibu.'
  },
  {
    id: 'lv2-s3-39',
    season: 2,
    numberLabel: '39',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'قَامَ المُدَرِّسُ لِيَكتُبَ عَلَى السَّبُّورَةِ، يَرسُمُ عَلَى السَّبُّورَةِ أَشيَاءَ وَيَسأَلُ كُلاًّ مِنَ الطُّلاَّبِ: مَاذَا تَرَى عَلَى السَّبُّورَةِ؟ وَيُجِيبُ الطَّالِبُ وَيَقُولُ: أَرَى قَلَمًا وَكِتَابًا.',
    translation:
      'Guru berdiri untuk menulis di papan tulis. Ia menggambar beberapa benda di papan tulis lalu bertanya kepada setiap murid: "Apa yang kamu lihat di papan tulis?" Murid itu menjawab: "Aku melihat sebuah pena dan sebuah buku."'
  },
  {
    id: 'lv2-s3-40',
    season: 2,
    numberLabel: '40',
    instruction: DEFAULT_LV2_INSTRUCTION,
    arabic:
      'طَرَقَ وَلَدٌ بَابَ أَحَدِ أَصحَابِهِ، فَقَالَ: مَن بِالبَابِ؟ أَجَابَهُ: أَنَا. فَقَالَ لَهُ: اِذهَب، فَإِنِّي لاَ أَعرِفُ أَحَدًا مِن أَصحَابِي اِسمُهُ "أَنَا".',
    translation:
      'Seorang anak mengetuk pintu rumah salah seorang temannya. Temannya bertanya: "Siapa di pintu?" Ia menjawab: "Saya (Ana)." Maka temannya berkata: "Pergilah, karena aku tidak mengenal seorang pun dari teman-temanku yang bernama \'Saya\'."'
  }
];
