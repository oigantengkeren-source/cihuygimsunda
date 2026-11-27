// =========================================================================
// BANK SOAL & HALAMAN PERTANYAAN MODULAR (#sceneQuizQuestion)
// =========================================================================
const ENGKLEK_QUESTION_BANK = [
  {
    id: 1,
    category: 'Basa Sunda',
    question: "Dalam sistem undak-usuk basa Sunda, kata 'tuang' digunakan untuk menyatakan aktivitas makan bagi siapa?",
    options: [
      'Orang lain yang dihormati (lemes ka batur)',
      'Diri sendiri dalam situasi formal (lemes ka sorangan)',
      'Teman sebaya atau orang yang lebih muda (loma)',
      'Hewan peliharaan (kasar pisan)'
    ],
    answer: 'Orang lain yang dihormati (lemes ka batur)',
    explanation: "Dalam undak-usuk basa Sunda, 'tuang' merupakan ragam basa lemes ka batur (halus untuk orang lain/yang dihormati). Untuk diri sendiri digunakan kata 'neda', sedangkan untuk ragam loma (akrab/sebaya) digunakan kata 'dahar'."
  },
  {
    id: 2,
    category: 'Basa Sunda',
    question: "Jika Anda berpamitan kepada orang tua atau guru dalam bahasa Sunda yang halus untuk menyatakan 'saya mau pulang', kalimat mana yang paling tepat digunakan?",
    options: [
      'Abdi bade wangsul',
      'Abdi bade mulih',
      'Abdi bade balik',
      'Abdi bade uih'
    ],
    answer: 'Abdi bade wangsul',
    explanation: "Dalam tatakrama basa Sunda, 'wangsul' adalah ragam lemes ka sorangan (halus untuk diri sendiri), sedangkan 'mulih' adalah ragam lemes ka batur (digunakan saat menanyakan kepulangan orang yang dihormati, misalnya: 'Bapa iraha mulih?')."
  },
  {
    id: 3,
    category: 'Basa Sunda',
    question: "Apa makna dari paribasa Sunda 'Cul dogdog tinggal igel'?",
    options: [
      'Meninggalkan pekerjaan utama demi melakukan hal lain yang kurang penting',
      'Bekerja keras tanpa mempedulikan rasa lelah demi keluarga',
      'Berani mengambil risiko besar untuk meraih keberhasilan',
      'Menyesali perbuatan buruk yang sudah terlanjur terjadi'
    ],
    answer: 'Meninggalkan pekerjaan utama demi melakukan hal lain yang kurang penting',
    explanation: "Secara harfiah, 'cul dogdog tinggal igel' berarti melepaskan kendang (dogdog) lalu ikut menari (igel). Makna kiasannya adalah meninggalkan tugas atau kewajiban pokok demi urusan yang tidak bermanfaat atau sekadar bersenang-senang."
  },
  {
    id: 4,
    category: 'Basa Sunda',
    question: "Paribasa Sunda 'Cikaracak ninggang batu laun-laun jadi legok' mengajarkan nilai kehidupan tentang apa?",
    options: [
      'Ketekunan dan kesabaran akan membuahkan hasil meskipun menghadapi hal sulit',
      'Kekuatan fisik selalu mampu mengalahkan kecerdikan',
      'Harta benda yang dikumpulkan sedikit demi sedikit pasti habis jika boros',
      'Ucapan yang kasar dapat melukai hati orang lain secara mendalam'
    ],
    answer: 'Ketekunan dan kesabaran akan membuahkan hasil meskipun menghadapi hal sulit',
    explanation: "'Cikaracak' berarti tetesan air. Peribahasa ini bermakna tetesan air yang terus-menerus menimpa batu lama-kelamaan akan membuatnya cekung (legok), melambangkan bahwa ketekunan dan usaha konsisten akan menaklukkan tantangan tersulit sekalipun."
  },
  {
    id: 5,
    category: 'Basa Sunda',
    question: 'Aksara Sunda baku yang distandarisasi dan digunakan secara resmi di Jawa Barat saat ini berakar dari naskah kuno pada masa kerajaan apa?',
    options: [
      'Kerajaan Sunda (abad ke-14 hingga ke-16)',
      'Kerajaan Tarumanagara (abad ke-5)',
      'Kesultanan Cirebon (abad ke-17)',
      'Kerajaan Sumedang Larang (abad ke-18)'
    ],
    answer: 'Kerajaan Sunda (abad ke-14 hingga ke-16)',
    explanation: 'Aksara Sunda Baku (Kaganga) merupakan hasil pembakuan dari Aksara Sunda Kuno yang tercatat pada prasasti dan naskah lontar peninggalan Kerajaan Sunda (seperti Prasasti Kawali dan naskah Sanghyang Siksakandang Karesian dari abad ke-14–16).'
  },
  {
    id: 6,
    category: 'Basa Sunda',
    question: 'Dalam sistem penulisan Aksara Sunda Baku, tanda vokalisasi (rarangkén) yang berfungsi mengubah bunyi vokal dasar /a/ menjadi /i/ disebut apa?',
    options: ['Panghulu', 'Panyuku', 'Panéléng', 'Pamepet'],
    answer: 'Panghulu',
    explanation: "Dalam Aksara Sunda, 'panghulu' diletakkan di atas aksara ngalagena untuk mengubah bunyi vokal /a/ menjadi /i/. Sementara 'panyuku' mengubah menjadi /u/, 'panéléng' menjadi /é/, dan 'pamepet' menjadi /e/."
  },
  {
    id: 7,
    category: 'Basa Sunda',
    question: "Dalam bahasa Sunda, setiap kata kerja sering didahului oleh 'kecap panganteur' untuk memperkuat ekspresi. Pasangan kecap panganteur yang tepat untuk kata 'diuk' (duduk) adalah...",
    options: ['Gék diuk', 'Jung diuk', 'Berebet diuk', 'Segruk diuk'],
    answer: 'Gék diuk',
    explanation: "'Gék diuk' adalah pasangan kecap panganteur yang baku untuk aktivitas duduk. 'Jung' digunakan untuk berdiri ('jung nangtung'), 'berebet' untuk berlari ('berebet lumpat'), dan 'segruk' untuk menangis ('segruk ceurik')."
  },
  {
    id: 8,
    category: 'Basa Sunda',
    question: 'Bentuk puisi tradisional Sunda yang mirip dengan pantun dalam sastra Melayu, terdiri atas cangkang (sampiran) dan eusi (isi), disebut...',
    options: ['Sisindiran', 'Guguritan', 'Wawacan', 'Mantra'],
    answer: 'Sisindiran',
    explanation: 'Sisindiran adalah puisi terikat dalam sastra Sunda yang memiliki struktur cangkang dan eusi (meliputi paparikan, rarakitan, dan wawangsalan). Sedangkan guguritan dan wawacan terikat oleh aturan pupuh (dangding).'
  },
  {
    id: 9,
    category: 'Basa Sunda',
    question: 'Dalam kekayaan kosakata bahasa Sunda, sebutan khusus untuk anak kerbau (munding) adalah...',
    options: ['Enéng', 'Belo', 'Pedét', 'Ciak'],
    answer: 'Enéng',
    explanation: "Bahasa Sunda memiliki istilah spesifik untuk anak hewan: anak kerbau disebut 'enéng', anak kuda disebut 'belo', anak sapi disebut 'pedét', dan anak ayam disebut 'ciak'."
  },
  {
    id: 10,
    category: 'Basa Sunda',
    question: "Seseorang yang dijuluki 'hampang birit' dalam bahasa Sunda memiliki sifat seperti apa?",
    options: [
      'Rajin dan ringan tangan apabila dimintai pertolongan',
      'Pemalas dan selalu menunda-nunda pekerjaan',
      'Mudah tersinggung oleh perkataan orang lain',
      'Suka membocorkan rahasia kepada orang banyak'
    ],
    answer: 'Rajin dan ringan tangan apabila dimintai pertolongan',
    explanation: "Babasan 'hampang birit' secara harfiah berarti 'ringan pantat', yakni kiasan bagi orang yang cekatan, tidak malas bergerak, dan segera membantu ketika disuruh atau dimintai tolong. Lawan katanya adalah 'beurat birit' (pemalas)."
  },
  {
    id: 11,
    category: 'Sejarah/Kerajaan',
    question: 'Siapakah raja paling terkenal dari Kerajaan Tarumanagara yang namanya tercantum pada Prasasti Ciaruteun beserta sepasang telapak kakinya?',
    options: ['Purnawarman', 'Jayasingawarman', 'Sri Baduga Maharaja', 'Linggabuana'],
    answer: 'Purnawarman',
    explanation: 'Raja Purnawarman memerintah Tarumanagara pada abad ke-5 Masehi. Prasasti Ciaruteun di Bogor memuat pahatan sepasang telapak kaki Raja Purnawarman yang diibaratkan sebagai telapak kaki Dewa Wisnu.'
  },
  {
    id: 12,
    category: 'Sejarah/Kerajaan',
    question: 'Berdasarkan isi Prasasti Tugu, proyek infrastruktur besar apa yang dibangun atas perintah Raja Purnawarman untuk mengendalikan banjir dan mengairi pertanian?',
    options: [
      'Penggalian Sungai Candrabhaga dan Sungai Gomati',
      'Pembangunan Pelabuhan Sunda Kelapa',
      'Pendirian Candi Cangkuang di Garut',
      'Pembangunan Benteng Keraton Pakuan Pajajaran'
    ],
    answer: 'Penggalian Sungai Candrabhaga dan Sungai Gomati',
    explanation: 'Prasasti Tugu (ditemukan di Cilincing, Jakarta Utara) mencatat penggalian saluran air Sungai Candrabhaga serta Sungai Gomati sepanjang 6.122 tombak (sekitar 11–12 km) yang diselesaikan dalam waktu 21 hari.'
  },
  {
    id: 13,
    category: 'Sejarah/Kerajaan',
    question: 'Prasasti Kawali yang ditemukan di Kabupaten Ciamis merupakan peninggalan penting dari era pemerintahan siapa di Kerajaan Sunda-Galuh?',
    options: [
      'Prabu Niskala Wastu Kancana',
      'Prabu Siliwangi (Sri Baduga Maharaja)',
      'Prabu Surawisesa',
      'Prabu Ragamulya'
    ],
    answer: 'Prabu Niskala Wastu Kancana',
    explanation: 'Prasasti Kawali I–VI di Astana Gede, Kawali (Ciamis), memuat catatan pemerintahan Prabu Niskala Wastu Kancana (kakek dari Sri Baduga Maharaja) yang memerintah di pusat kerajaan Kawali dengan damai dan makmur.'
  },
  {
    id: 14,
    category: 'Sejarah/Kerajaan',
    question: 'Siapakah nama asli penguasa Kerajaan Sunda Pajajaran yang bergelar Sri Baduga Maharaja dan dikenal luas dalam tradisi lisan masyarakat Sunda sebagai Prabu Siliwangi?',
    options: ['Jayadewata', 'Suryakancana', 'Niskala Wastu Kancana', 'Rahyang Sanjaya'],
    answer: 'Jayadewata',
    explanation: 'Jayadewata adalah putra Prabu Dewa Niskala yang menyatukan kembali Kerajaan Sunda dan Galuh pada tahun 1482 M dengan ibu kota di Pakuan Pajajaran, bergelar Sri Baduga Maharaja.'
  },
  {
    id: 15,
    category: 'Sejarah/Kerajaan',
    question: 'Prasasti Batutulis di Kota Bogor dibuat pada tahun 1533 M oleh Prabu Surawisesa dengan tujuan utama untuk...',
    options: [
      'Memperingati jasa dan wafatnya ayahandanya, Sri Baduga Maharaja',
      'Menandai perjanjian dagang antara Kerajaan Sunda dan Portugis',
      'Mencatat kemenangan Kerajaan Sunda atas Kesultanan Demak',
      'Menetapkan batas wilayah antara Pajajaran dan Sumedang Larang'
    ],
    answer: 'Memperingati jasa dan wafatnya ayahandanya, Sri Baduga Maharaja',
    explanation: 'Prasasti Batutulis dibuat oleh Prabu Surawisesa (raja Pajajaran pengganti Sri Baduga Maharaja) pada tahun 1455 Saka (1533 M) sebagai tanda peringatan (sradda) 12 tahun wafatnya Sri Baduga Maharaja, sekaligus mencatat karya besar sang ayah seperti pembuatan Telaga Rena Mahawijaya.'
  },
  {
    id: 16,
    category: 'Sejarah/Kerajaan',
    question: 'Pada tahun 1522 M, Kerajaan Sunda menandatangani perjanjian persahabatan dan perdagangan dengan Portugis di Pelabuhan Sunda Kelapa yang ditandai dengan pendirian tugu batu bernama...',
    options: ['Padrão', 'Lingga', 'Yupa', 'Menhir'],
    answer: 'Padrão',
    explanation: 'Tugu batu peringatan perjanjian antara utusan Raja Surawisesa dan utusan Portugis (Henrique Leme) pada 21 Agustus 1522 disebut Padrão, yang kini disimpan di Museum Nasional Indonesia.'
  },
  {
    id: 17,
    category: 'Sejarah/Kerajaan',
    question: "Naskah Sunda kuno 'Sanghyang Siksakandang Karesian' yang ditulis pada tahun 1518 M (1440 Saka) berisi tentang apa?",
    options: [
      'Pedoman moral, etika, tata krama, dan ensiklopedia keahlian masyarakat Sunda',
      'Silsilah lengkap raja-raja Majapahit dan Mataram',
      'Catatan pelayaran Laksamana Cheng Ho di pesisir utara Jawa',
      'Undang-undang pajak perdagangan rempah VOC di Priangan'
    ],
    answer: 'Pedoman moral, etika, tata krama, dan ensiklopedia keahlian masyarakat Sunda',
    explanation: 'Sanghyang Siksakandang Karesian adalah naskah didaktis dari masa Kerajaan Sunda (1518 M) yang memuat aturan moral (dasasila), etika sosial, serta daftar profesi, kesenian, dan ilmu pengetahuan pada zaman tersebut.'
  },
  {
    id: 18,
    category: 'Sejarah/Kerajaan',
    question: 'Setelah runtuhnya Kerajaan Sunda Pajajaran pada akhir abad ke-16, simbol legitimasi kekuasaan berupa Mahkota Binokasih diserahkan oleh para kandaga lante kepada raja Kerajaan Sumedang Larang, yaitu...',
    options: ['Prabu Geusan Ulun', 'Pangeran Santri', 'Pangeran Kornel', 'Prabu Tajimalela'],
    answer: 'Prabu Geusan Ulun',
    explanation: 'Pada tahun 1578 M, empat pembesar (kandaga lante) Pajajaran menyerahkan Mahkota Binokasih Sanghyang Pake kepada Prabu Geusan Ulun di Kutamaya, menandai Sumedang Larang sebagai penerus sah tradisi kekuasaan Sunda Pajajaran.'
  },
  {
    id: 19,
    category: 'Sejarah/Kerajaan',
    question: 'Siapakah Bupati Sumedang yang dikenang karena keberaniannya berjabat tangan menggunakan tangan kiri sambil memegang keris dengan tangan kanan saat menghadapi Gubernur Jenderal Herman Willem Daendels dalam pembangunan Jalan Raya Pos di Cadas Pangeran?',
    options: [
      'Pangeran Kusumadinata IX (Pangeran Kornel)',
      'Pangeran Sugih',
      'Pangeran Aria Suria Atmaja',
      'Raden Adipati Wiranatakusumah II'
    ],
    answer: 'Pangeran Kusumadinata IX (Pangeran Kornel)',
    explanation: 'Pangeran Kusumadinata IX (1791–1828), yang populer dengan sebutan Pangeran Kornel, melakukan protes simbolis tersebut pada tahun 1811 terhadap kerja rodi pembangunan jalur Cadas Pangeran yang menelan banyak korban rakyat Sumedang.'
  },
  {
    id: 20,
    category: 'Sejarah/Kerajaan',
    question: 'Candi Cangkuang yang terletak di Kecamatan Leles, Kabupaten Garut, merupakan candi peninggalan agama Hindu yang bercorak aliran apa?',
    options: ['Siwa', 'Wisnu', 'Brahma', 'Wajrayana'],
    answer: 'Siwa',
    explanation: 'Candi Cangkuang (diperkirakan berasal dari abad ke-8 Masehi) merupakan candi Hindu aliran Siwa yang dibuktikan dengan ditemukannya arca Dewa Siwa sedang mengendarai lembu Nandi di dalam bilik candi.'
  },
  {
    id: 21,
    category: 'Tradisi/Alat Musik',
    question: 'Pada tahun 2010, UNESCO resmi menetapkan alat musik Angklung dari Indonesia sebagai Warisan Budaya Takbenda Kemanusiaan. Terbuat dari bahan apakah angklung tradisional Sunda?',
    options: [
      'Bambu hitam (awi wulung) atau bambu putih (awi temen)',
      'Kayu jati yang dilubangi bagian tengahnya',
      'Logam perunggu yang ditempa dengan teknik tempa panas',
      'Rotan kering yang dianyam berlapis-lapis'
    ],
    answer: 'Bambu hitam (awi wulung) atau bambu putih (awi temen)',
    explanation: 'Angklung tradisional Sunda dibuat dari bambu pilihan—terutama awi wulung (bambu hitam) dan awi temen (bambu putih)—yang dikeringkan secara alami sebelum diraut untuk menghasilkan nada tertentu.'
  },
  {
    id: 22,
    category: 'Tradisi/Alat Musik',
    question: "Dalam pertunjukan seni musik tradisional 'Kacapi Suling' khas Cianjuran, dua jenis kacapi yang biasa dimainkan secara bersamaan adalah...",
    options: [
      'Kacapi indung dan kacapi rincik',
      'Kacapi siter dan kacapi rebab',
      'Kacapi celempung dan kacapi gambang',
      'Kacapi tarawangsa dan kacapi jentreng'
    ],
    answer: 'Kacapi indung dan kacapi rincik',
    explanation: 'Kacapi indung berukuran lebih besar dan berfungsi memimpin irama serta membuka lagu, sedangkan kacapi rincik berukuran lebih kecil dan berperan mengisi ruang nada dengan petikan berfrekuensi tinggi, dipadukan dengan tiupan suling bambu.'
  },
  {
    id: 23,
    category: 'Tradisi/Alat Musik',
    question: 'Suling bambu tradisional Sunda yang umum digunakan dalam musik degung maupun tembang Sunda Cianjuran memiliki jumlah lubang nada sebanyak...',
    options: [
      '6 lubang (atau 4 lubang untuk laras degung khusus)',
      '8 lubang seperti recorder modern',
      '10 lubang sejajar',
      '2 lubang di bagian ujung saja'
    ],
    answer: '6 lubang (atau 4 lubang untuk laras degung khusus)',
    explanation: 'Suling Sunda standar memiliki 6 lubang nada (suling lubang genep) yang mampu memainkan berbagai laras (pelog, salendro, sorog/madenda), serta terdapat varian suling lubang opat (4 lubang) yang khusus digunakan dalam gamelan degung.'
  },
  {
    id: 24,
    category: 'Tradisi/Alat Musik',
    question: 'Alat musik gesek tradisional Sunda yang terbuat dari kayu, memiliki dua dawai (satu digesek dan satu dipetik), serta masih lestari dalam upacara adat di wilayah Rancakalong (Sumedang) dan Cipatujah (Tasikmalaya) adalah...',
    options: ['Tarawangsa', 'Rebab', 'Karinding', 'Celempung'],
    answer: 'Tarawangsa',
    explanation: 'Tarawangsa adalah alat musik gesek kuno Sunda dengan dua dawai (kawat besi/baja) yang dimainkan bersama jentreng (kacapi kecil berdawai tujuh) dalam ritual penghormatan Dewi Sri (upacara Ngalaksa) di Rancakalong, Sumedang.'
  },
  {
    id: 25,
    category: 'Tradisi/Alat Musik',
    question: 'Karinding merupakan alat musik tradisional Sunda berukuran kecil yang terbuat dari bilah bambu atau pelepah enau (kawung). Bagaimana cara memainkan karinding?',
    options: [
      'Ditempelkan di depan rongga mulut sambil disentil ujungnya',
      'Ditiup dari bagian pangkal seperti seruling',
      'Dipukul menggunakan pemukul kayu berlapis karet',
      'Digesek menggunakan busur dari rambut ekor kuda'
    ],
    answer: 'Ditempelkan di depan rongga mulut sambil disentil ujungnya',
    explanation: 'Karinding termasuk jenis alat musik lamellophone/jaw harp. Pemain menempelkan bagian tengah karinding di bibir/rongga mulut sebagai resonator, lalu menyentil ujungnya (panenggeul) dengan jari untuk menghasilkan getaran suara.'
  },
  {
    id: 26,
    category: 'Tradisi/Alat Musik',
    question: "Tradisi 'Seren Taun' yang rutin dilaksanakan oleh masyarakat adat Sunda (seperti di Cigugur Kuningan, Ciptagelar Sukabumi, dan Sindangbarang Bogor) merupakan upacara yang bertujuan untuk...",
    options: [
      'Mengungkapkan rasa syukur kepada Tuhan atas hasil panen padi dan memohon berkah musim tanam berikutnya',
      'Memperingati hari kelahiran pendiri desa adat',
      'Menyambut kedatangan tamu agung dari luar daerah',
      'Menandai dimulainya musim kemarau panjang'
    ],
    answer: 'Mengungkapkan rasa syukur kepada Tuhan atas hasil panen padi dan memohon berkah musim tanam berikutnya',
    explanation: 'Seren Taun (menyerahkan tahun) adalah ritual agraris masyarakat Sunda sebagai ungkapan syukur atas panen padi selama setahun terakhir, ditandai dengan prosesi mengarak padi ke lumbung (leuit).'
  },
  {
    id: 27,
    category: 'Tradisi/Alat Musik',
    question: 'Dalam tradisi masyarakat adat Sunda seperti Kasepuhan Ciptagelar dan Baduy, bangunan tradisional tempat menyimpan padi hasil panen agar awet hingga puluhan tahun disebut...',
    options: ['Leuit', 'Saung', 'Imah panggung', 'Bale banjar'],
    answer: 'Leuit',
    explanation: 'Leuit adalah lumbung padi tradisional Sunda berbentuk panggung dengan konstruksi khusus yang menjaga sirkulasi udara dan melindungi gabah dari tikus maupun kelembapan, sehingga padi dapat bertahan puluhan tahun sebagai ketahanan pangan.'
  },
  {
    id: 28,
    category: 'Tradisi/Alat Musik',
    question: "Kesenian 'Sisingaan' berasal dari Kabupaten Subang, Jawa Barat. Dalam pertunjukannya, seorang anak duduk di atas patung singa yang diusung oleh empat orang penari. Kesenian ini biasanya digelar dalam rangka acara apa?",
    options: [
      'Khitanan (sunatan) anak atau perayaan hari besar',
      'Upacara pemakaman tokoh masyarakat',
      'Ritual melarung sesaji ke tengah laut',
      'Prosesi akad nikah di dalam masjid'
    ],
    answer: 'Khitanan (sunatan) anak atau perayaan hari besar',
    explanation: 'Sisingaan (Odong-odong/Gotong Singa) adalah seni pertunjukan rakyat Subang yang awalnya lahir sebagai simbol perlawanan rakyat terhadap penjajahan Belanda (lambang singa) dan kini menjadi tradisi mengarak anak yang dikhitan.'
  },
  {
    id: 29,
    category: 'Tradisi/Alat Musik',
    question: 'Apa perbedaan mendasar antara alat musik Calung dan Angklung dalam tradisi musik Sunda?',
    options: [
      'Calung dibunyikan dengan cara dipukul menggunakan pemukul, sedangkan angklung digoyangkan',
      'Calung terbuat dari logam kuningan, sedangkan angklung dari kayu nangka',
      'Calung hanya dimainkan oleh perempuan, sedangkan angklung khusus laki-laki',
      'Calung berasal dari Jawa Timur, sedangkan angklung dari Banten'
    ],
    answer: 'Calung dibunyikan dengan cara dipukul menggunakan pemukul, sedangkan angklung digoyangkan',
    explanation: 'Keduanya sama-sama terbuat dari bambu, namun cara membunyikannya berbeda: tabung-tabung bambu pada calung (seperti calung jinjing) dipukul memakai alat pukul (panakol), sementara angklung dibunyikan dengan cara digoyangkan.'
  },
  {
    id: 30,
    category: 'Tradisi/Alat Musik',
    question: 'Tari Jaipongan merupakan salah satu tarian pergaulan rakyat Sunda yang sangat populer sejak akhir tahun 1970-an. Siapakah seniman Sunda asal Karawang/Bandung yang dikenal sebagai pencipta dan pengembang tari Jaipongan?',
    options: [
      'Gugum Gumbira',
      'Daeng Soetigna',
      'Mang Koko (Koko Koswara)',
      'Raden Machjar Angga Koesoemadinata'
    ],
    answer: 'Gugum Gumbira',
    explanation: 'Gugum Gumbira memadukan berbagai unsur kesenian rakyat Sunda seperti ketuk tilu, pencak silat, dan topeng banjet pada akhir 1970-an hingga melahirkan tari Jaipongan yang dinamis dan energik.'
  }
];

