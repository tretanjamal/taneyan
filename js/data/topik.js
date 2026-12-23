/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
/* Saran topik tiap mata pelajaran dan fase, dipakai formulir kirim karya dan ubah karya.
   Disusun dari lingkup materi yang lazim di Kurikulum Merdeka, bukan daftar resmi. Guru tetap bisa menulis topik sendiri.
   Topik dipisah tanda |, paling panjang 80 huruf. Menambah topik cukup di sini, lalu node alat/bangun.mjs. */
(function () {
  'use strict';
  const A = 'Fase A', B = 'Fase B', C = 'Fase C', DD = 'Fase D', E = 'Fase E', F = 'Fase F';
  const TOPIK = {
    'Pengembangan PAUD': {
      'Fase Fondasi': 'Diriku dan anggota tubuh|Pancaindra|Keluargaku|Rumahku|Sekolah dan temanku|Lingkungan sekitarku|Binatang|Tanaman|Buah dan sayur|Makanan dan minuman sehat|Pakaian|Kendaraan|Pekerjaan|Air, udara, dan api|Alam semesta|Cuaca dan gejala alam|Negaraku dan budayaku|Alat komunikasi|Mengenal huruf|Mengenal kata dan bercerita|Mengenal angka dan jumlah benda|Penjumlahan dan pengurangan sederhana|Bentuk geometri|Mengenal warna|Pola, urutan, dan pengelompokan|Ukuran dan perbandingan|Doa dan ibadah sehari-hari|Mengenal dan mengelola emosi|Kebersihan diri|Motorik halus|Motorik kasar|Lagu, gerak, dan seni|Percobaan sains sederhana'
    },
    'Matematika': {
      [A]: 'Bilangan sampai 10|Bilangan sampai 20|Bilangan sampai 100|Nilai tempat puluhan dan satuan|Membandingkan dan mengurutkan bilangan|Penjumlahan sampai 20|Pengurangan sampai 20|Penjumlahan dan pengurangan sampai 100|Perkalian sebagai penjumlahan berulang|Pembagian sebagai pengurangan berulang|Pecahan setengah dan seperempat|Pola gambar dan pola bilangan|Bangun datar|Bangun ruang|Mengukur panjang|Mengukur berat|Waktu dan jam|Hari, minggu, dan bulan|Nilai uang|Membaca data dan diagram gambar|Posisi dan arah',
      [B]: 'Bilangan cacah sampai 1.000|Bilangan cacah sampai 10.000|Nilai tempat|Penjumlahan dan pengurangan bilangan cacah|Perkalian bilangan cacah|Pembagian bilangan cacah|Faktor dan kelipatan|Pecahan sederhana|Pecahan senilai|Membandingkan pecahan|Pecahan desimal dan persen|Kalimat matematika dan nilai yang belum diketahui|Pola bilangan|Ciri bangun datar|Komposisi dan dekomposisi bangun datar|Satuan panjang dan berat|Keliling bangun datar|Luas bangun datar|Waktu dan durasi|Mengolah uang|Piktogram dan diagram batang',
      [C]: 'Bilangan cacah sampai 100.000|Bilangan cacah sampai 1.000.000|Perkalian dan pembagian bilangan cacah|Operasi hitung campuran|KPK dan FPB|Pecahan biasa, campuran, dan desimal|Penjumlahan dan pengurangan pecahan|Perkalian dan pembagian pecahan|Operasi bilangan desimal|Persen|Rasio dan perbandingan|Kecepatan dan debit|Skala dan denah|Bilangan bulat|Keliling dan luas bangun datar|Lingkaran|Sudut|Ciri dan jaring-jaring bangun ruang|Volume kubus dan balok|Bangun ruang gabungan|Sistem koordinat|Pola dan kalimat matematika|Penyajian data|Mean, median, dan modus|Peluang sederhana',
      [DD]: 'Bilangan bulat|Bilangan rasional dan pecahan|Bilangan berpangkat dan bentuk akar|Notasi ilmiah|Rasio dan perbandingan|Perbandingan senilai dan berbalik nilai|Aritmetika sosial|Bentuk aljabar|Persamaan linear satu variabel|Pertidaksamaan linear satu variabel|Sistem persamaan linear dua variabel|Relasi dan fungsi|Persamaan garis lurus|Pola dan barisan bilangan|Sudut dan garis sejajar|Segitiga dan segi empat|Teorema Pythagoras|Kesebangunan dan kekongruenan|Lingkaran|Transformasi geometri|Bangun ruang sisi datar|Bangun ruang sisi lengkung|Penyajian data|Ukuran pemusatan dan penyebaran data|Peluang',
      [E]: 'Eksponen|Logaritma|Barisan dan deret aritmetika|Barisan dan deret geometri|Vektor dan operasinya|Perbandingan trigonometri|Sistem persamaan linear tiga variabel|Sistem pertidaksamaan linear dua variabel|Fungsi kuadrat|Persamaan kuadrat|Fungsi eksponensial|Statistika: histogram dan box plot|Ukuran pemusatan dan penyebaran data|Peluang kejadian majemuk|Diagram pencar',
      [F]: 'Komposisi dan invers fungsi|Lingkaran: busur, juring, dan sudut|Garis singgung lingkaran|Persamaan lingkaran|Matriks|Transformasi geometri|Bilangan kompleks|Polinomial|Fungsi trigonometri|Identitas trigonometri|Geometri analitik|Limit fungsi|Turunan fungsi|Integral|Korelasi dan regresi linear|Kaidah pencacahan, permutasi, dan kombinasi|Peluang bersyarat|Distribusi binomial dan normal|Bunga majemuk dan anuitas|Pemodelan matematika'
    },
    'Bahasa Indonesia': {
      [A]: 'Mengenal huruf vokal dan konsonan|Membaca suku kata|Membaca kata dan kalimat sederhana|Menulis permulaan|Huruf kapital dan tanda titik|Memperkenalkan diri|Bercerita tentang keluarga|Bercerita pengalaman|Kosakata benda di sekitar|Kosakata perasaan|Kata tanya|Ungkapan sopan: tolong, maaf, terima kasih|Menyimak dongeng|Cerita bergambar|Mengurutkan cerita|Petunjuk dan aturan sederhana|Puisi anak|Menulis kalimat berdasarkan gambar',
      [B]: 'Gagasan pokok dan pendukung|Membaca pemahaman|Teks narasi|Unsur cerita: tokoh, latar, dan alur|Dongeng dan fabel|Teks deskripsi|Teks prosedur|Teks informasi|Kalimat transitif dan intransitif|Kata baku dan tidak baku|Imbuhan|Sinonim dan antonim|Ejaan dan tanda baca|Menggunakan kamus|Puisi|Pantun|Wawancara sederhana|Menulis pengalaman|Menulis surat|Membuat ringkasan',
      [C]: 'Ide pokok dan simpulan|Teks narasi|Teks eksplanasi|Teks eksposisi|Teks prosedur|Teks laporan hasil pengamatan|Cerita fiksi dan nonfiksi|Cerita rakyat|Biografi tokoh|Puisi dan majas|Pantun|Drama dan dialog|Pidato|Iklan dan poster|Surat resmi dan tidak resmi|Formulir dan daftar riwayat hidup|Kalimat efektif|Kalimat majemuk|Sinonim dan antonim|Makna denotatif dan konotatif|Fakta dan opini|Kata serapan dan istilah|Imbuhan|Wawancara|Menulis esai pendek|Membandingkan informasi',
      [DD]: 'Teks deskripsi|Cerita fantasi|Cerita pendek|Teks prosedur|Teks laporan hasil observasi|Teks berita|Teks eksplanasi|Teks eksposisi|Teks persuasif|Teks tanggapan dan ulasan|Teks diskusi|Iklan, slogan, dan poster|Puisi|Puisi rakyat: pantun, syair, dan gurindam|Fabel dan legenda|Drama|Surat pribadi dan surat dinas|Pidato|Buku fiksi dan nonfiksi|Artikel ilmiah populer|Kalimat efektif dan ejaan|Majas dan kata konotatif|Sinonim dan antonim|Fakta dan opini',
      [E]: 'Teks laporan hasil observasi|Teks eksposisi|Teks anekdot|Hikayat|Cerita pendek|Teks negosiasi|Biografi|Puisi|Debat|Artikel dan opini|Kalimat efektif|Fakta dan opini|Menilai informasi di media',
      [F]: 'Teks argumentasi|Teks eksplanasi|Teks prosedur kompleks|Artikel ilmiah populer|Karya ilmiah|Proposal|Resensi buku|Ceramah dan pidato|Cerita pendek|Novel|Novel sejarah|Drama|Puisi|Esai dan kritik sastra|Editorial|Surat lamaran kerja|Diskusi dan seminar|Kaidah kebahasaan'
    },
    'IPAS': {
      [A]: 'Anggota tubuh dan pancaindra|Merawat tubuh|Hewan di sekitarku|Tumbuhan di sekitarku|Benda di sekitarku|Cuaca|Siang dan malam|Lingkungan bersih dan sehat|Keluarga dan rumahku|Lingkungan sekolah|Pekerjaan di sekitarku',
      [B]: 'Ciri dan kebutuhan makhluk hidup|Pancaindra|Siklus hidup makhluk hidup|Bagian tumbuhan dan fungsinya|Fotosintesis|Perkembangbiakan tumbuhan|Pelestarian makhluk hidup|Wujud zat dan perubahannya|Gaya di sekitar kita|Magnet|Gaya gravitasi|Bentuk dan perubahan energi|Sumber energi|Cuaca dan musim|Siklus air|Denah dan peta|Bentang alam|Keragaman suku dan budaya|Kearifan lokal|Cerita daerahku|Kegiatan jual beli dan uang|Kebutuhan dan keinginan|Norma dan aturan di masyarakat',
      [C]: 'Cahaya dan sifatnya|Bunyi dan sifatnya|Fotosintesis|Rantai makanan dan jaring-jaring makanan|Ekosistem|Adaptasi makhluk hidup|Organ tubuh manusia|Sistem pernapasan|Sistem pencernaan|Sistem peredaran darah|Rangka, sendi, dan otot|Pubertas|Perkembangbiakan makhluk hidup|Listrik dan rangkaian listrik|Listrik statis|Magnet dan elektromagnet|Bentuk dan perubahan energi|Energi alternatif dan hemat energi|Lapisan bumi dan perubahannya|Siklus air|Tata surya|Rotasi dan revolusi bumi|Gerhana|Perubahan lingkungan dan mitigasi bencana|Perubahan iklim|Letak dan kondisi geografis Indonesia|Kekayaan alam Indonesia|Keragaman budaya Indonesia|Masa kerajaan di Nusantara|Kedatangan bangsa Eropa|Perjuangan melawan penjajah|Proklamasi kemerdekaan|Kegiatan ekonomi masyarakat|Indonesia dan negara ASEAN|Indonesia dan masyarakat dunia|Benua dan samudra'
    },
    'IPA': {
      [DD]: 'Hakikat IPA dan metode ilmiah|Pengukuran dan besaran|Keselamatan kerja di laboratorium|Zat dan perubahannya|Unsur, senyawa, dan campuran|Pemisahan campuran|Struktur atom dan tabel periodik|Asam, basa, dan garam|Reaksi kimia|Suhu dan pemuaian|Kalor dan perpindahannya|Gerak lurus|Gaya dan hukum Newton|Usaha, energi, dan pesawat sederhana|Tekanan zat|Getaran dan gelombang|Bunyi|Cahaya dan alat optik|Listrik statis|Listrik dinamis|Kemagnetan|Klasifikasi makhluk hidup|Sel|Ekologi dan keanekaragaman hayati|Pencemaran lingkungan|Sistem pencernaan|Sistem peredaran darah|Sistem pernapasan|Sistem ekskresi|Sistem gerak|Sistem koordinasi dan indra|Sistem reproduksi|Pewarisan sifat|Bioteknologi|Struktur bumi dan bencana alam|Tata surya|Perubahan iklim'
    },
    'IPS': {
      [DD]: 'Lokasi dan peta|Kondisi geografis Indonesia|Letak Indonesia dan pengaruhnya|Sosialisasi dan nilai dalam keluarga|Interaksi sosial|Lembaga sosial|Mobilitas sosial|Pluralitas masyarakat Indonesia|Konflik dan integrasi sosial|Perubahan sosial budaya|Kebutuhan manusia dan kelangkaan|Kegiatan ekonomi|Permintaan, penawaran, dan harga|Pasar|Uang dan lembaga keuangan|Kewirausahaan dan ekonomi kreatif|Perdagangan antardaerah dan internasional|Potensi sumber daya alam|Kemaritiman Indonesia|Masa praaksara|Kerajaan Hindu dan Buddha|Kerajaan Islam|Kolonialisme dan imperialisme|Pergerakan nasional|Pendudukan Jepang|Proklamasi dan mempertahankan kemerdekaan|Indonesia masa Orde Lama sampai Reformasi|Negara ASEAN|Benua dan negara di dunia|Globalisasi|Pembangunan berkelanjutan|Mitigasi bencana'
    },
    'Fisika': {
      [E]: 'Hakikat fisika dan metode ilmiah|Besaran, satuan, dan pengukuran|Angka penting dan notasi ilmiah|Energi terbarukan|Energi tak terbarukan|Pemanasan global|Bentuk dan perubahan energi',
      [F]: 'Vektor|Gerak lurus|Gerak parabola|Gerak melingkar|Hukum Newton|Gravitasi|Usaha dan energi|Momentum dan impuls|Dinamika rotasi dan kesetimbangan|Elastisitas dan hukum Hooke|Fluida statis|Fluida dinamis|Suhu dan kalor|Teori kinetik gas|Termodinamika|Gelombang|Gelombang bunyi|Gelombang cahaya|Alat optik|Listrik statis|Listrik arus searah|Medan magnet|Induksi elektromagnetik|Arus bolak-balik|Radiasi elektromagnetik|Relativitas khusus|Fisika kuantum|Fisika inti dan radioaktivitas|Teknologi digital'
    },
    'Kimia': {
      [E]: 'Hakikat ilmu kimia|Keselamatan kerja di laboratorium|Struktur atom|Tabel periodik unsur|Hukum dasar kimia|Persamaan reaksi|Kimia hijau|Nanoteknologi|Kimia dan pemanasan global',
      [F]: 'Konfigurasi elektron|Sifat periodik unsur|Ikatan ion, kovalen, dan logam|Bentuk molekul|Gaya antarmolekul|Stoikiometri dan konsep mol|Larutan elektrolit dan nonelektrolit|Reaksi redoks|Termokimia|Laju reaksi|Kesetimbangan kimia|Asam dan basa|Titrasi|Larutan penyangga|Hidrolisis garam|Kelarutan dan hasil kali kelarutan|Sifat koligatif larutan|Koloid|Sel volta|Elektrolisis dan korosi|Kimia unsur|Hidrokarbon|Minyak bumi|Senyawa turunan alkana|Benzena dan turunannya|Polimer|Karbohidrat, protein, dan lemak'
    },
    'Biologi': {
      [E]: 'Keanekaragaman hayati Indonesia|Klasifikasi makhluk hidup|Virus dan peranannya|Bakteri|Jamur|Protista|Bioteknologi|Komponen dan interaksi ekosistem|Aliran energi dan daur biogeokimia|Perubahan lingkungan|Pencemaran dan pengelolaan limbah',
      [F]: 'Struktur dan fungsi sel|Transpor membran|Pembelahan sel|Jaringan tumbuhan|Jaringan hewan|Sistem gerak|Sistem peredaran darah|Sistem pencernaan|Sistem pernapasan|Sistem ekskresi|Sistem koordinasi|Sistem reproduksi|Sistem imun|Pertumbuhan dan perkembangan|Enzim dan metabolisme|Respirasi sel|Fotosintesis|DNA, RNA, dan sintesis protein|Hukum Mendel|Pola hereditas|Hereditas manusia|Mutasi|Evolusi|Bioteknologi'
    },
    'Sejarah': {
      [E]: 'Pengantar ilmu sejarah|Sumber dan penelitian sejarah|Berpikir kronologis dan sinkronis|Asal-usul nenek moyang bangsa Indonesia|Kehidupan masa praaksara|Jalur rempah|Kerajaan Hindu dan Buddha|Kerajaan Islam di Nusantara|Akulturasi budaya|Sejarah lokal Madura',
      [F]: 'Kolonialisme dan imperialisme di Indonesia|Perlawanan terhadap penjajahan|Pergerakan kebangsaan Indonesia|Sumpah Pemuda|Pendudukan Jepang|Proklamasi kemerdekaan|Mempertahankan kemerdekaan|Demokrasi Liberal|Demokrasi Terpimpin|Orde Baru|Reformasi|Peradaban kuno dunia|Revolusi besar dunia|Perang Dunia I|Perang Dunia II|Perang Dingin|Peran Indonesia dalam perdamaian dunia|Sejarah kontemporer dunia|Tokoh dan sejarah lokal'
    },
    'Geografi': {
      [E]: 'Konsep dan pendekatan geografi|Prinsip dan aspek geografi|Peta dan pemetaan|Penginderaan jauh|Sistem Informasi Geografis|Penelitian geografi|Bumi dalam tata surya|Dinamika litosfer|Dinamika atmosfer|Dinamika hidrosfer',
      [F]: 'Posisi strategis Indonesia|Persebaran flora dan fauna|Pengelolaan sumber daya alam|Ketahanan pangan dan energi|Dinamika kependudukan|Bonus demografi|Keragaman budaya Indonesia|Lingkungan dan pembangunan berkelanjutan|Mitigasi dan adaptasi bencana|Perubahan iklim|Wilayah dan tata ruang|Interaksi desa dan kota|Kerja sama antarwilayah|Negara maju dan berkembang'
    },
    'Ekonomi': {
      [E]: 'Konsep dasar ilmu ekonomi|Kebutuhan dan kelangkaan|Biaya peluang|Masalah pokok dan sistem ekonomi|Pelaku kegiatan ekonomi|Permintaan dan penawaran|Keseimbangan pasar|Bentuk pasar|Bank dan lembaga keuangan|Sistem dan alat pembayaran|Literasi keuangan',
      [F]: 'Badan usaha dan koperasi|Manajemen|Pendapatan nasional|Pertumbuhan dan pembangunan ekonomi|Ketenagakerjaan|Indeks harga dan inflasi|Kebijakan moneter dan fiskal|APBN dan APBD|Perpajakan|Pasar modal|Perdagangan internasional|Kerja sama ekonomi internasional|Ekonomi digital|Kewirausahaan|Persamaan dasar akuntansi|Jurnal, buku besar, dan neraca saldo|Laporan keuangan perusahaan jasa|Akuntansi perusahaan dagang'
    },
    'Sosiologi': {
      [E]: 'Sosiologi sebagai ilmu|Interaksi sosial|Tindakan sosial|Identitas sosial|Nilai dan norma|Sosialisasi|Lembaga sosial|Penelitian sosial|Perilaku menyimpang dan pengendalian sosial',
      [F]: 'Kelompok sosial|Permasalahan sosial|Diferensiasi dan stratifikasi sosial|Konflik sosial|Integrasi dan harmoni sosial|Kesetaraan dan keadilan sosial|Mobilitas sosial|Perubahan sosial|Globalisasi dan masyarakat digital|Ketimpangan sosial|Kearifan lokal|Pemberdayaan komunitas'
    },
    'Pendidikan Pancasila': {
      [A]: 'Simbol dan sila Pancasila|Penerapan Pancasila di rumah dan sekolah|Bendera, bahasa, dan lagu kebangsaan|Identitas diri dan keluarga|Aturan di rumah|Aturan di sekolah|Aturan di rumah dan sekolah|Menghargai perbedaan|Hidup rukun|Gotong royong dan kerja sama|Tempat tinggalku bagian dari Indonesia',
      [B]: 'Makna sila-sila Pancasila|Penerapan Pancasila dalam kehidupan sehari-hari|Hak dan kewajiban anak|Aturan di masyarakat|Musyawarah|Identitas diri, keluarga, dan teman|Identitas dan keragaman budaya|Lagu daerah|Bhinneka Tunggal Ika|Gotong royong|Desa dan kecamatan tempat tinggalku|Kabupaten dan provinsiku|Menjaga persatuan',
      [C]: 'Kelahiran Pancasila|Hubungan antarsila Pancasila|Pancasila dalam kehidupan sehari-hari|UUD 1945 dan norma|Norma, hak, dan kewajiban|Musyawarah untuk mufakat|Keragaman budaya Indonesia|Bhinneka Tunggal Ika|Gotong royong|Wilayah NKRI|Provinsi di Indonesia|Persatuan dan kesatuan|Bangga sebagai anak Indonesia',
      [DD]: 'Sejarah kelahiran Pancasila|Kedudukan dan fungsi Pancasila|Penerapan nilai Pancasila|Norma dan aturan|UUD 1945|Hak dan kewajiban warga negara|Lembaga negara|Tata urutan peraturan perundang-undangan|Kemerdekaan berpendapat di era digital|Keberagaman dalam bingkai Bhinneka Tunggal Ika|Menghargai budaya lokal|Wilayah NKRI|Kerja sama dan gotong royong|Bela negara|Semangat Sumpah Pemuda|Otonomi daerah',
      [E]: 'Perumusan Pancasila oleh pendiri bangsa|Penerapan Pancasila dalam kehidupan berbangsa|Norma, hak, dan kewajiban|Perumusan UUD 1945|Pelanggaran hak dan pengingkaran kewajiban|Identitas nasional|Keberagaman dan kebinekaan|Gotong royong sebagai budaya bangsa|NKRI dan kedaulatan wilayah|Sistem pertahanan dan keamanan negara',
      [F]: 'Pancasila sebagai ideologi terbuka|Pancasila di kancah global|Perubahan UUD 1945|Demokrasi Indonesia|Hak asasi manusia|Sistem hukum dan peradilan|Pelanggaran hukum dan korupsi|Praktik baik demokrasi digital|Potensi konflik dan solusinya|Wawasan Nusantara|Ancaman terhadap negara dan bela negara|Peran Indonesia dalam hubungan internasional|Otonomi daerah'
    },
    'Pendidikan Agama': {
      [A]: 'Huruf hijaiah dan harakat|Surah Al-Fatihah|Surah pendek Al-Qur\'an|Rukun iman|Rukun Islam|Asmaulhusna|Iman kepada malaikat|Syahadat|Bersuci dan wudu|Gerakan dan bacaan salat|Azan dan ikamah|Doa sehari-hari|Hormat kepada orang tua dan guru|Kasih sayang dan tolong-menolong|Hidup bersih|Kisah Nabi Adam a.s.|Kisah para nabi|Masa kecil Nabi Muhammad saw.',
      [B]: 'Membaca dan menulis Al-Qur\'an|Surah pendek dan pesan pokoknya|Hadis kebersihan dan persaudaraan|Asmaulhusna|Iman kepada kitab Allah|Iman kepada rasul Allah|Sifat wajib bagi rasul|Salat wajib|Salat Jumat, Duha, dan Tahajud|Zikir dan doa setelah salat|Balig dan tanggung jawabnya|Akhlak terpuji|Toleransi dan menghargai perbedaan|Kisah Nabi Muhammad saw. membangun Madinah|Hijrah Nabi Muhammad saw.',
      [C]: 'Tajwid dasar|Surah pilihan dan pesan pokoknya|Iman kepada hari akhir|Iman kepada qada dan qadar|Asmaulhusna|Zakat, infak, dan sedekah|Puasa Ramadan|Salat sunah|Makanan halal dan haram|Haji dan umrah|Akhlak terpuji|Sopan santun dan menghormati orang lain|Toleransi beragama|Peristiwa Fathu Makkah|Kisah Khulafaurasyidin|Wali Songo dan dakwah di Nusantara',
      [DD]: 'Hukum bacaan tajwid|Al-Qur\'an dan sunah sebagai pedoman hidup|Ayat tentang menuntut ilmu|Ayat tentang moderasi beragama|Iman kepada Allah dan asmaulhusna|Iman kepada malaikat|Iman kepada kitab dan rasul|Iman kepada hari akhir, qada, dan qadar|Salat dan zikir|Sujud syukur, sahwi, dan tilawah|Rukhsah dalam ibadah|Salat gerhana, istisqa, dan jenazah|Zakat, puasa, dan haji|Kurban dan akikah|Muamalah: jual beli dan utang piutang|Jujur, amanah, dan istikamah|Menghindari gibah dan tabayun|Adab bermedia sosial|Toleransi antarumat beragama|Bani Umayyah|Bani Abbasiyah|Daulah Usmani, Safawi, dan Mughal',
      [E]: 'Berlomba dalam kebaikan dan etos kerja|Larangan pergaulan bebas dan zina|Cabang iman|Menghindari berfoya-foya, ria, dan sombong|Malu, zuhud, dan qanaah|Khauf, raja, dan tawakal|Asuransi, bank, dan koperasi syariah|Fikih muamalah|Lima prinsip dasar hukum Islam|Peran ulama penyebar Islam di Indonesia|Dakwah Wali Songo',
      [F]: 'Berpikir kritis dan ilmu pengetahuan|Memelihara kehidupan manusia|Toleransi dan moderasi beragama|Cabang iman: menepati janji dan syukur|Adab bermedia sosial dalam Islam|Menghindari minuman keras, judi, dan pertikaian|Khotbah, tablig, dan dakwah|Pernikahan dalam Islam|Mawaris|Ijtihad|Akhlak kepada lingkungan|Tokoh pembaru Islam|Peradaban Islam di dunia|Organisasi Islam di Indonesia|Islam dan kemerdekaan Indonesia'
    },
    'Bahasa Inggris': {
      [A]: 'Greetings and introductions|Alphabet and sounds|Numbers|Colors|Shapes|Parts of the body|My family|My school things|Animals|Fruits and vegetables|Food and drinks|Toys|Classroom instructions|Feelings',
      [B]: 'Greetings and introductions|My family|Parts of the body|Daily activities|Telling time|Days and months|My house|My school|My hobbies|Food and drinks|Clothes|Animals|Transportation|Places around me|Prepositions of place|Jobs|Weather|Giving simple instructions|This, that, these, those',
      [C]: 'Daily routines|Telling time and schedules|Asking and giving directions|Describing people|Describing places|Health and sickness|Food, taste, and recipes|Shopping and prices|Hobbies and sports|Holidays|Past activities|Comparing things|Future plans|Environment|Simple stories|Simple present tense|Simple past tense',
      [DD]: 'Introducing myself and others|Describing people and things|My school activities|Home and daily activities|Telling time|Culinary and recipes|Descriptive text|Recount text|Procedure text|Narrative text|Report text|Greeting cards and invitations|Announcements and notices|Advertisements|Giving opinions|Giving suggestions|Simple present tense|Present continuous tense|Simple past tense|Present perfect tense|Simple future tense|Comparative and superlative degrees|Passive voice|Songs|Environment and nature',
      [E]: 'Descriptive text|Recount text|Narrative text|Procedure text|Report text|Exposition text|Talking about great athletes|Sports and health|Graffiti and street art|Fractured stories|Healthy food|Protecting the environment|Giving opinions|Tenses review',
      [F]: 'Analytical exposition|Hortatory exposition|Explanation text|Discussion text|Narrative text|Procedure text|News item|Application letter and CV|Formal and personal letters|Digital literacy|Natural disasters and climate|Conditional sentences|Passive voice|Reported speech|Offers and suggestions|Presentation and debate|Songs and poems'
    },
    'Bahasa Madura': {
      [A]: 'Nama anggota badan|Kosakata keluarga|Kosakata binatang|Kosakata buah dan tanaman|Bilangan dalam bahasa Madura|Warna dalam bahasa Madura|Ungkapan sopan sehari-hari|Memperkenalkan diri|Lagu daerah Madura|Permainan tradisional Madura|Dongeng Madura',
      [B]: 'Ondhâgghâ bhâsa (tingkatan bahasa)|Percakapan sehari-hari|Membaca pemahaman|Dongeng dan cerita rakyat Madura|Paparèghân (pantun Madura)|Saloka dan parèbhâsan|Tembang Madura|Menulis pengalaman|Kosakata pekerjaan dan alat|Makanan khas Madura|Permainan tradisional Madura|Ejaan bahasa Madura',
      [C]: 'Ondhâgghâ bhâsa (tingkatan bahasa)|Aksara Madura (carakan)|Pasangan aksara Madura|Paparèghân (pantun Madura)|Saloka, parèbhâsan, dan bhâbhâsan|Puisi Madura|Tembang macapat|Cerita rakyat dan legenda Madura|Pidato bahasa Madura|Drama berbahasa Madura|Kerapan sapi dan tradisi Madura|Batik Madura|Menulis karangan|Kata dasar dan imbuhan',
      [DD]: 'Ondhâgghâ bhâsa (tingkatan bahasa)|Aksara Madura (carakan)|Tembang macapat|Paparèghân dan syi\'ir|Puisi Madura modern|Cerita pendek berbahasa Madura|Cerita rakyat dan legenda Madura|Teks deskripsi budaya Madura|Teks prosedur berbahasa Madura|Berita berbahasa Madura|Pidato dan pewara berbahasa Madura|Drama berbahasa Madura|Saloka, parèbhâsan, dan bhâbhâsan|Kerapan sapi dan tradisi Madura|Upacara adat Madura',
      [E]: 'Ondhâgghâ bhâsa (tingkatan bahasa)|Aksara Madura (carakan)|Tembang macapat|Cerita rakyat Madura|Paparèghân dan syi\'ir|Puisi Madura|Teks deskripsi budaya Madura|Percakapan dan wawancara|Pidato berbahasa Madura|Tradisi dan upacara adat Madura',
      [F]: 'Sastra Madura lama dan modern|Tembang macapat|Puisi Madura modern|Cerita pendek berbahasa Madura|Drama berbahasa Madura|Artikel berbahasa Madura|Pidato dan pewara berbahasa Madura|Aksara Madura (carakan)|Kearifan lokal Madura|Tradisi dan upacara adat Madura'
    },
    'Seni Budaya': {
      [A]: 'Mengenal garis, bentuk, dan warna|Menggambar ekspresif|Kolase, montase, dan mozaik|Bermain plastisin dan tanah liat|Mencetak dengan bahan alam|Lagu anak|Pola irama sederhana|Alat musik ritmis|Gerak tari sederhana|Menirukan gerak hewan|Bermain peran|Kerajinan dari bahan alam',
      [B]: 'Warna primer, sekunder, dan tersier|Menggambar dua dimensi|Gambar dekoratif|Karya tiga dimensi|Kolase, montase, dan mozaik|Tempo dan irama|Tangga nada|Alat musik melodis|Lagu daerah|Gerak dasar tari|Tari kreasi daerah|Pola lantai|Ekspresi dan dialog dalam teater|Kerajinan anyaman|Batik sederhana',
      [C]: 'Menggambar perspektif|Gambar cerita dan komik|Reklame dan poster|Patung|Seni grafis dan cetak|Batik|Batik Madura|Lagu daerah|Lagu wajib nasional|Interval dan akor|Alat musik tradisional|Tari daerah Nusantara|Tari kreasi|Properti dan pola lantai tari|Naskah dan pementasan drama|Kerajinan dari bahan daur ulang|Pameran karya',
      [DD]: 'Unsur dan prinsip seni rupa|Menggambar flora, fauna, dan alam benda|Menggambar model|Ragam hias|Ilustrasi dan komik|Poster dan reklame|Seni lukis|Seni patung|Seni grafis|Batik dan ragam hias Madura|Teknik vokal|Ansambel musik|Musik tradisional Nusantara|Musik populer|Aransemen lagu|Unsur gerak tari|Tari tradisional|Tari kreasi|Dasar seni teater|Menulis naskah dan pementasan|Pameran dan apresiasi seni',
      [E]: 'Konsep dan unsur seni rupa|Karya seni rupa dua dimensi|Karya seni rupa tiga dimensi|Kritik dan apresiasi seni|Konsep musik|Musik tradisional Nusantara|Bermain alat musik|Konsep dan teknik tari|Tari tradisional|Kreasi tari|Dasar akting dan teater|Merancang pementasan',
      [F]: 'Seni lukis|Desain komunikasi visual|Seni instalasi dan media campuran|Fotografi dan film pendek|Kurasi dan pameran|Kritik seni|Harmoni dan aransemen musik|Komposisi musik|Pertunjukan musik|Koreografi|Tari kontemporer|Penyutradaraan teater|Produksi pementasan|Seni dan kewirausahaan'
    },
    'PJOK': {
      [A]: 'Gerak lokomotor|Gerak nonlokomotor|Gerak manipulatif|Keseimbangan|Senam irama sederhana|Permainan tradisional|Bermain bola|Pengenalan air|Kebugaran jasmani|Kebersihan diri|Pola makan sehat|Istirahat dan tidur cukup|Keselamatan saat bermain',
      [B]: 'Kombinasi gerak dasar|Gerak dasar lokomotor|Permainan bola besar|Permainan bola kecil|Atletik: jalan, lari, lompat, lempar|Senam lantai dasar|Gerak berirama|Gerak dasar renang|Bela diri dasar|Kebugaran jasmani|Permainan tradisional|Pola hidup sehat|Gizi seimbang|Keselamatan di jalan|Pertolongan pertama sederhana',
      [C]: 'Sepak bola|Bola voli|Bola basket|Kasti dan rounders|Bulu tangkis|Tenis meja|Atletik: lari, lompat, dan lempar|Senam lantai|Senam irama|Pencak silat|Renang|Kebugaran jasmani|Permainan tradisional|Pubertas dan kesehatan reproduksi|Bahaya rokok dan narkoba|Gizi seimbang|Penyakit menular dan pencegahannya|Pertolongan pertama',
      [DD]: 'Sepak bola|Bola voli|Bola basket|Bulu tangkis|Tenis meja|Kasti, softball, dan rounders|Lari jarak pendek dan estafet|Lompat jauh dan lompat tinggi|Tolak peluru dan lempar lembing|Pencak silat|Senam lantai|Senam irama|Renang|Kebugaran jasmani|Pergaulan sehat|Gizi seimbang|Bahaya narkoba dan minuman keras|Keselamatan di jalan|Pertolongan pertama|Pencegahan penyakit',
      [E]: 'Permainan bola besar|Permainan bola kecil|Atletik|Pencak silat|Senam lantai|Aktivitas gerak berirama|Renang|Kebugaran jasmani dan pengukurannya|Pergaulan sehat dan kesehatan reproduksi|Bahaya narkoba|Gizi dan aktivitas fisik|Pertolongan pertama',
      [F]: 'Taktik permainan bola besar|Taktik permainan bola kecil|Atletik|Pencak silat|Senam lantai|Aktivitas gerak berirama|Renang dan penyelamatan di air|Merancang program kebugaran|Pencegahan penyakit menular seksual dan HIV/AIDS|Penyakit tidak menular|Kesehatan mental dan olahraga|Pertolongan pertama dan RJP|Mengelola pertandingan'
    },
    'Informatika': {
      [DD]: 'Berpikir komputasional|Perangkat keras dan perangkat lunak|Sistem operasi dan antarmuka|Jaringan komputer dan internet|Pencarian informasi di internet|Pengolah kata|Pengolah angka|Pengolah presentasi|Analisis data|Algoritma dan pemrograman visual|Scratch|Pengenalan pemrograman teks|Dampak sosial informatika|Etika dan rekam jejak digital|Keamanan data pribadi|Hoaks dan literasi media',
      [E]: 'Berpikir komputasional|Algoritma pencarian dan pengurutan|Tumpukan dan antrean|Sistem komputer|Sistem operasi|Jaringan komputer dan internet|Keamanan jaringan|Analisis dan visualisasi data|Algoritma dan flowchart|Pemrograman dasar|Percabangan dan perulangan|Array dan fungsi|Integrasi aplikasi perkantoran|Dampak sosial informatika|Karier bidang informatika',
      [F]: 'Struktur data|Strategi algoritma|Pemrograman berorientasi objek|Pemrograman web|Basis data|Pengembangan aplikasi|Analisis data|Kecerdasan artifisial|Jaringan dan keamanan siber|Internet untuk segala|Proyek pengembangan perangkat lunak|Hukum dan etika digital'
    },
    'Koding dan KA': {
      [A]: 'Urutan langkah sehari-hari|Mengenal pola|Memberi dan mengikuti instruksi|Permainan arah dan langkah|Mengenal perangkat digital|Aman memakai gawai',
      [B]: 'Berpikir komputasional|Algoritma sehari-hari|Mengurutkan langkah|Mengenali pola|Memecah masalah|Koding tanpa komputer (unplugged)|Mengenal blok kode|Mengenal kecerdasan artifisial|Etika dan keamanan digital',
      [C]: 'Berpikir komputasional|Algoritma dan instruksi|Percabangan|Perulangan|Mencari dan memperbaiki kesalahan (debugging)|Pemrograman blok dengan Scratch|Membuat animasi dan gim sederhana|Mengenal kecerdasan artifisial|KA dalam kehidupan sehari-hari|Data untuk melatih KA|Etika memakai KA|Keamanan data pribadi|Rekam jejak digital',
      [DD]: 'Berpikir komputasional|Algoritma dan flowchart|Variabel dan tipe data|Percabangan|Perulangan|Fungsi|Pemrograman blok|Pengenalan Python|Membuat gim atau aplikasi sederhana|Cara kerja kecerdasan artifisial|Pembelajaran mesin sederhana|KA generatif dan menulis prompt|Menilai kebenaran hasil KA|Bias dan etika KA|Keamanan data pribadi|Deepfake dan hoaks',
      [E]: 'Berpikir komputasional|Algoritma pemrograman|Pemrograman Python|Struktur data dasar|Pengolahan data|Konsep pembelajaran mesin|KA generatif dan prompt engineering|Computer vision|Pengolahan bahasa alami|Etika dan bias KA|Dampak KA bagi masyarakat|Proyek solusi berbasis KA',
      [F]: 'Pemrograman Python lanjutan|Pengolahan dan visualisasi data|Pembelajaran mesin|Klasifikasi dan regresi|Jaringan saraf tiruan|Computer vision|Pengolahan bahasa alami|Chatbot|Internet untuk segala dan KA|Etika dan regulasi KA|Proyek solusi berbasis KA|Karier di bidang KA'
    },
    'Bimbingan dan Konseling': {
      [A]: 'Mengenal diri sendiri|Mengenal perasaan|Berani berkenalan|Berteman dan berbagi|Disiplin dan mandiri|Kebiasaan belajar di rumah|Meminta tolong dan meminta maaf|Bagian tubuh yang harus dijaga|Mengenal cita-cita|Berani mengatakan tidak',
      [B]: 'Kelebihan dan kekuranganku|Mengelola marah dan sedih|Percaya diri|Menghargai teman|Menyelesaikan masalah dengan teman|Mencegah perundungan|Tanggung jawab|Cara belajar yang menyenangkan|Mengatur waktu belajar dan bermain|Bijak memakai gawai|Mengenal berbagai pekerjaan|Melindungi diri dari kekerasan',
      [C]: 'Mengenal bakat dan minat|Percaya diri|Mengelola emosi|Persahabatan sehat|Mencegah perundungan|Menghadapi pubertas|Motivasi belajar|Cara belajar efektif|Mengatur waktu|Bijak bermedia sosial|Perlindungan dari kekerasan seksual|Mengenal profesi|Persiapan masuk SMP|Menghadapi ujian',
      [DD]: 'Adaptasi di sekolah baru|Pemahaman diri|Konsep diri dan percaya diri|Mengelola emosi dan stres|Kesehatan mental remaja|Pubertas|Pergaulan sehat|Komunikasi asertif|Mencegah perundungan|Perundungan siber|Empati dan toleransi|Gaya belajar dan motivasi|Manajemen waktu|Mengatasi menunda pekerjaan|Bijak bermedia sosial|Bahaya rokok, narkoba, dan judi online|Pencegahan kekerasan seksual|Pencegahan pernikahan dini|Mengenal bakat dan minat|Perencanaan karier|Memilih sekolah lanjutan',
      [E]: 'Adaptasi di sekolah baru|Pemahaman diri|Pengembangan konsep diri|Mengelola emosi dan stres|Kesehatan mental remaja|Komunikasi asertif|Mencegah perundungan|Pergaulan sehat|Motivasi dan strategi belajar|Manajemen waktu|Bakat, minat, dan pemilihan mata pelajaran|Perencanaan karier|Bahaya narkoba dan judi online|Etika digital|Pencegahan pernikahan dini',
      [F]: 'Perencanaan karier|Memilih perguruan tinggi dan jurusan|Persiapan masuk perguruan tinggi|Persiapan memasuki dunia kerja|Wawancara dan surat lamaran kerja|Kewirausahaan sebagai pilihan karier|Mengambil keputusan|Mengelola stres menghadapi ujian|Kesehatan mental remaja|Hubungan sehat|Pencegahan pernikahan dini|Tanggung jawab sosial|Bahaya narkoba dan judi online|Kemandirian dan literasi keuangan'
    },
    'Mapel Kejuruan': {
      [E]: 'Proses bisnis di dunia kerja|Perkembangan teknologi dan isu global|Profesi dan kewirausahaan|Keselamatan dan kesehatan kerja (K3)|Dasar teknik otomotif|Dasar teknik mesin|Dasar teknik elektronika|Dasar teknik ketenagalistrikan|Dasar teknik bangunan|Dasar teknik jaringan dan telekomunikasi|Dasar pengembangan perangkat lunak dan gim|Dasar desain komunikasi visual|Dasar akuntansi dan keuangan|Dasar manajemen perkantoran|Dasar pemasaran|Dasar busana|Dasar kuliner|Dasar layanan kesehatan|Dasar agribisnis|Dasar perikanan',
      [F]: 'Teknik kendaraan ringan|Teknik sepeda motor|Teknik pengelasan|Teknik pemesinan|Instalasi tenaga listrik|Teknik elektronika industri|Konstruksi bangunan|Administrasi sistem jaringan|Teknologi jaringan berbasis luas (WAN)|Pemrograman web|Pemrograman perangkat bergerak|Basis data|Desain grafis|Fotografi dan videografi|Animasi|Akuntansi perusahaan jasa dan dagang|Komputer akuntansi|Perbankan|Administrasi perkantoran|Pemasaran digital|Tata busana|Tata boga|Keperawatan|Farmasi|Agribisnis tanaman|Agribisnis perikanan|Projek kreatif dan kewirausahaan|Praktik kerja lapangan'
    },
    'Pemberdayaan dan Keterampilan': {
      [A]: 'Mengenal potensi diri|Mandiri mengurus diri|Kebersihan rumah dan lingkungan|Kerajinan kertas dan bahan alam|Menanam sayuran|Berbagi tugas dalam kelompok',
      [B]: 'Mengenal potensi diri dan lingkungan|Komunikasi dan kerja sama|Kerajinan dari bahan bekas|Menanam dan merawat tanaman|Mengolah makanan sederhana|Menabung|Mengenal usaha di sekitar',
      [C]: 'Percaya diri dan kemandirian|Kerajinan tangan|Mengolah hasil pertanian|Mengolah hasil laut|Berkebun di pekarangan|Menjahit dasar|Menghitung modal dan untung|Komputer dasar|Berjualan sederhana',
      [DD]: 'Pengembangan diri|Komunikasi dan kepemimpinan|Tata boga|Tata busana|Tata rias|Kerajinan khas Madura|Batik|Budi daya tanaman|Budi daya ikan|Pengolahan hasil laut dan garam|Pertukangan kayu|Perbaikan sepeda motor|Komputer perkantoran|Merintis usaha kecil|Pencatatan keuangan sederhana',
      [E]: 'Potensi diri dan rencana karier|Kepemimpinan dan kerja kelompok|Tata boga|Tata busana|Tata rias|Batik dan kerajinan khas Madura|Budi daya tanaman|Budi daya ikan|Pengolahan hasil laut dan garam|Desain grafis|Komputer perkantoran|Perbaikan sepeda motor|Perencanaan usaha',
      [F]: 'Merintis dan mengelola usaha|Rencana usaha dan permodalan|Pemasaran digital|Pengemasan dan merek produk|Pencatatan keuangan usaha|Perizinan usaha kecil|Tata boga|Tata busana|Tata rias|Batik dan kerajinan khas Madura|Pengolahan hasil laut dan garam|Desain grafis|Servis elektronik|Perbaikan sepeda motor|Persiapan kerja: lamaran dan wawancara|Pemberdayaan masyarakat'
    }
  };
  const daftar = (mapel, fase) => { const t = (TOPIK[mapel] || {})[fase]; return t ? t.split('|') : []; };
  let nama = null;
  const dikenal = (v) => (nama || (nama = new Set(Object.values(TOPIK).flatMap((x) => Object.values(x).join('|').toLowerCase().split('|'))))).has(v.toLowerCase());
  const LAIN = '__sendiri';

  /* Memasang pilihan topik di atas isian teks yang sudah ada. Isian teks tetap menjadi nilainya (name="topik"),
     jadi formulir membaca dan menyimpannya seperti biasa. untuk() memberi [mapel, fase] yang sedang dipilih. */
  function pasang(isian, untuk) {
    const label = isian.closest('.isian').querySelector('label'), pilih = document.createElement('select');
    pilih.id = isian.id + '-pilih'; isian.before(pilih);
    isian.setAttribute('aria-label', 'Tulis topik sendiri'); isian.classList.add('topik-sendiri');
    let l = [], sendiri = false;
    const isi = (v) => { if (isian.value === v) return; isian.value = v; isian.dispatchEvent(new Event('input', { bubbles: true })); };
    const cocok = (v) => l.find((x) => x.toLowerCase() === v.toLowerCase());
    function segarkan(awal) {
      const [mapel, fase] = untuk(), siap = !!(mapel && fase);
      l = siap ? daftar(mapel, fase) : [];
      let v = isian.value.trim(), sama = cocok(v);
      if (sama) { sendiri = false; isi(sama); }
      else if (v && !sendiri) {
        /* topik dari daftar mapel atau fase lain dikosongkan saat pilihannya berganti, tulisan guru sendiri dipertahankan */
        if (awal !== true && siap && dikenal(v)) { isi(''); v = ''; } else if (awal === true ? siap || !dikenal(v) : !dikenal(v)) sendiri = true;
      }
      pilih.innerHTML = siap ? '<option value="">Pilih topik</option>' : '<option value="">Pilih fase dan mata pelajaran dulu</option>';
      l.forEach((x) => pilih.add(new Option(x, x))); if (siap) pilih.add(new Option('Tulis topik sendiri', LAIN));
      pilih.disabled = !siap; pilih.value = !siap ? '' : sendiri ? LAIN : sama || '';
      /* tidak ada saran untuk mapel dan fase ini: cukup isian teks */
      pilih.hidden = siap && !l.length; isian.hidden = !pilih.hidden && !(siap && sendiri);
      label.htmlFor = pilih.hidden ? isian.id : pilih.id;
    }
    pilih.addEventListener('input', (e) => e.stopPropagation());
    pilih.addEventListener('change', (e) => {
      e.stopPropagation(); sendiri = pilih.value === LAIN; isian.hidden = !sendiri;
      isi(sendiri ? '' : pilih.value);
      if (sendiri) isian.focus();
    });
    segarkan(true);
    return { segarkan };
  }
  window.Topik = { daftar, pasang, semua: TOPIK };
})();
