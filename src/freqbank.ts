// Kata Frekuensi (r35 + r43): kata bahasa Inggris PALING sering
// dipakai yang belum ada di Bank Kata lama. Audit r34: seluruh
// aplikasi hanya 1.288 kata unik dan bank lama miring ke frasa
// akademik, sementara kata dasar seperti day, way, thing, world,
// life belum diajarkan sama sekali. Kata di sini dipilih dari
// kosakata frekuensi tinggi yang paling berguna untuk hidup, kerja,
// dan ngobrol (A1 dulu, naik bertahap), ditulis original untuk
// aplikasi ini: arti Indonesia, contoh kalimat nyata +
// terjemahannya, dan bentuk verb 2/3 untuk kata kerja.
// r43: gelombang A1 digenapkan 320 kata (through penutupnya) dan
// gelombang kedua 192 kata A2 ditambahkan; seluruh 512 kata kini
// diajarkan berurutan lewat cerita kata satu pintu.
//
// Format baris: inggris|arti|contoh|contoh Indonesia[|verb2|verb3]
// Baris ini digabung ke BANK_WORDS (wordbank.ts) sebagai tema
// "Kata Frekuensi", jadi kata yang sama dipakai checkpoint satu
// pintu, Bank Kata, Latihan, SRS, ulangan, dan evaluasi — bukan
// daftar terpisah yang tidak pernah diajarkan.

