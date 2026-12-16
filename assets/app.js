'use strict';
const APP_VERSION='4.1.5';
const $=id=>document.getElementById(id);
document.documentElement.dataset.appVersion=APP_VERSION;
let records=[], finished=0, active=0, stopped=false, searchRun=0, controller=null, feedResults=[], rssStats={checked:0,active:0,failed:0,received:0,relevant:0,duplicates:0,feedErrors:[]};
const FEEDS=[
['ANTARA Terkini','https://www.antaranews.com/rss/terkini.xml'],['ANTARA Ekonomi','https://www.antaranews.com/rss/ekonomi.xml'],['ANTARA Bisnis','https://www.antaranews.com/rss/ekonomi-bisnis.xml'],['ANTARA Finansial','https://www.antaranews.com/rss/ekonomi-finansial.xml'],['ANTARA Metro','https://www.antaranews.com/rss/metro.xml'],['ANTARA Kriminalitas','https://www.antaranews.com/rss/metro-kriminalitas.xml'],['ANTARA Dunia','https://www.antaranews.com/rss/dunia.xml'],['ANTARA Internasional','https://www.antaranews.com/rss/dunia-internasional.xml'],['ANTARA Tekno','https://www.antaranews.com/rss/tekno.xml'],['ANTARA Hukum','https://www.antaranews.com/rss/hukum.xml'],['ANTARA Politik','https://www.antaranews.com/rss/politik.xml'],['ANTARA Humaniora','https://www.antaranews.com/rss/humaniora.xml'],['ANTARA Warta Bumi','https://www.antaranews.com/rss/warta-bumi.xml'],['ANTARA Top News','https://www.antaranews.com/rss/top-news.xml'],['ANTARA Olahraga','https://www.antaranews.com/rss/olahraga.xml'],['ANTARA Lifestyle','https://www.antaranews.com/rss/lifestyle.xml'],['ANTARA Hiburan','https://www.antaranews.com/rss/hiburan.xml'],
['Kompas','https://www.kompas.com/rss'],['Kompas Nasional','https://nasional.kompas.com/rss'],['Detik','https://rss.detik.com/index.php/detikcom'],['Tempo','https://www.tempo.co/rss'],['CNN Indonesia','https://www.cnnindonesia.com/rss'],['Republika','https://www.republika.co.id/rss'],['CNBC Indonesia','https://www.cnbcindonesia.com/rss'],['Kumparan','https://kumparan.com/feed'],['CNA Indonesia','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml'],
['ANTARA English Latest','https://en.antaranews.com/rss/latest-news.xml'],['ANTARA English World','https://en.antaranews.com/rss/world.xml'],['ANTARA English Business','https://en.antaranews.com/rss/business-investment.xml'],['ANTARA English Current Issue','https://en.antaranews.com/rss/current-issue.xml'],['ANTARA English Explore Indonesia','https://en.antaranews.com/rss/explore-indonesia.xml'],['ANTARA English Articles','https://en.antaranews.com/rss/article.xml'],['ANTARA English Press Release','https://en.antaranews.com/rss/press-release.xml'],
['CNA Asia','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3346'],['CNA Bisnis','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3321'],['CNA Singapura','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3301'],['CNA Olahraga','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3246'],['CNA Dunia','https://www.cna.id/api/v1/rss-outbound-feed?_format=xml&category=3136'],
['Tribunnews','https://www.tribunnews.com/rss'],['SINDOnews Nasional','https://nasional.sindonews.com/rss'],['Okezone','https://www.okezone.com/rss'],['Kontan Nasional','https://www.kontan.co.id/rss/nasional'],['Kontan Keuangan','https://www.kontan.co.id/rss/keuangan'],['RMOL','https://rmol.id/feed'],['VOI','https://www.voi.id/rss'],['RRI','https://www.rri.co.id/rss'],['Mongabay Indonesia','https://www.mongabay.co.id/feed'],['Media Indonesia','https://mediaindonesia.com/feed'],['Liputan6','https://feed.liputan6.com/rss/news'],['Suara News','https://www.suara.com/rss/news'],['Suara Bisnis','https://www.suara.com/rss/bisnis'],['JawaPos Nasional','https://www.jawapos.com/nasional/rss'],['Detik Berita','https://news.detik.com/berita/rss'],['Detik Finance','https://finance.detik.com/rss'],['CNN Indonesia Nasional','https://www.cnnindonesia.com/nasional/rss'],['CNN Indonesia Ekonomi','https://www.cnnindonesia.com/ekonomi/rss'],['CNBC Indonesia News','https://www.cnbcindonesia.com/news/rss'],['CNBC Indonesia Market','https://www.cnbcindonesia.com/market/rss'],
['BBC News Indonesia','https://feeds.bbci.co.uk/indonesia/rss.xml'],['VIVA News','https://www.viva.co.id/rss'],
['Tribun Jabar','https://jabar.tribunnews.com/rss'],['Tribun Jateng','https://jateng.tribunnews.com/rss'],['Tribun Jatim','https://jatim.tribunnews.com/rss'],['Tribun Medan','https://medan.tribunnews.com/rss'],['Tribun Sumsel','https://sumsel.tribunnews.com/rss'],['Tribun Papua','https://papua.tribunnews.com/rss'],['Tribun Jogja','https://jogja.tribunnews.com/rss'],
['ANTARA Nusantara','https://www.antaranews.com/rss/nusantara.xml'],['ANTARA Papua','https://www.antaranews.com/rss/nusantara-papua.xml'],['ANTARA Aceh','https://www.antaranews.com/rss/nusantara-aceh.xml'],['ANTARA Bali','https://www.antaranews.com/rss/nusantara-bali.xml']
];
// Semantic topic dictionaries: a query can match related events even when its literal word is absent.
const ALIASES={
 mbg:['mbg','makan bergizi gratis','program makan bergizi gratis','dapur mbg','sppg','makanan bergizi','nutrisi sekolah'],
 'makan bergizi gratis':['mbg','makan bergizi gratis','program mbg','dapur mbg','sppg','makanan bergizi'],
 papua:['papua','papua pegunungan','papua barat','papua selatan','papua tengah','papua barat daya','wamena','jayapura','manokwari','konflik papua'],
 conflict:['conflict','konflik','war','perang','kekerasan','violence','pembunuhan','dibunuh','dugaan pembunuhan','tewas','penembakan','penusukan','penganiayaan','penyerangan','serangan','bentrok','bentrokan','kerusuhan','tawuran','penculikan','penyanderaan','sandera','kelompok kriminal bersenjata','kkb','opm','separatis','konflik bersenjata','konflik sosial','konflik antarwarga','konflik antarkelompok','armed clash','shooting','murder','killing','kidnapping','hostage','riot','clash','russia ukraine war','israel palestine conflict','gaza conflict','invasion','ceasefire'],
 konflik:['conflict','konflik','war','perang','kekerasan','violence','pembunuhan','tewas','penembakan','penusukan','penganiayaan','penyerangan','bentrok','bentrokan','kerusuhan','tawuran','penculikan','penyanderaan','kkb','opm','kelompok kriminal bersenjata','separatis','konflik sosial','konflik bersenjata','murder','killing','shooting','kidnapping','hostage','riot','clash','gencatan senjata'],
 war:['war','wars','perang','warfare','armed conflict','military conflict','invasion','hostilities'],perang:['war','wars','perang','warfare','armed conflict','military conflict','invasion','hostilities'],
 education:['education','educational','pendidikan'],pendidikan:['education','educational','pendidikan'],school:['school','schools','sekolah'],sekolah:['school','schools','sekolah'],
 economy:['economy','economic','ekonomi'],ekonomi:['economy','economic','ekonomi'],health:['health','kesehatan'],kesehatan:['health','kesehatan'],
 russia:['russia','russian','rusia'],rusia:['russia','russian','rusia'],ukraine:['ukraine','ukrainian','ukraina'],ukraina:['ukraine','ukrainian','ukraina'],
 technology:['technology','teknologi'],teknologi:['technology','teknologi'],politics:['politics','political','politik'],politik:['politics','political','politik'],
 flood:['flood','floods','flooding','banjir'],banjir:['flood','floods','flooding','banjir'],climate:['climate','iklim'],iklim:['climate','iklim'],
 environment:['environment','lingkungan'],lingkungan:['environment','lingkungan'],crime:['crime','criminal','kriminal','kejahatan'],kriminal:['crime','criminal','kriminal','kejahatan'],earthquake:['earthquake','gempa'],gempa:['earthquake','gempa']
};
const QUERY_VARIANTS={
 mbg:['Makan Bergizi Gratis','program MBG','dapur MBG','SPPG'],papua:['Papua Pegunungan','Papua Barat','Wamena','Jayapura','konflik Papua'],
 conflict:['pembunuhan','penembakan','penusukan','bentrok','kerusuhan','KKB Papua','OPM Papua','kelompok kriminal bersenjata','penculikan','penyanderaan','kekerasan','Russia Ukraine war','Israel Gaza conflict'],
 konflik:['pembunuhan','penembakan','bentrok','kerusuhan','KKB Papua','OPM Papua','penculikan','penyanderaan','kekerasan','perang','konflik bersenjata'],
 war:['armed conflict','military conflict','perang','konflik'],perang:['armed conflict','military conflict','war','konflik']
};
function norm(s){return String(s||'').normalize('NFKD').toLowerCase().replace(/https?:\/\/doi\.org\//g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function groupsFor(q){const raw=norm(q);if(ALIASES[raw])return [new Set(ALIASES[raw])];return raw.split(' ').filter(Boolean).map(t=>new Set(ALIASES[t]||[t]))}
function queryVariants(q){const base=norm(q),profile=expandTopic(q),variants=[q];for(const v of (QUERY_VARIANTS[base]||[])){if(!variants.some(x=>norm(x)===norm(v)))variants.push(v)}for(const v of profile.terms){if(v!==base&&v.length>=4&&!variants.some(x=>norm(x)===v))variants.push(v)}return variants.slice(0,6)}
function phrasePresent(haystack,phrase){const h=' '+norm(haystack)+' ',p=' '+norm(phrase)+' ';return h.includes(p)}
// Universal local topic ontology. It is deliberately domain-oriented rather than
// a list limited to the examples supplied by the user. Runs fully in the browser.
const UNIVERSAL_TOPICS={
 conflict:['conflict','konflik','war','perang','armed conflict','civil war','insurgency','separatism','separatisme','terrorism','terorisme','political violence','kekerasan politik','social conflict','konflik sosial','communal conflict','konflik komunal','riot','kerusuhan','clash','bentrok','bentrokan','murder','pembunuhan','assassination','pembunuhan politik','shooting','penembakan','stabbing','penusukan','kidnapping','penculikan','hostage','penyanderaan','kkb','opm','papua conflict','konflik papua','ukraine war','perang ukraina','gaza conflict','konflik gaza','border dispute','sengketa perbatasan','ceasefire','gencatan senjata'],
 papua:['papua','papua pegunungan','papua barat','papua selatan','papua tengah','papua barat daya','jayapura','wamena','manokwari','merauke','timika','sorong','nabire','kkb','opm','organisasi papua merdeka','kelompok kriminal bersenjata','separatisme','operasi keamanan','security operation','pengungsian','displacement','krisis kemanusiaan','humanitarian crisis','pembangunan papua','pendidikan papua','ekonomi papua'],
 education:['education','pendidikan','school','sekolah','university','universitas','kampus','college','student','siswa','mahasiswa','teacher','guru','dosen','curriculum','kurikulum','scholarship','beasiswa','exam','ujian','literacy','literasi','vocational','smk','pesantren','higher education','pendidikan tinggi','school fees','uang sekolah','education policy','kebijakan pendidikan','e-learning','pembelajaran daring'],
 technology:['technology','teknologi','artificial intelligence','kecerdasan buatan','ai','machine learning','robotics','robotika','software','perangkat lunak','hardware','perangkat keras','cybersecurity','keamanan siber','hacking','peretasan','data breach','kebocoran data','internet','telekomunikasi','smartphone','ponsel','gadget','semiconductor','semikonduktor','startup teknologi','digital transformation','transformasi digital','cloud computing','blockchain','social media','media sosial'],
 economy:['economy','ekonomi','economic','inflation','inflasi','deflation','deflasi','trade','perdagangan','export','ekspor','import','impor','business','bisnis','industry','industri','manufacturing','manufaktur','employment','ketenagakerjaan','unemployment','pengangguran','minimum wage','upah minimum','rupiah','exchange rate','nilai tukar','consumer','konsumen','purchasing power','daya beli','economic growth','pertumbuhan ekonomi','poverty','kemiskinan'],
 finance:['finance','keuangan','bank','perbankan','banking','interest rate','suku bunga','stock market','pasar saham',' saham','investment','investasi','mutual fund','reksa dana','bond','obligasi','insurance','asuransi','tax','pajak','debt','utang','credit','kredit','loan','pinjaman','budget','anggaran','fiscal','fiskal','monetary','moneter','cryptocurrency','kripto','bitcoin'],
 politics:['politics','politik','government','pemerintah','president','presiden','parliament','parlemen','dpr','senate','senat','election','pemilu','pilkada','political party','partai politik','policy','kebijakan','minister','menteri','cabinet','kabinet','governor','gubernur','mayor','wali kota','diplomacy','diplomasi','corruption','korupsi','bureaucracy','birokrasi'],
 health:['health','kesehatan','hospital','rumah sakit','doctor','dokter','nurse','perawat','disease','penyakit','outbreak','wabah','epidemic','epidemi','pandemic','pandemi','medicine','obat','medical research','riset medis','vaccine','vaksin','mental health','kesehatan mental','nutrition','gizi','maternal health','kesehatan ibu','public health','kesehatan masyarakat'],
 crime:['crime','criminal','kriminal','kejahatan','murder','pembunuhan','robbery','perampokan','theft','pencurian','fraud','penipuan','scam','penggelapan','corruption','korupsi','drug trafficking','narkoba','human trafficking','perdagangan orang','cybercrime','kejahatan siber','arrest','penangkapan','trial','persidangan','sentence','vonis','police investigation','penyidikan'],
 environment:['environment','lingkungan','climate','iklim','climate change','perubahan iklim','pollution','polusi','deforestation','deforestasi','forest','hutan','wildlife','satwa liar','conservation','konservasi','biodiversity','keanekaragaman hayati','plastic waste','sampah plastik','carbon emission','emisi karbon','renewable energy','energi terbarukan'],
 disaster:['disaster','bencana','earthquake','gempa','tsunami','flood','banjir','landslide','longsor','volcanic eruption','erupsi','gunung meletus','wildfire','kebakaran hutan','drought','kekeringan','storm','badai','cyclone','siklon','evacuation','evakuasi','disaster mitigation','mitigasi bencana'],
 agriculture:['agriculture','pertanian','farmer','petani','farming','perkebunan','plantation','pangan','food security','ketahanan pangan','rice','beras','padi','corn','jagung','palm oil','sawit','fertilizer','pupuk','livestock','peternakan','fisheries','perikanan','harvest','panen','irrigation','irigasi'],
 energy:['energy','energi','oil','minyak','gas','coal','batu bara','electricity','listrik','fuel','bbm','solar power','tenaga surya','geothermal','panas bumi','nuclear','nuklir','renewable','terbarukan','power plant','pembangkit','energy transition','transisi energi'],
 transport:['transport','transportasi','transportation','traffic','lalu lintas','road','jalan','highway','tol','railway','kereta','train','pesawat','aviation','penerbangan','airport','bandara','port','pelabuhan','shipping','pelayaran','public transit','angkutan umum','vehicle','kendaraan','automotive','otomotif'],
 sports:['sports','sport','olahraga','football','sepak bola','soccer','basketball','basket','badminton','bulu tangkis','volleyball','voli','tennis','tenis','athlete','atlet','league','liga','tournament','turnamen','championship','kejuaraan','olympics','olimpiade','f1','motorsport','balap'],
 culture:['culture','budaya','arts','seni','music','musik','film','cinema','bioskop','literature','sastra','book','buku','heritage','warisan budaya','tradition','tradisi','museum','festival','language','bahasa'],
 tourism:['tourism','pariwisata','tourist','wisatawan','travel','perjalanan','destination','destinasi','hotel','resort','culinary tourism','wisata kuliner','attraction','atraksi','airline','maskapai','holiday','liburan'],
 religion:['religion','agama','religious','keagamaan','islam','muslim','christian','kristen','catholic','katolik','hindu','buddhist','buddha','church','gereja','mosque','masjid','temple','pura','worship','ibadah','pilgrimage','haji','umrah','interfaith','antaragama'],
 housing:['housing','perumahan','property','properti','real estate','residential','hunian','apartment','apartemen','rent','sewa','mortgage','kpr','land','lahan','urban planning','tata kota','construction','konstruksi','infrastructure','infrastruktur'],
 labor:['labor','labour','tenaga kerja','pekerja','worker','buruh','employment','pekerjaan','job','lowongan kerja','layoff','phk','union','serikat pekerja','industrial relations','hubungan industrial','workplace','tempat kerja'],
 family:['family','keluarga','child','anak','children','parent','orang tua','women','perempuan','woman','gender','kesetaraan gender','domestic violence','kekerasan dalam rumah tangga','child protection','perlindungan anak','elderly','lansia'],
 science:['science','sains','scientific','ilmiah','research','penelitian','discovery','penemuan','space','antariksa','astronomy','astronomi','physics','fisika','chemistry','kimia','biology','biologi','genetics','genetika','experiment','eksperimen'],
 food:['food','makanan','minuman','beverage','kuliner','restaurant','restoran','nutrition','nutrisi','food safety','keamanan pangan','food price','harga pangan','cooking','memasak','food industry','industri makanan'],
 justice:['law','hukum','legal','peradilan','court','pengadilan','judge','hakim','prosecutor','jaksa','lawyer','pengacara','constitution','konstitusi','human rights','hak asasi manusia','ham','regulation','peraturan','legislation','undang-undang'],
 social:['society','masyarakat','social','sosial','poverty','kemiskinan','inequality','kesenjangan','community','komunitas','welfare','kesejahteraan','public services','layanan publik','urbanization','urbanisasi','migration','migrasi','population','kependudukan'],
 retail:['retail','ritel','shopping','belanja','consumer goods','barang konsumsi','e-commerce','perdagangan elektronik','marketplace','pasar','price','harga','sales','penjualan','small business','umkm','msme'],
 water:['water','air bersih','air','sanitation','sanitasi','clean water','air minum','river','sungai','sea','laut','ocean','samudra','marine','kelautan','fishing','nelayan','water pollution','pencemaran air'],
 security:['security','keamanan','defense','pertahanan','military','militer','police','polisi','intelligence','intelijen','border security','keamanan perbatasan','cybersecurity','keamanan siber','public order','ketertiban umum'],
 cyber:['cyber','cybersecurity','keamanan siber','hacker','hacking','peretasan','peretas','cybercrime','kejahatan siber','data breach','kebocoran data','phishing','malware','ransomware','computer virus','virus komputer','network security','keamanan jaringan','digital forensics','forensik digital','data protection','perlindungan data','encryption','enkripsi','vulnerability','kerentanan sistem'],
 gaming:['gaming','game','video game','permainan video','esports','e sports','gim','gamer','pemain game','game development','pengembangan game','game industry','industri game','game studio','game console','konsol game','mobile game','game mobile','online game','game online','game streaming','game publisher','pengembang game'],
 robotics:['robotics','robotika','robot','robot humanoid','automation','otomasi','industrial robot','robot industri','autonomous system','sistem otonom','drone','unmanned vehicle','kendaraan tanpa awak','robotic surgery','bedah robotik'],
 ai:['artificial intelligence','kecerdasan buatan','machine learning','pembelajaran mesin','deep learning','pembelajaran mendalam','generative ai','ai generatif','large language model','model bahasa besar','neural network','jaringan saraf','computer vision','visi komputer'],
 business:['business','bisnis','company','perusahaan','startup','entrepreneur','wirausaha','small business','usaha kecil','umkm','corporate','korporasi','merger','akuisisi','acquisition','revenue','pendapatan','profit','laba','market share','pangsa pasar'],
 education_tech:['education technology','teknologi pendidikan','edtech','e-learning','pembelajaran daring','online learning','digital classroom','kelas digital','learning platform','platform belajar','academic technology','teknologi akademik'],
 materials:['materials science','ilmu material','material','materials','nanotechnology','nanoteknologi','semiconductor','semikonduktor','composite','komposit','metallurgy','metalurgi','polymer','polimer','advanced materials','material maju'],
 international:['international','internasional','foreign affairs','luar negeri','diplomacy','diplomasi','geopolitics','geopolitik','united nations','perserikatan bangsa bangsa','asean','g20','summit','ktt','bilateral','multilateral']
};
const TOPIC_SYNONYMS={
 'ai':['artificial intelligence','kecerdasan buatan','machine learning','generative ai'],
 'umkm':['usaha mikro kecil menengah','small business','msme','micro business'],
 'phk':['pemutusan hubungan kerja','layoff','job cuts'],
 'bbm':['bahan bakar minyak','fuel prices','gasoline'],
 'kpr':['kredit pemilikan rumah','mortgage','housing loan'],
 'ham':['hak asasi manusia','human rights','civil liberties'],
 'kkb':['kelompok kriminal bersenjata','opm','insurgency','armed group','papua conflict','papua','conflict'],
 'opm':['organisasi papua merdeka','kkb','separatism','papua conflict','papua','conflict'],
 'mbg':['makan bergizi gratis','program makan bergizi gratis','sppg','school nutrition'],
 'covid':['covid 19','coronavirus','pandemic','pandemi'],
 'murder':['pembunuhan','homicide','assassination','pembunuhan berencana'],
 'pembunuhan':['murder','homicide','assassination','pembunuhan berencana'],
 'school':['sekolah','education','pendidikan','student','teacher'],
 'sekolah':['school','education','pendidikan','student','teacher'],
 'war':['perang','armed conflict','military conflict'],
 'perang':['war','armed conflict','military conflict'],
 'pemilu':['election','pilpres','pilkada','pemilihan umum'],
 'narkoba':['drugs','drug trafficking','obat terlarang','substance abuse'],
 'bencana':['disaster','earthquake','flood','landslide','volcanic eruption']
};
// Ambiguous short terms are deliberately kept narrow unless the query itself
// supplies enough context. This avoids treating a place, brand or abbreviation
// as an unrelated topic.
const AMBIGUOUS_TERMS={
 java:{programming:['programming','program','kode','coding','developer','software','javascript','jvm'],place:['indonesia','pulau','island','jawa','jakarta','yogyakarta','bandung','wisata','provinsi']},
 apple:{company:['iphone','ipad','mac','ios','apple inc','tim cook','teknologi'],fruit:['buah','fruit','orchard','kebun','pertanian','nutrition','nutrition']},
 mercury:{planet:['planet','astronomy','space','nasa','orbit','antariksa'],element:['chemical','chemistry','element','unsur','toxic','toxicity','merkuri','kimia','pollution']},
 mlg:{mbg:['makan bergizi gratis','program gizi','sppg','dapur mbg','makanan sekolah'],place:['malang','kota malang','kabupaten malang','malang raya']},
 hacker:{cyber:['cybersecurity','keamanan siber','peretasan','data breach','malware','phishing','ransomware','computer','jaringan','akun'],person:['nama','aktor','artist','musician','pemain','tokoh','orang bernama']}
};
const FAMILY_FEED_HINTS={
 conflict:['dunia','internasional','world','hukum','kriminal','papua','politik','nasional'],papua:['papua','nusantara','regional','nasional'],education:['humaniora','nasional','tekno'],technology:['tekno','teknologi','digital'],cyber:['tekno','teknologi','digital','nasional'],gaming:['tekno','teknologi','hiburan'],robotics:['tekno','teknologi','industri'],economy:['ekonomi','bisnis','finance','market'],finance:['keuangan','finance','ekonomi','market'],politics:['politik','nasional','dunia'],health:['kesehatan','humaniora','nasional'],environment:['lingkungan','warta bumi','nusantara'],disaster:['nusantara','warta bumi','nasional'],agriculture:['pertanian','pangan','nusantara','ekonomi'],energy:['energi','ekonomi','bisnis'],transport:['transport','otomotif','nusantara'],sports:['olahraga','sport'],tourism:['wisata','lifestyle','nusantara'],science:['tekno','sains','humaniora']
};
function resolveAmbiguity(raw,tokens){
 const entry=AMBIGUOUS_TERMS[raw] || (tokens.length===1?AMBIGUOUS_TERMS[tokens[0]]:null);
 if(!entry)return {ambiguous:false,mode:null};
 const context=tokens.filter(t=>t!==raw && t!==tokens[0]).join(' ');
 for(const [mode,signals] of Object.entries(entry))if(signals.some(x=>phrasePresent(context,x)))return {ambiguous:true,mode};
 return {ambiguous:true,mode:null};
}
const FAMILY_ROOTS={
 conflict:['conflict','konflik'],papua:['papua'],education:['education','pendidikan','school','sekolah'],technology:['technology','teknologi'],economy:['economy','ekonomi'],finance:['finance','keuangan'],politics:['politics','politik'],health:['health','kesehatan'],crime:['crime','kriminal','kejahatan'],environment:['environment','lingkungan'],disaster:['disaster','bencana'],agriculture:['agriculture','pertanian'],energy:['energy','energi'],transport:['transport','transportation','transportasi'],sports:['sports','sport','olahraga'],culture:['culture','budaya'],tourism:['tourism','pariwisata'],religion:['religion','agama'],housing:['housing','perumahan'],labor:['labor','labour','tenaga kerja'],family:['family','keluarga'],science:['science','sains'],food:['food','makanan'],justice:['justice','hukum'],social:['social','sosial'],retail:['retail','ritel'],water:['water','air bersih'],security:['security','keamanan'],international:['international','internasional'],cyber:['cyber','cybersecurity','keamanan siber'],gaming:['gaming','game','gim'],robotics:['robotics','robotika'],ai:['artificial intelligence','kecerdasan buatan'],business:['business','bisnis'],education_tech:['education technology','teknologi pendidikan','edtech'],materials:['materials science','ilmu material']
};
function expandTopic(q){
 const raw=norm(q),tokens=raw.split(' ').filter(Boolean),ambiguity=resolveAmbiguity(raw,tokens);
 const terms=new Set([raw]);
 // Exact user terms and their conservative Indonesian/English morphology remain
 // available for previously unseen words and multi-word combinations.
 for(const token of tokens){
  terms.add(token);
  if(token.length>5){
   for(const v of [token.replace(/ies$/,'y'),token.replace(/(ing|ed|es|s)$/,''),token.replace(/isasi$/,'isasi'),token.replace(/asi$/,'asi')])if(v.length>2)terms.add(v);
  }
 }
 if(ambiguity.ambiguous && !ambiguity.mode)return {raw,tokens,terms:[...terms],families:[],ambiguity};
 const synonymSets=[];
 if(tokens.length===1 && TOPIC_SYNONYMS[tokens[0]])synonymSets.push(TOPIC_SYNONYMS[tokens[0]]);
 if(ambiguity.ambiguous && ambiguity.mode){const signals=AMBIGUOUS_TERMS[raw]||AMBIGUOUS_TERMS[tokens[0]];synonymSets.push(signals[ambiguity.mode]||[])}
 for(const set of synonymSets)for(const v of set)terms.add(norm(v));
 const matched=[];
 const seedTerms=new Set([raw,...tokens,...synonymSets.flat().map(norm)]);
 for(const [family,anchors] of Object.entries(FAMILY_ROOTS)){
  if(anchors.some(anchor=>seedTerms.has(norm(anchor))))matched.push(family);
 }
 // Compose multi-word queries only from recognized topic anchors; do not turn
 // a leaf term such as "murder" into every topic in the broad conflict family.
 for(const family of matched)for(const term of UNIVERSAL_TOPICS[family])terms.add(norm(term));
 return {raw,tokens,terms:[...terms].filter(Boolean),families:matched,ambiguity};
}
function matchScore(q,title,body='',category=''){
 const t=norm(title),b=norm(body),c=norm(category),all=' '+t+' '+b+' '+c+' ';
 const profile=expandTopic(q),terms=profile.terms;
 if(!profile.raw)return 0;
 const hits=text=>terms.filter(term=>term&&phrasePresent(text,term));
 const titleHits=hits(t),bodyHits=hits(b),categoryHits=hits(c);
 const directTitle=phrasePresent(t,profile.raw),directBody=phrasePresent(b,profile.raw),directCategory=phrasePresent(c,profile.raw);
 let score=0;
 // Ambiguous single terms with no disambiguating context only match exact phrase
 // in the headline/category; a passing mention in a long description is weak.
 if(profile.ambiguity?.ambiguous&&!profile.ambiguity.mode){
  const choices=AMBIGUOUS_TERMS[profile.raw]||AMBIGUOUS_TERMS[profile.tokens[0]]||{};
  const evidence=' '+t+' '+b+' '+c+' ';
  let detected=null;
  const modes=Object.entries(choices);
  for(const [mode,signals] of modes)if(signals.some(x=>phrasePresent(evidence,x)))detected=mode;
  if(!detected)return 0;
  // A context match in the candidate document is required before expanding an
  // ambiguous term. Exact-name coincidence alone is intentionally insufficient.
  const signals=choices[detected]||[];
  const titleContext=signals.some(x=>phrasePresent(t,x));
  const bodyContext=signals.some(x=>phrasePresent(b,x));
  const categoryContext=signals.some(x=>phrasePresent(c,x));
  if(!titleContext&&!bodyContext&&!categoryContext)return 0;
  if(detected==='person')return 0;
  // For short abbreviations, a stray expansion word in the description must
  // not reinterpret an unrelated headline. Require topic context in title or
  // two independent contextual clues outside it.
  const bodyClues=signals.filter(x=>phrasePresent(b,x)).length;
  if(profile.raw==='mlg'&&!titleContext&&bodyClues<2)return 0;
  score=0;
  if(directTitle||titleHits.length||titleContext)score+=50;
  if(directBody||bodyHits.length||bodyContext)score+=25;
  if(directCategory||categoryHits.length||categoryContext)score+=15;
  score+=10;
  return score>=35?score:0;
 }
 if(!directTitle&&!directBody&&!directCategory&&!titleHits.length&&!bodyHits.length&&!categoryHits.length)return 0;
 if(directTitle||titleHits.length)score+=50;
 if(directBody||bodyHits.length)score+=25;
 if(directCategory||categoryHits.length)score+=15;
 const semanticHit=profile.families.length>0 && (titleHits.length+bodyHits.length+categoryHits.length)>0;
 if(semanticHit)score+=10;
 // Penalize accidental one-off mentions and location-only/contextless hits.
 const meaningfulTitle=titleHits.length>0||directTitle;
 const meaningfulCategory=categoryHits.length>0||directCategory;
 if(!meaningfulTitle&&!meaningfulCategory&&bodyHits.length<=1)score-=22;
 if(profile.tokens.length===1&&profile.raw.length<=3&&!directTitle&&!directCategory)score-=25;
 if(profile.families.includes('conflict')&&['perang harga','perang dagang','perang bintang','perang komentar','perang topat','perang makanan','perang bantal','war of words','food fight','water war'].some(x=>phrasePresent(t+' '+b,x)))return 0;
 // Names that merely contain a query token should not count as topical evidence.
 if(profile.raw==='hacker' && !['cyber','siber','peretas','peretasan','malware','phishing','ransomware','data','jaringan','akun'].some(x=>phrasePresent(t+' '+b,x)))score-=40;
 return score>=35?score:0;
}
function canonicalKey(x){let raw=x.doi||x.guid||x.url||x.title||'';try{if(/^https?:/i.test(raw)){const u=new URL(raw);u.hash='';for(const k of [...u.searchParams.keys()])if(/^(utm_|fbclid|gclid|mc_cid|mc_eid|ref|source)/i.test(k))u.searchParams.delete(k);u.hostname=u.hostname.toLowerCase();raw=u.hostname.replace(/^www\./,'')+u.pathname.replace(/\/$/,'')+u.search}}catch{}return norm(raw)}
function titleSimilarity(a,b){const A=new Set(norm(a).split(' ').filter(w=>w.length>2)),B=new Set(norm(b).split(' ').filter(w=>w.length>2));if(!A.size||!B.size)return 0;let n=0;for(const w of A)if(B.has(w))n++;return n/(A.size+B.size-n)}
function diagnostic(msg,run){if(run!==searchRun)return;const d=document.createElement('div');d.className='notice';d.textContent=msg;$('results').append(d)}
function updateCounts(){$('done').textContent=finished+'/3';$('active').textContent=active}
function setSource(id,state,label){const e=$(id);e.className=state;e.querySelector('i').textContent=label}
function addCard(x,run){if(run!==searchRun)return;const key=canonicalKey(x);if(!key||records.some(r=>r._key===key))return false;x._key=key;records.push(x);return true}
function renderResults(run){if(run!==searchRun)return;const root=$('results');root.innerHTML='';const groups=[['BERITA',records.filter(x=>x.kind==='news')],['ARTIKEL ILMIAH — CROSSREF & OPENALEX',records.filter(x=>x.kind==='paper')]];for(const [label,list] of groups){if(!list.length)continue;const h=document.createElement('h2');h.className='result-group-title';h.textContent=label+' ('+list.length+')';root.append(h);for(const x of list){const c=document.createElement('article');c.className='card';const m=document.createElement('div');m.className='meta';m.textContent=x.source+(x.year?' · '+x.year:'')+(x.doi?' · DOI '+x.doi:'');const title=document.createElement('h3');title.textContent=x.title||'Tanpa judul';const p=document.createElement('p');p.textContent=x.abstract||x.summary||'Metadata tersedia pada sumber asli.';const a=document.createElement('a');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='BUKA SUMBER ASLI ↗';c.append(m,title,p,a);root.append(c)}}$('total').textContent=records.length;$('hint').textContent=records.length+' hasil unik; target diterapkan terpisah untuk berita RSS dan metadata ilmiah.';$('export').disabled=!records.length}
async function fetchJson(url,timeout=15000){const local=new AbortController(),timer=setTimeout(()=>local.abort(),timeout),abort=()=>local.abort();controller.signal.addEventListener('abort',abort,{once:true});try{const r=await fetch(url,{signal:local.signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(timer);controller.signal.removeEventListener('abort',abort)}}
async function crossref(q,limit,run){const variants=queryVariants(q);const batches=await Promise.all(variants.map(async term=>{const url='https://api.crossref.org/works?query='+encodeURIComponent(term)+'&rows=100&select=title,URL,DOI,published,abstract,author,container-title';const j=await fetchJson(url);return j.message?.items||[]}));let received=0,matched=0;const out=[],seen=new Set();for(const batch of batches)for(const x of batch){if(run!==searchRun||stopped)return out;received++;const title=x.title?.[0]||'',abstract=String(x.abstract||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();const score=matchScore(q,title,abstract);if(!score)continue;const url=x.URL||(x.DOI?'https://doi.org/'+x.DOI:'');if(!url)continue;const item={kind:'paper',source:'Crossref',title,url,doi:x.DOI||'',year:x.published?.['date-parts']?.[0]?.join('-')||'',authors:(x.author||[]).map(a=>[a.given,a.family].filter(Boolean).join(' ')).join('; '),journal:x['container-title']?.[0]||'',abstract:abstract.slice(0,900),_score:score};const key=canonicalKey(item);if(!key||seen.has(key))continue;seen.add(key);matched++;out.push(item)}diagnostic('CROSSREF: '+received+' metadata diperiksa dari '+variants.length+' variasi kata kunci; '+matched+' cocok setelah filter relevansi.',run);return out}
async function openalex(q,limit,run){const variants=queryVariants(q);const batches=await Promise.all(variants.map(async term=>{const url='https://api.openalex.org/works?search='+encodeURIComponent(term)+'&per-page=100';const j=await fetchJson(url);return j.results||[]}));let received=0,matched=0;const out=[],seen=new Set();for(const batch of batches)for(const x of batch){if(run!==searchRun||stopped)return out;received++;let abstract='';if(x.abstract_inverted_index){const words=[];for(const [w,pos] of Object.entries(x.abstract_inverted_index))for(const p of pos)words[p]=w;abstract=words.filter(Boolean).join(' ')}const title=x.title||'',score=matchScore(q,title,abstract);if(!score)continue;const url=x.primary_location?.landing_page_url||x.doi||x.id;if(!url)continue;const item={kind:'paper',source:'OpenAlex',title,url,doi:(x.doi||'').replace('https://doi.org/',''),year:x.publication_year||'',authors:(x.authorships||[]).map(a=>a.author?.display_name).filter(Boolean).join('; '),journal:x.primary_location?.source?.display_name||'',abstract:abstract.slice(0,900),_score:score};const key=canonicalKey(item);if(!key||seen.has(key))continue;seen.add(key);matched++;out.push(item)}diagnostic('OPENALEX: '+received+' metadata diperiksa dari '+variants.length+' variasi kata kunci; '+matched+' cocok setelah filter relevansi.',run);return out}
function parseFeed(xml){const doc=new DOMParser().parseFromString(xml,'text/xml');if(doc.querySelector('parsererror'))throw Error('XML tidak valid');const nodes=[...doc.getElementsByTagName('item'),...doc.getElementsByTagName('entry')];return nodes.map(node=>{const pick=names=>{for(const n of names){const e=node.getElementsByTagName(n)[0]||node.getElementsByTagNameNS('*',n)[0];if(e?.textContent)return e.textContent.trim()}return ''};const ln=node.getElementsByTagName('link')[0];return{title:pick(['title']),link:ln?.textContent?.trim()||ln?.getAttribute?.('href')||pick(['guid','id']),guid:pick(['guid','id']),pubDate:pick(['pubDate','published','updated','date']),description:pick(['description','summary','content:encoded','content']),category:[...node.getElementsByTagName('category')].map(e=>e.textContent.trim()).filter(Boolean).join(' ')}}).filter(x=>x.title&&x.link)}
async function timedFetch(url,ms,run){const c=new AbortController(),timer=setTimeout(()=>c.abort(),ms);const abort=()=>c.abort();controller.signal.addEventListener('abort',abort,{once:true});try{return await fetch(url,{signal:c.signal,cache:'no-store'})}finally{clearTimeout(timer);controller.signal.removeEventListener('abort',abort)}}
async function getFeed(feed,run){
 const key='indodata-rss-v415:'+feed, failKey='indodata-rss-fail-v415:'+feed;
 try{const c=JSON.parse(sessionStorage.getItem(key)||'null');if(c&&Date.now()-c.time<30*60*1000&&Array.isArray(c.items))return{items:c.items,cached:true}}catch{}
 try{const f=JSON.parse(sessionStorage.getItem(failKey)||'null');if(f&&Date.now()-f.time<90*1000)throw Error('Cooldown kegagalan sementara: '+(f.error||'gateway gagal'))}catch(e){if(String(e.message||'').startsWith('Cooldown'))throw e}
 const gateways=[
  {name:'AllOrigins',url:'https://api.allorigins.win/raw?url='+encodeURIComponent(feed)},
  {name:'rss2json',url:'https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feed)}
 ];
 const attempts=gateways.map(async g=>{
  const r=await timedFetch(g.url,5000,run);if(!r.ok)throw Error(g.name+' HTTP '+r.status);
  let items;
  if(g.name==='AllOrigins')items=parseFeed(await r.text());
  else{const d=await r.json();if(d.status!=='ok')throw Error(d.message||'RSS2JSON gagal');items=(d.items||[]).map(x=>({title:x.title,link:x.link,guid:x.guid||x.id||'',pubDate:x.pubDate,description:x.description||x.content||'',category:Array.isArray(x.categories)?x.categories.join(' '):''})).filter(x=>x.title&&x.link)}
  if(!items.length)throw Error(g.name+': feed kosong');return{items,gateway:g.name};
 });
 try{
  const result=await Promise.any(attempts);if(run!==searchRun||stopped)throw Error('Dihentikan');
  try{sessionStorage.setItem(key,JSON.stringify({time:Date.now(),items:result.items}));sessionStorage.removeItem(failKey)}catch{}
  return{...result,cached:false};
 }catch(e){const msg=e.errors?e.errors.map(x=>x.message).join(' | '):e.message;try{sessionStorage.setItem(failKey,JSON.stringify({time:Date.now(),error:msg}))}catch{}throw Error(msg||'Semua gateway RSS gagal')}
}

async function newsRss(q,run,limit){
 const feeds=FEEDS.filter((f,i,a)=>a.findIndex(x=>x[1]===f[1])===i);
 // Search the most likely sections first; if the quota is not met, continue through every remaining feed.
 const profile=expandTopic(q);
 const preferred=[...new Set(profile.families.flatMap(f=>FAMILY_FEED_HINTS[f]||[]))];
 const ordered=feeds.map((f,i)=>({f,i,score:preferred.reduce((n,k)=>n+(f[0].toLowerCase().includes(k)?1:0),0)}))
  .sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.f);
 let received=0,failed=0,succeeded=0,relevant=0;
 const candidates=[],errors=[];feedResults=[];
 rssStats={checked:0,active:0,failed:0,received:0,relevant:0,duplicates:0,feedErrors:[]};
 for(const id of ['rss-checked','rss-ok','rss-failed','rss-relevant','rss-duplicates'])$(id).textContent='0';
 function uniqueCandidates(){
  const unique=[],seenUrl=new Set(),seenGuid=new Set();
  for(const x of candidates){
   const urlKey=canonicalKey({...x,guid:'',doi:''}),guidKey=norm(x.guid||'');
   if(!urlKey)continue;
   if(seenUrl.has(urlKey)||(guidKey&&seenGuid.has(guidKey))||unique.some(y=>titleSimilarity(x.title,y.title)>=0.93)){continue}
   seenUrl.add(urlKey);if(guidKey)seenGuid.add(guidKey);unique.push(x);
  }
  unique.sort((a,b)=>b._score-a._score||Date.parse(b.year||0)-Date.parse(a.year||0));
  return unique;
 }
 function paint(){
  $('rss-checked').textContent=rssStats.checked+'/'+feeds.length;
  $('rss-ok').textContent=succeeded;$('rss-failed').textContent=failed;
  $('rss-relevant').textContent=rssStats.relevant;$('rss-duplicates').textContent=rssStats.duplicates;
 }
 // Bounded worker pool: at most 10 feeds are processed at once.
 // Results are previewed as soon as each feed finishes; the target stops new work,
 // but already-running requests are allowed to settle cleanly.
 let nextFeed=0;
 function renderPreview(items){
  if(run!==searchRun)return;
  let box=$('results').querySelector('.rss-live-preview');
  if(!box){box=document.createElement('section');box.className='rss-live-preview';$('results').prepend(box)}
  box.innerHTML='';
  const heading=document.createElement('h2');heading.className='result-group-title';
  heading.textContent='BERITA RSS — HASIL LANGSUNG ('+items.length+')';box.append(heading);
  for(const x of items){
   const card=document.createElement('article');card.className='card';
   const meta=document.createElement('div');meta.className='meta';meta.textContent=x.source+(x.year?' · '+x.year:'');
   const title=document.createElement('h3');title.textContent=x.title||'Tanpa judul';
   const summary=document.createElement('p');summary.textContent=x.summary||'';
   const link=document.createElement('a');link.href=x.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='BUKA SUMBER ASLI ↗';
   card.append(meta,title,summary,link);box.append(card);
  }
 }
 async function worker(){
  while(run===searchRun&&!stopped){
   const index=nextFeed++;
   if(index>=ordered.length)return;
   const feed=ordered[index];rssStats.active++;paint();
   try{
    const result=await getFeed(feed[1],run);succeeded++;received+=result.items.length;
    feedResults.push({source:feed[0],url:feed[1],status:'BERHASIL',items:result.items.length,gateway:result.gateway||'CACHE'});
    for(const item of result.items){
     const body=String(item.description||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
     const score=matchScore(q,item.title,body,item.category||'');
     if(score){relevant++;candidates.push({kind:'news',source:feed[0],title:item.title,url:item.link,guid:item.guid||'',year:item.pubDate||'',summary:body.slice(0,900),_score:score})}
    }
   }catch(e){
    if(run===searchRun&&!stopped){failed++;errors.push({source:feed[0],url:feed[1],error:e.message});feedResults.push({source:feed[0],url:feed[1],status:'GAGAL',error:e.message})}
   }finally{
    if(run===searchRun){
     rssStats.checked++;rssStats.active=Math.max(0,rssStats.active-1);
     rssStats.received=received;rssStats.failed=failed;rssStats.feedErrors=errors;
     const current=uniqueCandidates();
     rssStats.relevant=current.length;
     rssStats.duplicates=Math.max(0,candidates.length-current.length);
     paint();renderPreview(current.slice(0,limit));
    }
   }
  }
 }
 await Promise.all(Array.from({length:Math.min(12,ordered.length)},()=>worker()));
 if(run===searchRun&&!stopped){
  const current=uniqueCandidates();rssStats.active=0;
  rssStats.relevant=current.length;rssStats.duplicates=Math.max(0,candidates.length-current.length);paint();
 }
 if(run!==searchRun||stopped)return{items:[],received,failed,succeeded,checked:rssStats.checked,errors,feedResults};
 const unique=uniqueCandidates();
 rssStats.relevant=unique.length;
 rssStats.duplicates=Math.max(0,candidates.length-unique.length);paint();
 diagnostic('BERITA RSS: '+rssStats.checked+'/'+feeds.length+' feed diperiksa; '+succeeded+' berhasil; '+failed+' gagal; '+received+' item diterima; '+relevant+' cocok sebelum deduplikasi; '+rssStats.duplicates+' duplikat; '+unique.length+' berita unik relevan. Target berita khusus: '+limit+'. '+'Pemeriksaan seluruh feed selesai; hasil diurutkan dan dibatasi sesuai target.',run);
 return{items:unique.slice(0,limit),received,failed,succeeded,checked:rssStats.checked,duplicates:rssStats.duplicates,relevant:unique.length,errors,feedResults};
}
function selectGlobal(papers,news,limit){return [...news.slice(0,limit),...papers.slice(0,limit)]}

async function job(id,label,fn,q,run){active++;updateCounts();setSource(id,'running','MENCARI');try{return await fn(q,run)}catch(e){if(run===searchRun&&!stopped){setSource(id,'error','GAGAL');diagnostic(label+' gagal: '+e.message,run)}return id==='s-news'?{items:[]} : []}finally{if(run===searchRun){active--;finished++;updateCounts();if($(id))setSource(id,$(id).className==='error'?'error':'done',$(id).className==='error'?'GAGAL':'SELESAI')}}}
$('form').addEventListener('submit',async e=>{e.preventDefault();if(controller)controller.abort();controller=new AbortController();const run=++searchRun;stopped=false;feedResults=[];records=[];finished=0;active=0;$('results').innerHTML='';$('total').textContent='0';$('done').textContent='0/3';$('active').textContent='0';$('hint').textContent='Mengumpulkan dan memeriksa hasil…';$('export').disabled=true;$('go').disabled=true;$('stop').disabled=false;$('status').textContent='Mencari metadata ilmiah dan berita RSS dengan kuota terpisah…';for(const id of ['s-crossref','s-openalex','s-news'])setSource(id,'','MENUNGGU');const q=$('q').value.trim(),limit=Math.max(1,Math.min(50,Number($('limit').value)||20));try{const [cr,oa,nw]=await Promise.all([job('s-crossref','Crossref',(query,currentRun)=>crossref(query,limit,currentRun),q,run),job('s-openalex','OpenAlex',(query,currentRun)=>openalex(query,limit,currentRun),q,run),job('s-news','RSS',(query,currentRun)=>newsRss(query,currentRun,limit),q,run)]);if(run!==searchRun)return;if(stopped){$('status').textContent='Pencarian dihentikan.';return}const papers=[...(Array.isArray(cr)?cr:[]),...(Array.isArray(oa)?oa:[])];const paperSeen=new Set();const uniquePapers=papers.filter(x=>{const k=canonicalKey(x);if(!k||paperSeen.has(k))return false;paperSeen.add(k);return true});const selected=selectGlobal(uniquePapers,nw?.items||[],limit);records=selected;renderResults(run);if(nw?.feedResults){const box=document.createElement('details');box.className='notice';const summary=document.createElement('summary');summary.textContent='LAPORAN RSS PER FEED ('+nw.feedResults.length+'/'+FEEDS.length+' diperiksa)';box.append(summary);for(const f of nw.feedResults){const row=document.createElement('p');row.textContent=(f.status==='BERHASIL'?'✓ ':'✕ ')+f.source+' — '+f.status+(f.items!==undefined?' · '+f.items+' item':' · '+f.error)+' · '+f.url;box.append(row)}$('results').append(box)}diagnostic('SELESAI: target per kategori '+limit+'. Berita RSS: '+(nw?.items?.length||0)+'/'+limit+'; metadata ilmiah gabungan Crossref+OpenAlex: '+uniquePapers.length+'/'+limit+'. Kuota berita tidak diambil oleh artikel ilmiah.',run);$('status').textContent='Pencarian selesai.'}finally{if(run===searchRun){$('go').disabled=false;$('stop').disabled=true;if(!records.length)$('hint').textContent='Tidak ada hasil yang cocok. Coba kata kunci lain.'}}});
$('stop').addEventListener('click',()=>{stopped=true;if(controller)controller.abort();$('stop').disabled=true;$('status').textContent='Menghentikan pencarian…'});
$('export').addEventListener('click',()=>{if(!records.length)return;const rows=records.map(({_key,_score,kind,...r})=>({'Kategori':kind==='news'?'Berita':'Artikel ilmiah','Sumber':r.source,'Judul':r.title,'Penulis':r.authors||'','Jurnal/Media':r.journal||'','Tanggal/Tahun':r.year||'','DOI':r.doi||'','Abstrak/Ringkasan':r.abstract||r.summary||'','URL':r.url||''}));if(window.XLSX){const ws=XLSX.utils.json_to_sheet(rows);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Hasil');XLSX.writeFile(wb,'IndoData_Hasil_Pencarian.xlsx')}else{const cols=Object.keys(rows[0]);const csv=[cols,...rows.map(r=>cols.map(c=>r[c]??''))].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='IndoData_Hasil_Pencarian.csv';a.click();URL.revokeObjectURL(a.href)}});
