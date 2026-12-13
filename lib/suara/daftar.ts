// Daftar suara pilihan (shortlist) per bahasa. Aman dipakai di browser: hanya id suara, nama karakter, dan sifat suara.
// Nama penyedia sengaja tidak ada di sini. Data diambil dari pustaka suara penyedia (Des 2026): tiap bahasa dipilih
// suara pria & wanita dengan gaya yang berbeda-beda (ngobrol, iklan, narasi, edukasi, dll).
// Format baris: id|nama|jenis kelamin (m/f)|umur (Y muda, A dewasa, M paruh baya, O tua)|gaya|nada (l/m/h)|energi (l/m/h)

export type Bahasa = { kode: string; nama: string; bendera: string; cari: string };

// `cari` = nama bahasa di pustaka penyedia (dipakai server untuk "lihat semua suara").
export const BAHASA: Bahasa[] = [
  { kode: "id", nama: "Indonesia", bendera: "🇮🇩", cari: "Indonesian" },
  { kode: "jv", nama: "Jawa", bendera: "🇮🇩", cari: "Javanese" },
  { kode: "ms", nama: "Melayu", bendera: "🇲🇾", cari: "Malay" },
  { kode: "en", nama: "Inggris", bendera: "🇺🇸", cari: "English" },
  { kode: "ar", nama: "Arab", bendera: "🇸🇦", cari: "Arabic" },
  { kode: "zh", nama: "Mandarin", bendera: "🇨🇳", cari: "Mandarin Chinese" },
  { kode: "ja", nama: "Jepang", bendera: "🇯🇵", cari: "Japanese" },
  { kode: "ko", nama: "Korea", bendera: "🇰🇷", cari: "Korean" },
  { kode: "hi", nama: "Hindi", bendera: "🇮🇳", cari: "Hindi" },
  { kode: "th", nama: "Thailand", bendera: "🇹🇭", cari: "Thai" },
  { kode: "vi", nama: "Vietnam", bendera: "🇻🇳", cari: "Vietnamese" },
  { kode: "fil", nama: "Filipina", bendera: "🇵🇭", cari: "Filipino" },
  { kode: "es", nama: "Spanyol", bendera: "🇪🇸", cari: "Spanish" },
  { kode: "fr", nama: "Prancis", bendera: "🇫🇷", cari: "French" },
  { kode: "de", nama: "Jerman", bendera: "🇩🇪", cari: "German" },
  { kode: "pt", nama: "Portugis", bendera: "🇧🇷", cari: "Portuguese" },
  { kode: "it", nama: "Italia", bendera: "🇮🇹", cari: "Italian" },
  { kode: "nl", nama: "Belanda", bendera: "🇳🇱", cari: "Dutch" },
  { kode: "tr", nama: "Turki", bendera: "🇹🇷", cari: "Turkish" },
  { kode: "ru", nama: "Rusia", bendera: "🇷🇺", cari: "Russian" },
];
export const bahasaOf = (kode: string) => BAHASA.find((b) => b.kode === kode);

export type Gaya = "c" | "s" | "k" | "n" | "e" | "t" | "a" | "x";
export const GAYA: Record<Gaya, { label: string; ikon: string }> = {
  c: { label: "Ngobrol santai", ikon: "💬" },
  s: { label: "Konten sosmed", ikon: "📱" },
  a: { label: "Iklan & promo", ikon: "📣" },
  n: { label: "Cerita & narasi", ikon: "📖" },
  e: { label: "Edukasi & tutorial", ikon: "🎓" },
  t: { label: "Hiburan & TV", ikon: "📺" },
  k: { label: "Karakter & animasi", ikon: "🎭" },
  x: { label: "Serbaguna", ikon: "✨" },
};
const UMUR: Record<string, string> = { Y: "muda", A: "dewasa", M: "paruh baya", O: "senior" };
const NADA: Record<string, string> = { l: "berat", m: "sedang", h: "ringan" };
const ENERGI: Record<string, string> = { l: "tenang", m: "seimbang", h: "energik" };

