// Kata Frekuensi (r35): kata bahasa Inggris PALING sering dipakai yang
// belum ada di Bank Kata lama. Audit r34: seluruh aplikasi hanya 1.288
// kata unik dan bank lama miring ke frasa akademik, sementara kata
// dasar seperti day, way, thing, world, life belum diajarkan sama
// sekali. Kata di sini dipilih dari kosakata frekuensi tinggi yang
// paling berguna untuk hidup, kerja, dan ngobrol (A1 dulu, naik
// bertahap), ditulis original untuk aplikasi ini: arti Indonesia,
// contoh kalimat nyata + terjemahannya, dan bentuk verb 2/3 untuk
// kata kerja tidak beraturan.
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
`,
};