export const FREQ_RAW: Record<string, string> = {
  A1: `
day|hari|Every day I learn a little English.|Setiap hari saya belajar sedikit bahasa Inggris.
way|jalan / cara|This is the way to the market.|Ini jalan ke pasar.
thing|benda / hal|One thing at a time.|Satu hal dalam satu waktu.
world|dunia|English is spoken around the world.|Bahasa Inggris dipakai di seluruh dunia.
life|hidup / kehidupan|Life is better with good friends.|Hidup lebih baik dengan teman yang baik.
part|bagian|This is part of my job.|Ini bagian dari pekerjaan saya.
place|tempat|This place is quiet and clean.|Tempat ini tenang dan bersih.
case|kasus / hal|In this case, we must wait.|Dalam hal ini, kita harus menunggu.
government|pemerintah|The government built a new road.|Pemerintah membangun jalan baru.
number|angka / nomor|What is your phone number?|Berapa nomor teleponmu?
group|kelompok|We learn in a small group.|Kami belajar dalam kelompok kecil.
problem|masalah|We can solve this problem together.|Kita bisa menyelesaikan masalah ini bersama.
fact|fakta|It is a fact that practice helps.|Faktanya, latihan itu membantu.
kind|jenis / baik hati|What kind of food do you like?|Makanan jenis apa yang kamu suka?
service|layanan|The service here is fast.|Layanannya di sini cepat.
power|kekuatan / daya|Knowledge is power.|Pengetahuan adalah kekuatan.
line|garis / antrean|Stand in line, please.|Tolong antre di garis ini.
end|akhir / ujung|At the end of the road is my house.|Di ujung jalan ada rumah saya.
member|anggota|She is a member of our group.|Dia anggota kelompok kami.
law|hukum / undang-undang|We must follow the law.|Kita harus mengikuti hukum.
community|masyarakat / komunitas|Our community helps each other.|Masyarakat kami saling membantu.
minute|menit|Wait one minute, please.|Tunggu satu menit, ya.
idea|ide / gagasan|That is a great idea.|Itu ide yang bagus.
information|informasi|I need more information.|Saya butuh informasi lebih banyak.
back|punggung / belakang|My back hurts after work.|Punggung saya sakit setelah kerja.
parent|orang tua|Every parent wants the best for their child.|Setiap orang tua ingin yang terbaik untuk anaknya.
face|wajah|She has a kind face.|Wajahnya ramah.
others|orang lain / yang lain|Help others when you can.|Bantu orang lain bila kamu bisa.
level|tingkat / level|This level is easy for beginners.|Level ini mudah untuk pemula.
health|kesehatan|Health is more important than money.|Kesehatan lebih penting daripada uang.
person|orang (satu)|One person can change a village.|Satu orang bisa mengubah sebuah desa.
art|seni|Art makes life beautiful.|Seni membuat hidup indah.
war|perang|War brings pain to families.|Perang membawa kesedihan bagi keluarga.
history|sejarah|We learn history at school.|Kami belajar sejarah di sekolah.
party|pesta|We had a small party at home.|Kami mengadakan pesta kecil di rumah.
reason|alasan|Give me one reason to stay.|Beri saya satu alasan untuk tinggal.
research|penelitian|Research shows that sleep helps memory.|Penelitian menunjukkan tidur membantu ingatan.
air|udara|The air is fresh in the morning.|Udaranya segar di pagi hari.
force|kekuatan / memaksa|Do not force yourself to run.|Jangan memaksa dirimu berlari.|forced|forced
education|pendidikan|Education opens doors.|Pendidikan membuka pintu kesempatan.
foot|kaki (telapak)|My foot hurts after walking far.|Kaki saya sakit setelah berjalan jauh.
boyfriend|pacar laki-laki|Her boyfriend lives in another city.|Pacarnya tinggal di kota lain.
girl friend|teman perempuan|My girl friend studies with me.|Teman perempuan saya belajar bersama saya.
food|makanan|Good food gives us energy.|Makanan yang baik memberi kita tenaga.
side|sisi / samping|Sit by my side.|Duduklah di samping saya.
airplane|pesawat|The airplane flies over the sea.|Pesawatnya terbang di atas laut.
bird|burung|A bird sings in the tree.|Seekor burung bernyanyi di pohon.
cat|kucing|The cat sleeps under the chair.|Kucingnya tidur di bawah kursi.
dog|anjing|The dog waits at the door.|Anjingnya menunggu di pintu.
tree|pohon|The tree gives us shade.|Pohon itu memberi kita keteduhan.
flower|bunga|This flower smells sweet.|Bunga ini baunya harum.
moon|bulan (di langit)|The moon is bright tonight.|Bulannya terang malam ini.
star|bintang|I can see one star.|Saya bisa melihat satu bintang.
sea|laut|The sea is calm today.|Lautnya tenang hari ini.
river|sungai|Children play near the river.|Anak-anak bermain dekat sungai.
mountain|gunung|The mountain is high and green.|Gunungnya tinggi dan hijau.
town|kota kecil|The town has one big market.|Kota kecil itu punya satu pasar besar.
land|tanah / daratan|Farmers work on the land.|Petani bekerja di tanah.
field|ladang / lapangan|Rice grows in this field.|Padi tumbuh di ladang ini.
paper|kertas|Write your name on the paper.|Tulis namamu di kertas itu.
restaurant|restoran / rumah makan|We eat at a small restaurant.|Kami makan di rumah makan kecil.
mosque|masjid|The mosque is across the street.|Masjidnya di seberang jalan.
church|gereja|The church is old and beautiful.|Gerejanya tua dan indah.
become|menjadi|You can become fluent step by step.|Kamu bisa menjadi lancar selangkah demi selangkah.|became|become
show|menunjukkan|Please show me your book.|Tolong tunjukkan bukumu kepada saya.|showed|shown
hear|mendengar|Can you hear the rain?|Bisakah kamu mendengar hujan?|heard|heard
put|meletakkan / menaruh|Put the bag here.|Taruh tasnya di sini.|put|put
mean|berarti / maksud|What does this word mean?|Apa arti kata ini?|meant|meant
allow|mengizinkan|My parents allow me to study at night.|Orang tua saya mengizinkan saya belajar malam hari.|allowed|allowed
add|menambah|Add a little sugar to the tea.|Tambahkan sedikit gula ke tehnya.|added|added
offer|menawarkan|They offer free classes for beginners.|Mereka menawarkan kelas gratis untuk pemula.|offered|offered
consider|mempertimbangkan|Consider all options before you decide.|Pertimbangkan semua pilihan sebelum memutuskan.|considered|considered
appear|muncul / tampak|Stars appear at night.|Bintang muncul di malam hari.|appeared|appeared
serve|melayani / menyajikan|She serves food to guests.|Dia menyajikan makanan untuk tamu.|served|served
die|mati / meninggal|Plants die without water.|Tanaman mati tanpa air.|died|died
build|membangun|We build a house together.|Kami membangun rumah bersama.|built|built
fall|jatuh|Leaves fall in the dry season.|Daun jatuh di musim kemarau.|fell|fallen
cut|memotong|Cut the paper with scissors.|Potong kertasnya dengan gunting.|cut|cut
reach|mencapai / tiba|We reach the village before dark.|Kami tiba di desa sebelum gelap.|reached|reached
kill|membunuh|Do not kill the small animals.|Jangan membunuh hewan kecil itu.|killed|killed
remain|tetap / tinggal|Please remain seated.|Tolong tetap duduk.|remained|remained
suggest|menyarankan|I suggest we start now.|Saya sarankan kita mulai sekarang.|suggested|suggested
pass|melewati / lulus|Pass the salt, please.|Tolong operkan garamnya.|passed|passed
require|membutuhkan / mensyaratkan|This job requires patience.|Pekerjaan ini membutuhkan kesabaran.|required|required
pull|menarik|Pull the door to open it.|Tarik pintunya untuk membukanya.|pulled|pulled
return|kembali / mengembalikan|Return the book tomorrow.|Kembalikan bukunya besok.|returned|returned
develop|mengembangkan|Reading helps develop your mind.|Membaca membantu mengembangkan pikiranmu.|developed|developed
carry|membawa|Carry this bag for me, please.|Tolong bawakan tas ini untuk saya.|carried|carried
receive|menerima|Did you receive my message?|Apakah kamu menerima pesan saya?|received|received
hit|memukul / menabrak|Do not hit your brother.|Jangan memukul saudaramu.|hit|hit
produce|menghasilkan / memproduksi|Farms produce rice and vegetables.|Ladang menghasilkan padi dan sayuran.|produced|produced
base|dasar / mendasarkan|Base your answer on facts.|Dasarkan jawabanmu pada fakta.|based|based
pick|memilih / memetik|Pick one card.|Pilih satu kartu.|picked|picked
lead|memimpin / mengarah|This road leads to the river.|Jalan ini mengarah ke sungai.|led|led
follow|mengikuti|Follow me, please.|Ikuti saya, ya.|followed|followed
create|menciptakan / membuat|Artists create beautiful pictures.|Seniman menciptakan gambar yang indah.|created|created
allow me|izinkan saya|Allow me to help you.|Izinkan saya membantumu.
read aloud|membaca keras-keras|Read aloud for five minutes.|Bacalah keras-keras selama lima menit.
write down|menuliskan / mencatat|Write down the new words.|Tuliskan kata-kata barunya.|wrote down|written down
stand up|berdiri|Stand up and stretch.|Berdirilah dan regangkan badan.|stood up|stood up
get up|bangun dari tempat tidur|Get up early tomorrow.|Bangunlah pagi besok.|got up|gotten up
go to bed|pergi tidur|Children go to bed at nine.|Anak-anak pergi tidur jam sembilan.|went to bed|gone to bed
come back|kembali datang|Come back tomorrow morning.|Kembalilah besok pagi.|came back|come back
go out|pergi keluar|We go out on Sunday.|Kami pergi keluar hari Minggu.|went out|gone out
come in|masuk|Please come in.|Silakan masuk.|came in|come in
look at|melihat ke|Look at the board, please.|Lihat ke papan, ya.|looked at|looked at
listen to|mendengarkan|Listen to the teacher carefully.|Dengarkan guru baik-baik.|listened to|listened to
talk to|berbicara dengan|Talk to your friend every day.|Bicaralah dengan temanmu setiap hari.|talked to|talked to
ask for|meminta|Ask for help when you need it.|Mintalah bantuan saat kamu membutuhkannya.|asked for|asked for
wait for|menunggu|Wait for me at the gate.|Tunggu saya di gerbang.|waited for|waited for
think about|memikirkan|Think about your future.|Pikirkan masa depanmu.|thought about|thought about
big|besar|This is a big house.|Ini rumah yang besar.
small|kecil|My room is small.|Kamar saya kecil.
new|baru|I have a new book.|Saya punya buku baru.
old|tua / lama|My grandfather is old.|Kakek saya sudah tua.
warm|hangat|The soup is warm.|Supnya hangat.
cool|sejuk / keren|The evening air is cool.|Udara sore sejuk.
easy|mudah|This lesson is easy.|Pelajaran ini mudah.
difficult|sulit|English is not difficult with practice.|Bahasa Inggris tidak sulit dengan latihan.
hard|keras / sulit|This stone is hard.|Batu ini keras.
soft|lembut / empuk|The pillow is soft.|Bantalnya empuk.
fast|cepat|The bus is fast.|Busnya cepat.
slow|lambat / pelan|Speak slow, please.|Bicaralah pelan, ya.
high|tinggi|The mountain is high.|Gunungnya tinggi.
low|rendah|The price is low today.|Harganya rendah hari ini.
long|panjang / lama|This road is long.|Jalan ini panjang.
short|pendek / singkat|Her hair is short.|Rambutnya pendek.
beautiful|indah / cantik|The garden is beautiful.|Kebunnya indah.
dirty|kotor|My shoes are dirty.|Sepatu saya kotor.
weak|lemah|I feel weak today.|Saya merasa lemah hari ini.
ready|siap|Are you ready to start?|Apakah kamu siap mulai?
sure|yakin / tentu|Are you sure about that?|Apakah kamu yakin soal itu?
true|benar / nyata|That story is true.|Cerita itu nyata.
wrong|salah|That answer is wrong.|Jawaban itu salah.
different|berbeda|We are different but friendly.|Kita berbeda tapi ramah.
same|sama|We have the same book.|Kita punya buku yang sama.
other|lain / yang lain|The other road is shorter.|Jalan yang lain lebih pendek.
another|satu lagi / yang lain|Can I have another cup?|Boleh saya minta secangkir lagi?
last|terakhir / lalu|Last night I studied English.|Tadi malam saya belajar bahasa Inggris.
next|berikutnya / selanjutnya|The next lesson is tomorrow.|Pelajaran berikutnya besok.
still|masih|She is still sleeping.|Dia masih tidur.
too|juga / terlalu|Me too, I like tea.|Saya juga suka teh.
also|juga|She also speaks English.|Dia juga berbicara bahasa Inggris.
only|hanya|I have only one book.|Saya hanya punya satu buku.
really|sungguh / benar-benar|I really like this song.|Saya sungguh suka lagu ini.
maybe|mungkin|Maybe it will rain tonight.|Mungkin malam ini hujan.
probably|kemungkinan besar|He will probably come tomorrow.|Dia kemungkinan besar datang besok.
alone|sendiri / sendirian|Do not walk alone at night.|Jangan berjalan sendirian malam hari.
here|di sini|Come here, please.|Kemarilah, ya.
there|di sana|The shop is over there.|Tokonya di sana.
why|mengapa|Why do you learn English?|Mengapa kamu belajar bahasa Inggris?
how|bagaimana|How are you today?|Bagaimana kabarmu hari ini?
what|apa|What is this?|Benda apa ini?
eleven|sebelas|I have eleven books.|Saya punya sebelas buku.
twelve|dua belas|There are twelve months in a year.|Ada dua belas bulan dalam setahun.
thirteen|tiga belas|She is thirteen years old.|Umurnya tiga belas tahun.
fourteen|empat belas|We need fourteen chairs.|Kami butuh empat belas kursi.
fifteen|lima belas|The class has fifteen students.|Kelasnya punya lima belas murid.
sixteen|enam belas|He is sixteen years old.|Umurnya enam belas tahun.
seventeen|tujuh belas|Seventeen students passed the test.|Tujuh belas murid lulus tes.
eighteen|delapan belas|You must be eighteen to vote.|Kamu harus berumur delapan belas untuk memilih.
nineteen|sembilan belas|Nineteen people came to the meeting.|Sembilan belas orang datang ke pertemuan.
twenty|dua puluh|Twenty minutes is enough.|Dua puluh menit cukup.
thirty|tiga puluh|We study thirty minutes a day.|Kami belajar tiga puluh menit sehari.
forty|empat puluh|My father is forty years old.|Ayah saya berumur empat puluh tahun.
fifty|lima puluh|Fifty students learn here.|Lima puluh murid belajar di sini.
sixty|enam puluh|Sixty seconds make one minute.|Enam puluh detik menjadi satu menit.
seventy|tujuh puluh|Seventy people live in this street.|Tujuh puluh orang tinggal di jalan ini.
eighty|delapan puluh|Eighty percent passed.|Delapan puluh persen lulus.
ninety|sembilan puluh|Grandmother is ninety years old.|Nenek berumur sembilan puluh tahun.
hundred|ratus|One hundred students joined.|Seratus murid ikut.
thousand|ribu|One thousand words is a good start.|Seribu kata adalah awal yang baik.
million|juta|Millions of people speak English.|Jutaan orang berbicara bahasa Inggris.
brown|cokelat (warna)|Her bag is brown.|Tasnya cokelat.
pink|merah muda|The flower is pink.|Bunganya merah muda.
purple|ungu|She wears a purple dress.|Dia memakai gaun ungu.
orange|oranye / jeruk|I eat an orange every morning.|Saya makan jeruk setiap pagi.
grey|abu-abu|The sky is grey today.|Langitnya abu-abu hari ini.
ear|telinga|My ear hurts.|Telinga saya sakit.
nose|hidung|The baby has a small nose.|Bayinya punya hidung kecil.
mouth|mulut|Open your mouth, please.|Buka mulutmu, ya.
tooth|gigi|My tooth hurts.|Gigi saya sakit.
hair|rambut|Her hair is long and black.|Rambutnya panjang dan hitam.
neck|leher|My neck is stiff.|Leher saya kaku.
shoulder|bahu|Put the bag on your shoulder.|Taruh tasnya di bahumu.
arm|lengan|His arm is strong.|Lengannya kuat.
leg|kaki (tungkai)|My leg hurts after running.|Kaki saya sakit setelah berlari.
knee|lutut|He fell on his knee.|Dia jatuh bertumpu pada lututnya.
finger|jari|Count with your finger.|Hitunglah dengan jarimu.
heart|jantung / hati|Exercise keeps your heart healthy.|Olahraga menjaga jantungmu sehat.
bone|tulang|The dog buried a bone.|Anjing itu mengubur tulang.
skin|kulit|Drink water for healthy skin.|Minum air untuk kulit sehat.
children|anak-anak|Children learn by playing.|Anak-anak belajar sambil bermain.
meat|daging|We eat meat on Sunday.|Kami makan daging hari Minggu.
noodle|mi|I like spicy noodle soup.|Saya suka mi kuah pedas.
chili|cabai|This chili is very hot.|Cabai ini sangat pedas.
onion|bawang merah / bawang bombai|Cut the onion into small pieces.|Potong bawangnya kecil-kecil.
garlic|bawang putih|Add garlic to the soup.|Tambahkan bawang putih ke supnya.
tomato|tomat|The tomato is red and fresh.|Tomatnya merah dan segar.
potato|kentang|We boil the potato for dinner.|Kami merebus kentang untuk makan malam.
carrot|wortel|Carrot is good for your eyes.|Wortel baik untuk matamu.
cucumber|mentimun|Cucumber is fresh and cool.|Mentimun segar dan sejuk.
corn|jagung|Farmers plant corn in the field.|Petani menanam jagung di ladang.
peanut|kacang tanah|Peanut sauce is delicious.|Saus kacang tanah enak.
coconut|kelapa|We drink coconut water at the beach.|Kami minum air kelapa di pantai.
mango|mangga|This mango is sweet.|Mangga ini manis.
lemon|lemon|Lemon tea is fresh.|Teh lemon segar.
watermelon|semangka|Watermelon is sweet and juicy.|Semangka manis dan berair.
pineapple|nanas|Pineapple grows in warm places.|Nanas tumbuh di tempat hangat.
papaya|pepaya|Papaya helps digestion.|Pepaya membantu pencernaan.
trousers|celana panjang|These trousers are too long.|Celana panjang ini terlalu panjang.
dress|gaun / pakaian|She wears a blue dress.|Dia memakai gaun biru.
skirt|rok|The skirt is new.|Roknya baru.
jacket|jaket|Wear a jacket tonight.|Pakai jaket malam ini.
hat|topi|The hat protects me from the sun.|Topi melindungiku dari matahari.
socks|kaus kaki|My socks are wet.|Kaus kaki saya basah.
glasses|kacamata|I wear glasses to read.|Saya memakai kacamata untuk membaca.
umbrella|payung|Bring an umbrella, it may rain.|Bawa payung, mungkin hujan.
towel|handuk|The towel is dry now.|Handuknya kering sekarang.
soap|sabun|Wash your hands with soap.|Cuci tanganmu dengan sabun.
toothbrush|sikat gigi|Use a soft toothbrush.|Pakai sikat gigi yang lembut.
mirror|cermin|Look in the mirror.|Lihatlah ke cermin.
scissors|gunting|Cut it with scissors.|Potong dengan gunting.
knife|pisau|The knife is sharp.|Pisaunya tajam.
spoon|sendok|Use a spoon for soup.|Pakai sendok untuk sup.
fork|garpu|He eats with a fork.|Dia makan dengan garpu.
plate|piring|Put rice on the plate.|Taruh nasi di piring.
bowl|mangkuk|The bowl is full of soup.|Mangkuknya penuh sup.
cup|cangkir|A cup of tea, please.|Secangkir teh, ya.
glass|gelas / kaca|A glass of water, please.|Segelas air, ya.
bottle|botol|Bring a bottle of water.|Bawa sebotol air.
box|kotak|The box is heavy.|Kotaknya berat.
rope|tali|Tie it with a rope.|Ikat dengan tali.
wood|kayu|The table is made of wood.|Mejanya terbuat dari kayu.
stone|batu|The stone is heavy.|Batunya berat.
iron|besi / setrika|Iron is strong.|Besi itu kuat.
plastic|plastik|Avoid plastic bags.|Hindari kantong plastik.
cloth|kain|This cloth is soft.|Kain ini lembut.
gold|emas|Gold is expensive.|Emas itu mahal.
silver|perak|The ring is silver.|Cincinnya perak.
cow|sapi|The cow eats grass.|Sapinya makan rumput.
goat|kambing|The goat climbs the hill.|Kambingnya mendaki bukit.
duck|bebek|The duck swims in the pond.|Bebeknya berenang di kolam.
pig|babi|The pig is fat.|Babinya gemuk.
horse|kuda|The horse runs fast.|Kudanya berlari cepat.
buffalo|kerbau|The buffalo helps in the rice field.|Kerbau membantu di sawah.
mouse|tikus|The mouse hides under the table.|Tikusnya bersembunyi di bawah meja.
ant|semut|An ant carries a crumb.|Seekor semut membawa remah.
mosquito|nyamuk|A mosquito bit my arm.|Nyamuk menggigit lengan saya.
butterfly|kupu-kupu|The butterfly is beautiful.|Kupu-kupunya indah.
snake|ular|The snake is in the grass.|Ularnya di rumput.
frog|katak|The frog jumps into the water.|Kataknya melompat ke air.
monkey|monyet|The monkey climbs the tree.|Monyetnya memanjat pohon.
elephant|gajah|The elephant is big and gentle.|Gajahnya besar dan lembut.
tiger|harimau|The tiger lives in the forest.|Harimaunya hidup di hutan.
lion|singa|The lion is strong.|Singanya kuat.
bear|beruang|The bear sleeps in winter.|Beruangnya tidur di musim dingin.
rabbit|kelinci|The rabbit eats carrots.|Kelincinya makan wortel.
turtle|kura-kura|The turtle walks slowly.|Kura-kuranya berjalan pelan.
wind|angin|The wind is strong today.|Anginnya kencang hari ini.
cloud|awan|A cloud covers the sun.|Awan menutupi matahari.
sky|langit|The sky is blue.|Langitnya biru.
earth|bumi / tanah|We must protect the earth.|Kita harus melindungi bumi.
fire|api|Do not play with fire.|Jangan bermain api.
smoke|asap|Smoke rises from the kitchen.|Asap naik dari dapur.
ice|es|Ice melts in the sun.|Es mencair di matahari.
snow|salju|Snow is white and cold.|Salju putih dan dingin.
thunder|guntur|Thunder is loud tonight.|Gunturnya keras malam ini.
lightning|petir / kilat|Lightning flashes in the sky.|Petir menyambar di langit.
rainbow|pelangi|A rainbow appears after rain.|Pelangi muncul setelah hujan.
forest|hutan|The forest is full of trees.|Hutannya penuh pohon.
beach|pantai|We play at the beach.|Kami bermain di pantai.
island|pulau|Bali is a beautiful island.|Bali adalah pulau yang indah.
lake|danau|The lake is calm and clear.|Danaunya tenang dan jernih.
ocean|samudra / lautan luas|The ocean is very deep.|Samudranya sangat dalam.
valley|lembah|The village is in a green valley.|Desanya di lembah hijau.
cave|gua|Bats live in the cave.|Kelelawar hidup di gua.
sand|pasir|Children play in the sand.|Anak-anak bermain di pasir.
mud|lumpur|My shoes are full of mud.|Sepatu saya penuh lumpur.
grass|rumput|The grass is wet.|Rumputnya basah.
leaf|daun|A leaf falls from the tree.|Sehelai daun jatuh dari pohon.
root|akar|The root drinks water.|Akarnya menyerap air.
seed|benih / biji|Plant the seed in good soil.|Tanam benihnya di tanah yang baik.
soil|tanah (untuk tanam)|Good soil helps plants grow.|Tanah yang baik membantu tanaman tumbuh.
clock|jam dinding|The clock shows seven.|Jam dinding menunjukkan jam tujuh.
calendar|kalender|Mark the date on the calendar.|Tandai tanggalnya di kalender.
weekend|akhir pekan|We rest on the weekend.|Kami istirahat di akhir pekan.
age|umur / usia|What is your age?|Berapa umurmu?
some|beberapa / sebagian|Some students study at night.|Beberapa murid belajar malam hari.
any|apa pun / ada|Do you have any questions?|Apakah ada pertanyaan?
every|setiap|Every student can learn.|Setiap murid bisa belajar.
each|masing-masing / tiap|Each day is a new chance.|Tiap hari adalah kesempatan baru.
both|kedua-duanya|Both books are useful.|Kedua buku itu berguna.
few|sedikit (bisa dihitung)|A few people came early.|Beberapa orang datang lebih awal.
many|banyak (bisa dihitung)|Many people want to learn English.|Banyak orang ingin belajar bahasa Inggris.
much|banyak (tidak dihitung)|How much water do you drink?|Berapa banyak air yang kamu minum?
more|lebih banyak / lagi|I need more practice.|Saya butuh latihan lagi.
most|paling / kebanyakan|Most students like games.|Kebanyakan murid suka permainan.
less|lebih sedikit|Eat less sugar.|Makanlah lebih sedikit gula.
least|paling sedikit|At least try once.|Setidaknya coba sekali.
own|sendiri / milik sendiri|Write your own sentence.|Tulis kalimatmu sendiri.
in|di dalam / di|The book is in the bag.|Bukunya di dalam tas.
on|di atas / pada|The cup is on the table.|Cangkirnya di atas meja.
at|di / pada (titik)|Meet me at the gate.|Temui saya di gerbang.
to|ke / untuk|Go to school now.|Pergi ke sekolah sekarang.
with|dengan|Study with a friend.|Belajarlah dengan teman.
without|tanpa|Do not go without an umbrella.|Jangan pergi tanpa payung.
of|dari / milik|A cup of tea, please.|Secangkir teh, ya.
about|tentang / kira-kira|Tell me about your village.|Ceritakan tentang desamu.
under|di bawah|The cat is under the chair.|Kucingnya di bawah kursi.
over|di atas / lebih dari|The bridge is over the river.|Jembatannya di atas sungai.
between|di antara|Sit between Ana and Budi.|Duduklah di antara Ana dan Budi.
behind|di belakang|The garden is behind the house.|Kebunnya di belakang rumah.
inside|di dalam|Come inside, it is raining.|Masuklah, sedang hujan.
outside|di luar|Children play outside.|Anak-anak bermain di luar.
until|sampai (waktu)|Wait until tomorrow.|Tunggu sampai besok.
and|dan|Rice and vegetables are healthy.|Nasi dan sayuran sehat.
or|atau|Tea or coffee?|Teh atau kopi?
as|sebagai / seperti|Work as a teacher.|Bekerjalah sebagai guru.
through|melalui / lewat|Walk through the park to school.|Berjalanlah melalui taman ke sekolah.
`,
  // Gelombang frekuensi kedua (r43): 192 kata A2 paling berguna
  // berikutnya yang belum ada sama sekali di aplikasi (kata kerja
  // harian, sifat, makanan, benda, keterangan). Urutannya berkelompok
  // makna supaya tiap 8 kata bisa hidup dalam satu cerita pendek.
  A2: `
wake|bangun (dari tidur)|I wake at five every day.|Saya bangun jam lima setiap hari.|woke|woken
brush|menyikat|Brush your teeth before bed.|Sikat gigimu sebelum tidur.|brushed|brushed
wash|mencuci|Wash your hands with soap.|Cuci tanganmu dengan sabun.|washed|washed
tidy|merapikan|Tidy your room every morning.|Rapikan kamarmu setiap pagi.|tidied|tidied
sweep|menyapu|Sweep the floor after lunch.|Sapulah lantai setelah makan siang.|swept|swept
mop|mengepel|Mop the kitchen floor today.|Pel lantai dapur hari ini.|mopped|mopped
fold|melipat|Fold your clothes neatly.|Lipat pakaianmu dengan rapi.|folded|folded
hang|menggantung|Hang the towel near the window.|Gantung handuknya dekat jendela.|hung|hung
lock|mengunci|Lock the door before you sleep.|Kunci pintunya sebelum kamu tidur.|locked|locked
unlock|membuka kunci|Unlock the gate for your mother.|Buka kunci gerbang untuk ibumu.|unlocked|unlocked
knock|mengetuk|Knock on the door, please.|Ketuk pintunya, ya.|knocked|knocked
enter|masuk ke|Enter the classroom quietly.|Masuklah ke kelas dengan tenang.|entered|entered
exit|keluar dari|Exit the bus at the market.|Keluarlah dari bus di pasar.|exited|exited
cross|menyeberang|Cross the road carefully.|Seberangi jalan dengan hati-hati.|crossed|crossed
stand|berdiri|Stand near the teacher.|Berdirilah dekat guru.|stood|stood
sit|duduk|Sit on this chair, please.|Duduklah di kursi ini, ya.|sat|sat
lie|berbaring|Lie down and rest a little.|Berbaringlah dan istirahat sebentar.|lay|lain
open|membuka|Open the window for fresh air.|Buka jendelanya untuk udara segar.|opened|opened
close|menutup|Close the book after reading.|Tutup bukunya setelah membaca.|closed|closed
push|mendorong|Push the door slowly.|Dorong pintunya pelan-pelan.|pushed|pushed
bring|membawa (ke sini)|Bring your book tomorrow.|Bawa bukumu besok.|brought|brought
take|mengambil / membawa|Take one apple from the basket.|Ambil satu apel dari keranjang.|took|taken
give|memberi|Give the key to your sister.|Berikan kuncinya ke kakakmu.|gave|given
break|memecahkan / rusak|Do not break the glass.|Jangan memecahkan gelasnya.|broke|broken
fix|memperbaiki|Fix the bicycle this afternoon.|Perbaiki sepedanya sore ini.|fixed|fixed
tie|mengikat|Tie your shoes before running.|Ikat sepatumu sebelum berlari.|tied|tied
untie|melepas ikatan|Untie the rope slowly.|Lepas ikatan talinya pelan-pelan.|untied|untied
tell|memberi tahu / bercerita|Tell me a short story.|Ceritakan kisah pendek kepadaku.|told|told
say|mengatakan|Say it again, please.|Katakan sekali lagi, ya.|said|said
know|tahu / mengenal|I know the answer now.|Saya tahu jawabannya sekarang.|knew|known
teach|mengajar|Teach me one new word.|Ajari saya satu kata baru.|taught|taught
welcome|menyambut|Welcome to our village.|Selamat datang di desa kami.|welcomed|welcomed
ask|bertanya / meminta|Ask the teacher for help.|Mintalah bantuan ke guru.|asked|asked
shout|berteriak|Do not shout in the library.|Jangan berteriak di perpustakaan.|shouted|shouted
whisper|berbisik|Whisper the answer to me.|Bisikkan jawabannya kepadaku.|whispered|whispered
laugh|tertawa|Children laugh at the funny story.|Anak-anak tertawa mendengar cerita lucu itu.|laughed|laughed
cry|menangis|Babies cry when hungry.|Bayi menangis saat lapar.|cried|cried
worry|khawatir|Do not worry about the test.|Jangan khawatir soal tesnya.|worried|worried
enjoy|menikmati|Enjoy your breakfast slowly.|Nikmati sarapanmu pelan-pelan.|enjoyed|enjoyed
prefer|lebih suka|I prefer tea to coffee.|Saya lebih suka teh daripada kopi.|preferred|preferred
wish|berharap / menginginkan|I wish you good health.|Saya berharap kamu sehat selalu.|wished|wished
dream|bermimpi|I dream of speaking English well.|Saya bermimpi bisa bicara bahasa Inggris dengan baik.|dreamed|dreamed
believe|percaya|Believe in yourself and practise.|Percayalah pada dirimu dan berlatihlah.|believed|believed
forget|lupa|Do not forget your homework.|Jangan lupa pekerjaan rumahmu.|forgot|forgotten
describe|menggambarkan / mendeskripsikan|Describe your house in English.|Gambarkan rumahmu dalam bahasa Inggris.|described|described
repeat|mengulang|Repeat the sentence after me.|Ulangi kalimatnya setelah saya.|repeated|repeated
translate|menerjemahkan|Translate this word into Indonesian.|Terjemahkan kata ini ke bahasa Indonesia.|translated|translated
pronounce|mengucapkan (bunyi kata)|Pronounce the word slowly.|Ucapkan kata itu pelan-pelan.|pronounced|pronounced
fail|gagal|You fail only when you stop trying.|Kamu gagal hanya saat berhenti mencoba.|failed|failed
win|menang|Our team can win the game.|Tim kami bisa memenangkan pertandingan.|won|won
lose|kalah / kehilangan|Do not lose your key.|Jangan kehilangan kuncimu.|lost|lost
choose|memilih|Choose one book to read.|Pilih satu buku untuk dibaca.|chose|chosen
refuse|menolak|Refuse the gift politely.|Tolak hadiahnya dengan sopan.|refused|refused
ride|mengendarai / naik|Ride a bicycle to school.|Naiklah sepeda ke sekolah.|rode|ridden
fly|terbang|Birds fly over the rice field.|Burung terbang di atas sawah.|flew|flown
sail|berlayar|Boats sail on the calm sea.|Perahu berlayar di laut yang tenang.|sailed|sailed
climb|memanjat / mendaki|Climb the hill slowly.|Daki bukitnya pelan-pelan.|climbed|climbed
jump|melompat|Jump over the small stone.|Lompatilah batu kecil itu.|jumped|jumped
dive|menyelam|Do not dive in shallow water.|Jangan menyelam di air dangkal.|dived|dived
paint|melukis / mengecat|Paint the wall white.|Cat dindingnya putih.|painted|painted
talk|berbicara / mengobrol|Talk with your friend every day.|Mengobrollah dengan temanmu setiap hari.|talked|talked
chat|mengobrol santai|Chat with me after class.|Mengobrol santai denganku setelah kelas.|chatted|chatted
discuss|mendiskusikan|Discuss the plan together.|Diskusikan rencananya bersama.|discussed|discussed
complain|mengeluh|Do not complain about small things.|Jangan mengeluh soal hal kecil.|complained|complained
apologize|meminta maaf|Apologize when you are wrong.|Mintalah maaf saat kamu salah.|apologized|apologized
thank|berterima kasih|Thank your teacher today.|Berterima kasihlah ke gurumu hari ini.|thanked|thanked
greet|menyapa|Greet your neighbours warmly.|Sapa tetanggamu dengan hangat.|greeted|greeted
introduce|memperkenalkan|Introduce yourself to the class.|Perkenalkan dirimu ke kelas.|introduced|introduced
spring|musim semi|Flowers open in spring.|Bunga mekar di musim semi.
summer|musim panas|Summer days are long and bright.|Hari musim panas panjang dan terang.
autumn|musim gugur|Leaves fall in autumn.|Daun berguguran di musim gugur.
winter|musim dingin|Winter nights are cold.|Malam musim dingin itu dingin.
vacation|liburan|We visit grandmother on vacation.|Kami mengunjungi nenek saat liburan.
trip|perjalanan|The trip to the beach was fun.|Perjalanan ke pantai itu menyenangkan.
tour|wisata / tur|The village tour starts at nine.|Wisata desanya mulai jam sembilan.
picnic|piknik|We have a picnic under the tree.|Kami piknik di bawah pohon.
camp|berkemah / perkemahan|We camp near the river.|Kami berkemah dekat sungai.|camped|camped
museum|museum|The museum shows old photos.|Museum itu memamerkan foto lama.
park|taman|Children play in the park.|Anak-anak bermain di taman.
farm|ladang / peternakan|The farm grows rice and corn.|Ladang itu menanam padi dan jagung.
balcony|balkon|Drink tea on the balcony.|Minumlah teh di balkon.
camera|kamera|The camera takes clear photos.|Kamera itu mengambil foto yang jernih.
sale|obral / penjualan|The sale starts on Monday.|Obralnya mulai hari Senin.
store|toko|The store sells rice and soap.|Toko itu menjual beras dan sabun.
bakery|toko roti|The bakery opens at dawn.|Toko roti itu buka saat fajar.
pharmacy|apotek|Buy medicine at the pharmacy.|Belilah obat di apotek.
guest|tamu|The guest drinks warm tea.|Tamunya minum teh hangat.
visitor|pengunjung|Every visitor signs the book.|Setiap pengunjung menandatangani buku itu.
stranger|orang asing|Do not follow a stranger.|Jangan mengikuti orang asing.
twins|anak kembar|The twins wear the same shirt.|Anak kembar itu memakai baju yang sama.
tall|tinggi (orang/bangunan)|The tall tree gives shade.|Pohon tinggi itu memberi keteduhan.
loud|keras (suara)|The loud music hurts my ears.|Musik yang keras itu menyakiti telingaku.
bright|terang / cerah|The bright morning wakes us.|Pagi yang cerah membangunkan kami.
dark|gelap|The dark road needs a lamp.|Jalan yang gelap butuh lampu.
ugly|jelek / buruk rupa|The ugly wall needs paint.|Dinding yang jelek itu butuh cat.
careful|hati-hati / cermat|Be careful on the wet floor.|Hati-hati di lantai yang basah.
quick|cepat / segera|Give a quick answer, please.|Berikan jawaban cepat, ya.
full|penuh|The full basket is heavy.|Keranjang yang penuh itu berat.
empty|kosong|The empty bottle is light.|Botol kosong itu ringan.
heavy|berat|The heavy box needs two people.|Kotak berat itu butuh dua orang.
light|ringan / cahaya|The light bag is easy to carry.|Tas ringan itu mudah dibawa.
false|salah / palsu|That story is false.|Cerita itu palsu.
polite|sopan|A polite word opens doors.|Kata yang sopan membuka pintu.
friendly|ramah|The friendly seller smiles.|Penjual yang ramah itu tersenyum.
funny|lucu|The funny film makes us laugh.|Film lucu itu membuat kami tertawa.
serious|serius|This is a serious question.|Ini pertanyaan yang serius.
interested|tertarik|I am interested in English.|Saya tertarik pada bahasa Inggris.
sleepy|mengantuk|I feel sleepy after lunch.|Saya merasa mengantuk setelah makan siang.
awake|terjaga / bangun|The baby is awake now.|Bayinya terjaga sekarang.
alive|hidup|The old tree is still alive.|Pohon tua itu masih hidup.
dead|mati|The dead leaf falls down.|Daun mati itu jatuh ke bawah.
safe|aman|This road is safe at night.|Jalan ini aman di malam hari.
dangerous|berbahaya|The dangerous river is deep.|Sungai yang berbahaya itu dalam.
bake|memanggang|Bake the cake for thirty minutes.|Panggang kuenya selama tiga puluh menit.|baked|baked
fry|menggoreng|Fry the egg in a little oil.|Goreng telurnya dengan sedikit minyak.|fried|fried
smell|mencium bau / bau|Smell the fresh bread.|Cium bau roti segarnya.|smelled|smelled
touch|menyentuh|Touch the soft cloth.|Sentuh kain yang lembut itu.|touched|touched
see|melihat|I see a bird in the tree.|Saya melihat burung di pohon.|saw|seen
look|melihat / tampak|Look at the board, please.|Lihat ke papan, ya.|looked|looked
grape|anggur|The grape is sweet and purple.|Anggurnya manis dan ungu.
melon|melon|The melon is fresh and sweet.|Melonnya segar dan manis.
cabbage|kubis / kol|Cabbage grows in cool places.|Kubis tumbuh di tempat sejuk.
spinach|bayam|Spinach is good for your blood.|Bayam baik untuk darahmu.
bean|kacang (buncis/kacang-kacangan)|The bean plant climbs the fence.|Tanaman kacang itu memanjat pagar.
pea|kacang polong|A pea is small and green.|Kacang polong itu kecil dan hijau.
mushroom|jamur|The mushroom grows after rain.|Jamur tumbuh setelah hujan.
cheese|keju|Cheese on warm bread tastes good.|Keju di roti hangat rasanya enak.
butter|mentega|Butter melts on hot rice.|Mentega meleleh di nasi panas.
salad|salad / lalapan|Fresh salad needs clean vegetables.|Salad segar butuh sayuran bersih.
biscuit|biskuit|One biscuit with tea, please.|Satu biskuit dengan teh, ya.
candy|permen|Too much candy hurts teeth.|Terlalu banyak permen merusak gigi.
chocolate|cokelat (makanan)|Chocolate makes children smile.|Cokelat membuat anak-anak tersenyum.
juice|jus|Orange juice is fresh.|Jus jeruk itu segar.
pepper|lada / merica|Add pepper to the soup.|Tambahkan lada ke supnya.
oil|minyak|Oil makes the pan hot and ready.|Minyak membuat wajan panas dan siap.
sauce|saus|The sauce is spicy and sweet.|Sausnya pedas dan manis.
beef|daging sapi|Beef soup is warm and rich.|Sup daging sapi itu hangat dan gurih.
pork|daging babi|Pork is sold at that store.|Daging babi dijual di toko itu.
shrimp|udang|Shrimp cooks quickly in hot oil.|Udang cepat matang di minyak panas.
crab|kepiting|The crab walks sideways.|Kepiting berjalan menyamping.
sheep|domba|The sheep eats grass on the hill.|Domba itu makan rumput di bukit.
deer|rusa|The deer runs into the forest.|Rusa itu berlari ke hutan.
fox|rubah|A fox hides behind the tree.|Seekor rubah bersembunyi di belakang pohon.
wolf|serigala|The wolf howls at the moon.|Serigala melolong ke bulan.
tongue|lidah|The tongue tastes sweet and salty.|Lidah mengecap manis dan asin.
coat|mantel|Wear a coat in cold weather.|Pakai mantel di cuaca dingin.
gloves|sarung tangan|Gloves keep hands warm.|Sarung tangan menjaga tangan tetap hangat.
scarf|syal|The scarf is soft and red.|Syalnya lembut dan merah.
belt|ikat pinggang|The belt is too long.|Ikat pinggangnya terlalu panjang.
pocket|saku|Keep the key in your pocket.|Simpan kuncinya di sakumu.
button|kancing / tombol|Press the button once.|Tekan tombolnya sekali.
zipper|ritsleting|The zipper on my bag is broken.|Ritsleting tas saya rusak.
toothpaste|pasta gigi|Put toothpaste on the brush.|Taruh pasta gigi di sikatnya.
shampoo|sampo|Shampoo makes hair clean.|Sampo membuat rambut bersih.
comb|sisir|Use a comb after washing hair.|Pakai sisir setelah keramas.
storm|badai|The storm brings heavy rain.|Badai membawa hujan deras.
animal|hewan|Every animal needs water.|Setiap hewan butuh air.
plant|tanaman|The plant grows toward the sun.|Tanaman itu tumbuh ke arah matahari.
lesson|pelajaran|The lesson starts with a story.|Pelajaran dimulai dengan cerita.
sentence|kalimat|Write one sentence every day.|Tulis satu kalimat setiap hari.
email|surel / email|Send the email tonight.|Kirim emailnya malam ini.
address|alamat|Write your address clearly.|Tulis alamatmu dengan jelas.
rarely|jarang|We rarely eat out.|Kami jarang makan di luar.
later|nanti / kemudian|See you later today.|Sampai jumpa nanti hari ini.
everywhere|di mana-mana|Books are everywhere in her room.|Buku ada di mana-mana di kamarnya.
somewhere|di suatu tempat|The key is somewhere here.|Kuncinya di suatu tempat di sini.
anywhere|di mana pun|You can study anywhere.|Kamu bisa belajar di mana pun.
nowhere|tidak di mana pun|The cat is nowhere in the house.|Kucingnya tidak ada di mana pun di rumah.
upstairs|di lantai atas|My room is upstairs.|Kamar saya di lantai atas.
downstairs|di lantai bawah|Breakfast is downstairs.|Sarapan ada di lantai bawah.
quickly|dengan cepat|Answer quickly, please.|Jawablah dengan cepat, ya.
slowly|dengan pelan|Speak slowly for beginners.|Bicaralah dengan pelan untuk pemula.
carefully|dengan hati-hati|Walk carefully on wet stones.|Berjalanlah dengan hati-hati di batu basah.
quietly|dengan tenang / diam-diam|Read quietly in the library.|Bacalah dengan tenang di perpustakaan.
loudly|dengan keras (suara)|Do not speak loudly at night.|Jangan bicara dengan keras di malam hari.
happily|dengan gembira|Children play happily outside.|Anak-anak bermain dengan gembira di luar.
easily|dengan mudah|You can learn easily, step by step.|Kamu bisa belajar dengan mudah, selangkah demi selangkah.
even|bahkan|Even a small step counts.|Bahkan langkah kecil pun berarti.
almost|hampir|It is almost time to sleep.|Sudah hampir waktunya tidur.
quite|cukup / lumayan|The soup is quite hot.|Supnya cukup panas.
rather|agak / lebih baik|I would rather walk than ride.|Saya lebih baik berjalan daripada naik kendaraan.
pretty|cantik / cukup|The pretty garden smells sweet.|Kebun yang cantik itu baunya harum.
fairly|cukup / lumayan|The test was fairly easy.|Tesnya lumayan mudah.
enough|cukup|Five minutes is enough to start.|Lima menit cukup untuk mulai.
nearly|hampir|We are nearly home now.|Kita hampir sampai rumah sekarang.
hardly|hampir tidak|I can hardly hear you.|Saya hampir tidak bisa mendengarmu.
barely|nyaris tidak|We barely caught the bus.|Kami nyaris tidak keburu busnya.
second|kedua / detik|The second lesson is easier.|Pelajaran kedua lebih mudah.
third|ketiga|The third word is difficult.|Kata ketiga itu sulit.
fourth|keempat|The fourth day feels better.|Hari keempat terasa lebih baik.
fifth|kelima|The fifth sentence is yours.|Kalimat kelima adalah milikmu.
sixth|keenam|The sixth step is speaking.|Langkah keenam adalah berbicara.
`,
};