export type Suara = { id: string; nama: string; pria: boolean; umur: string; gaya: Gaya; nada: string; energi: string; bahasa: string };

const DATA = `#id
118021c4-21be-44c3-b3f9-38c356b81b3f|Sugeng Pratama|m|Y|c|m|m
fe72e43a-cc72-42ee-aad3-145ee7ca648d|Putra A.|m|Y|s|m|l
6a1965c1-3662-4d62-a8c7-aac5eb8f05b6|Nicholas Permana|m|Y|a|m|m
16e3ff13-c7e1-43fd-aca3-6fa5ceafc711|Andika Santoso|m|A|n|m|m
4d56ed58-a509-466e-a3a1-4a3c628ea89c|Budi Sutrisno|m|M|e|m|h
11b1647a-7f1d-463d-af9e-2599206f9f64|Arya B.|m|A|t|m|m
2145deff-42a3-4bfd-9ffb-3511c7f689d5|Made Putra|m|M|k|m|m
5f08a5e3-33e4-4291-a473-bdc7c68dc432|Bima B. Sakti|m|A|s|m|m
cd3528cf-cd33-47ca-9d91-67aa4733cb0d|Abdul S.|m|Y|c|h|m
40c4453e-91a1-4146-bc74-903cf188e0ef|Fitrianto W.|m|Y|n|h|h
d9fa9f6e-65e2-4aaf-be6e-3a9a73eba188|Ragun Wijaya|m|M|c|m|m
a0270371-bf0e-4593-98cb-27a91978c261|Wahyu S.|m|A|k|h|m
cabaa027-feeb-4db2-8c6a-8fc8e1dc3333|Riana Maharani|f|A|c|m|h
5510f5ff-06c0-4b58-97a9-f32ae4a74e18|Melati K.|f|Y|s|h|l
879bab46-899d-4e11-b7c0-8e4b37c90de7|Dian Alisya Dewi|f|Y|a|h|l
53892a1a-7cd5-46df-abbb-a0c30a794ced|Wulan S.|f|A|n|h|m
11bdde4d-68cf-4006-9bd0-e4eaf8b9071d|Dewi Kartika Lestari|f|A|e|m|m
4f218050-5099-4174-87ac-b5e8d7b810a6|Wulan Sari|f|Y|t|h|m
d6345176-adff-4dea-ad7b-991d7d443c68|Dewi Saraswati|f|Y|k|h|m
8261a6ad-c5ab-4e2b-82e2-cf8724f413a2|Riska Z. Paramitha|f|A|c|m|m
149d3d91-b269-4464-9561-40c3df062308|Kirana Dewi|f|Y|c|h|h
240fe539-c476-42a3-8451-34e213d8c147|Kirana Ayu|f|A|n|m|h
cd7f4660-45b0-4239-b91e-cf44c30b98e2|Ratih Sari|f|A|a|m|m
4996eeb3-0a2f-409a-94bf-40b88a9b22ca|Dina Sari|f|Y|c|h|m
#jv
11854eeb-44d0-5779-9b44-6f4d114a8b15|Sutanto Susilo|m|Y|c|m|l
786e1817-7f00-5960-ab97-be2f6441abaa|Agus Setyawan|m|Y|e|m|h
22f29605-dcd2-56a3-9893-14d39103a88b|Raden Wirayudha|m|A|x|m|h
5ebcf691-8e58-5853-a4c2-05a83d6698d7|Bambang Wiratama|m|A|s|m|m
641daf5d-1fdf-52b6-b600-227b823b8c61|Aditya Baskara|m|Y|e|m|m
e602deea-f049-5523-8ddd-dfc6946b3a96|Nyawan Kedawan|f|Y|c|h|l
389ed0bc-05b3-5143-9ff5-454526742091|Nyoman Ajip Kencana|f|Y|n|h|m
880a1459-3a0e-532b-a499-ec441c737482|Puspita Ningrat|f|Y|s|h|l
075c80dd-5333-5de1-9553-f5cedbcaf9b4|Kartika Wulandari|f|Y|x|h|m
f9d53b48-b5ac-56c4-8873-f14162dbdeb4|Arum Ningrum|f|Y|x|h|m
#ms
262b821b-55b4-43b8-9c2f-0b89ad0872dc|Mohammad H.|m|A|s|m|m
df00866d-8b6b-4223-98a7-aa7cdc30c18a|Hafiz Z. Iskandar|m|M|c|h|h
68a58ff4-5e6f-4871-92d7-fd7f4dd40740|Faizul S. Amiruddin|m|Y|t|h|h
d1cfd732-f2cd-51fe-be95-e34168423ba8|Zulhilmi Razak|m|Y|c|h|h
15812690-2ce3-4f47-bbae-2570ffb7d6b1|Ahmad Syazwan|m|Y|t|h|h
7d5bee6c-33a4-503b-80bb-3f9fb9e1f603|Mira Y. Azlan|f|Y|n|h|h
3c6199a4-3dd0-5121-83ae-e4a2e366b279|Puteri H.|f|Y|k|h|l
95149d3b-ca0a-4a34-97d4-6e664a6fdfeb|Nurul A.|f|Y|e|h|h
a1a6b862-8418-4818-8cc7-a0ebf7b6efc1|Puteri K.|f|Y|a|h|m
45b1125f-a720-4096-a49a-e4623a0cf38b|Putri Nur Sabrina|f|Y|s|h|l
#en
6a328359-271d-4c40-b861-b5d608fc7c68|Alaric Hemming|m|A|c|m|l
fc0f1cdf-489e-51f8-a4ea-be759b44b1f9|Aaron Warren|m|M|t|m|h
def904b4-7a40-4edd-b8d7-f654e45afa9e|Adam C. Carter|m|Y|e|l|l
9f1d5b3f-7694-4492-a9b9-80861c3fc374|Alastair Fletcher|m|Y|s|l|l
61483a3e-f76b-432f-9c9f-20a9414e37fd|Aiden M.|m|Y|a|m|m
647fee20-9e52-5319-9054-aeb7c2e3bdc5|Abigail Evans|f|O|k|h|h
6ba60ad2-da97-46ce-9648-ced4b992a1d7|Abigail H. Benson|f|A|c|h|m
920a7412-f205-4ff0-9ba9-78bcb03b7e5d|Abigail Montgomery|f|A|n|h|m
661bfc00-8212-428f-a18e-893dbdf9113d|Ada Lyndhurst|f|Y|a|h|l
49e2c188-6fae-4849-8fc8-61e06fc0dbad|Ailsa W. Stewart|f|Y|e|h|m
#ar
8db25b92-5afa-4e22-b340-2110bb5e29f0|Fatihi El Mir|m|A|c|l|l
7bf558a1-4cfa-47ae-85c2-398122364de6|Al-Hussein Al-Amal|m|A|a|m|m
427d248b-30be-4a01-b40e-31c6a6bb2e07|Badr Al-Jaber|m|A|t|m|l
5c21fbdc-3b90-4c98-b6a9-cd033e209b3a|Badr Abdullah|m|M|n|m|m
019a613a-63ea-4bfb-8182-2693b133e123|Joudi Al-Otaibi|f|A|e|m|l
935ec07e-c5dd-47b0-9977-2ce6e041c465|Dana Al-Shammari|f|A|c|m|l
f705adf5-db1e-48ed-bf78-baa70621ee39|Thiqati Taha|f|Y|s|h|h
3a93069e-3b38-4266-a728-a4913c6f5f34|Joudi Mansour|f|Y|k|h|h
#zh
8c22f8f7-939a-43c5-b004-a9d42a0f3855|Liu Mingshan|m|Y|c|l|l
e21399d3-a318-448f-bd34-fcc113fe90a3|Zhang Shiqi|m|A|k|m|m
1de1bcb1-8f74-465c-aa73-759758c0d9c4|Li Xiaoheng|m|A|s|l|l
53f41936-5df0-4e07-aad5-d9cf9ab75263|Wu Tianhao|m|Y|n|l|m
1e12cf05-c710-4d90-a243-4079d250b327|Zhang Wanyu|f|A|s|m|l
47a8f90f-d25c-457e-9685-68049089d35f|Zhang Lili|f|A|k|m|l
1eaab91f-b431-49a4-8c1e-3f866e5c19f6|Xiaoxia Kelai|f|A|e|h|m
5e2a6b81-f4aa-4b26-aec5-4c08405cf669|Zhang Liyuan|f|A|c|m|m
#ja
48989574-0c7f-4502-a029-94aaa8a8eaa0|Itsuru Kojima|m|Y|c|l|l
e3aaaeac-12bd-40c4-b67f-7f527d437785|Hiroaki Kawaguchi|m|Y|e|m|l
d97a8523-433c-4e53-97d9-44c00afdfe68|Soujishi Masaki|m|Y|s|l|l
20602504-555d-464c-9d0d-2e1a4a04f945|Tsubame Taro|m|A|k|m|l
9a87e0e1-9db8-487f-8338-2ef846993645|Sakura Aoi|f|Y|e|h|l
87f2e290-e723-49f8-a8e1-aae232c346b5|Kobayashi Rina|f|A|k|m|l
00c3f57a-3a66-4936-87d8-42a8724a9c58|Sakura Ai|f|Y|c|h|h
f7de1b4f-c774-4446-968a-22984471c09f|Kitano Ana|f|Y|n|h|l
#ko
d13d5f44-7d32-4bb1-93cc-58cbc1fe2fe4|Ko Won-ju|m|O|n|l|m
28fe8ec3-b395-4c75-aacd-4b053f9d5ebd|Choi Cheol-woo|m|Y|e|l|l
f6ec1002-3bdc-5adf-8a49-0b1658e0ae15|Seo Jun|m|Y|c|l|l
01d6aeee-aa24-4afb-9806-d06b5da355c8|Yu Shin-cheol|m|A|s|h|m
d79be330-5700-4e28-bea5-ad4acfc20140|Hong Su-yeong|f|A|n|h|m
b99c5ad2-9c30-4c1d-b78a-84763116d584|Baek Hyun-jeong|f|A|c|h|m
1932b887-cd45-497e-8199-c196e7418aa2|Yang Yo-bin|f|Y|e|h|h
fee2a705-f313-5c22-813e-6d014208d4c6|Na Yerim|f|O|k|h|m
#hi
c15ef126-565d-49de-849e-e94ac88734c5|Prashant Dolui|m|M|c|m|m
946fcd64-c7df-4f13-b334-41a1fff4f985|Navendra Pratap Singh|m|O|k|l|l
56862cd7-473e-4a66-aa22-7364dc2dee14|Prakash Mittal|m|Y|s|m|m
3bab2a23-bd7a-436e-87ff-283640d4eb71|Aryan Sharma|m|Y|n|m|m
550bd947-cc00-4d13-95d3-16d88025c516|Mehak Chandraganj|f|A|c|h|h
08bb132b-b72d-41a6-bec2-c3abaade15f9|Krishna Sinha|f|Y|s|h|h
6e807ff3-e3d1-4364-813d-900fc2add243|Mika Sinha|f|A|n|h|m
fdf7e02e-9d18-4aac-a69a-878e2612eb9c|Mehnata Jain|f|Y|e|h|h
#th
531c91b5-8ff2-4322-8b90-7f2074838ed5|Suriyakitti Chuakul|m|O|t|l|l
5dd9b2d6-68dd-4fbf-be31-d0af0b5766d0|Thanaphon Wongsawat|m|A|c|m|l
4a03e06b-97f8-4bf8-8765-28cdd5b9cc41|Wisarut Kulaiphisan|m|A|n|l|l
081509d7-e68d-4e91-9f3c-ebe1ddebd0eb|Khon Kaew Suriwong|m|A|s|l|h
e1a87ce5-743a-49b7-a424-d0048928fd64|Pannawee Wongsai|f|A|s|h|l
df246df9-c516-44ad-9187-3f6811766803|Kanyarat Wongsiri|f|Y|n|h|m
f4d2b7e8-1516-44a8-a4bd-352346fac2ea|Sundorn Lamlanee|f|Y|c|h|l
b17a231c-f55b-400e-bfa3-6917c7046671|Rattana Thanisara|f|Y|e|h|h
#vi
0989b5cc-19eb-4574-8c60-b37be53ff079|Phan Khôi|m|A|n|m|l
7ac784b9-0678-4994-8a41-2584764f979a|Phan Nguyên Quý|m|M|a|m|l
0ac8989b-c6ec-4d51-8c1d-9707cc73bb11|Lê Hữu|m|A|k|m|l
773b0144-452b-451c-9741-b24380783dbc|Lý Đạt|m|Y|c|m|l
017af392-ec46-41d1-af71-d321873e94f5|Nguyen X. Huong|f|A|e|h|l
df76e784-5312-4761-91c4-d32cdf34ebae|Phan Lựu|f|A|n|h|l
d12d985a-dfeb-43eb-8d6d-ba5d6fb41602|Hồng Nguyên|f|Y|k|h|l
ba5b7bbb-8a86-436c-a086-6468b84f9015|Lệ Hương|f|Y|c|h|l
#fil
e9d47c35-814e-427a-ad95-4346ee37fbc9|Elias B.|m|Y|c|m|h
0345c1f2-25c1-456c-a572-1ff68ae608f4|Rodolfo Magatas|m|Y|n|m|m
46483ae5-7cf2-4def-8564-b422f84fa3b3|Carlos B. Garcia|m|Y|a|m|m
80b1363d-f41a-49e2-8c3d-57e1a1f2197e|Josiah G. Maglaya|m|Y|s|m|l
8d3a7b27-5c6f-4dec-81da-9ada8cac04ac|Maria-José Dalangin|f|A|c|h|l
ed75a443-1b2f-4644-9182-b2886b1494c2|Isabela Reyes|f|Y|n|m|m
657fbc9c-2cfb-4430-9e21-b817d1c38a19|Rosalinda M.|f|Y|t|h|m
8ae65eb4-63c3-499d-bacb-191712fa1e23|Lourdes R.|f|A|k|h|m
#es
186f35c4-31f0-461d-bf9e-feefa6f9eb34|Alvaro Lopez|m|O|n|l|m
9c3c193a-9a43-4a60-ba44-b06607b147f8|Alberto Sánchez|m|O|t|l|m
89fd1fe4-9154-4410-9d59-b50c22ac168b|Alfonso C. Márquez|m|O|c|l|h
31c83d9b-8731-4433-8bc1-2b241a0c06c7|Carlos G.|m|A|a|l|l
7fc5ea0c-b9a7-4f38-9330-07715c41eeed|Ana Lucía Gutiérrez|f|A|c|h|m
1df477c3-29c0-5782-bc9e-727e6c4d4d87|Adriana E. Morales|f|A|n|m|m
b3d879b1-9c0a-4df5-8ffd-bc55f2354444|Ana de la Osa|f|M|a|m|m
b81b0b45-337e-58b0-9771-df33a8ead884|Adriana Pérez|f|M|e|m|h
#fr
3d4a685d-d7d4-43e5-8836-5745cef72926|Bastien L.|m|A|s|m|l
a30aae0d-3801-4714-a5a2-fc2a3ab20d2f|Alain Lefrancois|m|A|e|l|m
d5a86501-a516-4d0d-ad9a-45ba51479c83|Alain Dupont-Chauvin|m|M|t|m|l
17bebcb1-c3a4-484c-86aa-e86beaf9f06e|Bertrand Chabot|m|M|n|l|l
dc721102-7dbf-4611-9a4d-23068ea621bb|Claudette Duverneuil|f|A|n|h|l
d68b07fb-938b-4889-bc0a-5ef04035b781|Cécile Moreau|f|M|a|h|l
9ecfa288-0cf7-411b-98ae-50dba4330609|Camille-Leyla T.|f|A|c|m|h
03411bb7-78d5-423a-977f-99c30fa119bc|Clara T. Valois|f|Y|k|h|l
#de
f52c6b44-b2fb-4fcc-b6fc-26da89f30f66|Atze Kunze|m|M|n|l|h
2182236d-2373-4343-a1e4-1eba13ecc014|Dietrich F.|m|M|e|l|m
9629706c-1e96-4c51-aaa2-083ae9705df6|Erich Schneider-Weber|m|O|s|l|m
94c908fe-620f-4eb7-bf51-7793013d2b2c|Elias Falk|m|Y|t|l|m
b54577f2-ebb5-47f5-a17c-4a4f3dd705b4|Franziska Zimmermann|f|M|t|m|l
26e0d9b4-56ab-5579-aa32-9967c81ecea3|Anja Fischer|f|A|n|h|m
84cb7193-b339-5065-8a0f-2f999738d1a0|Anneliese Hartmann|f|A|c|h|h
886b6828-ebfb-4738-84bd-a337a8b301e5|Elsbeth V.|f|O|e|m|m
#pt
871e9477-1ebd-4977-a314-598b42b1c991|Filipe U. Corrêa|m|A|s|l|m
6541d143-c5fe-414e-8fa7-e60a1930e02a|Bruno Valente Costa|m|Y|k|l|m
bdec2618-e758-4d12-a2ce-330636b94c0c|Gabriel L.|m|Y|c|l|l
bbac2dac-0919-49a9-8ead-f71f1c2646d8|Felipe A.|m|M|n|l|h
3c8224e0-f51d-49a5-9a68-4e589fe61646|Ana S.|f|M|n|m|m
41141a8b-69af-4dc4-9d83-8531674e6924|Bia C. dos Santos|f|Y|c|h|h
899179fa-b922-4bf1-ac09-fb51a5d6e690|Isabela Ferreira|f|A|t|m|m
efe8ee95-5316-4ec1-8f83-e1e79d7ac64b|Isabela V. Almeida|f|Y|s|h|l
#it
cdfb59e9-2fb1-41df-8fd6-f1d1e8ae4949|Alberto DiCristiano|m|Y|s|l|l
1626de55-69a9-403f-bace-d3042c25432b|Francesco Bianchi|m|M|e|l|l
e5373519-7083-4070-9bcb-7f199fda666f|Giacomo M.|m|O|n|l|l
ac456991-7d07-4c9a-b6f7-649d2d50d459|Antonio C.|m|A|a|l|h
7b283716-0845-4873-ae03-a0cb003c2acd|Giuseppina Valenti|f|M|s|m|m
ab9da33e-3d71-42b0-9630-40877077fcbd|Alessandra Ricci|f|A|n|h|l
3cd00c70-ce72-41f0-8ae4-b753cfdfe9a1|Giulia Fiori|f|Y|c|h|m
83c49733-62df-417d-928d-560ccf16b71f|Isabella Rossi|f|A|a|h|h
#nl
c0940ab3-6ed8-420d-964d-f8c454ac0e5e|Jan H.|m|Y|k|l|m
1b5b9543-0789-465e-825c-36b2a36f2914|Wim van der Valk|m|M|n|l|m
3e33d035-d145-4c5d-8daa-9005f7b908db|Hendrik van Zuylen|m|Y|e|l|l
01ec4f9a-813b-448d-9bc1-0c0ff04a2709|Cornelis J.|m|Y|c|m|m
7b0aa505-f529-43eb-935d-c16c1332d35c|Saskia Bakker|f|A|n|h|m
fa81b05c-d0ec-4b90-b72d-e5bb4b5a6b28|Sophie van Dijkhorst|f|Y|c|h|l
fec940a5-1766-45b2-b018-cce2352eddac|Isabel Van Dijck|f|Y|t|h|h
24f1620c-d0ff-4822-90e0-16e252d81d66|Saskia van Rijn|f|Y|n|h|l
#tr
9bd5f9e6-a9c0-4206-8f18-bb775af45c45|Sinan Yilmaz|m|Y|c|m|m
5f350a65-9bff-434b-b1fa-374ecd74f5b3|Fahri R. Atmaca|m|A|n|m|m
af60a0bb-cbf8-4312-822b-2e3efd2c224d|Alpay Yalınay|m|Y|e|m|m
04cd1a14-04f0-4e9d-8564-544bb92b293e|Izzet Y.|m|A|t|m|l
a7e584a1-47b7-4b8b-84c1-4a0f38bd4695|Defne D. Yılmaz|f|Y|e|h|h
1e66356b-6ec8-4696-b62b-cb2bdd177e76|Sevim A.|f|Y|c|h|h
03ad5bc6-ed14-43b9-9f7a-a1872ec8b1d1|Nazli K.|f|Y|n|h|m
1ee2ab7e-6eeb-45cc-b7b4-bebf26229778|Elif S.|f|Y|a|h|l
#ru
8832af30-6252-4022-af84-34babbeb327d|Alexander Pchelov|m|Y|n|m|l
18a352f8-4cd2-4d78-89c1-73f48069a6a2|Aleksandr Freidulya|m|A|c|l|m
c6d9e661-b551-4f96-a5e1-5b332220fdc4|Alexey Koryakin|m|A|s|l|m
57ff1f54-f72a-4fdf-9918-6438ccf118b9|Mikhail Semenov|m|O|e|l|h
a4e0f50e-9103-45ec-b522-da8af14e42ee|Adelaide Mariamsky|f|A|e|h|m
0a7fd702-2cc9-4232-85da-9e7bf565ed2d|Aisha Mahtum|f|A|c|h|h
d80efad3-a265-4dcd-b9a5-7b3707d252dc|Alexandra Tuayba|f|A|n|h|h
bd9c4647-002f-494a-8910-ecd992537ee0|Aysun Keshek|f|A|t|h|h`;