const sceneQuizQuestion = document.getElementById('sceneQuizQuestion');
const qCatPill = document.getElementById('qCatPill');
const qTilePill = document.getElementById('qTilePill');
const qPromptText = document.getElementById('qPromptText');
const qFeedbackBox = document.getElementById('qFeedbackBox');
const qFeedbackTitle = document.getElementById('qFeedbackTitle');
const qFeedbackExp = document.getElementById('qFeedbackExp');
const qCloseBtn = document.getElementById('qCloseBtn');
const qContinueBtn = document.getElementById('qContinueBtn');
const qOptionButtons = Array.from(document.querySelectorAll('#qOptionsLayer .q-opt-btn'));
const nextQuestionTestBtn = document.getElementById('nextQuestionTestBtn');

let questionReturnScene = null;
let questionReturnHint = '';
let activeQuestionState = null;
let lastSimulatedQuestionId = null;

function pickRandomEngklekQuestion(excludeIds = []) {
  const pool = ENGKLEK_QUESTION_BANK.filter((q) => !excludeIds.includes(q.id));
  const source = pool.length > 0 ? pool : ENGKLEK_QUESTION_BANK;
  return source[Math.floor(Math.random() * source.length)];
}

function closeQuestionScreen() {
  if (!sceneQuizQuestion || !sceneQuizQuestion.classList.contains('active')) return;
  sceneQuizQuestion.classList.remove('active');
  if (questionReturnScene) {
    questionReturnScene.classList.add('active');
  } else if (scene1) {
    scene1.classList.add('active');
  }
  if (questionReturnHint && hintText) {
    hintText.innerHTML = questionReturnHint;
  }
  const onCloseCb = activeQuestionState && activeQuestionState.onClose;
  activeQuestionState = null;
  if (typeof onCloseCb === 'function') onCloseCb();
}

