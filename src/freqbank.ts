// Kata Paling Sering (r35 + r43 + r44 + r45 + r46 + r48): kata bahasa Inggris PALING sering
// dipakai yang belum ada di Bank Kata lama. Audit r34: seluruh
// aplikasi hanya 1.288 kata unik dan bank lama miring ke frasa
// akademik, sementara kata dasar seperti day, way, thing, world,
// life belum diajarkan sama sekali. Kata di sini dipilih dari
// kosakata frekuensi tinggi yang paling berguna untuk hidup, kerja,
// dan ngobrol (A1 dulu, naik bertahap), ditulis original untuk
// aplikasi ini: arti Indonesia, contoh kalimat nyata +
// terjemahannya, dan bentuk verb 2/3 untuk kata kerja.
// r43: gelombang A1 digenapkan 320 kata (through penutupnya) dan
// gelombang kedua 192 kata A2 ditambahkan. r44: gelombang B1 320
// kata berikutnya (amount, cause, citizen, employee, disease,
// argument, acquire, adapt, ...). r45: gelombang B2 320 kata
// berikutnya (policy, economy, university, vaccine, emission,
// acknowledge, debate, ...). r46: gelombang C1 320 kata berikutnya
// (abstract, notion, framework, assumption, phenomenon, criterion,
// mechanism, dimension, ...). r48 gelombang penutup 320 frasa
// kolokasi dan penghubung yang paling sering dipakai bicara dan
// menulis (take into account, as a result, make a decision,
// keep in mind, ...); seluruh 1.792 kata kini diajarkan berurutan
// lewat cerita kata satu pintu, bukan daftar hafalan.
//
// Format baris: inggris|arti|contoh|contoh Indonesia[|verb2|verb3]
// Baris ini digabung ke BANK_WORDS (wordbank.ts) sebagai tema
// "Kata Paling Sering", jadi kata yang sama dipakai checkpoint satu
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
hard|keras / sulit / giat|This stone is hard.|Batu ini keras.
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
last|terakhir / lalu / bertahan|Last night I studied English.|Tadi malam saya belajar bahasa Inggris.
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
close|menutup / dekat|Close the book after reading.|Tutup bukunya setelah membaca.|closed|closed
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
  // Gelombang frekuensi B1 (r44): 320 kata paling berguna berikutnya
  // yang belum ada sama sekali di aplikasi (kehidupan, masyarakat,
  // kerja, kesehatan, perasaan, alam, rumah, makanan, dan 160 kata
  // kerja B1). Urutannya berkelompok makna dan diselang-seling kata
  // benda/sifat dengan kata kerja, supaya tiap 8 kata hidup dalam
  // satu cerita pendek dan kata kerja datang bertahap.
  B1: `
amount|jumlah|The amount of water is enough for today.|Jumlah airnya cukup untuk hari ini.
area|daerah / area|This area is quiet at night.|Daerah ini tenang di malam hari.
cause|penyebab / menyebabkan|Stress can cause headaches.|Stres bisa menyebabkan sakit kepala.|caused|caused
condition|kondisi|The condition of the road is good.|Kondisi jalannya baik.
course|kursus / mata kuliah|I take an English course every week.|Saya mengikuti kursus bahasa Inggris setiap minggu.
event|acara / peristiwa|The event starts at seven.|Acaranya mulai jam tujuh.
issue|masalah / isu|Water is the main issue here.|Air adalah masalah utama di sini.
consequence|akibat / konsekuensi|Every choice has a consequence.|Setiap pilihan mempunyai akibat.
acquire|memperoleh|You can acquire skills through practice.|Kamu bisa memperoleh keterampilan lewat latihan.|acquired|acquired
adapt|beradaptasi / menyesuaikan diri|Children adapt quickly to new schools.|Anak-anak cepat beradaptasi dengan sekolah baru.|adapted|adapted
adjust|menyesuaikan|Adjust the chair to your height.|Sesuaikan kursinya dengan tinggi badanmu.|adjusted|adjusted
admit|mengakui|He admitted his mistake honestly.|Ia mengakui kesalahannya dengan jujur.|admitted|admitted
affect|memengaruhi|Sleep affects your memory.|Tidur memengaruhi ingatanmu.|affected|affected
arrange|mengatur / menata|Arrange the books on the shelf.|Tata buku-bukunya di rak.|arranged|arranged
avoid|menghindari|Avoid sugar before bed.|Hindari gula sebelum tidur.|avoided|avoided
behave|berperilaku|Behave well in class.|Berperilakulah yang baik di kelas.|behaved|behaved
citizen|warga negara|Every citizen has rights and duties.|Setiap warga negara mempunyai hak dan kewajiban.
society|masyarakat|A kind society helps the weak.|Masyarakat yang baik membantu yang lemah.
population|populasi / jumlah penduduk|The population of this city is growing.|Populasi kota ini bertambah.
resident|penduduk / penghuni|Each resident pays for clean water.|Setiap penduduk membayar untuk air bersih.
individual|individu / perorangan|One individual can start a change.|Satu individu bisa memulai perubahan.
couple|pasangan / sepasang|A young couple opened a small shop.|Sepasang muda membuka toko kecil.
partner|mitra / pasangan kerja|Sari is my partner in this project.|Sari adalah mitra saya dalam proyek ini.
author|penulis|The author wrote three novels.|Penulis itu menulis tiga novel.
belong|milik / termasuk|This key belongs to the office.|Kunci ini milik kantor.|belonged|belonged
bend|membungkuk / menekuk|Bend your knees when you lift heavy things.|Tekuk lututmu saat mengangkat barang berat.|bent|bent
blame|menyalahkan|Do not blame others for your mistake.|Jangan menyalahkan orang lain atas kesalahanmu.|blamed|blamed
cancel|membatalkan|We cancel the trip because of rain.|Kami membatalkan perjalanan karena hujan.|cancelled|cancelled
capture|menangkap|The photo captures a happy moment.|Foto itu menangkap momen bahagia.|captured|captured
chase|mengejar|The dog chases the cat every morning.|Anjing itu mengejar kucing setiap pagi.|chased|chased
cheat|curang / menipu|Never cheat in an exam.|Jangan pernah curang dalam ujian.|cheated|cheated
combine|menggabungkan|Combine rice and vegetables for lunch.|Gabungkan nasi dan sayuran untuk makan siang.|combined|combined
comment|komentar / berkomentar|Leave a comment below the video.|Tinggalkan komentar di bawah video.|commented|commented
communicate|berkomunikasi|We communicate by phone every day.|Kami berkomunikasi lewat telepon setiap hari.|communicated|communicated
conversation|percakapan|Our conversation lasted one hour.|Percakapan kami berlangsung satu jam.
dialogue|dialog|Read the dialogue with your partner.|Baca dialognya bersama pasanganmu.
inform|memberi tahu|Please inform me about the change.|Tolong beri tahu saya tentang perubahannya.|informed|informed
speech|pidato / ucapan|Her speech inspired the students.|Pidatonya menginspirasi para siswa.
statement|pernyataan|His statement was clear and honest.|Pernyataannya jelas dan jujur.
warn|memperingatkan|Warn people before the storm comes.|Peringatkan orang sebelum badai datang.|warned|warned
compete|bersaing / berkompetisi|Students compete in a friendly quiz.|Siswa bersaing dalam kuis yang ramah.|competed|competed
consist|terdiri dari|The team consists of five people.|Tim itu terdiri dari lima orang.|consisted|consisted
contain|berisi / mengandung|This box contains old letters.|Kotak ini berisi surat-surat lama.|contained|contained
convince|meyakinkan|She convinced me to try again.|Ia meyakinkan saya untuk mencoba lagi.|convinced|convinced
copy|menyalin / meniru|Copy the sentence into your notebook.|Salin kalimatnya ke buku tulismu.|copied|copied
damage|merusak / kerusakan|Water can damage paper books.|Air bisa merusak buku kertas.|damaged|damaged
deal|menangani / kesepakatan|We can deal with this problem.|Kita bisa menangani masalah ini.|dealt|dealt
declare|menyatakan|He declared his goals clearly.|Ia menyatakan tujuannya dengan jelas.|declared|declared
employee|karyawan|Every employee gets a day off.|Setiap karyawan mendapat hari libur.
employer|pemberi kerja|A fair employer pays on time.|Pemberi kerja yang adil membayar tepat waktu.
employment|pekerjaan / lapangan kerja|Employment is hard to find in small towns.|Pekerjaan sulit ditemukan di kota kecil.
staff|staf / karyawan|The staff are friendly and helpful.|Stafnya ramah dan suka membantu.
client|klien|The client asked for a lower price.|Klien itu meminta harga lebih rendah.
candidate|kandidat / calon|She is a strong candidate for the job.|Ia kandidat yang kuat untuk pekerjaan itu.
occupation|pekerjaan|What is your occupation?|Apa pekerjaanmu?
profession|profesi|Teaching is a noble profession.|Mengajar adalah profesi yang mulia.
deny|menyangkal|Do not deny your mistake.|Jangan menyangkal kesalahanmu.|denied|denied
depend|bergantung|Success depends on daily practice.|Keberhasilan bergantung pada latihan harian.|depended|depended
deserve|layak mendapat|You deserve a rest after hard work.|Kamu layak beristirahat setelah kerja keras.|deserved|deserved
design|merancang / desain|She designs posters for the school.|Ia merancang poster untuk sekolah.|designed|designed
destroy|menghancurkan|Fire destroyed three houses.|Api menghancurkan tiga rumah.|destroyed|destroyed
detect|mendeteksi|This tool can detect smoke early.|Alat ini bisa mendeteksi asap lebih awal.|detected|detected
determine|menentukan|We must determine the real cause.|Kita harus menentukan penyebab sebenarnya.|determined|determined
differ|berbeda|Opinions differ, and that is normal.|Pendapat berbeda-beda, dan itu normal.|differed|differed
anger|kemarahan|Anger makes clear thinking hard.|Kemarahan membuat berpikir jernih menjadi sulit.
anxious|cemas|I feel anxious before exams.|Saya merasa cemas sebelum ujian.
ashamed|malu (karena salah)|He felt ashamed of his lie.|Ia merasa malu karena kebohongannya.
calm|tenang|Stay calm and breathe slowly.|Tetap tenang dan bernapas pelan-pelan.
fear|rasa takut|Fear of mistakes stops many learners.|Rasa takut salah menghentikan banyak pelajar.
guilty|merasa bersalah|She felt guilty after shouting.|Ia merasa bersalah setelah berteriak.
miserable|sengsara / sangat tidak bahagia|He felt miserable in the cold rain.|Ia merasa sengsara di hujan yang dingin.
upset|kesal / sedih|Do not be upset; we can fix it.|Jangan kesal; kita bisa memperbaikinya.
discover|menemukan|We discover new words every day.|Kami menemukan kata baru setiap hari.|discovered|discovered
dismiss|mengabaikan / memberhentikan|Do not dismiss small ideas.|Jangan abaikan ide-ide kecil.|dismissed|dismissed
display|menampilkan|Display your work on the wall.|Tampilkan karyamu di dinding.|displayed|displayed
disturb|mengganggu|Noise disturbs my sleep.|Kebisingan mengganggu tidur saya.|disturbed|disturbed
drop|menjatuhkan / jatuh|Do not drop your phone.|Jangan jatuhkan ponselmu.|dropped|dropped
edit|menyunting|Edit the video before you share it.|Sunting videonya sebelum kamu membagikannya.|edited|edited
employ|mempekerjakan|The factory employs two hundred people.|Pabrik itu mempekerjakan dua ratus orang.|employed|employed
enable|memungkinkan|Good tools enable faster work.|Alat yang baik memungkinkan kerja lebih cepat.|enabled|enabled
disease|penyakit|Clean water prevents disease.|Air bersih mencegah penyakit.
drug|obat / narkoba|This drug must be used carefully.|Obat ini harus dipakai hati-hati.
heal|sembuh / menyembuhkan|Rest helps wounds heal faster.|Istirahat membantu luka sembuh lebih cepat.|healed|healed
injury|cedera|He stopped running after an injury.|Ia berhenti berlari setelah cedera.
mental|mental / kejiwaan|Mental health matters for everyone.|Kesehatan mental penting bagi semua orang.
muscle|otot|Strong muscles protect your bones.|Otot yang kuat melindungi tulangmu.
physical|fisik|Physical exercise keeps us healthy.|Latihan fisik menjaga kita sehat.
cure|obat penyembuh / menyembuhkan|There is no cure for every disease.|Tidak ada obat penyembuh untuk setiap penyakit.|cured|cured
enforce|menegakkan (aturan)|Leaders enforce rules fairly.|Pemimpin menegakkan aturan secara adil.|enforced|enforced
enhance|meningkatkan|Reading enhances your vocabulary.|Membaca meningkatkan kosakatamu.|enhanced|enhanced
ensure|memastikan|Ensure the door is locked.|Pastikan pintunya terkunci.|ensured|ensured
entertain|menghibur / menjamu|Music entertains guests at dinner.|Musik menghibur tamu saat makan malam.|entertained|entertained
establish|mendirikan|They established a village library.|Mereka mendirikan perpustakaan desa.|established|established
estimate|memperkirakan|Estimate the cost before you start.|Perkirakan biayanya sebelum kamu mulai.|estimated|estimated
examine|memeriksa|The doctor examines the patient carefully.|Dokter memeriksa pasien dengan hati-hati.|examined|examined
exchange|bertukar / menukar|We exchange ideas every week.|Kami bertukar ide setiap minggu.|exchanged|exchanged
abroad|di luar negeri|She studies abroad in Malaysia.|Ia belajar di luar negeri di Malaysia.
arrival|kedatangan|Our arrival was delayed by rain.|Kedatangan kami tertunda karena hujan.
passenger|penumpang|Every passenger must wear a seat belt.|Setiap penumpang harus memakai sabuk pengaman.
route|rute|This route is shorter and safer.|Rute ini lebih pendek dan lebih aman.
voyage|perjalanan jauh (laut)|The voyage across the sea took ten days.|Perjalanan melintasi laut itu memakan waktu sepuluh hari.
transport|transportasi / mengangkut|Public transport saves money.|Transportasi umum menghemat uang.|transported|transported
vehicle|kendaraan|This vehicle carries ten people.|Kendaraan ini membawa sepuluh orang.
foreign|asing|Learning a foreign language takes time.|Belajar bahasa asing membutuhkan waktu.
excite|membuat bersemangat|Good news excites the whole team.|Kabar baik membuat seluruh tim bersemangat.|excited|excited
exist|ada / eksis|Problems exist in every job.|Masalah ada di setiap pekerjaan.|existed|existed
expand|meluas / memperluas|The city expands every year.|Kota itu meluas setiap tahun.|expanded|expanded
expect|mengharapkan / memperkirakan|I expect to finish tomorrow.|Saya memperkirakan selesai besok.|expected|expected
explode|meledak|A gas bottle can explode in fire.|Tabung gas bisa meledak dalam api.|exploded|exploded
expose|memaparkan / membuka|Do not expose children to smoke.|Jangan paparkan anak-anak pada asap.|exposed|exposed
extend|memperpanjang|Please extend the deadline by one day.|Tolong perpanjang tenggatnya satu hari.|extended|extended
fade|memudar|Colours fade in strong sunlight.|Warna memudar di sinar matahari yang kuat.|faded|faded
channel|saluran / kanal|This channel teaches science simply.|Saluran ini mengajarkan sains dengan sederhana.
magazine|majalah|I read a magazine every Sunday.|Saya membaca majalah setiap hari Minggu.
media|media|Social media spreads news quickly.|Media sosial menyebarkan berita dengan cepat.
photograph|foto|This photograph shows my family.|Foto ini menunjukkan keluarga saya.
program|program|The program helps village farmers.|Program itu membantu petani desa.
technology|teknologi|Technology changes how we learn.|Teknologi mengubah cara kita belajar.
user|pengguna|Every user needs a password.|Setiap pengguna membutuhkan kata sandi.
article|artikel|Read this article about health.|Baca artikel ini tentang kesehatan.
fetch|mengambilkan|Fetch some water, please.|Tolong ambilkan air.|fetched|fetched
float|mengapung|Wood floats on water.|Kayu mengapung di air.|floated|floated
focus|fokus / memusatkan|Focus on one goal at a time.|Fokuslah pada satu tujuan dalam satu waktu.|focused|focused
forbid|melarang|Rules forbid smoking here.|Aturan melarang merokok di sini.|forbade|forbidden
gain|memperoleh / keuntungan|You gain confidence by speaking daily.|Kamu memperoleh kepercayaan diri dengan berbicara setiap hari.|gained|gained
gather|berkumpul / mengumpulkan|Friends gather at my house on Sunday.|Teman-teman berkumpul di rumah saya hari Minggu.|gathered|gathered
grab|meraih / mengambil cepat|Grab your bag and let us go.|Ambil tasmu dan ayo pergi.|grabbed|grabbed
grasp|menggenggam / memahami|Grasp the rope tightly.|Genggam talinya erat-erat.|grasped|grasped
credit|kredit / pujian|Good credit helps families borrow safely.|Kredit yang baik membantu keluarga meminjam dengan aman.
finance|keuangan|Finance needs careful planning.|Keuangan membutuhkan perencanaan hati-hati.
fund|dana|The fund buys books for schools.|Dana itu membeli buku untuk sekolah.
purchase|membeli|We purchase rice every week.|Kami membeli beras setiap minggu.|purchased|purchased
revenue|pendapatan (usaha/negara)|Revenue grows when sales increase.|Pendapatan tumbuh ketika penjualan meningkat.
trade|perdagangan / berdagang|Trade connects villages and cities.|Perdagangan menghubungkan desa dan kota.|traded|traded
wage|upah|Workers deserve a fair wage.|Pekerja layak mendapat upah yang adil.
commercial|komersial / perdagangan|This commercial area is busy.|Kawasan komersial ini ramai.
handle|menangani|She can handle pressure calmly.|Ia bisa menangani tekanan dengan tenang.|handled|handled
hesitate|ragu-ragu|Do not hesitate to ask questions.|Jangan ragu mengajukan pertanyaan.|hesitated|hesitated
identify|mengidentifikasi / mengenali|Identify the problem first.|Kenali masalahnya dulu.|identified|identified
ignore|mengabaikan|Do not ignore your health.|Jangan abaikan kesehatanmu.|ignored|ignored
impress|mengesankan|Your honesty impresses people.|Kejujuranmu mengesankan orang.|impressed|impressed
include|menyertakan / termasuk|Include real examples in your essay.|Sertakan contoh nyata dalam esaimu.|included|included
indicate|menunjukkan / menandakan|Dark clouds indicate rain.|Awan gelap menandakan hujan.|indicated|indicated
insist|bersikeras|I insist on paying for lunch.|Saya bersikeras membayar makan siang.|insisted|insisted
degree|gelar / derajat|Her degree took four years.|Gelarnya memakan waktu empat tahun.
essay|esai|Write a short essay about your village.|Tulis esai pendek tentang desamu.
pupil|murid|Every pupil deserves a good teacher.|Setiap murid layak mendapat guru yang baik.
scholar|cendekiawan / penerima beasiswa|A scholar reads and asks questions.|Cendekiawan membaca dan mengajukan pertanyaan.
science|sains / ilmu pengetahuan|Science begins with curiosity.|Sains dimulai dengan rasa ingin tahu.
tutor|tutor / guru les|A tutor helps you practise speaking.|Tutor membantumu berlatih berbicara.
qualification|kualifikasi|This qualification helps you get jobs.|Kualifikasi ini membantumu mendapat pekerjaan.
qualify|memenuhi syarat|You qualify for the scholarship.|Kamu memenuhi syarat untuk beasiswa itu.|qualified|qualified
install|memasang / menginstal|Install the app on your phone.|Pasang aplikasinya di ponselmu.|installed|installed
intend|berniat|I intend to study tonight.|Saya berniat belajar malam ini.|intended|intended
invent|menciptakan (penemuan)|Engineers invent useful tools.|Insinyur menciptakan alat yang berguna.|invented|invented
investigate|menyelidiki|Police investigate the accident.|Polisi menyelidiki kecelakaan itu.|investigated|investigated
involve|melibatkan|This project involves parents.|Proyek ini melibatkan orang tua.|involved|involved
judge|menilai / hakim|Do not judge people too quickly.|Jangan menilai orang terlalu cepat.|judged|judged
kick|menendang|Kick the ball to your friend.|Tendang bolanya ke temanmu.|kicked|kicked
lack|kekurangan / tidak punya|We lack time, so start now.|Kita kekurangan waktu, jadi mulai sekarang.|lacked|lacked
aspect|aspek|Sleep is one aspect of health.|Tidur adalah satu aspek kesehatan.
basis|dasar / landasan|Trust is the basis of teamwork.|Kepercayaan adalah dasar kerja tim.
detail|detail / rincian|Read every detail carefully.|Baca setiap detail dengan hati-hati.
feature|fitur / ciri|This feature helps you remember words.|Fitur ini membantumu mengingat kata.
item|barang / butir|Each item has a price label.|Setiap barang mempunyai label harga.
option|pilihan|This option is best for beginners.|Pilihan ini terbaik untuk pemula.
process|proses|Learning is a long process.|Belajar adalah proses yang panjang.
system|sistem|A good system makes work easier.|Sistem yang baik membuat pekerjaan lebih mudah.
lift|mengangkat|Lift the box with both hands.|Angkat kotaknya dengan kedua tangan.|lifted|lifted
locate|menemukan lokasi|Locate the key inside the drawer.|Temukan kunci di dalam laci.|located|located
measure|mengukur|Measure the rice before cooking.|Ukur berasnya sebelum memasak.|measured|measured
melt|mencair|Ice melts in the sun.|Es mencair di bawah matahari.|melted|melted
obtain|memperoleh|Obtain permission before you enter.|Dapatkan izin sebelum kamu masuk.|obtained|obtained
occur|terjadi|Accidents can occur anytime.|Kecelakaan bisa terjadi kapan saja.|occurred|occurred
offend|menyinggung|Words can offend people easily.|Kata-kata bisa menyinggung orang dengan mudah.|offended|offended
omit|menghilangkan / melewatkan|Do not omit your name from the list.|Jangan hilangkan namamu dari daftar.|omitted|omitted
clever|cerdas / pintar|A clever student asks good questions.|Siswa yang cerdas mengajukan pertanyaan yang baik.
cruel|kejam|Cruel words hurt for a long time.|Kata-kata kejam menyakitkan untuk waktu lama.
generous|dermawan|Generous people share what they have.|Orang dermawan berbagi apa yang mereka punya.
gentle|lembut|Speak in a gentle voice.|Bicaralah dengan suara lembut.
loyal|setia|A loyal friend stays in hard times.|Teman yang setia tetap ada di masa sulit.
rude|kasar|It is rude to interrupt people.|Kasar rasanya menyela pembicaraan orang.
selfish|egois|Selfish choices hurt others.|Pilihan egois menyakiti orang lain.
wise|bijak|Wise people listen before they speak.|Orang bijak mendengarkan sebelum berbicara.
oppose|menentang|Many people oppose the new plan.|Banyak orang menentang rencana baru itu.|opposed|opposed
owe|berutang|I owe you ten thousand rupiah.|Saya berutang sepuluh ribu rupiah kepadamu.|owed|owed
pack|mengemas / bungkus|Pack your bag tonight.|Kemasi tasmu malam ini.|packed|packed
pause|berhenti sejenak|Pause and breathe before answering.|Berhenti sejenak dan bernapas sebelum menjawab.|paused|paused
perceive|merasakan / memandang|I perceive danger in this road.|Saya merasakan bahaya di jalan ini.|perceived|perceived
permit|mengizinkan / izin|The guard will not permit entry.|Penjaga tidak akan mengizinkan masuk.|permitted|permitted
persuade|membujuk|Persuade him gently, not angrily.|Bujuk dia pelan-pelan, bukan dengan marah.|persuaded|persuaded
pile|tumpukan|A pile of books stood on the desk.|Setumpuk buku berdiri di meja.
brain|otak|Your brain needs sleep and water.|Otakmu membutuhkan tidur dan air.
breath|napas|Take a deep breath and relax.|Tarik napas dalam dan rileks.
breathe|bernapas|Breathe slowly through your nose.|Bernapaslah pelan-pelan melalui hidungmu.|breathed|breathed
chest|dada|My chest feels tight after running.|Dada saya terasa sesak setelah berlari.
lip|bibir|Her lips were dry in the heat.|Bibirnya kering di cuaca panas.
lung|paru-paru|Running makes your lungs stronger.|Berlari membuat paru-parumu lebih kuat.
toe|jari kaki|He hurt his toe on a stone.|Ia melukai jari kakinya karena batu.
waist|pinggang|The belt fits around my waist.|Ikat pinggang itu pas di pinggang saya.
pour|menuangkan|Pour the tea slowly.|Tuangkan tehnya pelan-pelan.|poured|poured
predict|memprediksi|Experts predict rain tonight.|Para ahli memprediksi hujan malam ini.|predicted|predicted
prepare|menyiapkan / bersiap|Prepare your bag before sleep.|Siapkan tasmu sebelum tidur.|prepared|prepared
pretend|berpura-pura|Do not pretend to understand.|Jangan berpura-pura mengerti.|pretended|pretended
print|mencetak|Print the poster for the event.|Cetak posternya untuk acara itu.|printed|printed
promote|mempromosikan|We promote local products online.|Kami mempromosikan produk lokal secara daring.|promoted|promoted
prove|membuktikan|Facts prove the story is true.|Fakta membuktikan cerita itu benar.|proved|proven
provide|menyediakan / memberikan|The school provides free books.|Sekolah menyediakan buku gratis.|provided|provided
publish|menerbitkan|Publish your work and share it.|Terbitkan karyamu dan bagikan.|published|published
quit|berhenti / menyerah|Do not quit when it feels hard.|Jangan menyerah ketika terasa sulit.|quit|quit
react|bereaksi|React calmly to bad news.|Bereaksilah dengan tenang terhadap kabar buruk.|reacted|reacted
realize|menyadari|I realize my mistake now.|Saya menyadari kesalahan saya sekarang.|realized|realized
recall|mengingat kembali|I recall her face clearly.|Saya mengingat wajahnya dengan jelas.|recalled|recalled
recognize|mengenali|I recognize his voice.|Saya mengenali suaranya.|recognized|recognized
reduce|mengurangi|Reduce sugar for better health.|Kurangi gula untuk kesehatan yang lebih baik.|reduced|reduced
refer|merujuk|Refer to the doctor's advice.|Rujuklah nasihat dokter.|referred|referred
coast|pesisir / pantai|The coast is beautiful at sunrise.|Pesisir itu indah saat matahari terbit.
earthquake|gempa bumi|The earthquake damaged old houses.|Gempa bumi itu merusak rumah-rumah tua.
fog|kabut|Fog covered the road this morning.|Kabut menutupi jalan pagi ini.
glacier|gletser|A glacier moves very slowly.|Gletser bergerak sangat pelan.
nature|alam|Nature gives us air and water.|Alam memberi kita udara dan air.
planet|planet|Earth is our only planet.|Bumi adalah satu-satunya planet kita.
pollution|polusi|Pollution hurts children most.|Polusi paling menyakiti anak-anak.
breeze|angin sepoi-sepoi|A cool breeze came from the sea.|Angin sepoi-sepoi yang sejuk datang dari laut.
cattle|sapi ternak|Cattle eat grass in the field.|Sapi ternak makan rumput di ladang.
creature|makhluk|Every creature needs water.|Setiap makhluk membutuhkan air.
insect|serangga|An insect can damage crops.|Serangga bisa merusak tanaman.
crop|tanaman panen|The rice crop looks healthy.|Tanaman padi itu terlihat sehat.
species|spesies|This species of bird is rare.|Spesies burung ini langka.
whale|paus|A whale is the largest sea animal.|Paus adalah hewan laut terbesar.
wildlife|satwa liar|Wildlife needs forests to survive.|Satwa liar membutuhkan hutan untuk bertahan hidup.
worm|cacing|A worm helps the soil stay healthy.|Cacing membantu tanah tetap sehat.
reflect|merenungkan / memantulkan|Reflect on your day before sleep.|Renungkan harimu sebelum tidur.|reflected|reflected
reject|menolak|Do not reject every criticism.|Jangan menolak setiap kritik.|rejected|rejected
relate|berhubungan / menceritakan|Stories relate to real life.|Cerita berhubungan dengan kehidupan nyata.|related|related
release|melepaskan|Release the bird into the sky.|Lepaskan burung itu ke langit.|released|released
relieve|meredakan|Warm water relieves pain.|Air hangat meredakan sakit.|relieved|relieved
rely|mengandalkan|Rely on simple daily habits.|Andalkan kebiasaan harian yang sederhana.|relied|relied
remind|mengingatkan|Remind me about the meeting.|Ingatkan saya tentang rapat itu.|reminded|reminded
remove|menghilangkan / melepas|Remove your shoes before entering.|Lepas sepatumu sebelum masuk.|removed|removed
basement|ruang bawah tanah|The basement stores old tools.|Ruang bawah tanah itu menyimpan alat lama.
carpet|karpet|The carpet feels warm under my feet.|Karpetnya terasa hangat di bawah kaki saya.
ceiling|langit-langit|A lamp hangs from the ceiling.|Lampu tergantung di langit-langit.
closet|lemari pakaian|My clothes are in the closet.|Pakaian saya ada di lemari pakaian.
couch|sofa|She slept on the couch.|Ia tidur di sofa.
cupboard|lemari dapur|Plates are kept in the cupboard.|Piring disimpan di lemari dapur.
curtain|tirai|Open the curtain for sunlight.|Buka tirainya untuk cahaya matahari.
drawer|laci|The keys are in the drawer.|Kuncinya ada di laci.
replace|mengganti|Replace the broken part today.|Ganti bagian yang rusak hari ini.|replaced|replaced
represent|mewakili|Each colour represents a team.|Setiap warna mewakili sebuah tim.|represented|represented
rescue|menyelamatkan|Rescue teams help flood victims.|Tim penyelamat membantu korban banjir.|rescued|rescued
resemble|menyerupai / mirip|She resembles her mother.|Ia menyerupai ibunya.|resembled|resembled
resist|menahan / melawan|Resist anger and speak calmly.|Tahan kemarahan dan bicaralah dengan tenang.|resisted|resisted
resolve|menyelesaikan|Resolve problems with words, not fists.|Selesaikan masalah dengan kata-kata, bukan tinju.|resolved|resolved
respond|menanggapi / merespons|Respond kindly to criticism.|Tanggapilah kritik dengan baik.|responded|responded
restore|memulihkan|Kind words restore trust.|Kata-kata baik memulihkan kepercayaan.|restored|restored
dish|hidangan / piring|This dish is made from flour.|Hidangan ini dibuat dari tepung.
flour|tepung|Flour and eggs make a cake.|Tepung dan telur membuat kue.
herb|rempah / herba|A fresh herb makes food smell wonderful.|Rempah segar membuat makanan berbau harum.
meal|makanan (sekali makan)|Our meal tonight is simple.|Makanan kami malam ini sederhana.
pizza|pizza|The pizza has cheese on top.|Pizza itu mempunyai keju di atasnya.
sausage|sosis|Sausage is popular with children.|Sosis populer di kalangan anak-anak.
spice|bumbu / rempah|Add a little spice to the soup.|Tambahkan sedikit bumbu ke supnya.
grocery|toko kelontong / bahan makanan|Buy rice at the grocery store.|Belilah beras di toko kelontong.
restrict|membatasi|Rules restrict noise at night.|Aturan membatasi kebisingan di malam hari.|restricted|restricted
retain|mempertahankan|Retain focus during the lesson.|Pertahankan fokus selama pelajaran.|retained|retained
retire|pensiun|Teachers retire after long service.|Guru pensiun setelah pengabdian panjang.|retired|retired
reveal|mengungkapkan|She revealed her secret plan.|Ia mengungkapkan rencana rahasianya.|revealed|revealed
rub|menggosok|Rub your hands to warm them.|Gosok tanganmu untuk menghangatkannya.|rubbed|rubbed
rush|terburu-buru|Do not rush your answer.|Jangan terburu-buru menjawab.|rushed|rushed
satisfy|memuaskan|Good work can satisfy the heart.|Pekerjaan yang baik bisa memuaskan hati.|satisfied|satisfied
seek|mencari|Seek meaning in your work.|Carilah makna dalam pekerjaanmu.|sought|sought
appearance|penampilan|Appearance is not everything.|Penampilan bukan segalanya.
cap|topi|Wear a cap under the hot sun.|Pakailah topi di bawah matahari yang panas.
fashion|mode / fesyen|Fashion changes every year.|Mode berubah setiap tahun.
glove|sarung tangan|A glove keeps your hand warm.|Sarung tangan menjaga tanganmu hangat.
leather|kulit (bahan)|This bag is made of leather.|Tas ini terbuat dari kulit.
pants|celana panjang|His pants are old but strong.|Celana panjangnya tua tetapi kuat.
suit|setelan jas / cocok|Wear a suit to meet the manager.|Pakailah setelan jas untuk bertemu manajer.
wear|memakai (pakaian)|Wear clean clothes to school.|Pakailah pakaian bersih ke sekolah.|wore|worn
select|memilih|Select one book to read today.|Pilih satu buku untuk dibaca hari ini.|selected|selected
separate|memisahkan / terpisah|Separate the red cards from the blue ones.|Pisahkan kartu merah dari kartu biru.|separated|separated
settle|menetap / menyelesaikan|We settle in a small town.|Kami menetap di kota kecil.|settled|settled
sew|menjahit|Grandmother can sew clothes.|Nenek bisa menjahit pakaian.|sewed|sewn
shake|menggoyang / berjabat|Shake hands when you meet people.|Berjabat tanganlah saat bertemu orang.|shook|shaken
shift|menggeser / giliran kerja|Shift your chair closer.|Geser kursimu lebih dekat.|shifted|shifted
shoot|menembak / mengambil foto|Do not shoot photos here.|Jangan mengambil foto di sini.|shot|shot
shut|menutup|Shut the door quietly.|Tutup pintunya pelan-pelan.|shut|shut
approach|pendekatan / mendekati|A calm approach helps learning.|Pendekatan yang tenang membantu belajar.|approached|approached
attempt|usaha / mencoba|Every attempt makes you stronger.|Setiap usaha membuatmu lebih kuat.|attempted|attempted
behaviour|perilaku|Good behaviour helps the whole class.|Perilaku yang baik membantu seluruh kelas.
benefit|manfaat / menguntungkan|Reading brings many benefits.|Membaca membawa banyak manfaat.|benefited|benefited
control|mengendalikan / kendali|Control your phone, not the opposite.|Kendalikan ponselmu, bukan sebaliknya.|controlled|controlled
purpose|tujuan|Remember your purpose every morning.|Ingat tujuanmu setiap pagi.
aim|bidikan / bertujuan|Aim high but start small.|Bidiklah tinggi tetapi mulailah dari kecil.|aimed|aimed
target|sasaran / target|Choose a target you can reach.|Pilihlah sasaran yang bisa kamu capai.
slide|meluncur|Children slide down the hill.|Anak-anak meluncur menuruni bukit.|slid|slid
slip|terpeleset|Be careful not to slip on wet grass.|Hati-hati jangan terpeleset di rumput basah.|slipped|slipped
solve|menyelesaikan (masalah)|Solve one problem at a time.|Selesaikan satu masalah dalam satu waktu.|solved|solved
sort|mengurutkan / jenis|Sort the papers by colour.|Urutkan kertas berdasarkan warna.|sorted|sorted
spill|menumpahkan|Do not spill the water.|Jangan tumpahkan airnya.|spilled|spilled
spin|berputar|Children spin around and laugh.|Anak-anak berputar dan tertawa.|spun|spun
split|membelah / membagi|Split the bread for everyone.|Belah rotinya untuk semua orang.|split|split
spread|menyebarkan / mengoleskan|Spread butter on the bread.|Oleskan mentega di atas roti.|spread|spread
argument|argumen / pertengkaran|His argument was strong and clear.|Argumennya kuat dan jelas.
attitude|sikap|A kind attitude opens doors.|Sikap yang baik membuka pintu kesempatan.
belief|keyakinan|Belief grows with clear understanding.|Keyakinan tumbuh dengan pemahaman yang jelas.
concept|konsep|This concept is easier with examples.|Konsep ini lebih mudah dengan contoh.
view|pandangan / pemandangan|From my view, honesty matters most.|Menurut pandangan saya, kejujuran paling penting.
sense|akal sehat / indra|Common sense matters more than speed.|Akal sehat lebih penting daripada kecepatan.
theory|teori|A theory needs evidence.|Teori membutuhkan bukti.
principle|prinsip|A good principle needs action.|Prinsip yang baik membutuhkan tindakan.
stare|menatap|Do not stare at people.|Jangan menatap orang.|stared|stared
steal|mencuri|Never steal other people's time.|Jangan pernah mencuri waktu orang lain.|stole|stolen
stick|tetap pada / tongkat|Stick to your plan every day.|Tetaplah pada rencanamu setiap hari.|stuck|stuck
stir|mengaduk|Stir the soup slowly.|Aduk supnya pelan-pelan.|stirred|stirred
stretch|meregangkan / peregangan|Stretch your body every morning.|Regangkan badanmu setiap pagi.|stretched|stretched
strike|mogok kerja / memukul|A strike should be the last choice.|Mogok kerja sebaiknya menjadi pilihan terakhir.|struck|struck
struggle|berjuang / perjuangan|We struggle together and grow.|Kami berjuang bersama dan bertumbuh.|struggled|struggled
submit|menyerahkan / mengajukan|Submit your work on time.|Serahkan pekerjaanmu tepat waktu.|submitted|submitted
`,
  // Gelombang frekuensi B2 (r45): 320 kata paling berguna berikutnya
  // (masyarakat, ekonomi, akademik, kesehatan, lingkungan, teknologi,
  // kerja, hukum, budaya, keluarga, perasaan, dan 149 kata kerja B2).
  B2: `
policy|kebijakan|A clear policy helps schools plan ahead.|Kebijakan yang jelas membantu sekolah merencanakan ke depan.
election|pemilihan umum|The election will be held in April.|Pemilihan umum akan diadakan pada bulan April.
democracy|demokrasi|Democracy gives every citizen a voice.|Demokrasi memberi setiap warga negara suara.
parliament|parlemen|Parliament debates the new law today.|Parlemen membahas undang-undang baru hari ini.
minister|menteri|The minister visited our small town.|Menteri itu mengunjungi kota kecil kami.
campaign|kampanye|Her campaign promises clean water for all.|Kampanyenya menjanjikan air bersih untuk semua.
vote|memilih / suara|Please vote for the best leader.|Tolong pilih pemimpin terbaik.|voted|voted
freedom|kebebasan|Freedom of speech is a basic right.|Kebebasan berbicara adalah hak dasar.
economy|ekonomi|The economy grows when small shops succeed.|Ekonomi tumbuh ketika toko kecil berhasil.
industry|industri|The food industry employs many young people.|Industri makanan mempekerjakan banyak anak muda.
agriculture|pertanian|Agriculture is the heart of this region.|Pertanian adalah jantung daerah ini.
manufacture|memproduksi|They manufacture shoes in this factory.|Mereka memproduksi sepatu di pabrik ini.|manufactured|manufactured
export|mengekspor|Farmers export coffee to many countries.|Petani mengekspor kopi ke banyak negara.|exported|exported
import|mengimpor|We import rice when the harvest is small.|Kami mengimpor beras ketika panen sedikit.|imported|imported
business|bisnis / usaha|Her small business sells homemade snacks.|Usaha kecilnya menjual camilan buatan rumah.
company|perusahaan|The company opened a new office here.|Perusahaan itu membuka kantor baru di sini.
agreement|kesepakatan / perjanjian|We signed an agreement this morning.|Kami menandatangani kesepakatan pagi ini.
partnership|kemitraan|A good partnership is built on trust.|Kemitraan yang baik dibangun di atas kepercayaan.
advertisement|iklan|The advertisement shows a smiling family.|Iklan itu menampilkan keluarga yang tersenyum.
brand|merek|This brand is known for honest prices.|Merek ini dikenal karena harganya yang jujur.
guarantee|jaminan / menjamin|The shop gives a one-year guarantee.|Toko itu memberi jaminan satu tahun.
complaint|keluhan|Please write your complaint clearly.|Tolong tulis keluhanmu dengan jelas.
refund|pengembalian uang|She asked for a refund yesterday.|Ia meminta pengembalian uang kemarin.
delivery|pengiriman|Delivery takes two days to our village.|Pengiriman memakan waktu dua hari ke desa kami.
university|universitas|She studies English at university.|Ia belajar bahasa Inggris di universitas.
tuition|biaya kuliah|Tuition is expensive for many families.|Biaya kuliah mahal bagi banyak keluarga.
laboratory|laboratorium|The laboratory is full of glass bottles.|Laboratorium itu penuh botol kaca.
experiment|percobaan / eksperimen|The experiment took three weeks.|Percobaan itu memakan waktu tiga minggu.
analysis|analisis|Her analysis of the data was careful.|Analisis datanya sangat hati-hati.
survey|survei|The survey asked one thousand students.|Survei itu bertanya kepada seribu siswa.
statistics|statistik|Statistics can mislead without context.|Statistik bisa menyesatkan tanpa konteks.
hypothesis|hipotesis|A hypothesis must be tested, not believed.|Hipotesis harus diuji, bukan dipercaya begitu saja.
observation|pengamatan|Observation is the first step of science.|Pengamatan adalah langkah pertama sains.
measurement|pengukuran|Accurate measurement saves money and time.|Pengukuran yang akurat menghemat uang dan waktu.
accuracy|ketepatan / akurasi|Accuracy matters more than speed here.|Ketepatan lebih penting daripada kecepatan di sini.
precise|tepat / presisi|Please give a precise answer.|Tolong beri jawaban yang tepat.
calculate|menghitung|Calculate the total before you pay.|Hitung totalnya sebelum kamu membayar.|calculated|calculated
average|rata-rata|The average score rose this year.|Nilai rata-rata naik tahun ini.
percentage|persentase|What percentage of students passed?|Berapa persentase siswa yang lulus?
ratio|rasio / perbandingan|The ratio of teachers to students is small.|Rasio guru terhadap siswa kecil.
proportion|proporsi|The proportion of girls in class is growing.|Proporsi anak perempuan di kelas bertambah.
equation|persamaan|This equation has only one answer.|Persamaan ini hanya punya satu jawaban.
geometry|geometri|Geometry helps us build strong bridges.|Geometri membantu kita membangun jembatan yang kuat.
algebra|aljabar|Algebra feels hard until you see the pattern.|Aljabar terasa sulit sampai kamu melihat polanya.
fraction|pecahan|Half is a simple fraction.|Setengah adalah pecahan sederhana.
decimal|desimal|Write the decimal after the point.|Tulis desimalnya setelah titik.
angle|sudut|The angle of the roof keeps rain away.|Sudut atap itu menjauhkan air hujan.
volume|volume / isi|The volume of this tank is one hundred litres.|Volume tangki ini seratus liter.
vaccine|vaksin|The vaccine protects children from disease.|Vaksin melindungi anak dari penyakit.
recovery|pemulihan|His recovery took two quiet months.|Pemulihannya memakan waktu dua bulan yang tenang.
prevention|pencegahan|Prevention is cheaper than treatment.|Pencegahan lebih murah daripada pengobatan.
protein|protein|Eggs are a cheap source of protein.|Telur adalah sumber protein yang murah.
calorie|kalori|One calorie is a unit of energy.|Satu kalori adalah satuan energi.
fitness|kebugaran|Fitness grows with daily movement.|Kebugaran tumbuh dengan gerakan harian.
strength|kekuatan|Strength comes from practice, not luck.|Kekuatan datang dari latihan, bukan keberuntungan.
flexibility|kelenturan|Flexibility protects your joints as you age.|Kelenturan melindungi sendimu saat menua.
balance|keseimbangan|Balance is important for older people.|Keseimbangan penting bagi orang tua.
coordination|koordinasi|Dancing improves coordination and joy.|Menari meningkatkan koordinasi dan kegembiraan.
posture|postur / sikap tubuh|Good posture prevents back pain.|Postur yang baik mencegah sakit punggung.
breathing|pernapasan|Slow breathing calms a nervous heart.|Pernapasan pelan menenangkan jantung yang gugup.
meditation|meditasi|Meditation needs only five quiet minutes.|Meditasi hanya butuh lima menit yang tenang.
relaxation|relaksasi|Relaxation is part of serious training.|Relaksasi adalah bagian dari latihan serius.
depression|depresi|Depression is an illness, not laziness.|Depresi adalah penyakit, bukan kemalasan.
counselling|konseling|Counselling helped her speak honestly.|Konseling membantunya berbicara jujur.
emission|emisi|Car emission makes city air dirty.|Emisi mobil membuat udara kota kotor.
carbon|karbon|Trees absorb carbon from the air.|Pohon menyerap karbon dari udara.
recycling|daur ulang|Recycling plastic saves energy.|Daur ulang plastik menghemat energi.
conservation|konservasi / pelestarian|Conservation protects forests and rivers.|Konservasi melindungi hutan dan sungai.
ecosystem|ekosistem|A healthy ecosystem supports all life.|Ekosistem yang sehat menopang semua kehidupan.
habitat|habitat|The forest is a habitat for rare birds.|Hutan itu habitat bagi burung langka.
erosion|erosi|Erosion washes good soil into the river.|Erosi menghanyutkan tanah subur ke sungai.
renewable|terbarukan|Solar power is renewable and clean.|Tenaga surya terbarukan dan bersih.
solar|surya / matahari|Solar panels cover the school roof.|Panel surya menutupi atap sekolah.
consumption|konsumsi|Water consumption rises in the dry season.|Konsumsi air naik di musim kemarau.
development|pembangunan / perkembangan|Development must include poor families.|Pembangunan harus menyertakan keluarga miskin.
urban|perkotaan|Urban life is fast and expensive.|Kehidupan perkotaan cepat dan mahal.
rural|pedesaan|Rural schools need more teachers.|Sekolah pedesaan membutuhkan lebih banyak guru.
infrastructure|infrastruktur|Good infrastructure connects villages to markets.|Infrastruktur yang baik menghubungkan desa ke pasar.
transportation|transportasi|Public transportation reduces traffic jams.|Transportasi umum mengurangi kemacetan.
congestion|kemacetan|Congestion wastes hours every morning.|Kemacetan membuang waktu berjam-jam setiap pagi.
pedestrian|pejalan kaki|A pedestrian needs a safe crossing.|Pejalan kaki membutuhkan penyeberangan yang aman.
railway|rel kereta api|The railway passes behind our school.|Rel kereta api melewati belakang sekolah kami.
harbour|pelabuhan|Fishing boats rest in the harbour.|Perahu nelayan beristirahat di pelabuhan.
tunnel|terowongan|The tunnel goes under the mountain.|Terowongan itu melewati bawah gunung.
camping|berkemah|Camping teaches children to love nature.|Berkemah mengajarkan anak mencintai alam.
hiking|mendaki / berjalan di alam|Hiking is good exercise for the heart.|Mendaki adalah olahraga yang baik untuk jantung.
countryside|pedesaan / alam desa|The countryside is quiet at dawn.|Pedesaan tenang saat fajar.
landscape|bentang alam / pemandangan|The landscape changed after the rain.|Bentang alam berubah setelah hujan.
hardware|perangkat keras|Hardware is the physical part of a computer.|Perangkat keras adalah bagian fisik komputer.
robot|robot|A robot can lift heavy boxes all day.|Robot bisa mengangkat kotak berat sepanjang hari.
browser|peramban / browser|Open the browser to read the lesson.|Buka peramban untuk membaca pelajaran.
folder|folder / map|Keep every lesson in one folder.|Simpan setiap pelajaran dalam satu folder.
document|dokumen|Please send the document tonight.|Tolong kirim dokumennya malam ini.
spreadsheet|lembar kerja / spreadsheet|A spreadsheet helps count monthly costs.|Spreadsheet membantu menghitung biaya bulanan.
presentation|presentasi|Her presentation was short and clear.|Presentasinya singkat dan jelas.
notification|notifikasi / pemberitahuan|Turn off the notification during study.|Matikan notifikasi selama belajar.
resume|daftar riwayat hidup / CV|A short resume is easier to read.|CV yang singkat lebih mudah dibaca.
proposal|proposal / usulan|Her proposal saved the company money.|Usulannya menghemat uang perusahaan.
supervisor|atasan / pengawas|My supervisor checks my work weekly.|Atasan saya memeriksa pekerjaan saya tiap minggu.
department|departemen / bagian|The sales department meets on Monday.|Departemen penjualan rapat pada hari Senin.
organization|organisasi|A good organization listens to its workers.|Organisasi yang baik mendengarkan pekerjanya.
objective|tujuan / objektif|Our objective is clear and measurable.|Tujuan kami jelas dan terukur.
evaluation|evaluasi|Evaluation should help, not frighten.|Evaluasi seharusnya membantu, bukan menakutkan.
workshop|lokakarya / bengkel|The workshop taught practical skills.|Lokakarya itu mengajarkan keterampilan praktis.
court|pengadilan|The court opens at nine in the morning.|Pengadilan buka jam sembilan pagi.
lawyer|pengacara|A lawyer must speak honestly in court.|Pengacara harus berbicara jujur di pengadilan.
witness|saksi|The witness saw everything clearly.|Saksi itu melihat semuanya dengan jelas.
crime|kejahatan|Poverty alone does not cause crime.|Kemiskinan saja tidak menyebabkan kejahatan.
punishment|hukuman|Punishment should teach, not only hurt.|Hukuman seharusnya mengajar, bukan hanya menyakiti.
prison|penjara|Prison should also prepare people to return.|Penjara juga seharusnya menyiapkan orang untuk kembali.
justice|keadilan|Justice must be equal for rich and poor.|Keadilan harus sama untuk kaya dan miskin.
trial|persidangan|The trial lasted three long days.|Persidangan itu berlangsung tiga hari yang panjang.
innocent|tidak bersalah|An innocent person must not be punished.|Orang yang tidak bersalah tidak boleh dihukum.
legal|legal / sah secara hukum|Is this contract legal in our country?|Apakah kontrak ini legal di negara kita?
illegal|ilegal / melanggar hukum|Selling stolen goods is illegal.|Menjual barang curian itu ilegal.
regulation|peraturan|A clear regulation prevents confusion.|Peraturan yang jelas mencegah kebingungan.
penalty|denda / hukuman|The penalty for late payment is small.|Denda keterlambatan pembayaran kecil.
licence|izin / lisensi|You need a licence to drive a bus.|Kamu butuh izin untuk mengemudikan bus.
permission|izin / persetujuan|Ask permission before taking photos.|Mintalah izin sebelum mengambil foto.
equality|kesetaraan|Equality means the same chance for all.|Kesetaraan berarti kesempatan yang sama untuk semua.
ceremony|upacara|The ceremony began with a quiet prayer.|Upacara itu dimulai dengan doa yang tenang.
religion|agama|Religion teaches many people compassion.|Agama mengajarkan banyak orang belas kasih.
literature|sastra|Literature helps us understand other lives.|Sastra membantu kita memahami kehidupan orang lain.
character|karakter / tokoh|The main character learns to be brave.|Tokoh utama belajar menjadi berani.
plot|alur cerita|A simple plot can still move the heart.|Alur cerita sederhana tetap bisa menggerakkan hati.
theme|tema|The theme of the story is forgiveness.|Tema cerita itu adalah pengampunan.
symbol|simbol|A white dove is a symbol of peace.|Merpati putih adalah simbol perdamaian.
metaphor|metafora|A metaphor paints meaning with words.|Metafora melukis makna dengan kata-kata.
narrative|narasi / cerita|Her narrative of the journey moved us.|Narasinya tentang perjalanan itu menggerakkan kami.
theatre|teater|The theatre was full on Saturday night.|Teater itu penuh pada Sabtu malam.
cinema|bioskop / sinema|Cinema can teach history to children.|Bioskop bisa mengajarkan sejarah kepada anak.
concert|konser|The concert ended with a folk song.|Konser itu berakhir dengan lagu rakyat.
melody|melodi|A simple melody stays in the heart.|Melodi sederhana tinggal di hati.
rhythm|irama|Rhythm makes language easier to remember.|Irama membuat bahasa lebih mudah diingat.
painting|lukisan|The painting shows rice fields at dawn.|Lukisan itu menampilkan sawah saat fajar.
sculpture|patung / seni pahat|A sculpture of a farmer stands in the square.|Patung petani berdiri di alun-alun.
relationship|hubungan|A healthy relationship needs honest talk.|Hubungan yang sehat membutuhkan pembicaraan jujur.
marriage|pernikahan|Marriage is a promise kept daily.|Pernikahan adalah janji yang ditepati setiap hari.
divorce|perceraian|Divorce is painful for children most of all.|Perceraian paling menyakitkan bagi anak-anak.
nephew|keponakan laki-laki|My nephew starts school this year.|Keponakan laki-laki saya mulai sekolah tahun ini.
niece|keponakan perempuan|Her niece loves drawing animals.|Keponakan perempuannya suka menggambar hewan.
chore|tugas rumah tangga|Every child can do one small chore.|Setiap anak bisa melakukan satu tugas rumah kecil.
allowance|uang saku|His allowance teaches him to save.|Uang sakunya mengajarinya menabung.
invitation|undangan|We received an invitation to the wedding.|Kami menerima undangan ke pernikahan itu.
hospitality|keramahtamahan|Their hospitality made guests feel at home.|Keramahtamahan mereka membuat tamu merasa di rumah.
emotion|emosi|Every emotion carries a message.|Setiap emosi membawa pesan.
happiness|kebahagiaan|Happiness grows when shared with others.|Kebahagiaan tumbuh saat dibagi dengan orang lain.
sadness|kesedihan|Sadness is not weakness; it is human.|Kesedihan bukan kelemahan; itu manusiawi.
surprise|kejutan|The surprise party made her cry happily.|Pesta kejutan itu membuatnya menangis bahagia.
disgust|rasa jijik|Disgust protects us from rotten food.|Rasa jijik melindungi kita dari makanan busuk.
jealousy|kecemburuan|Jealousy poisons even good friendships.|Kecemburuan meracuni bahkan persahabatan yang baik.
pride|kebanggaan|Pride in honest work is healthy.|Kebanggaan pada kerja jujur itu sehat.
shame|rasa malu|Shame grows in silence and darkness.|Rasa malu tumbuh dalam diam dan gelap.
guilt|rasa bersalah|Guilt can teach us to repair harm.|Rasa bersalah bisa mengajar kita memperbaiki kerusakan.
embarrassment|rasa malu / canggung|Embarrassment passes faster than we fear.|Rasa canggung berlalu lebih cepat dari yang kita takutkan.
courage|keberanian|Courage is fear that keeps walking.|Keberanian adalah ketakutan yang tetap berjalan.
patience|kesabaran|Patience is strength under control.|Kesabaran adalah kekuatan yang terkendali.
kindness|kebaikan|Kindness costs little and heals much.|Kebaikan berbiaya kecil dan menyembuhkan banyak.
sympathy|simpati|Sympathy says: I feel with you.|Simpati berkata: aku merasakan bersamamu.
forgiveness|pengampunan|Forgiveness frees the heart that gives it.|Pengampunan membebaskan hati yang memberikannya.
gratitude|rasa syukur|Gratitude turns little into enough.|Rasa syukur mengubah yang sedikit menjadi cukup.
apology|permintaan maaf|A sincere apology repairs trust.|Permintaan maaf yang tulus memperbaiki kepercayaan.
disappointment|kekecewaan|Disappointment teaches us what we value.|Kekecewaan mengajar kita apa yang kita hargai.
ambitious|ambisius|An ambitious student sets clear goals.|Siswa ambisius menetapkan tujuan yang jelas.
energetic|penuh energi|Energetic children need space to play.|Anak penuh energi butuh ruang bermain.
optimistic|optimistis|Optimistic people look for solutions.|Orang optimistis mencari solusi.
reliable|dapat diandalkan|A reliable friend keeps promises.|Teman yang dapat diandalkan menepati janji.
sociable|suka bergaul|Sociable people enjoy meeting strangers.|Orang yang suka bergaul senang bertemu orang baru.
tolerant|toleran|Tolerant neighbours respect different beliefs.|Tetangga toleran menghormati keyakinan berbeda.
witty|jenaka / cerdas lucu|A witty answer made the class laugh.|Jawaban jenaka membuat kelas tertawa.
cheerful|ceria|Her cheerful voice lifts the whole office.|Suaranya yang ceria mengangkat semangat seluruh kantor.
identity|identitas|Language is part of our identity.|Bahasa adalah bagian dari identitas kita.
imagination|imajinasi|Imagination is the beginning of invention.|Imajinasi adalah awal penemuan.
creativity|kreativitas|Creativity grows when we play with ideas.|Kreativitas tumbuh saat kita bermain dengan ide.
logic|logika|Logic checks whether an argument holds.|Logika memeriksa apakah argumen itu kuat.
viewpoint|sudut pandang|Listen to another viewpoint before judging.|Dengarkan sudut pandang lain sebelum menilai.
acknowledge|mengakui|Acknowledge your mistake and fix it.|Akuilah kesalahanmu dan perbaiki.|acknowledged|acknowledged
admire|mengagumi|I admire her patience with children.|Saya mengagumi kesabarannya terhadap anak-anak.|admired|admired
adopt|mengadopsi / menerapkan|Adopt a simple habit and keep it.|Terapkan kebiasaan sederhana dan pertahankan.|adopted|adopted
advance|maju / memajukan|Advance one step every single day.|Majulah satu langkah setiap hari.|advanced|advanced
anticipate|mengantisipasi|Anticipate problems before they grow.|Antisipasilah masalah sebelum membesar.|anticipated|anticipated
appeal|memohon / menarik|Appeal to the manager politely.|Mohonlah kepada manajer dengan sopan.|appealed|appealed
appoint|menunjuk / mengangkat|Appoint a leader for the small team.|Tunjuk pemimpin untuk tim kecil itu.|appointed|appointed
approve|menyetujui|Approve the plan only when it is clear.|Setujui rencana hanya bila sudah jelas.|approved|approved
arrest|menangkap|Police arrest suspects with evidence.|Polisi menangkap tersangka dengan bukti.|arrested|arrested
assess|menilai|Assess your progress every week.|Nilailah kemajuanmu setiap minggu.|assessed|assessed
assign|menugaskan|Assign each person one clear task.|Tugaskan setiap orang satu tugas jelas.|assigned|assigned
assist|membantu|Assist your neighbour when you can.|Bantulah tetanggamu bila kamu bisa.|assisted|assisted
associate|menghubungkan / bergaul|Associate new words with pictures.|Hubungkan kata baru dengan gambar.|associated|associated
assume|menganggap / berasumsi|Do not assume; ask and check.|Jangan berasumsi; bertanya dan periksa.|assumed|assumed
assure|meyakinkan|Assure her that help is coming.|Yakinkan dia bahwa bantuan sedang datang.|assured|assured
attend|menghadiri|Attend class even when it rains.|Hadirilah kelas meski hujan.|attended|attended
attract|menarik|Kind words attract good friends.|Kata baik menarik teman yang baik.|attracted|attracted
award|menghadiahi / penghargaan|Award effort, not only results.|Hadiahi usaha, bukan hanya hasil.|awarded|awarded
broadcast|menyiarkan|They broadcast the news every evening.|Mereka menyiarkan berita setiap sore.|broadcast|broadcast
classify|mengklasifikasikan|Classify books by level and topic.|Klasifikasikan buku menurut level dan topik.|classified|classified
comfort|menghibur / kenyamanan|Comfort a crying child with patience.|Hiburlah anak yang menangis dengan sabar.|comforted|comforted
command|memerintah / perintah|Command respect by being fair.|Perintahlah rasa hormat dengan bersikap adil.|commanded|commanded
commit|berkomitmen / melakukan|Commit to ten minutes of study daily.|Berkomitmenlah belajar sepuluh menit setiap hari.|committed|committed
compose|menyusun / menggubah|Compose a short song about your village.|Gubahlah lagu pendek tentang desamu.|composed|composed
concern|kepedulian / menyangkut|Concern for others builds strong villages.|Kepedulian pada orang lain membangun desa kuat.|concerned|concerned
conduct|melakukan / perilaku|Conduct the survey honestly and kindly.|Lakukan survei dengan jujur dan baik.|conducted|conducted
confuse|membingungkan|Do not confuse speed with progress.|Jangan bingungkan kecepatan dengan kemajuan.|confused|confused
congratulate|memberi selamat|Congratulate your friend on her success.|Berilah selamat kepada temanmu atas keberhasilannya.|congratulated|congratulated
consult|berkonsultasi|Consult a doctor when fever stays.|Berkonsultasilah ke dokter bila demam menetap.|consulted|consulted
continue|melanjutkan|Continue learning even on busy days.|Teruslah belajar bahkan di hari sibuk.|continued|continued
convert|mengubah / mengonversi|Convert rupiah to dollars carefully.|Konversikan rupiah ke dolar dengan hati-hati.|converted|converted
criticize|mengkritik|Criticize ideas, never people.|Kritiklah ide, jangan pernah orangnya.|criticized|criticized
debate|berdebat / debat|Debate ideas with respect and evidence.|Debatkan ide dengan hormat dan bukti.|debated|debated
defeat|mengalahkan|Defeat fear by taking small steps.|Kalahkan ketakutan dengan langkah kecil.|defeated|defeated
defend|membela / mempertahankan|Defend the weak with calm words.|Belalah yang lemah dengan kata tenang.|defended|defended
define|mendefinisikan|Define the problem before solving it.|Definisikan masalah sebelum menyelesaikannya.|defined|defined
delete|menghapus|Delete old files to save space.|Hapus berkas lama untuk menghemat ruang.|deleted|deleted
deliver|mengantarkan / menyampaikan|Deliver the message before noon.|Sampaikan pesannya sebelum siang.|delivered|delivered
demonstrate|mendemonstrasikan|Demonstrate the method step by step.|Demonstrasikan metodenya langkah demi langkah.|demonstrated|demonstrated
deposit|menyetor / simpanan|Deposit your savings every Friday.|Setor tabunganmu setiap Jumat.|deposited|deposited
devote|mengabdikan / mencurahkan|Devote one hour to your family daily.|Curahkan satu jam untuk keluargamu setiap hari.|devoted|devoted
diagnose|mendiagnosis|Doctors diagnose illness from symptoms.|Dokter mendiagnosis penyakit dari gejala.|diagnosed|diagnosed
disappear|menghilang|Fear disappears when knowledge grows.|Ketakutan menghilang ketika pengetahuan tumbuh.|disappeared|disappeared
distribute|mendistribusikan|Distribute books to every village school.|Distribusikan buku ke setiap sekolah desa.|distributed|distributed
divide|membagi|Divide the work fairly among friends.|Bagilah pekerjaan secara adil di antara teman.|divided|divided
donate|menyumbang|Donate clothes you no longer wear.|Sumbangkan pakaian yang tidak lagi kamu pakai.|donated|donated
drag|menyeret|Do not drag heavy bags alone.|Jangan menyeret tas berat sendirian.|dragged|dragged
drift|mengapung terbawa arus|Leaves drift slowly down the river.|Daun mengapung pelan menyusuri sungai.|drifted|drifted
educate|mendidik|Educate girls and whole villages rise.|Didik anak perempuan dan seluruh desa bangkit.|educated|educated
elect|memilih (pemimpin)|Elect leaders who serve, not rule.|Pilih pemimpin yang melayani, bukan menguasai.|elected|elected
eliminate|menghilangkan|Eliminate waste from your daily routine.|Hilangkan pemborosan dari rutinitas harianmu.|eliminated|eliminated
embrace|merangkul / menerima|Embrace change with an open heart.|Rangkullah perubahan dengan hati terbuka.|embraced|embraced
emerge|muncul / timbul|New leaders emerge in hard times.|Pemimpin baru muncul di masa sulit.|emerged|emerged
encounter|menghadapi / bertemu|Encounter problems as lessons, not enemies.|Hadapi masalah sebagai pelajaran, bukan musuh.|encountered|encountered
engage|terlibat / melibatkan|Engage students with real questions.|Libatkan siswa dengan pertanyaan nyata.|engaged|engaged
escape|melarikan diri / lolos|Escape debt by spending wisely.|Loloslah dari utang dengan berbelanja bijak.|escaped|escaped
exceed|melebihi|Exceed your target by steady effort.|Lampaui targetmu dengan usaha tekun.|exceeded|exceeded
excuse|memaafkan / alasan|Excuse me, where is the library?|Permisi, di mana perpustakaannya?|excused|excused
express|mengungkapkan|Express gratitude in simple words.|Ungkapkan rasa syukur dengan kata sederhana.|expressed|expressed
generate|menghasilkan|Generate ideas by asking questions.|Hasilkan ide dengan bertanya.|generated|generated
glance|melirik|Glance at the clock before leaving.|Lirik jam sebelum pergi.|glanced|glanced
grant|mengabulkan / hibah|Grant permission to those who ask politely.|Kabulkan izin bagi yang meminta sopan.|granted|granted
grip|menggenggam erat|Grip the rope with both hands.|Genggam tali dengan kedua tangan.|gripped|gripped
guard|menjaga|Guard your time like treasure.|Jaga waktumu seperti harta.|guarded|guarded
harm|menyakiti / merugikan|Do not harm others with careless words.|Jangan sakiti orang lain dengan kata sembrono.|harmed|harmed
harvest|memanen / panen|Harvest rice when the grains turn gold.|Panen padi ketika bulirnya menguning.|harvested|harvested
hide|menyembunyikan|Hide your password from everyone.|Sembunyikan kata sandimu dari semua orang.|hid|hidden
honour|menghormati|Honour your parents with kind actions.|Hormati orang tuamu dengan tindakan baik.|honoured|honoured
hunt|berburu|Hunt for knowledge, not for praise.|Berburulah pengetahuan, bukan pujian.|hunted|hunted
illustrate|menggambarkan / mengilustrasikan|Illustrate your idea with a simple drawing.|Gambarkan idemu dengan gambar sederhana.|illustrated|illustrated
imitate|meniru|Imitate good speakers, then find your voice.|Tiru pembicara baik, lalu temukan suaramu.|imitated|imitated
implement|menerapkan|Implement the plan step by step.|Terapkan rencananya langkah demi langkah.|implemented|implemented
impose|memaksakan / memberlakukan|Do not impose your opinion on others.|Jangan paksakan pendapatmu kepada orang lain.|imposed|imposed
injure|melukai|Sharp tools can injure careless hands.|Alat tajam bisa melukai tangan sembrono.|injured|injured
inquire|bertanya / menanyakan|Inquire about the price before buying.|Tanyakan harganya sebelum membeli.|inquired|inquired
insert|memasukkan|Insert the card into the machine.|Masukkan kartunya ke mesin.|inserted|inserted
instruct|menginstruksikan / mengajar|Instruct children with patience and love.|Ajar anak dengan sabar dan cinta.|instructed|instructed
insult|menghina|Never insult a person who is learning.|Jangan pernah menghina orang yang sedang belajar.|insulted|insulted
interact|berinteraksi|Interact with native speakers online.|Berinteraksilah dengan penutur asli secara daring.|interacted|interacted
interpret|menafsirkan / menerjemahkan lisan|Interpret the meaning, not only the words.|Tafsirkan maknanya, bukan hanya kata-katanya.|interpreted|interpreted
irritate|mengiritasi / membuat kesal|Smoke can irritate your eyes.|Asap bisa mengiritasi matamu.|irritated|irritated
isolate|mengisolasi|Do not isolate yourself when sad.|Jangan isolasi dirimu saat sedih.|isolated|isolated
justify|membenarkan|Justify your answer with evidence.|Benarkan jawabanmu dengan bukti.|justified|justified
launch|meluncurkan|Launch your small business this month.|Luncurkan usaha kecilmu bulan ini.|launched|launched
lean|bersandar / condong|Lean on friends in hard times.|Bersandarlah pada teman di masa sulit.|leaned|leaned
limit|membatasi|Limit phone time before sleep.|Batasi waktu ponsel sebelum tidur.|limited|limited
load|memuat / beban|Load the truck carefully and slowly.|Muat truknya dengan hati-hati dan pelan.|loaded|loaded
loosen|melonggarkan|Loosen the rope before pulling.|Longgarkan talinya sebelum menarik.|loosened|loosened
memorize|menghafal|Memorize sentences, not single words.|Hafalkan kalimat, bukan kata lepas.|memorized|memorized
mention|menyebutkan|Mention one example in your answer.|Sebutkan satu contoh dalam jawabanmu.|mentioned|mentioned
merge|menggabungkan|Merge the two lists into one.|Gabungkan dua daftar itu menjadi satu.|merged|merged
migrate|bermigrasi|Birds migrate when seasons change.|Burung bermigrasi ketika musim berubah.|migrated|migrated
multiply|mengalikan / bertambah banyak|Multiply seven by eight carefully.|Kalikan tujuh dengan delapan hati-hati.|multiplied|multiplied
narrow|menyempit / sempit|Narrow your focus to one goal.|Persempit fokusmu ke satu tujuan.|narrowed|narrowed
notice|memperhatikan / pemberitahuan|Notice small progress every day.|Perhatikan kemajuan kecil setiap hari.|noticed|noticed
obey|mematuhi|Obey traffic rules to stay safe.|Patuhi aturan lalu lintas agar aman.|obeyed|obeyed
operate|mengoperasikan|Operate the machine only after training.|Operasikan mesin hanya setelah pelatihan.|operated|operated
organize|mengorganisasi / mengatur|Organize your desk before studying.|Atur mejamu sebelum belajar.|organized|organized
originate|berasal|Many words originate from Latin.|Banyak kata berasal dari bahasa Latin.|originated|originated
participate|berpartisipasi|Participate in class discussions actively.|Berpartisipasilah aktif dalam diskusi kelas.|participated|participated
perform|menampilkan / melakukan|Perform the song with confidence.|Tampilkan lagunya dengan percaya diri.|performed|performed
pledge|berjanji / janji|Pledge to help your village monthly.|Berjanjilah membantu desamu setiap bulan.|pledged|pledged
polish|memoles / mengilapkan|Polish your shoes before the interview.|Semir sepatumu sebelum wawancara.|polished|polished
pollute|mencemari|Factories must not pollute the river.|Pabrik tidak boleh mencemari sungai.|polluted|polluted
ponder|merenungkan|Ponder the question before answering.|Renungkan pertanyaannya sebelum menjawab.|pondered|pondered
possess|memiliki|Possess little, but value it deeply.|Miliki sedikit, tetapi hargai dengan dalam.|possessed|possessed
postpone|menunda|Do not postpone important health checks.|Jangan tunda pemeriksaan kesehatan penting.|postponed|postponed
practise|berlatih|Practise speaking ten minutes daily.|Berlatihlah berbicara sepuluh menit setiap hari.|practised|practised
praise|memuji / pujian|Praise effort to build confidence.|Pujilah usaha untuk membangun percaya diri.|praised|praised
proceed|melanjutkan / meneruskan|Proceed slowly when the road is wet.|Lanjutkan pelan-pelan saat jalan basah.|proceeded|proceeded
prohibit|melarang|Schools prohibit smoking near children.|Sekolah melarang merokok dekat anak.|prohibited|prohibited
prompt|mendorong / segera|Prompt feedback helps students improve.|Umpan balik segera membantu siswa membaik.|prompted|prompted
propose|mengusulkan|Propose a solution, not only a problem.|Usulkan solusi, bukan hanya masalah.|proposed|proposed
protest|memprotes / protes|Protest injustice with peaceful words.|Proteslah ketidakadilan dengan kata damai.|protested|protested
punish|menghukum|Punish the act, not the child's worth.|Hukum perbuatannya, bukan nilai anaknya.|punished|punished
quote|mengutip|Quote the source in your essay.|Kutip sumbernya dalam esaimu.|quoted|quoted
recognise|mengenali|Recognise your progress and celebrate it.|Kenali kemajuanmu dan rayakan.|recognised|recognised
record|mencatat / merekam|Record your voice and listen back.|Rekam suaramu dan dengarkan kembali.|recorded|recorded
reform|mereformasi / memperbaiki|Reform habits one by one.|Perbaiki kebiasaan satu per satu.|reformed|reformed
register|mendaftar|Register for the free class today.|Daftarkan diri ke kelas gratis hari ini.|registered|registered
reserve|memesan / cadangan|Reserve a seat before the train fills.|Pesan kursi sebelum kereta penuh.|reserved|reserved
reward|memberi hadiah / hadiah|Reward yourself after honest work.|Berilah hadiah dirimu setelah kerja jujur.|rewarded|rewarded
risk|mengambil risiko / risiko|Risk a little to learn a lot.|Ambil risiko sedikit untuk belajar banyak.|risked|risked
roast|memanggang|Roast the corn over a small fire.|Panggang jagungnya di atas api kecil.|roasted|roasted
rob|merampok|Thieves rob houses at night.|Pencuri merampok rumah pada malam hari.|robbed|robbed
ruin|merusak / kehancuran|Anger can ruin a good friendship.|Kemarahan bisa merusak persahabatan baik.|ruined|ruined
scatter|menyebarkan / berhamburan|Scatter seeds evenly on the soil.|Sebarkan benih merata di tanah.|scattered|scattered
scold|memarahi|Do not scold children for asking questions.|Jangan marahi anak karena bertanya.|scolded|scolded
scratch|menggaruk / goresan|Do not scratch the wound with dirty nails.|Jangan garuk luka dengan kuku kotor.|scratched|scratched
scream|berteriak|Do not scream at frightened children.|Jangan berteriak kepada anak yang ketakutan.|screamed|screamed
secure|mengamankan / aman|Secure your bag before the journey.|Amankan tasmu sebelum perjalanan.|secured|secured
shave|mencukur|Shave carefully with a clean blade.|Bercukurlah hati-hati dengan pisau bersih.|shaved|shaved
shine|bersinar|Let your good work shine quietly.|Biarkan kerja baikmu bersinar dengan tenang.|shone|shone
shock|mengejutkan / kejutan|Bad news can shock the whole family.|Kabar buruk bisa mengejutkan seluruh keluarga.|shocked|shocked
shrink|menyusut|Clothes shrink in very hot water.|Pakaian menyusut di air sangat panas.|shrank|shrunk
sigh|menghela napas|Do not sigh; ask for help instead.|Jangan menghela napas; mintalah bantuan saja.|sighed|sighed
silence|keheningan / membungkam|Silence can be wisdom, not fear.|Keheningan bisa jadi kebijaksanaan, bukan ketakutan.|silenced|silenced
sink|tenggelam / wastafel|Heavy stones sink in deep water.|Batu berat tenggelam di air dalam.|sank|sunk
slope|lereng / kemiringan|The slope is slippery after rain.|Lerengnya licin setelah hujan.|sloped|sloped
smash|menghancurkan|Do not smash the glass in anger.|Jangan hancurkan gelas karena marah.|smashed|smashed
smooth|menghaluskan / halus|Smooth the wood before painting it.|Haluskan kayunya sebelum mengecat.|smoothed|smoothed
snatch|merenggut / merebut|Do not snatch toys from smaller children.|Jangan rebut mainan dari anak lebih kecil.|snatched|snatched
soak|merendam|Soak the beans overnight before cooking.|Rendam kacangnya semalaman sebelum dimasak.|soaked|soaked
spare|menyisihkan / cadangan|Spare ten minutes for reading daily.|Sisihkan sepuluh menit untuk membaca setiap hari.|spared|spared
`,
  C1: `
abstract|abstrak / tidak nyata|Love is abstract, but its actions are real.|Cinta itu abstrak, tetapi tindakannya nyata.
notion|gagasan / anggapan|The notion that talent is enough is wrong.|Anggapan bahwa bakat saja cukup itu keliru.
framework|kerangka kerja / kerangka berpikir|A clear framework makes hard decisions easier.|Kerangka berpikir yang jelas membuat keputusan sulit lebih mudah.
assumption|asumsi / anggapan dasar|Check every assumption before you spend money.|Periksa setiap asumsi sebelum kamu mengeluarkan uang.
phenomenon|fenomena / gejala|Rain in the dry season is a strange phenomenon.|Hujan di musim kemarau adalah fenomena yang aneh.
criterion|kriteria / tolok ukur|Honesty is the first criterion for this job.|Kejujuran adalah kriteria pertama untuk pekerjaan ini.
mechanism|mekanisme / cara kerja|The mechanism of memory improves with sleep.|Mekanisme ingatan membaik dengan tidur.
dimension|dimensi / sisi|Time is a dimension we cannot buy back.|Waktu adalah dimensi yang tidak bisa kita beli kembali.
component|komponen / bagian penyusun|Trust is a key component of any team.|Kepercayaan adalah komponen kunci tim mana pun.
capacity|kapasitas / kemampuan menampung|The hall has a capacity of two hundred people.|Aula itu berkapasitas dua ratus orang.
potential|potensi / kemungkinan|Every child has potential that needs guidance.|Setiap anak punya potensi yang butuh bimbingan.
implication|implikasi / akibat tersirat|The implication of this rule is serious.|Implikasi aturan ini serius.
significance|arti penting / makna|Small habits have great significance over years.|Kebiasaan kecil punya arti penting besar selama bertahun-tahun.
priority|prioritas / yang didahulukan|Health must be your first priority.|Kesehatan harus jadi prioritas pertamamu.
technique|teknik / cara khusus|This technique helps you remember sentences.|Teknik ini membantumu mengingat kalimat.
procedure|prosedur / tata cara|Follow the procedure to avoid mistakes.|Ikuti prosedurnya untuk menghindari kesalahan.
sophisticated|canggih / rumit dan halus|A sophisticated phone still needs a simple owner.|Ponsel canggih tetap butuh pemilik yang sederhana.
comprehensive|menyeluruh / lengkap|The course is comprehensive, from zero to fluent.|Kursusnya menyeluruh, dari nol sampai lancar.
substantial|besar / cukup banyak|She made substantial progress in three months.|Ia membuat kemajuan besar dalam tiga bulan.
considerable|cukup besar / berarti|Learning a language takes considerable patience.|Belajar bahasa butuh kesabaran yang cukup besar.
inevitable|tidak terhindarkan / pasti terjadi|Change is inevitable, so prepare for it.|Perubahan tidak terhindarkan, jadi bersiaplah.
crucial|sangat penting / krusial|The first month is crucial for a new habit.|Bulan pertama sangat penting untuk kebiasaan baru.
fundamental|mendasar / paling dasar|Vocabulary is fundamental to speaking.|Kosakata itu mendasar untuk berbicara.
primary|utama / pertama|Her primary goal is to help her parents.|Tujuan utamanya adalah membantu orang tuanya.
secondary|sekunder / kedua|Money is secondary; health comes first.|Uang itu sekunder; kesehatan yang pertama.
initial|awal / permulaan|The initial step is always the hardest.|Langkah awal selalu yang paling sulit.
subsequent|berikutnya / sesudah itu|Subsequent lessons build on this one.|Pelajaran berikutnya dibangun di atas pelajaran ini.
prior|sebelumnya / lebih dulu|No prior experience is needed to start.|Tidak perlu pengalaman sebelumnya untuk mulai.
latter|yang terakhir disebut|Of tea and coffee, I prefer the latter.|Dari teh dan kopi, saya lebih suka yang terakhir disebut.
former|yang pertama disebut / mantan|The former teacher still visits our village.|Mantan guru itu masih mengunjungi desa kami.
advocate|menganjurkan / pendukung|I advocate daily practice for every learner.|Saya menganjurkan latihan harian untuk setiap pembelajar.|advocated|advocated
allocate|mengalokasikan / menyisihkan|Allocate thirty minutes a day for English.|Alokasikan tiga puluh menit sehari untuk bahasa Inggris.|allocated|allocated
assert|menegaskan / menyatakan dengan tegas|Assert your needs calmly and clearly.|Tegaskan kebutuhanmu dengan tenang dan jelas.|asserted|asserted
attain|mencapai / meraih|You can attain fluency with steady practice.|Kamu bisa mencapai kelancaran dengan latihan tetap.|attained|attained
attribute|mengaitkan / sifat|Attribute success to effort, not luck.|Kaitkan keberhasilan dengan usaha, bukan keberuntungan.|attributed|attributed
conceive|membayangkan / memikirkan|Conceive a future where you speak with confidence.|Bayangkan masa depan saat kamu bicara dengan percaya diri.|conceived|conceived
confront|menghadapi / berhadapan|Confront your fear in small steps.|Hadapi rasa takutmu dalam langkah kecil.|confronted|confronted
consent|persetujuan / menyetujui|Ask for consent before recording someone.|Minta persetujuan sebelum merekam seseorang.|consented|consented
constitute|membentuk / merupakan|Small wins constitute real progress.|Kemenangan kecil merupakan kemajuan nyata.|constituted|constituted
consume|mengonsumsi / memakai habis|Consume less news and more books.|Konsumsi lebih sedikit berita dan lebih banyak buku.|consumed|consumed
contend|berpendapat / bersaing|Experts contend that sleep aids memory.|Para ahli berpendapat tidur membantu ingatan.|contended|contended
contradict|bertentangan / menyangkal|Do not contradict yourself in one speech.|Jangan bertentangan dengan dirimu sendiri dalam satu pidato.|contradicted|contradicted
contribute|berkontribusi / menyumbang|Everyone can contribute one good idea.|Setiap orang bisa menyumbang satu ide baik.|contributed|contributed
convey|menyampaikan|Convey your message in simple words.|Sampaikan pesanmu dengan kata sederhana.|conveyed|conveyed
cooperate|bekerja sama|Villages cooperate to build the bridge.|Desa-desa bekerja sama membangun jembatan.|cooperated|cooperated
coordinate|mengkoordinasikan / mengatur bersama|Coordinate the team before the event starts.|Koordinasikan tim sebelum acara dimulai.|coordinated|coordinated
correspond|sesuai / berkorespondensi|Your words should correspond to your actions.|Kata-katamu harus sesuai dengan tindakanmu.|corresponded|corresponded
counter|menangkal / membalas argumen|Counter criticism with calm evidence.|Tangkal kritik dengan bukti yang tenang.|countered|countered
derive|berasal / menurunkan|Many English words derive from Latin.|Banyak kata Inggris berasal dari bahasa Latin.|derived|derived
designate|menunjuk / menetapkan|Designate one corner for studying.|Tetapkan satu sudut untuk belajar.|designated|designated
diminish|berkurang / mengecilkan|Fear will diminish with practice.|Rasa takut akan berkurang dengan latihan.|diminished|diminished
distinguish|membedakan|Distinguish fact from opinion.|Bedakan fakta dari pendapat.|distinguished|distinguished
dominate|mendominasi / menguasai|Do not let fear dominate your day.|Jangan biarkan rasa takut mendominasi harimu.|dominated|dominated
emphasize|menekankan|Emphasize meaning, not perfection.|Tekankan makna, bukan kesempurnaan.|emphasized|emphasized
equivalent|setara / sama nilainya|Silence is not equivalent to agreement.|Diam tidak setara dengan setuju.
exclude|mengecualikan / tidak memasukkan|Exclude distractions from your study time.|Kecualikan gangguan dari waktu belajarmu.|excluded|excluded
execute|melaksanakan / mengeksekusi|Execute the plan one step at a time.|Laksanakan rencananya selangkah demi selangkah.|executed|executed
exhibit|memamerkan / menunjukkan|Exhibit your work with quiet pride.|Pamerkan karyamu dengan bangga yang tenang.|exhibited|exhibited
exploit|memanfaatkan / mengeksploitasi|Exploit every chance to speak English.|Manfaatkan setiap kesempatan bicara bahasa Inggris.|exploited|exploited
facilitate|memfasilitasi / memudahkan|Good tools facilitate daily learning.|Alat yang baik memudahkan belajar harian.|facilitated|facilitated
formulate|merumuskan|Formulate your question before asking.|Rumuskan pertanyaanmu sebelum bertanya.|formulated|formulated
highlight|menyoroti / bagian terpenting|Highlight the words you want to remember.|Soroti kata yang ingin kamu ingat.|highlighted|highlighted
imply|mengisyaratkan / menyiratkan|His silence may imply disagreement.|Diamnya mungkin menyiratkan ketidaksetujuan.|implied|implied
incorporate|memasukkan / menggabungkan|Incorporate new words into your sentences.|Masukkan kata baru ke dalam kalimatmu.|incorporated|incorporated
infer|menyimpulkan dari petunjuk|Infer the meaning from the whole sentence.|Simpulkan maknanya dari seluruh kalimat.|inferred|inferred
initiate|memulai / memprakarsai|Initiate the conversation with a smile.|Mulailah percakapan dengan senyuman.|initiated|initiated
innovate|berinovasi / membuat cara baru|Small shops innovate to survive.|Toko kecil berinovasi untuk bertahan.|innovated|innovated
inspect|memeriksa dengan teliti|Inspect your work before sending it.|Periksa pekerjaanmu dengan teliti sebelum mengirimnya.|inspected|inspected
integrate|mengintegrasikan / menyatukan|Integrate English into your daily routine.|Satukan bahasa Inggris ke rutinitas harianmu.|integrated|integrated
intervene|campur tangan / menengahi|Intervene early before a problem grows.|Campur tanganlah lebih awal sebelum masalah membesar.|intervened|intervened
label|label / memberi label|Label each box so you can find things.|Beri label tiap kotak agar mudah menemukan barang.|labeled|labeled
maintain|mempertahankan / merawat|Maintain your streak with tiny daily effort.|Pertahankan rentetan harimu dengan usaha kecil harian.|maintained|maintained
manipulate|memanipulasi / mengendalikan dengan licik|Do not manipulate people with fear.|Jangan memanipulasi orang dengan rasa takut.|manipulated|manipulated
modify|memodifikasi / mengubah sedikit|Modify the plan when life changes.|Modifikasi rencananya saat hidup berubah.|modified|modified
monitor|memantau|Monitor your progress every Sunday.|Pantau kemajuanmu setiap hari Minggu.|monitored|monitored
motivate|memotivasi|Small wins motivate us to continue.|Kemenangan kecil memotivasi kita melanjutkan.|motivated|motivated
nominate|mencalonkan / menominasikan|Nominate a friend for the award.|Calonkan teman untuk penghargaan itu.|nominated|nominated
quantify|mengukur dengan angka|Quantify your study minutes honestly.|Ukur menit belajarmu dengan angka secara jujur.|quantified|quantified
regulate|mengatur / meregulasi|Regulate phone time before sleep.|Atur waktu ponsel sebelum tidur.|regulated|regulated
reinforce|memperkuat|Review will reinforce your memory.|Ulangan akan memperkuat ingatanmu.|reinforced|reinforced
remark|komentar / berkomentar|Her remark made everyone think.|Komentarnya membuat semua orang berpikir.|remarked|remarked
render|menjadikan / memberikan|Practice will render hard words familiar.|Latihan akan menjadikan kata sulit terasa akrab.|rendered|rendered
resign|mengundurkan diri / mundur|He chose to resign rather than lie.|Ia memilih mundur daripada berbohong.|resigned|resigned
severe|parah / berat|A severe storm damaged the bridge.|Badai parah merusak jembatan itu.
signify|menandakan / berarti|A nod can signify agreement.|Anggukan bisa menandakan persetujuan.|signified|signified
simulate|mensimulasikan / menirukan keadaan|Simulate an interview with a friend.|Simulasikan wawancara dengan teman.|simulated|simulated
specify|menyebutkan dengan jelas / merinci|Specify the time and place clearly.|Sebutkan waktu dan tempatnya dengan jelas.|specified|specified
sponsor|sponsor / mensponsori|A local shop will sponsor the class.|Toko lokal akan mensponsori kelas itu.|sponsored|sponsored
squeeze|memeras / menekan|Squeeze the lemon into the tea.|Peras lemonnya ke dalam teh.|squeezed|squeezed
stabilize|menstabilkan|Sleep helps stabilize your mood.|Tidur membantu menstabilkan suasana hatimu.|stabilized|stabilized
stimulate|merangsang / menstimulasi|Questions stimulate the mind.|Pertanyaan merangsang pikiran.|stimulated|stimulated
strengthen|memperkuat / menguatkan|Exercise will strengthen your body.|Olahraga akan menguatkan tubuhmu.|strengthened|strengthened
substitute|pengganti / menggantikan|No substitute exists for daily practice.|Tidak ada pengganti untuk latihan harian.|substituted|substituted
suffer|menderita|Many suffer in silence; ask them gently.|Banyak yang menderita dalam diam; tanyakan dengan lembut.|suffered|suffered
summarize|meringkas|Summarize the lesson in two sentences.|Ringkas pelajarannya dalam dua kalimat.|summarized|summarized
supervise|mengawasi / membimbing|Teachers supervise the children's games.|Guru mengawasi permainan anak-anak.|supervised|supervised
supplement|suplemen / pelengkap|Videos supplement the main lessons.|Video melengkapi pelajaran utama.|supplemented|supplemented
suppose|mengira / seandainya|Suppose you could speak fluently tomorrow.|Seandainya kamu bisa bicara lancar besok.|supposed|supposed
surrender|menyerah / menyerahkan|Never surrender your dream to fear.|Jangan pernah menyerahkan mimpimu pada takut.|surrendered|surrendered
surround|mengelilingi / dikelilingi|Surround yourself with kind people.|Kelilingi dirimu dengan orang baik.|surrounded|surrounded
survive|bertahan hidup / selamat|Plants survive with little water here.|Tanaman bertahan dengan sedikit air di sini.|survived|survived
sustain|mempertahankan / menopang|Habits sustain motivation on hard days.|Kebiasaan menopang motivasi di hari berat.|sustained|sustained
tackle|menangani / mengatasi|Tackle one problem at a time.|Tangani satu masalah dalam satu waktu.|tackled|tackled
tend|cenderung|Tired people tend to make mistakes.|Orang capek cenderung membuat kesalahan.|tended|tended
threaten|mengancam|Floods threaten the low villages.|Banjir mengancam desa-desa rendah.|threatened|threatened
tolerate|mentoleransi / menoleransi|Tolerate mistakes while you learn.|Toleransilah kesalahan selagi kamu belajar.|tolerated|tolerated
trace|menelusuri / jejak|Trace the root of the problem.|Telusuri akar masalahnya.|traced|traced
transform|mengubah total / mentransformasi|Reading can transform a quiet mind.|Membaca bisa mengubah total pikiran yang tenang.|transformed|transformed
transmit|mengirimkan / menularkan|Mosquitoes transmit disease in rainy months.|Nyamuk menularkan penyakit di bulan hujan.|transmitted|transmitted
trigger|pemicu / memicu|One word can trigger a memory.|Satu kata bisa memicu ingatan.|triggered|triggered
undermine|melemahkan dari dalam / merongrong|Doubt can undermine a good plan.|Keraguan bisa melemahkan rencana baik.|undermined|undermined
undertake|mengambil tugas / menjalani|Undertake the project with a clear heart.|Jalani proyeknya dengan hati yang jelas.|undertook|undertaken
unify|menyatukan|A shared goal can unify the village.|Tujuan bersama bisa menyatukan desa.|unified|unified
upgrade|meningkatkan / memperbarui|Upgrade your skills before your phone.|Tingkatkan keterampilanmu sebelum ponselmu.|upgraded|upgraded
urge|mendesak / dorongan kuat|I urge you to start today.|Saya mendesakmu mulai hari ini.|urged|urged
utilize|memanfaatkan / menggunakan|Utilize spare minutes for listening.|Manfaatkan menit sisa untuk mendengarkan.|utilized|utilized
validate|memvalidasi / membuktikan sah|Data will validate your progress.|Data akan membuktikan kemajuanmu.|validated|validated
vary|bervariasi / berubah-ubah|Prices vary from shop to shop.|Harga bervariasi dari toko ke toko.|varied|varied
violate|melanggar|Do not violate the rules of the road.|Jangan melanggar aturan jalan.|violated|violated
volunteer|relawan / menjadi relawan|Volunteer to teach children on Sundays.|Jadilah relawan mengajar anak pada hari Minggu.|volunteered|volunteered
weaken|melemahkan / melemah|Hunger can weaken the body quickly.|Lapar bisa melemahkan tubuh dengan cepat.|weakened|weakened
withdraw|menarik diri / menarik uang|Withdraw from noise to think clearly.|Tarik dirimu dari kebisingan untuk berpikir jernih.|withdrew|withdrawn
yield|menghasilkan / mengalah|Patience will yield sweet results.|Kesabaran akan menghasilkan hasil manis.|yielded|yielded
abandon|meninggalkan / mengabaikan|Do not abandon a good habit too soon.|Jangan tinggalkan kebiasaan baik terlalu cepat.|abandoned|abandoned
abolish|menghapuskan / meniadakan|The school will abolish unfair fees.|Sekolah akan menghapuskan biaya yang tidak adil.|abolished|abolished
absorb|menyerap|Children absorb language like sponges.|Anak menyerap bahasa seperti spons.|absorbed|absorbed
accelerate|mempercepat|Review can accelerate your memory.|Ulangan bisa mempercepat ingatanmu.|accelerated|accelerated
accommodate|menampung / mengakomodasi|The hall can accommodate three hundred guests.|Aula itu bisa menampung tiga ratus tamu.|accommodated|accommodated
accomplish|menyelesaikan / mencapai|You can accomplish much with daily steps.|Kamu bisa menyelesaikan banyak hal dengan langkah harian.|accomplished|accomplished
accumulate|mengumpulkan / menumpuk|Small savings accumulate into capital.|Tabungan kecil menumpuk menjadi modal.|accumulated|accumulated
accuse|menuduh|Do not accuse without evidence.|Jangan menuduh tanpa bukti.|accused|accused
administer|mengelola / memberikan (obat)|Nurses administer medicine carefully.|Perawat memberikan obat dengan hati-hati.|administered|administered
alter|mengubah|One decision can alter your future.|Satu keputusan bisa mengubah masa depanmu.|altered|altered
amend|memperbaiki / mengubah (aturan)|Amend the rule if it harms people.|Perbaiki aturannya jika merugikan orang.|amended|amended
barrier|penghalang / hambatan|Fear is a barrier, not a wall.|Takut adalah hambatan, bukan tembok.
behalf|atas nama / demi|I speak on behalf of my parents.|Saya bicara atas nama orang tua saya.
bonus|bonus / tambahan|The bonus helped his family this month.|Bonus itu membantu keluarganya bulan ini.
bother|mengganggu / repot|Do not bother others with loud music.|Jangan ganggu orang lain dengan musik keras.|bothered|bothered
boundary|batas / perbatasan|Set a boundary for phone time.|Tetapkan batas untuk waktu ponsel.
burden|beban|Debt is a heavy burden for families.|Utang adalah beban berat bagi keluarga.
bureaucracy|birokrasi|Bureaucracy slows down good ideas.|Birokrasi memperlambat ide baik.
capable|mampu / sanggup|You are capable of more than you think.|Kamu mampu lebih dari yang kamu kira.
capital|modal / ibu kota|Small capital can start a honest shop.|Modal kecil bisa memulai toko yang jujur.
category|kategori / golongan|Put each word in its category.|Masukkan tiap kata ke kategorinya.
cease|berhenti / menghentikan|Cease complaining and start acting.|Berhentilah mengeluh dan mulailah bertindak.|ceased|ceased
characteristic|ciri khas / karakteristik|Patience is her best characteristic.|Kesabaran adalah ciri khas terbaiknya.
charity|amal / lembaga amal|Charity begins with a kind heart.|Amal dimulai dari hati yang baik.
circumstance|keadaan / situasi|Your circumstance does not define you.|Keadaanmu tidak menentukan dirimu.
cite|mengutip / menyebutkan sumber|Cite your source in the essay.|Kutip sumbermu dalam esai itu.|cited|cited
civil|sipil / beradab|Keep the debate civil and calm.|Jaga debatnya tetap beradab dan tenang.
clause|klausa / pasal|Read every clause in the contract.|Baca setiap pasal dalam kontrak itu.
clinic|klinik|The clinic opens at seven in the morning.|Kliniknya buka jam tujuh pagi.
collapse|runtuh / ambruk|The old bridge may collapse in floods.|Jembatan tua itu bisa runtuh saat banjir.|collapsed|collapsed
commerce|perdagangan / niaga|Commerce connects villages to cities.|Perdagangan menghubungkan desa ke kota.
committee|panitia / komite|The committee meets every Friday.|Panitianya bertemu setiap hari Jumat.
compensate|memberi ganti rugi / mengompensasi|The company will compensate the farmers.|Perusahaan akan memberi ganti rugi kepada petani.|compensated|compensated
complement|melengkapi / pelengkap|Reading and listening complement each other.|Membaca dan mendengarkan saling melengkapi.|complemented|complemented
complex|rumit / kompleks|A complex problem needs simple steps.|Masalah rumit butuh langkah sederhana.
comply|mematuhi|Comply with the safety rules.|Patuhi aturan keselamatannya.|complied|complied
compound|senyawa / gabungan; memperparah|Water is a compound of two gases.|Air adalah senyawa dari dua gas.|compounded|compounded
comprise|terdiri dari / mencakup|The course comprises eighty-one lessons.|Kursusnya terdiri dari delapan puluh satu pelajaran.|comprised|comprised
compute|menghitung|Compute the cost before you buy.|Hitung biayanya sebelum kamu membeli.|computed|computed
concrete|nyata / konkret; beton|Give a concrete example, not a slogan.|Beri contoh nyata, bukan slogan.
conference|konferensi / pertemuan besar|Teachers attend a conference each year.|Guru menghadiri konferensi tiap tahun.
conscious|sadar / menyadari|Be conscious of your breathing.|Sadarilah napasmu.
consequent|akibatnya / yang menyusul|Hard work and consequent success go together.|Kerja keras dan keberhasilan yang menyusul berjalan bersama.
conserve|menghemat / melestarikan|Conserve water in the dry season.|Hemat air di musim kemarau.|conserved|conserved
constant|tetap / terus-menerus|Constant practice beats rare talent.|Latihan tetap mengalahkan bakat yang jarang dipakai.
contact|kontak / menghubungi|Keep contact with old friends.|Jaga kontak dengan teman lama.|contacted|contacted
contemporary|kontemporer / masa kini|Contemporary music uses old melodies too.|Musik masa kini memakai melodi lama juga.
content|isi / kandungan; puas|The content of the book is practical.|Isi bukunya praktis.
context|konteks / latar kalimat|Words live best inside context.|Kata hidup paling baik di dalam konteks.
contrast|kontras / perbedaan jelas|The contrast between rich and poor is sharp.|Kontras antara kaya dan miskin itu tajam.|contrasted|contrasted
controversy|kontroversi / perdebatan panas|The new rule caused controversy.|Aturan baru itu menimbulkan kontroversi.
convention|konvensi / kebiasaan umum; pertemuan|By convention, we greet elders first.|Menurut kebiasaan umum, kita menyapa yang lebih tua dulu.
cope|mengatasi / bertahan menghadapi|Learn to cope with stress calmly.|Belajarlah mengatasi stres dengan tenang.|coped|coped
core|inti / bagian tengah|Honesty is the core of her character.|Kejujuran adalah inti karakternya.
corporate|korporat / perusahaan besar|Corporate jobs demand clear English.|Pekerjaan korporat menuntut bahasa Inggris yang jelas.
correlate|berkorelasi / berhubungan|Sleep and memory correlate strongly.|Tidur dan ingatan berkorelasi kuat.|correlated|correlated
council|dewan|The village council meets tonight.|Dewan desa bertemu malam ini.
counsel|nasihat / menasihati|Seek counsel before big decisions.|Mintalah nasihat sebelum keputusan besar.|counselled|counselled
counterpart|padanan / pihak sepadan|Her counterpart in Jakarta agreed.|Pihak sepadannya di Jakarta setuju.
crew|kru / awak|The crew repaired the boat together.|Krunya memperbaiki perahu bersama.
crisis|krisis|A crisis reveals true character.|Krisis mengungkapkan karakter sejati.
current|arus; saat ini|The current of the river is strong.|Arus sungainya kuat.
curve|lengkungan / kurva|The road follows a gentle curve.|Jalannya mengikuti lengkungan lembut.|curved|curved
cycle|siklus / daur|Sleep follows a natural cycle.|Tidur mengikuti siklus alami.
decade|dekade / sepuluh tahun|A decade of practice changes everything.|Satu dekade latihan mengubah segalanya.
decline|menurun / menolak dengan sopan|Prices decline after the harvest.|Harga menurun sesudah panen.|declined|declined
dedicate|mendedikasikan / mengabdikan|Dedicate this year to your parents.|Dedikasikan tahun ini untuk orang tuamu.|dedicated|dedicated
dense|padat / lebat|The dense forest hides many birds.|Hutan lebat menyembunyikan banyak burung.
depart|berangkat / meninggalkan|Trains depart from platform two.|Kereta berangkat dari peron dua.|departed|departed
descend|turun|We descend the mountain before dark.|Kami turun gunung sebelum gelap.|descended|descended
dilemma|dilema / pilihan sulit|Choosing between jobs is a dilemma.|Memilih antara pekerjaan adalah dilema.
disability|disabilitas / keterbatasan fisik|Disability does not limit dignity.|Disabilitas tidak membatasi martabat.
distance|jarak|Distance cannot break true friendship.|Jarak tidak bisa memutus persahabatan sejati.
distinct|berbeda jelas / khas|Each village has a distinct accent.|Setiap desa punya aksen khas.
diverse|beragam|Indonesia has diverse cultures and foods.|Indonesia punya budaya dan makanan beragam.
domain|ranah / bidang|Language is the domain of patient practice.|Bahasa adalah ranah latihan sabar.
dose|dosis / takaran|Take the right dose of medicine.|Minum dosis obat yang tepat.
doubt|keraguan / meragukan|Doubt grows when practice stops.|Keraguan tumbuh saat latihan berhenti.|doubted|doubted
draft|draf / rancangan awal|Write a draft before the final essay.|Tulis draf sebelum esai final.|drafted|drafted
drain|menguras / saluran air|Rain will drain into the river.|Hujan akan mengalir ke sungai.|drained|drained
drama|drama / sandiwara|Life has enough drama without gossip.|Hidup sudah cukup drama tanpa gosip.
dread|ketakutan besar / sangat takut|Many dread speaking in public.|Banyak orang sangat takut bicara di depan umum.|dreaded|dreaded
drill|latihan berulang / bor|A daily drill makes sentences automatic.|Latihan berulang harian membuat kalimat otomatis.|drilled|drilled
drown|tenggelam (orang)|Never swim alone; you could drown.|Jangan berenang sendiri; kamu bisa tenggelam.|drowned|drowned
dump|membuang / tempat pembuangan|Do not dump rubbish into the river.|Jangan buang sampah ke sungai.|dumped|dumped
duty|kewajiban / tugas|Caring for parents is a noble duty.|Merawat orang tua adalah kewajiban mulia.
dynamic|dinamis / penuh tenaga|A dynamic teacher keeps class alive.|Guru dinamis membuat kelas tetap hidup.
ecology|ekologi / ilmu lingkungan|Ecology teaches balance in nature.|Ekologi mengajarkan keseimbangan di alam.
edge|tepi / keunggulan kecil|Daily practice gives you an edge.|Latihan harian memberimu keunggulan kecil.
effort|usaha|Honest effort never truly fails.|Usaha jujur tidak pernah benar-benar gagal.
elaborate|menjelaskan rinci / rumit|Elaborate your answer with an example.|Jelaskan jawabanmu rinci dengan contoh.|elaborated|elaborated
elegant|elegan / anggun|Simple words can be elegant.|Kata sederhana bisa elegan.
element|unsur / elemen|Trust is an element of love.|Kepercayaan adalah unsur cinta.
elite|elit / kelompok terbaik|Elite athletes train every single day.|Atlet elit berlatih setiap hari.
elsewhere|di tempat lain|Seek knowledge here and elsewhere.|Carilah ilmu di sini dan di tempat lain.
emergency|keadaan darurat|Keep savings for an emergency.|Simpan tabungan untuk keadaan darurat.
emphasis|penekanan / tekanan|Put emphasis on meaning, not speed.|Beri penekanan pada makna, bukan kecepatan.
endure|bertahan / menahan|Endure hard days with quiet hope.|Bertahanlah di hari berat dengan harapan tenang.|endured|endured
engine|mesin|The engine of growth is habit.|Mesin pertumbuhan adalah kebiasaan.
enormous|sangat besar / raksasa|Small steps have enormous power.|Langkah kecil punya kekuatan sangat besar.
enterprise|usaha / perusahaan|A family enterprise can employ neighbours.|Usaha keluarga bisa mempekerjakan tetangga.
entire|seluruh / utuh|Read the entire story before judging.|Baca seluruh ceritanya sebelum menilai.
entry|masuk / pintu masuk; entri|Entry to the library is free.|Masuk ke perpustakaan itu gratis.
episode|episode / bagian cerita|Each episode teaches one lesson.|Setiap episode mengajarkan satu pelajaran.
equal|sama / setara|All children deserve equal chances.|Semua anak layak mendapat kesempatan setara.|equalled|equalled
equip|melengkapi / membekali|Equip yourself with useful sentences.|Bekali dirimu dengan kalimat berguna.|equipped|equipped
era|era / zaman|We live in an era of fast information.|Kita hidup di era informasi cepat.
estate|tanah milik / perkebunan besar|The estate employs many local workers.|Perkebunan besar itu mempekerjakan banyak pekerja lokal.
ethics|etika|Ethics guide honest business.|Etika membimbing bisnis jujur.
eventual|pada akhirnya / yang akhirnya terjadi|Eventual success rewards patient people.|Keberhasilan pada akhirnya memberi hadiah pada orang sabar.
evident|jelas terlihat / nyata|Her progress is evident to everyone.|Kemajuannya jelas terlihat oleh semua orang.
evolve|berkembang / berevolusi|Languages evolve with their speakers.|Bahasa berkembang bersama penuturnya.|evolved|evolved
exact|tepat / persis|Give the exact time, please.|Beri waktu yang tepat, ya.
expert|ahli / pakar|An expert was once a beginner.|Seorang ahli dulu pernah jadi pemula.
external|luar / eksternal|External noise cannot stop inner focus.|Kebisingan luar tidak bisa menghentikan fokus dalam.
extract|mengambil / ekstrak|Extract the main idea from the text.|Ambil ide utama dari teks itu.|extracted|extracted
extraordinary|luar biasa|Ordinary days can hold extraordinary lessons.|Hari biasa bisa menyimpan pelajaran luar biasa.
factor|faktor|Sleep is a factor in memory.|Tidur adalah faktor dalam ingatan.
faculty|fakultas / kemampuan mental|The faculty of language grows with use.|Kemampuan berbahasa tumbuh dengan pemakaian.
faint|lemah / samar; pingsan|A faint voice called from far away.|Suara samar memanggil dari jauh.|fainted|fainted
faith|iman / keyakinan|Faith in effort keeps us moving.|Keyakinan pada usaha membuat kita terus bergerak.
familiar|akrab / sudah kenal|Familiar words feel like old friends.|Kata yang akrab terasa seperti teman lama.
famine|kelaparan besar / paceklik|Famine taught villages to store rice.|Paceklik mengajarkan desa menyimpan beras.
fancy|mewah / menginginkan|She does not fancy expensive clothes.|Ia tidak menginginkan pakaian mahal.|fancied|fancied
fare|tarif / ongkos|The bus fare rose this year.|Tarif bus naik tahun ini.
fatal|fatal / mematikan|A fatal mistake can be avoided with care.|Kesalahan fatal bisa dihindari dengan hati-hati.
fate|nasib / takdir|Your fate is shaped by daily choices.|Nasibmu dibentuk pilihan harian.
favour|bantuan / kebaikan; mendukung|Do me a favour and listen first.|Tolong saya dan dengarkan dulu.|favoured|favoured
federal|federal / pemerintah pusat|Federal roads connect big cities.|Jalan federal menghubungkan kota besar.
fee|biaya / iuran|The course fee is free for villagers.|Biaya kursusnya gratis untuk warga desa.
feed|memberi makan / umpan|Feed your mind with good stories.|Beri makan pikiranmu dengan cerita baik.|fed|fed
fellow|sesama / kawan|Help your fellow learners every week.|Bantu sesama pembelajarmu setiap minggu.
fence|pagar|A fence protects the young plants.|Pagar melindungi tanaman muda.
scrutiny|pemeriksaan teliti / pengawasan ketat|Public money deserves public scrutiny.|Uang publik layak mendapat pemeriksaan teliti publik.
sanction|sanksi / persetujuan resmi|The sanction punished the cheating company.|Sanksi itu menghukum perusahaan yang curang.|sanctioned|sanctioned
scenario|skenario / gambaran keadaan|Imagine a scenario where you speak fluently.|Bayangkan skenario saat kamu bicara lancar.
scheme|skema / rencana|A savings scheme helps poor families.|Skema tabungan membantu keluarga miskin.
scope|ruang lingkup / cakupan|The scope of this course is wide.|Ruang lingkup kursus ini luas.
script|naskah / skrip|Read the script aloud three times.|Baca naskahnya keras-keras tiga kali.
segment|segmen / bagian|Study one segment at a time.|Pelajari satu segmen dalam satu waktu.
seize|merebut / memanfaatkan kesempatan|Seize the chance to speak today.|Manfaatkan kesempatan bicara hari ini.|seized|seized
seminar|seminar|The seminar teaches public speaking basics.|Seminar itu mengajarkan dasar bicara di depan umum.
sensitive|sensitif / peka|Be sensitive to other people's feelings.|Pekalah terhadap perasaan orang lain.
sequence|urutan / rangkaian|Follow the sequence of lessons in order.|Ikuti urutan pelajarannya berurutan.
series|seri / rangkaian|A series of small wins builds confidence.|Rangkaian kemenangan kecil membangun percaya diri.
session|sesi|Each session lasts only eight minutes.|Setiap sesi hanya delapan menit.
shade|naungan / bayangan; corak|Rest in the shade of the mango tree.|Istirahatlah di naungan pohon mangga.
shadow|bayangan|Your shadow follows you at noon.|Bayanganmu mengikutimu di tengah hari.
shallow|dangkal|Shallow water is safe for children.|Air dangkal aman untuk anak.
shatter|hancur berkeping / memecahkan|Glass can shatter if it falls.|Kaca bisa hancur berkeping jika jatuh.|shattered|shattered
sheer|semata-mata / belaka; curam|Sheer practice made him fluent.|Semata-mata latihan membuatnya lancar.
sheet|lembaran / seprai|Write on a clean sheet of paper.|Tulislah di lembaran kertas bersih.
shelf|rak|Put the books back on the shelf.|Kembalikan buku ke rak.
shell|cangkang / kulit kerang|The shell protects the snail.|Cangkang melindungi siput.
ship|kapal / mengirim|The ship carries rice to islands.|Kapal itu membawa beras ke pulau-pulau.|shipped|shipped
shore|pantai / tepi laut|Waves kiss the shore every morning.|Ombak mencium pantai setiap pagi.
shower|hujan sebentar / mandi pancuran|A short shower cooled the afternoon.|Hujan sebentar menyejukkan sore itu.|showered|showered
sight|penglihatan / pemandangan|The sight of sunrise gives hope.|Pemandangan matahari terbit memberi harapan.
silent|diam / sunyi|Silent reading still builds vocabulary.|Membaca diam tetap membangun kosakata.
silk|sutra|Silk feels smooth on the skin.|Sutra terasa halus di kulit.
similar|mirip / serupa|Similar words are easy to confuse.|Kata yang mirip mudah tertukar.
single|tunggal / satu-satunya|A single sentence can change a day.|Satu kalimat tunggal bisa mengubah hari.
site|situs / lokasi|The building site is near the river.|Lokasi bangunannya dekat sungai.
situation|situasi / keadaan|Every situation teaches something.|Setiap situasi mengajarkan sesuatu.
sketch|sketsa / gambar kasar|Draw a sketch of your dream house.|Gambar sketsa rumah impianmu.|sketched|sketched
slave|budak|No one should be a slave to fear.|Tidak seorang pun boleh jadi budak rasa takut.
slice|irisan / mengiris|Cut a slice of mango for me.|Potong seiris mangga untuk saya.|sliced|sliced
slight|sedikit / ringan|A slight change can help a lot.|Perubahan sedikit bisa sangat membantu.
slim|langsing / tipis; kecil (peluang)|The chance is slim but real.|Peluangnya kecil tetapi nyata.
smart|pintar / cerdas|Smart learners review every day.|Pembelajar pintar mengulang setiap hari.
snap|patah tiba-tiba / jepretan|Branches snap in strong wind.|Ranting patah tiba-tiba di angin kuat.|snapped|snapped
social|sosial / kemasyarakatan|Social skills grow through conversation.|Keterampilan sosial tumbuh lewat percakapan.
solid|padat / kokoh|Build a solid foundation first.|Bangun fondasi kokoh dulu.
solution|solusi / penyelesaian|Every problem hides a solution.|Setiap masalah menyembunyikan solusi.
spatial|keruangan / spasial|Maps train spatial thinking.|Peta melatih berpikir keruangan.
standard|standar / baku|Set a high standard for honesty.|Tetapkan standar tinggi untuk kejujuran.
strap|tali pengikat / mengikat|Tighten the strap of your bag.|Kencangkan tali pengikat tasmu.|strapped|strapped
suburb|pinggiran kota|They live in a quiet suburb.|Mereka tinggal di pinggiran kota yang tenang.
suite|rangkaian ruangan / suite|The suite faces the sea.|Suite itu menghadap laut.
summit|puncak / pertemuan puncak|Climbers reached the summit at dawn.|Pendaki mencapai puncak saat fajar.
swallow|menelan; burung walet|Swallow your pride and ask for help.|Telan harga dirimu dan minta bantuan.|swallowed|swallowed
swear|bersumpah / memaki|Swear to tell the truth always.|Bersumpahlah selalu berkata benar.|swore|sworn
sweat|keringat / berkeringat|Sweat is proof of honest work.|Keringat adalah bukti kerja jujur.|sweated|sweated
tactic|taktik / siasat|A kind tactic beats a loud argument.|Taktik baik mengalahkan argumen keras.
tale|kisah / cerita|Grandmother tells a tale every night.|Nenek bercerita kisah setiap malam.
swell|membengkak / membesar|Rivers swell after heavy rain.|Sungai membesar sesudah hujan deras.|swelled|swollen
swing|ayunan / berayun|Children swing under the big tree.|Anak-anak berayun di bawah pohon besar.|swung|swung
switch|sakelar / beralih|Switch to English for ten minutes.|Beralihlah ke bahasa Inggris selama sepuluh menit.|switched|switched
sword|pedang|Words can cut deeper than a sword.|Kata bisa memotong lebih dalam dari pedang.
arbitrary|sewenang-wenang / tanpa dasar jelas|Arbitrary rules frustrate honest people.|Aturan sewenang-wenang membuat orang jujur frustrasi.
articulate|mengartikulasikan / pandai mengungkapkan|Articulate your ideas in simple sentences.|Ungkapkan idemu dalam kalimat sederhana.|articulated|articulated
assault|serangan / menyerang|The assault on the village failed.|Serangan ke desa itu gagal.|assaulted|assaulted
asset|aset / kekayaan|Your health is your greatest asset.|Kesehatanmu adalah aset terbesarmu.
attorney|pengacara|An attorney defends clients in court.|Pengacara membela klien di pengadilan.
audit|audit / memeriksa keuangan|An audit keeps public money honest.|Audit menjaga uang publik tetap jujur.|audited|audited
augment|menambah / memperbesar|Reading will augment your vocabulary.|Membaca akan menambah kosakatamu.|augmented|augmented
axis|poros / sumbu|The earth turns on its axis.|Bumi berputar pada porosnya.

take into account|mempertimbangkan|Take into account the rain before you travel.|Pertimbangkan hujan sebelum kamu bepergian.
in terms of|dalam hal / dari segi|In terms of price, this phone is better.|Dalam hal harga, telepon ini lebih baik.
as a result|akibatnya / hasilnya|He practised daily; as a result, he speaks well.|Dia berlatih harian; akibatnya, dia bicara dengan baik.
on the other hand|di sisi lain|On the other hand, village life is calm.|Di sisi lain, hidup di desa itu tenang.
in contrast|sebaliknya / berbeda dengan itu|In contrast, the city is noisy at night.|Sebaliknya, kota berisik di malam hari.
for instance|misalnya|For instance, Budi studies before dawn.|Misalnya, Budi belajar sebelum subuh.
in addition|selain itu / tambahan|In addition, we need clean water.|Selain itu, kami butuh air bersih.
as well as|serta / juga|She speaks English as well as Javanese.|Dia bicara bahasa Inggris serta bahasa Jawa.
due to|karena / disebabkan oleh|The delay was due to heavy rain.|Keterlambatan itu karena hujan deras.
instead of|alih-alih / bukan|Walk instead of riding a motorbike.|Berjalanlah alih-alih naik motor.
in order to|agar / supaya|Study in order to get a better job.|Belajarlah agar mendapat pekerjaan lebih baik.
as long as|selama / asalkan|As long as you try, you will improve.|Selama kamu mencoba, kamu akan membaik.
even though|meskipun / walaupun|Even though it rained, we went to school.|Meskipun hujan, kami pergi ke sekolah.
in spite of|meskipun / kendati|In spite of fear, she spoke on stage.|Meskipun takut, dia bicara di panggung.
rather than|daripada|Read rather than scrolling all night.|Membacalah daripada menggulir layar semalaman.
such as|seperti / misalnya|Fruits such as mango help health.|Buah seperti mangga membantu kesehatan.
at least|setidaknya / paling sedikit|Study at least ten minutes daily.|Belajarlah setidaknya sepuluh menit harian.
at most|paling banyak|At most five students join today.|Paling banyak lima siswa ikut hari ini.
in general|secara umum|In general, farmers wake up early.|Secara umum, petani bangun pagi-pagi.
in particular|khususnya / terutama|I love fruit, in particular mango.|Saya suka buah, khususnya mangga.
on purpose|sengaja|He left the door open on purpose.|Dia membiarkan pintu terbuka dengan sengaja.
by accident|tidak sengaja / kebetulan|We met by accident at the market.|Kami bertemu tidak sengaja di pasar.
in advance|sebelumnya / di muka|Book tickets in advance for Lebaran.|Pesan tiket sebelumnya untuk Lebaran.
at once|sekaligus / segera|Do not do everything at once.|Jangan lakukan semuanya sekaligus.
right away|segera / sekarang juga|Call the doctor right away.|Telepon dokter segera.
so far|sejauh ini|So far, your English is improving.|Sejauh ini, bahasa Inggrismu membaik.
up to date|terkini / mutakhir|Keep your skills up to date.|Jaga keterampilanmu tetap terkini.
out of date|kedaluwarsa / ketinggalan zaman|This map is out of date.|Peta ini ketinggalan zaman.
in charge of|bertanggung jawab atas / memimpin|She is in charge of the class.|Dia bertanggung jawab atas kelas itu.
responsible for|bertanggung jawab atas|Parents are responsible for children.|Orang tua bertanggung jawab atas anak.
interested in|tertarik pada|I am interested in English songs.|Saya tertarik pada lagu bahasa Inggris.
good at|pandai dalam|Budi is good at mathematics.|Budi pandai dalam matematika.
afraid of|takut pada|She is afraid of speaking English.|Dia takut bicara bahasa Inggris.
proud of|bangga pada|We are proud of our village.|Kami bangga pada desa kami.
similar to|mirip dengan|This word is similar to that one.|Kata ini mirip dengan kata itu.
different from|berbeda dari|City life is different from village life.|Hidup kota berbeda dari hidup desa.
full of|penuh dengan|The basket is full of mangoes.|Keranjang itu penuh dengan mangga.
ready for|siap untuk|Are you ready for the exam?|Apakah kamu siap untuk ujian?
late for|terlambat untuk|Do not be late for school.|Jangan terlambat untuk sekolah.
aware of|sadar akan / mengetahui|Be aware of your mistakes.|Sadarilah kesalahanmu.
capable of|mampu / sanggup|You are capable of speaking English.|Kamu mampu bicara bahasa Inggris.
familiar with|akrab dengan / mengenal|I am familiar with this road.|Saya akrab dengan jalan ini.
satisfied with|puas dengan|She is satisfied with her progress.|Dia puas dengan kemajuannya.
worried about|khawatir tentang|Parents are worried about prices.|Orang tua khawatir tentang harga.
excited about|bersemangat tentang|We are excited about the trip.|Kami bersemangat tentang perjalanan itu.
tired of|bosan / lelah dengan|I am tired of waiting.|Saya lelah menunggu.
keen on|sangat suka / berminat|He is keen on football.|Dia sangat suka sepak bola.
fond of|gemar / suka|Grandmother is fond of tea.|Nenek gemar teh.
dependent on|tergantung pada|Farmers are dependent on rain.|Petani tergantung pada hujan.
independent of|tidak tergantung pada|Learning is independent of age.|Belajar tidak tergantung pada usia.
based on|berdasarkan|This story is based on real life.|Cerita ini berdasarkan kehidupan nyata.
related to|berkaitan dengan|Health is related to food.|Kesehatan berkaitan dengan makanan.
connected to|terhubung dengan|The village is connected to the city.|Desa itu terhubung dengan kota.
concerned about|prihatin tentang|Teachers are concerned about attendance.|Guru prihatin tentang kehadiran.
involved in|terlibat dalam|She is involved in village activities.|Dia terlibat dalam kegiatan desa.
committed to|berkomitmen pada|We are committed to daily practice.|Kami berkomitmen pada latihan harian.
dedicated to|berdedikasi untuk|He is dedicated to teaching children.|Dia berdedikasi untuk mengajar anak.
opposed to|menentang|Many are opposed to corruption.|Banyak yang menentang korupsi.
accustomed to|terbiasa dengan|I am accustomed to waking early.|Saya terbiasa bangun pagi-pagi.
grateful for|bersyukur atas|I am grateful for your help.|Saya bersyukur atas bantuanmu.
sorry for|menyesal / minta maaf atas|I am sorry for being late.|Saya minta maaf atas keterlambatan.
famous for|terkenal karena|Bali is famous for its beaches.|Bali terkenal karena pantainya.
known for|dikenal karena|She is known for her kindness.|Dia dikenal karena kebaikannya.
suitable for|cocok untuk|This book is suitable for beginners.|Buku ini cocok untuk pemula.
essential for|penting untuk|Water is essential for life.|Air penting untuk kehidupan.
necessary for|perlu untuk|Practice is necessary for fluency.|Latihan perlu untuk kelancaran.
available for|tersedia untuk|Seats are available for students.|Kursi tersedia untuk siswa.
eligible for|berhak / memenuhi syarat untuk|She is eligible for a scholarship.|Dia berhak atas beasiswa.
qualified for|memenuhi kualifikasi untuk|He is qualified for the job.|Dia memenuhi kualifikasi untuk pekerjaan itu.
get a job|mendapat pekerjaan|English helps you get a job.|Bahasa Inggris membantumu mendapat pekerjaan.
look forward to|menantikan|I look forward to your visit.|Saya menantikan kunjunganmu.
get rid of|menyingkirkan / membuang|Get rid of bad habits slowly.|Singkirkan kebiasaan buruk perlahan.
start a business|memulai usaha|They start a business selling coffee.|Mereka memulai usaha menjual kopi.
put up with|menahan / bersabar menghadapi|We put up with slow internet.|Kami bersabar menghadapi internet lambat.
run out of|kehabisan|We run out of rice today.|Kami kehabisan beras hari ini.
keep up with|mengikuti perkembangan|Keep up with new technology.|Ikutilah perkembangan teknologi baru.
catch up with|mengejar ketertinggalan|Study to catch up with friends.|Belajarlah untuk mengejar ketertinggalan teman.
get along with|rukun dengan|Try to get along with neighbours.|Dia rukun dengan tetangga.
work together|bekerja sama|Villagers work together at harvest.|Warga desa bekerja sama saat panen.
run a business|menjalankan usaha|Learn to run a business from home.|Bibiku menjalankan usaha dari rumah.
make a decision|membuat keputusan|Make a decision and start today.|Buatlah keputusan dan mulailah hari ini.
make progress|membuat kemajuan|Small steps make progress daily.|Langkah kecil membuat kemajuan harian.
make an effort|berusaha|Make an effort to speak English.|Berusahalah bicara bahasa Inggris.
make a mistake|membuat kesalahan|Everyone can make a mistake.|Semua orang bisa membuat kesalahan.
make sense|masuk akal|Your words must make sense to listeners.|Penjelasanmu masuk akal.
make sure|memastikan|Make sure the door is locked.|Pastikan pintunya terkunci.
make a difference|membuat perbedaan / berdampak|Teachers make a difference.|Guru membuat perbedaan.
take part in|ikut serta dalam|Students take part in the festival.|Siswa ikut serta dalam festival.
take advantage of|memanfaatkan|Take advantage of free lessons.|Manfaatkan pelajaran gratis.
take responsibility|mengambil tanggung jawab|Take responsibility for your learning.|Ambillah tanggung jawab atas belajarmu.
take action|mengambil tindakan|Take action before prices rise.|Ambillah tindakan sebelum harga naik.
take notes|mencatat|Take notes during the lesson.|Catatlah selama pelajaran.
take a break|beristirahat sebentar|Take a break after studying.|Beristirahatlah sebentar sesudah belajar.
take a risk|mengambil risiko|Take a risk and speak English.|Ambillah risiko dan bicaralah bahasa Inggris.
take turns|bergantian|Children take turns reading aloud.|Anak-anak bergantian membaca keras.
pay attention|memperhatikan|Pay attention to the teacher.|Perhatikan guru.
pay a visit|berkunjung|We pay a visit to grandmother.|Kami berkunjung ke nenek.
pay respect|memberi hormat|Pay respect to your parents.|Berilah hormat kepada orang tuamu.
give advice|memberi nasihat|Teachers give advice kindly.|Guru memberi nasihat dengan ramah.
give permission|memberi izin|Parents give permission to travel.|Orang tua memberi izin bepergian.
give a speech|berpidato|She will give a speech tomorrow.|Dia akan berpidato besok.
give birth|melahirkan|The cat will give birth soon.|Kucing itu akan melahirkan segera.
give a hand|membantu|Give a hand to your neighbour.|Bantulah tetanggamu.
do research|melakukan penelitian|Students do research on rice farming.|Siswa melakukan penelitian pertanian padi.
do business|berbisnis|They do business with honesty.|Mereka berbisnis dengan jujur.
do your best|melakukan yang terbaik|Do your best in the exam.|Lakukan yang terbaik dalam ujian.
do harm|menyakiti / merugikan|Lies do harm to trust.|Kebohongan merugikan kepercayaan.
do damage|merusak|Floods do damage to houses.|Banjir merusak rumah.
do a favour|membantu / menolong|Do a favour for your friend.|Tolonglah temanmu.
have an effect|berpengaruh|Sleep can have an effect on memory.|Tidur berpengaruh pada ingatan.
have access to|memiliki akses ke|Villages have access to internet now.|Desa memiliki akses ke internet sekarang.
have confidence|memiliki kepercayaan diri|Have confidence when you speak.|Miliki kepercayaan diri saat bicara.
have difficulty|mengalami kesulitan|I have difficulty with pronunciation.|Saya mengalami kesulitan pengucapan.
have a chance|memiliki kesempatan|You have a chance to study abroad.|Kamu memiliki kesempatan belajar di luar negeri.
have an opportunity|memiliki peluang|She may have an opportunity to teach.|Dia memiliki peluang mengajar.
have a conversation|bercakap-cakap|Have a conversation in English daily.|Bercakap-cakaplah bahasa Inggris harian.
have an argument|bertengkar / berdebat|They have an argument about money.|Mereka bertengkar soal uang.
keep in mind|mengingat / memperhatikan|Keep in mind your goal.|Ingatlah tujuanmu.
keep a secret|menyimpan rahasia|Friends keep a secret well.|Teman menyimpan rahasia dengan baik.
keep a promise|menepati janji|Always keep a promise.|Selalu tepati janji.
keep track of|memantau / mencatat perkembangan|Keep track of your expenses.|Pantaulah pengeluaranmu.
keep quiet|diam / tenang|Keep quiet during the exam.|Diamlah selama ujian.
keep calm|tetap tenang|Keep calm and breathe slowly.|Tetaplah tenang dan bernapas pelan.
break a promise|mengingkari janji|Do not break a promise.|Jangan mengingkari janji.
break the law|melanggar hukum|Never break the law.|Jangan pernah melanggar hukum.
break a record|memecahkan rekor|She can break a record today.|Dia bisa memecahkan rekor hari ini.
break the news|menyampaikan kabar|Break the news gently to mother.|Sampaikan kabar itu lembut kepada ibu.
catch a cold|masuk angin / flu|Wear a jacket or catch a cold.|Pakai jaket atau masuk angin.
catch fire|terbakar / menyala|Dry grass can catch fire.|Rumput kering bisa terbakar.
catch attention|menarik perhatian|Bright colours catch attention.|Warna cerah menarik perhatian.
catch a bus|naik / mengejar bus|Hurry to catch a bus.|Cepatlah mengejar bus.
miss a chance|kehilangan kesempatan|Do not miss a chance to learn.|Jangan kehilangan kesempatan belajar.
miss a deadline|melewatkan tenggat|Never miss a deadline at work.|Jangan melewatkan tenggat di kerja.
miss a flight|ketinggalan pesawat|Traffic made him miss a flight.|Lalu lintas membuatnya ketinggalan pesawat.
miss the point|gagal memahami maksud|Do not miss the point of the story.|Jangan gagal memahami maksud cerita.
raise awareness|meningkatkan kesadaran|Posters raise awareness about health.|Poster meningkatkan kesadaran kesehatan.
raise a question|mengajukan pertanyaan|Raise a question in class.|Ajukan pertanyaan di kelas.
raise funds|menggalang dana|Villagers raise funds for the mosque.|Warga menggalang dana untuk masjid.
raise children|membesarkan anak|Parents raise children with love.|Orang tua membesarkan anak dengan cinta.
reach a conclusion|mencapai kesimpulan|Read carefully to reach a conclusion.|Bacalah teliti untuk mencapai kesimpulan.
reach an agreement|mencapai kesepakatan|Both sides reach an agreement.|Kedua pihak mencapai kesepakatan.
reach a goal|mencapai tujuan|Daily practice helps reach a goal.|Latihan harian membantu mencapai tujuan.
reach a decision|mencapai keputusan|The team will reach a decision tonight.|Tim akan mencapai keputusan malam ini.
meet a deadline|memenuhi tenggat|Plan well to meet a deadline.|Rencanakan baik untuk memenuhi tenggat.
meet expectations|memenuhi harapan|Good work should meet expectations.|Kerja bagus memenuhi harapan.
meet requirements|memenuhi persyaratan|Documents meet requirements for school.|Dokumen memenuhi persyaratan sekolah.
meet a challenge|menghadapi tantangan|Meet a challenge with courage.|Hadapilah tantangan dengan berani.
face a problem|menghadapi masalah|Face a problem calmly.|Hadapilah masalah dengan tenang.
face a challenge|menghadapi tantangan|Farmers face a challenge in drought.|Petani menghadapi tantangan saat kekeringan.
face reality|menghadapi kenyataan|Face reality and keep learning.|Hadapilah kenyataan dan terus belajar.
face consequences|menghadapi konsekuensi|Actions face consequences later.|Tindakan menghadapi konsekuensi nanti.
solve a problem|menyelesaikan masalah|Together we solve a problem.|Bersama kita menyelesaikan masalah.
solve a mystery|memecahkan misteri|Children solve a mystery in the story.|Anak-anak memecahkan misteri dalam cerita.
solve an equation|menyelesaikan persamaan|Students solve an equation in maths.|Siswa menyelesaikan persamaan matematika.
solve a conflict|menyelesaikan konflik|Dialogue can solve a conflict.|Dialog bisa menyelesaikan konflik.
gain experience|mendapat pengalaman|Work helps gain experience.|Kerja membantu mendapat pengalaman.
gain knowledge|mendapat pengetahuan|Reading helps gain knowledge.|Membaca membantu mendapat pengetahuan.
gain confidence|mendapat kepercayaan diri|Practice helps gain confidence.|Latihan membantu mendapat kepercayaan diri.
gain access|mendapat akses|Students gain access to the library.|Siswa mendapat akses ke perpustakaan.
lose confidence|kehilangan kepercayaan diri|Do not lose confidence after mistakes.|Jangan kehilangan kepercayaan diri sesudah kesalahan.
lose patience|kehilangan kesabaran|Do not lose patience with children.|Jangan kehilangan kesabaran dengan anak.
lose control|kehilangan kendali|Anger makes people lose control.|Kemarahan membuat orang kehilangan kendali.
lose weight|menurunkan berat badan|Walking helps lose weight.|Berjalan membantu menurunkan berat badan.
save time|menghemat waktu|Planning helps save time.|Perencanaan membantu menghemat waktu.
save energy|menghemat energi|Turn off lights to save energy.|Matikan lampu untuk menghemat energi.
study abroad|belajar di luar negeri|She wants to study abroad.|Dia ingin belajar di luar negeri.
save a life|menyelamatkan nyawa|Quick help can save a life.|Bantuan cepat bisa menyelamatkan nyawa.
spend time|menghabiskan waktu|Spend time with family.|Habiskan waktu bersama keluarga.
pass an exam|lulus ujian|Study hard to pass an exam.|Belajarlah giat untuk lulus ujian.
waste time|membuang waktu|Do not waste time scrolling.|Jangan membuang waktu menggulir layar.
tell the truth|mengatakan kebenaran|Always tell the truth.|Selalu katakan kebenaran.
earn a living|mencari nafkah|Farmers earn a living from rice.|Petani mencari nafkah dari padi.
earn respect|mendapat hormat|Honesty helps earn respect.|Kejujuran membantu mendapat hormat.
earn a degree|mendapat gelar|She will earn a degree next year.|Dia akan mendapat gelar tahun depan.
earn trust|mendapat kepercayaan|Consistency helps earn trust.|Konsistensi membantu mendapat kepercayaan.
build trust|membangun kepercayaan|Honest words build trust.|Kata jujur membangun kepercayaan.
build confidence|membangun kepercayaan diri|Practice helps build confidence daily.|Latihan membangun kepercayaan diri harian.
build a career|membangun karier|English helps build a career.|Bahasa Inggris membantu membangun karier.
build relationships|membangun hubungan|Kindness helps build relationships.|Kebaikan membangun hubungan.
develop skills|mengembangkan keterampilan|Courses develop skills for work.|Kursus mengembangkan keterampilan kerja.
develop a habit|mengembangkan kebiasaan|Develop a habit of reading.|Kembangkan kebiasaan membaca.
develop a plan|menyusun rencana|Develop a plan before starting.|Susunlah rencana sebelum mulai.
develop a product|mengembangkan produk|They develop a product for farmers.|Mereka mengembangkan produk untuk petani.
improve quality|meningkatkan kualitas|Training helps improve quality of work.|Pelatihan meningkatkan kualitas kerja.
improve performance|meningkatkan kinerja|Sleep helps improve performance.|Tidur meningkatkan kinerja.
improve health|meningkatkan kesehatan|Vegetables improve health.|Sayuran meningkatkan kesehatan.
improve communication|meningkatkan komunikasi|Listening helps improve communication.|Mendengarkan meningkatkan komunikasi.
increase awareness|meningkatkan kesadaran|Campaigns increase awareness about waste.|Kampanye meningkatkan kesadaran sampah.
increase sales|meningkatkan penjualan|Good service helps increase sales.|Layanan bagus meningkatkan penjualan.
increase productivity|meningkatkan produktivitas|Rest helps increase productivity.|Istirahat meningkatkan produktivitas.
increase income|meningkatkan penghasilan|Skills increase income.|Keterampilan meningkatkan penghasilan.
reduce costs|mengurangi biaya|Planning helps reduce costs.|Perencanaan mengurangi biaya.
reduce stress|mengurangi stres|Walking helps reduce stress.|Berjalan mengurangi stres.
reduce waste|mengurangi sampah|Sorting helps reduce waste.|Memilah mengurangi sampah.
reduce pollution|mengurangi polusi|Trees reduce pollution.|Pohon mengurangi polusi.
protect the environment|melindungi lingkungan|Plant trees to protect the environment.|Tanam pohon untuk melindungi lingkungan.
protect privacy|melindungi privasi|Passwords protect privacy.|Kata sandi melindungi privasi.
protect rights|melindungi hak|Law should protect rights.|Hukum harus melindungi hak.
protect children|melindungi anak|Adults protect children online.|Orang dewasa melindungi anak daring.
support a family|menghidupi keluarga|He works to support a family.|Dia bekerja menghidupi keluarga.
support a cause|mendukung tujuan mulia|Donations support a cause.|Donasi mendukung tujuan mulia.
support research|mendukung penelitian|Funds support research on health.|Dana mendukung penelitian kesehatan.
support local business|mendukung usaha lokal|Buy local to support local business.|Belilah lokal untuk mendukung usaha lokal.
create opportunities|menciptakan kesempatan|Education helps create opportunities.|Pendidikan menciptakan kesempatan.
create jobs|menciptakan lapangan kerja|Small business helps create jobs.|Usaha kecil menciptakan lapangan kerja.
create value|menciptakan nilai|Good service helps create value.|Layanan bagus menciptakan nilai.
create content|membuat konten|Teachers create content for students.|Guru membuat konten untuk siswa.
provide support|memberi dukungan|Friends provide support in hardship.|Teman memberi dukungan saat sulit.
provide information|memberi informasi|The office must provide information clearly.|Kantor memberi informasi dengan jelas.
provide access|memberi akses|Libraries provide access to books.|Perpustakaan memberi akses ke buku.
provide services|memberi layanan|Clinics provide services for villages.|Klinik memberi layanan untuk desa.
offer help|menawarkan bantuan|Offer help to elderly neighbours.|Tawarkan bantuan kepada tetangga lansia.
offer advice|menawarkan nasihat|Mentors offer advice kindly.|Mentor menawarkan nasihat dengan ramah.
offer a discount|menawarkan diskon|Shops offer a discount today.|Toko menawarkan diskon hari ini.
offer a solution|menawarkan solusi|Engineers offer a solution.|Insinyur menawarkan solusi.
receive support|menerima dukungan|Students receive support from teachers.|Siswa menerima dukungan dari guru.
receive training|menerima pelatihan|Workers receive training monthly.|Pekerja menerima pelatihan bulanan.
receive feedback|menerima masukan|Writers receive feedback gladly.|Penulis menerima masukan dengan senang.
receive an award|menerima penghargaan|She will receive an award tomorrow.|Dia akan menerima penghargaan besok.
achieve success|meraih kesuksesan|Patience helps achieve success.|Kesabaran membantu meraih kesuksesan.
achieve a goal|meraih tujuan|Daily steps achieve a goal.|Langkah harian meraih tujuan.
achieve balance|mencapai keseimbangan|Rest helps achieve balance.|Istirahat membantu mencapai keseimbangan.
achieve results|meraih hasil|Teamwork helps achieve results.|Kerja tim meraih hasil.
overcome obstacles|mengatasi rintangan|Courage helps overcome obstacles.|Keberanian membantu mengatasi rintangan.
learn from mistakes|belajar dari kesalahan|Wise people learn from mistakes.|Orang bijak belajar dari kesalahan.
overcome challenges|mengatasi tantangan|Farmers overcome challenges together.|Petani mengatasi tantangan bersama.
overcome difficulties|mengatasi kesulitan|Support helps overcome difficulties.|Dukungan membantu mengatasi kesulitan.
deal with stress|menghadapi stres|Exercise helps deal with stress.|Olahraga membantu menghadapi stres.
deal with problems|menghadapi masalah|Calm minds deal with problems.|Pikiran tenang menghadapi masalah.
deal with customers|melayani pelanggan|Shopkeepers deal with customers kindly.|Penjaga toko melayani pelanggan ramah.
deal with change|menghadapi perubahan|Learning helps deal with change.|Belajar membantu menghadapi perubahan.
cope with stress|bertahan menghadapi stres|Sleep helps cope with stress.|Tidur membantu bertahan menghadapi stres.
cope with loss|bertahan menghadapi kehilangan|Family helps cope with loss.|Keluarga membantu bertahan menghadapi kehilangan.
cope with pressure|bertahan menghadapi tekanan|Breathing helps cope with pressure.|Bernapas membantu bertahan menghadapi tekanan.
cope with change|bertahan menghadapi perubahan|Flexibility helps cope with change.|Fleksibilitas membantu bertahan menghadapi perubahan.
adapt to change|beradaptasi dengan perubahan|Workers adapt to change slowly.|Pekerja beradaptasi dengan perubahan perlahan.
adapt to a new culture|beradaptasi dengan budaya baru|Students adapt to a new culture abroad.|Siswa beradaptasi dengan budaya baru di luar negeri.
adjust to life|menyesuaikan diri dengan hidup|New parents adjust to life with a baby.|Orang tua baru menyesuaikan diri hidup dengan bayi.
respond to feedback|menanggapi masukan|Respond to feedback politely.|Tanggapilah masukan dengan sopan.
react to news|bereaksi terhadap berita|Markets react to news quickly.|Pasar bereaksi terhadap berita dengan cepat.
reply to an email|membalas email|Reply to an email politely.|Balaslah email dengan sopan.
listen to advice|mendengarkan nasihat|Listen to advice from elders.|Dengarkan nasihat dari tetua.
belong to a group|termasuk kelompok|Students belong to a group for projects.|Siswa termasuk kelompok untuk proyek.
in my opinion|menurut pendapat saya|In my opinion, practice beats talent.|Menurut pendapat saya, latihan mengalahkan bakat.
depend on others|bergantung pada orang lain|Do not depend on others fully.|Jangan bergantung penuh pada orang lain.
rely on support|mengandalkan dukungan|Families rely on support in hardship.|Keluarga mengandalkan dukungan saat sulit.
focus on goals|fokus pada tujuan|Focus on goals, not noise.|Fokuslah pada tujuan, bukan kebisingan.
concentrate on work|berkonsentrasi pada kerja|Concentrate on work for one hour.|Berkonsentrasilah pada kerja satu jam.
insist on quality|bersikeras pada kualitas|Customers insist on quality.|Pelanggan bersikeras pada kualitas.
persist in trying|tekun mencoba|Persist in trying after failure.|Tekunlah mencoba sesudah kegagalan.
succeed in life|berhasil dalam hidup|Honesty helps succeed in life.|Kejujuran membantu berhasil dalam hidup.
participate in events|berpartisipasi dalam acara|Students participate in events weekly.|Siswa berpartisipasi dalam acara mingguan.
engage in conversation|terlibat percakapan|Engage in conversation daily.|Terlibatlah percakapan harian.
invest in education|berinvestasi pendidikan|Parents invest in education.|Orang tua berinvestasi pendidikan.
believe in yourself|percaya pada dirimu|Believe in yourself and practise.|Percayalah pada dirimu dan berlatih.
specialise in teaching|mengkhususkan diri mengajar|She will specialise in teaching children.|Dia akan mengkhususkan diri mengajar anak.
result in success|menghasilkan kesuksesan|Effort can result in success.|Usaha bisa menghasilkan kesuksesan.
lead to change|mengarah pada perubahan|Small habits lead to change.|Kebiasaan kecil mengarah pada perubahan.
contribute to society|berkontribusi pada masyarakat|Teachers contribute to society.|Guru berkontribusi pada masyarakat.
refer to a book|merujuk buku|Refer to a book for details.|Rujuklah buku untuk detail.
apply to university|mendaftar universitas|Students apply to university online.|Siswa mendaftar universitas daring.
belong in a team|cocok dalam tim|Every player can belong in a team.|Setiap pemain bisa cocok dalam tim.
set a goal|menetapkan tujuan|Set a goal for this month.|Tetapkan tujuan bulan ini.
set an example|memberi contoh|Parents set an example daily.|Orang tua memberi contoh harian.
set a deadline|menetapkan tenggat|Set a deadline for homework.|Tetapkan tenggat untuk PR.
set priorities|menetapkan prioritas|Set priorities before work.|Tetapkan prioritas sebelum kerja.
set boundaries|menetapkan batasan|Set boundaries with your phone.|Tetapkan batasan dengan teleponmu.
break habits|memutus kebiasaan|Break habits that waste time.|Putuslah kebiasaan membuang waktu.
form habits|membentuk kebiasaan|Form habits through repetition.|Bentuklah kebiasaan lewat pengulangan.
change habits|mengubah kebiasaan|Change habits one by one.|Ubahlah kebiasaan satu-satu.
quit smoking|berhenti merokok|He wants to quit smoking.|Dia ingin berhenti merokok.
give up smoking|menyerah merokok / berhenti merokok|Support helps give up smoking.|Dukungan membantu berhenti merokok.
cut down on sugar|mengurangi gula|Cut down on sugar for health.|Kurangi gula demi kesehatan.
look after health|menjaga kesehatan|Look after health with sleep.|Jagalah kesehatan dengan tidur.
stay healthy|tetap sehat|Walk daily to stay healthy.|Berjalanlah harian agar tetap sehat.
stay positive|tetap positif|Stay positive during hardship.|Tetaplah positif saat sulit.
stay focused|tetap fokus|Stay focused on one task.|Tetaplah fokus pada satu tugas.
stay motivated|tetap termotivasi|Goals help stay motivated.|Tujuan membantu tetap termotivasi.
stay in touch|tetap berhubungan|Stay in touch with old friends.|Tetaplah berhubungan dengan teman lama.
keep in touch|menjaga hubungan|Keep in touch after graduation.|Jagalah hubungan sesudah lulus.
get in touch|menghubungi|Get in touch with the teacher.|Hubungilah guru.
lose touch|kehilangan hubungan|Do not lose touch with family.|Jangan kehilangan hubungan dengan keluarga.
make friends|berteman / mendapat teman|Smiling helps make friends.|Tersenyum membantu mendapat teman.
make a living|mencari nafkah|He must make a living as a driver.|Dia mencari nafkah sebagai sopir.
make a profit|mendapat untung|Honest shops make a profit.|Toko jujur mendapat untung.
make a loss|mengalami kerugian|Careless business can make a loss.|Usaha ceroboh bisa mengalami kerugian.
make an appointment|membuat janji temu|Make an appointment with the doctor.|Buatlah janji temu dengan dokter.
make a reservation|membuat reservasi|Make a reservation for dinner.|Buatlah reservasi untuk makan malam.
make a phone call|menelepon|Make a phone call to mother.|Teleponlah ibu.
make a complaint|mengajukan keluhan|Customers make a complaint politely.|Pelanggan mengajukan keluhan sopan.
make a suggestion|memberi saran|Make a suggestion in the meeting.|Berilah saran dalam rapat.
make a request|mengajukan permintaan|Make a request clearly.|Ajukan permintaan dengan jelas.
make an offer|memberi penawaran|Shops make an offer today.|Toko memberi penawaran hari ini.
make a payment|melakukan pembayaran|Make a payment before Friday.|Lakukan pembayaran sebelum Jumat.
make a donation|berdonasi|Make a donation for flood victims.|Berdonasilah untuk korban banjir.
make a contribution|memberi kontribusi|Everyone can make a contribution.|Semua orang bisa memberi kontribusi.
make an announcement|membuat pengumuman|The school will make an announcement.|Sekolah akan membuat pengumuman.
make a presentation|melakukan presentasi|Students make a presentation weekly.|Siswa melakukan presentasi mingguan.
make a speech|berpidato|Leaders make a speech clearly.|Pemimpin berpidato dengan jelas.
make a choice|membuat pilihan|Make a choice and commit.|Buatlah pilihan dan berkomitmen.
make a plan|membuat rencana|Make a plan for tomorrow.|Buatlah rencana untuk besok.
make a list|membuat daftar|Make a list before shopping.|Buatlah daftar sebelum belanja.
make room for|memberi ruang untuk|Make room for new students.|Berilah ruang untuk siswa baru.
make use of|memanfaatkan|Make use of free time wisely.|Manfaatkan waktu luang bijak.
make fun of|mengejek|Do not make fun of beginners.|Jangan mengejek pemula.
make the most of|memanfaatkan sebaik-baiknya|Make the most of today.|Manfaatkan hari ini sebaik-baiknya.
in conclusion|kesimpulannya|In conclusion, practice works.|Kesimpulannya, latihan berhasil.
take a seat|duduk / silakan duduk|Please take a seat here.|Silakan duduk di sini.
take a shower|mandi shower|Take a shower before work.|Mandilah sebelum kerja.
take a walk|berjalan-jalan|Take a walk after dinner.|Berjalan-jalanlah sesudah makan malam.
take a nap|tidur sebentar|Take a nap at noon.|Tidurlah sebentar di siang hari.
take a test|mengikuti tes|Students take a test monthly.|Siswa mengikuti tes bulanan.
take an exam|mengikuti ujian|Take an exam with confidence.|Ikutilah ujian dengan percaya diri.
take a course|mengambil kursus|Take a course in English.|Ambillah kursus bahasa Inggris.
take a lesson|mengambil pelajaran|Take a lesson every day.|Ambillah pelajaran setiap hari.
as soon as possible|sesegera mungkin|Reply as soon as possible.|Balaslah sesegera mungkin.
take your time|santai saja / tidak usah buru-buru|Take your time and breathe.|Santai saja dan bernapas.
take it easy|santai saja|Take it easy after work.|Santai saja sesudah kerja.
take seriously|menanggapi serius|Take seriously your health.|Tanggapilah kesehatanmu serius.
take for granted|menganggap remeh / tidak menghargai|Do not take for granted your parents.|Jangan menganggap remeh orang tuamu.
`,
};