function urai(): Record<string, Suara[]> {
  const out: Record<string, Suara[]> = {};
  let kode = "";
  for (const baris of DATA.split("\n")) {
    if (baris.startsWith("#")) { kode = baris.slice(1); out[kode] = []; continue; }
    const [id, nama, jk, umur, gaya, nada, energi] = baris.split("|");
    out[kode].push({ id, nama, pria: jk === "m", umur: UMUR[umur] ?? "dewasa", gaya: (gaya as Gaya) in GAYA ? (gaya as Gaya) : "x", nada: NADA[nada] ?? "sedang", energi: ENERGI[energi] ?? "seimbang", bahasa: kode });
  }
  return out;
}
export const SHORTLIST: Record<string, Suara[]> = urai();
export const SEMUA_SHORTLIST: Suara[] = Object.values(SHORTLIST).flat();
export const suaraShortlist = (id: string) => SEMUA_SHORTLIST.find((s) => s.id === id);
/** Keterangan singkat satu suara, mis. "Pria muda · Ngobrol santai · energik". */
export const ketSuara = (s: Pick<Suara, "pria" | "umur" | "gaya" | "energi">) => `${s.pria ? "Pria" : "Wanita"} ${s.umur} · ${GAYA[s.gaya].label} · ${s.energi}`;

export const ID_SUARA = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