function openQuestionScreen({ questionData, tileLabel = null, continueLabel = 'Soal Acak Lain ▸', onAnswer = null, onContinue = null, onClose = null } = {}) {
  if (!sceneQuizQuestion || !questionData) return;
  if (!sceneQuizQuestion.classList.contains('active')) {
    const currentActive = Array.from(document.querySelectorAll('.scene.active')).find((sc) => sc !== sceneQuizQuestion);
    questionReturnScene = currentActive || scene1;
    questionReturnHint = hintText ? hintText.innerHTML : '';
    if (currentActive) currentActive.classList.remove('active');
    sceneQuizQuestion.classList.add('active');
  }

  activeQuestionState = { questionData, answered: false, onAnswer, onContinue, onClose };
  if (qCatPill) qCatPill.textContent = questionData.category || 'Basa Sunda';
  if (qTilePill) {
    qTilePill.textContent = tileLabel || '';
    qTilePill.style.display = tileLabel ? 'inline-flex' : 'none';
  }
  if (qPromptText) qPromptText.textContent = questionData.question || '';
  if (qFeedbackBox) {
    qFeedbackBox.className = 'q-feedback-box';
    qFeedbackTitle.textContent = '';
    qFeedbackExp.textContent = '';
  }
  if (qContinueBtn) {
    qContinueBtn.textContent = continueLabel || 'Lanjut ▸';
    qContinueBtn.style.display = typeof onContinue === 'function' ? 'inline-flex' : 'none';
  }

  const opts = Array.isArray(questionData.options) ? questionData.options : [];
  qOptionButtons.forEach((btn, idx) => {
    btn.disabled = false;
    btn.className = 'q-opt-btn';
    btn.textContent = opts[idx] || '';
    btn.style.display = opts[idx] ? 'flex' : 'none';
  });

  if (hintText) {
    hintText.innerHTML = '<strong>Halaman Pertanyaan:</strong> Pilih salah satu jawaban di sebelah kanan.';
  }
}

qOptionButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!activeQuestionState || activeQuestionState.answered) return;
    const idx = Number(btn.dataset.optIdx);
    const q = activeQuestionState.questionData;
    const chosen = (q.options || [])[idx];
    if (!chosen) return;

    activeQuestionState.answered = true;
    const isCorrect = chosen === q.answer;
    initAudio();
    if (isCorrect) {
      playSuccessChime();
    } else {
      playTone(210, 'sawtooth', 0.14, 0.08);
    }

    qOptionButtons.forEach((b, bIdx) => {
      b.disabled = true;
      const optText = (q.options || [])[bIdx];
      if (optText === q.answer) {
        b.classList.add('is-correct');
      } else if (bIdx === idx) {
        b.classList.add('is-wrong');
      } else {
        b.classList.add('is-dim');
      }
    });

    if (qFeedbackBox) {
      qFeedbackBox.classList.add('open', isCorrect ? 'is-correct' : 'is-wrong');
      qFeedbackTitle.textContent = isCorrect ? '✓ Jawaban Benar!' : '✕ Kurang Tepat!';
      qFeedbackExp.textContent = q.explanation || '';
    }

    if (typeof activeQuestionState.onAnswer === 'function') {
      activeQuestionState.onAnswer(isCorrect, chosen, q);
    }
  });
});

if (qCloseBtn) {
  qCloseBtn.addEventListener('click', () => {
    initAudio();
    playTone(460, 'triangle', 0.05, 0.07);
    closeQuestionScreen();
  });
}

if (qContinueBtn) {
  qContinueBtn.addEventListener('click', () => {
    initAudio();
    playTone(580, 'triangle', 0.05, 0.07);
    if (activeQuestionState && typeof activeQuestionState.onContinue === 'function') {
      activeQuestionState.onContinue();
    }
  });
}

