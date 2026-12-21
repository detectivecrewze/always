# Loves Edition Gift Generation Guidelines

This file serves as a persistent guide for creating and processing gifts for the Loves Edition project. It outlines the schema, workflow, and common pitfalls.

> [!NOTE]
> **Active Experimental Branch**: `feature/pin-gate`
> Fitur opsional **Secret PIN Protection Gate** (gembok PIN 4–6 digit sebelum mukabuka gift) sudah dibuat & diuji di branch `feature/pin-gate`. Branch ini jangan dihapus dan siap di-merge/dilanjutkan jika tim ingin merilisnya nanti.

---

## Workflow for Processing Orders

When the user asks to process a new order, ALWAYS follow these steps:

1. **Dapatkan KV ID & Order ID sebelum mulai menulis script.**
   - Jika KV ID belum diberikan, tanya dulu sebelum membuat script.
   - Jangan pernah mulai script dengan slug placeholder jika KV ID sudah tersedia.

2. **Fetch the Order from KV First**:
   - Never use static mock photos (`/photos/1.jpg`). The customer's uploaded photos and secret media are already stored in Cloudflare KV under the key `order:ORD-XXXXXXX`.
   - Always fetch the `order` object from KV first.
   - Extract `order.photos` array (up to 14 photos for the gallery) and `order.secretPhoto`.

3. **KV Keys**:
   - `order:{orderId}`: The raw order submitted from the form (contains uploaded photos).
   - `draft:{kvId}`: The draft metadata for the Studio dashboard.
   - `gift:{kvId}`: The actual gift payload used by the GiftPage.

---

## Music / Song URL Policy

> **PENTING**: Jangan pernah melakukan pencarian YouTube secara otomatis untuk mendapatkan link lagu.
> User (tim) akan mengisi `musicUrl` secara manual.

- Jika customer request lagu tertentu: tulis **placeholder** di script seperti:
  ```js
  musicUrl: "FILL_MANUALLY: Shape of My Heart - Backstreet Boys",
  ```
- Jika customer pilih "Let Team Decide": tulis:
  ```js
  musicUrl: "FILL_MANUALLY: team choose",
  ```
- Setelah script dijalankan dan gift dibuat, **ingatkan user** untuk mengupdate `musicUrl` di Studio Editor secara manual.

---

## Schema Mapping Rules

| Field | Rule |
|---|---|
| `timeTitle` | `"Your Journey"` untuk Ultah/individual, `"Our Journey"` untuk Anniversary/LDR/Couples. **PENTING**: Jika momennya spesifik ("Lainnya", misal: "Dinner pertama"), JANGAN gunakan template generik. Buat judul yang spesifik menyesuaikan momen (contoh: `"Since Our First Dinner"`). |
| `timeStartDate` | Gunakan tanggal lahir penerima untuk Ultah. Gunakan tanggal mulai hubungan untuk Anniversary/LDR. **Validasi tahun** — jika customer input tahun yang tidak masuk akal (misal 2026 untuk lahir), koreksi sendiri. |
| `metaphorChoice` | **Secara default (wajib), tetap buatkan `reasons` (6 buah) Reason Cards.** Opsi `seasons` (dengan 4 kartu metafora) sekarang **bersifat opsional**. JANGAN buat `seasons` array KECUALI jika user (saya) secara eksplisit memintanya. Jika diminta, pilih salah satu dari 4 preset yang tersedia di Studio Editor yang paling cocok dengan konteks cerita customer: **1. Seasons** (Spring, Summer, Autumn, Winter), **2. Flowers** (Rose, Tulip, Lily, Sunflower), **3. Time of Day** (Sunrise, Noon, Dusk, Midnight), atau **4. Keepsakes** (The Flame, The Letter, The Promise, The Key). Sesuaikan *copywriting* isi pesannya dengan pesan asli customer. |
| `secretCaption` | Selalu berikan caption kontekstual yang manis. Jangan biarkan kosong. |
| `writing tone` | Baca dengan seksama. Lihat tabel tone di bawah. |
| `heroPreTitle` & `heroLine1/2` | **WAJIB ADA** di `giftData`. `heroPreTitle` harus selalu diisi kalimat pembuka manis (contoh: `"to my prettiest girl"`, `"to my favorite person"`, `"a special birthday wish"`). `heroLine1/2` wajib menyertakan nama panggilan/nama penerima atau unsur romantis yang kuat (contoh: `heroLine1: "To My Precious,"`, `heroLine2: "Amorcito"`). **ATURAN MUTLAK**: JANGAN gunakan `heroLine3` (cukup 2 baris agar tidak menumpuk/crowded). |
| `gateSubtitle` | **WAJIB ADA** di `giftData`. Jangan sampai terlewat agar Amplop depan tidak "undefined". |
| `recipient` | **WAJIB ADA** di `giftData` (bukan cuma di draft) untuk `<title>` SEO tab browser. |
| `introText` | **JANGAN** pernah meringkas/memendekkan pesan asli customer! Gunakan seluruh isi pesan customer. Pisahkan per kalimat atau paragraf menjadi **Array of Strings** (contoh: `introText: ["paragraf 1", "paragraf 2"]`) agar rapi di UI. |
| `reasons` | **Wajib** buat persis **6 buah Reason Cards**. Gunakan key `desc` BUKAN `text`. Sesuaikan bahasa `title` dengan writing tone. **CRITICAL**: Buat `desc` **sangat padat dan ringkas** (1 kalimat pendek). **JANGAN PERNAH** menggunakan karakter em-dash (`—`) atau tanda hubung panjang di **section manapun**. |
| `closingTitle1/2` | Sesuaikan dengan momen (Ultah → "Happy Birthday", LDR → "See You Soon", dsb) |
| `closingLine` | **SELALU KOSONGKAN** (`closingLine: ""`). Jangan pernah diisi template teks seperti "always yours," atau "dengan penuh sayang,". |
| `celebrateBtnText` | Kreatif & sesuai momen: "celebrate ✨", "miss you ✨", "goodbye ✨", dll |
| `sender` | **WAJIB ADA** di `giftData`. Nama pengirim (from) agar muncul sebagai tanda tangan di bagian akhir Closing Section. |
| `disableFountain` | Set `true` jika customer minta **tanpa animasi kelopak bunga di awal**. `GateScreen.jsx` akan otomatis melompati animasi letupan 300 bunga saat amplop dipencet dan langsung menampilkan isi kado. |
| `circleWishes` | Array hingga 7 slot untuk **Circle Edition** (`CircleWishesSection.jsx`). Tiap item memiliki `{ id, name, message, photoUrl, mediaUrl, audioUrl, mediaType, audioDuration }`. Mendukung foto, video klip (.mp4), dan rekaman suara (.mp3). |
| `circleTitle1` & `circleTitle2` | Judul utama section Circle Wishes. Default group: `"A Circle of Love"` & `"For You"`. Untuk personal video vault: `"Captured in Motion"` & `"Our Favorite Moments"`. Untuk personal notes: `"Seven Little Notes"` & `"From My Heart"`. |
| `circleSubtitle` | Subtitle pengantar section Circle Wishes. Sesuaikan konteks: apakah pesan dari sahabat/teman (group) atau cuplikan video / catatan cinta personal (personal vault). |
| `invitationEnabled` | Section undangan/rundown opsional. Default `false`. Aktifkan hanya jika customer meminta ajakan makan, perayaan, date, atau rundown acara. |
| `invitationMapsUrl` | Opsional. Menerima full Google Maps URL atau koordinat mentah `latitude, longitude`. Jangan membuat URL atau koordinat sendiri. Jika customer tidak memberi lokasi, biarkan string kosong; tombol Maps tidak akan dirender. |
| `invitationVenuePhotoUrl` | Opsional. URL foto tempat yang benar-benar diberikan customer atau sudah di-upload ke R2/CDN. Jangan scrape atau hotlink foto dari Google Maps dan website venue. Kosongkan jika tidak tersedia. |
| `invitationVenueNote` | Opsional, maksimal 180 karakter. Deskripsi singkat suasana/alasan pemilihan tempat. Jangan mengarang fasilitas, rating, harga, atau fakta venue yang tidak diberikan customer. |
| `invitationRundown` | Array maksimal 8 item dengan bentuk `{ time, title, note }`. Susun berdasarkan urutan waktu dan jangan gunakan section Seasons sebagai pengganti invitation. |

---

## Invitation Section dan Aturan Injection KV

Section Invitation digunakan untuk ajakan makan, ulang tahun, perayaan, date, atau acara lain yang memiliki tanggal, lokasi, dress code, dan rundown. Section ini dirender setelah Gallery dan sebelum Closing.

### 1. Kapan Invitation Diaktifkan

- Default seluruh gift lama dan order biasa adalah `invitationEnabled: false`.
- Set `invitationEnabled: true` hanya jika customer meminta invitation, ajakan merayakan, agenda makan, date plan, atau rundown acara.
- Jangan memakai section Seasons sebagai pengganti invitation.
- Field Invitation harus dimasukkan ke `gift:{kvId}` dan `draft:{kvId}` agar gift publik dan Studio Editor membaca data yang sama.

### 2. Kontrak Field Lengkap

```javascript
const invitationData = {
  invitationEnabled: true,
  invitationPreTitle: "a little plan for us",
  invitationTitle1: "You're Invited",
  invitationTitle2: "to Celebrate",
  invitationMessage: "Please keep this evening for us. I have planned something warm and special for you.",

  // Format tanggal YYYY-MM-DD dan jam HH:mm.
  invitationDate: "2026-11-19",
  invitationStartTime: "18:30",
  invitationEndTime: "21:00", // Boleh string kosong.

  invitationVenueName: "Nama venue",
  invitationAddress: "Alamat lengkap venue",
  invitationVenuePhotoUrl: "", // URL R2/CDN milik customer, opsional.
  invitationVenueNote: "A warm place for dinner, stories, and a little celebration.", // Maks 180 karakter.
  invitationMapsUrl: "-6.244521, 106.800763", // Atau full Google Maps URL.
  invitationMapsLabel: "View location",

  invitationDressCode: "Earth tone",
  invitationDressCodeNote: "Wear something comfortable and warm.",

  invitationRundownTitle: "The evening",
  invitationRundown: [
    { time: "18:30", title: "Meet at the venue", note: "A little welcome before dinner" },
    { time: "19:00", title: "Birthday dinner", note: "Your favorite menu is waiting" },
    { time: "20:15", title: "Cake and surprise", note: "One wish and one new memory" }
  ],

  invitationNotes: "Please arrive with an empty stomach and no other plans.",
  invitationCalendarEnabled: true,
  invitationCalendarLabel: "Add to calendar"
};

Object.assign(giftData, invitationData);
Object.assign(draftData, invitationData);
```

### 3. Aturan Peta dan Exact Pin

- Prioritas terbaik adalah koordinat mentah dengan format `latitude, longitude`, misalnya `-6.244521, 106.800763`.
- Full Google Maps URL dari address bar juga diterima. Sistem mengekstrak koordinat atau Place ID secara otomatis dan menampilkan satu exact pin.
- Link pendek `maps.app.goo.gl` tidak memuat koordinat yang dapat dibaca langsung oleh browser. Jika hanya ada link pendek, simpan link tersebut untuk navigasi tetapi minta full link atau koordinat agar exact pin akurat.
- Jangan menebak koordinat dari nama restoran atau alamat.
- Jangan memakai alamat customer sebagai lokasi acara kecuali customer memang menyatakannya.
- Jika `invitationMapsUrl` kosong, modal dan tombol Maps tidak dirender.

### 4. Aturan Foto dan Detail Venue

- `invitationVenuePhotoUrl` hanya boleh berasal dari upload customer, media pada order, atau aset yang sudah diunggah resmi ke R2/CDN.
- Jangan mengambil foto Google Maps, Google Reviews, Instagram, atau website venue tanpa izin.
- Jika foto kosong, layout otomatis menampilkan peta dalam ukuran penuh tanpa panel foto.
- `invitationVenueNote` adalah copy suasana singkat, bukan data faktual otomatis. Jangan menulis rating, jam buka, menu, harga, aksesibilitas, atau fasilitas jika customer tidak memberikannya.
- Google rating, ulasan, foto otomatis, dan jam operasional memerlukan Google Places API serta billing. Fitur tersebut belum menjadi bagian dari workflow injection KV.

### 5. Aturan Rundown dan Kalender

- `invitationRundown` maksimal 8 item dan setiap item memakai `{ time, title, note }`.
- Urutkan item berdasarkan jam acara. `note` boleh string kosong.
- `invitationDate` wajib memakai `YYYY-MM-DD`. Jam memakai `HH:mm` agar kalender dapat dibuat dengan benar.
- `invitationEndTime` boleh kosong jika customer belum menentukan jam selesai.
- Aktifkan `invitationCalendarEnabled` hanya jika `invitationDate` sudah valid.
- Jika customer tidak memberikan salah satu data opsional, gunakan string kosong. Jangan mengisi fakta buatan hanya agar kartu terlihat penuh.

### 6. Data Invitation dari Form Customer

Form customer menampilkan opsi Invitation di Step 4 sebagai toggle yang default-nya mati. Jika toggle mati, order biasa tidak boleh terganggu dan section Invitation tetap nonaktif.

Field intake yang tersimpan pada order:

```javascript
{
  invitationEnabled: true,
  invitationDate: "2026-11-19",          // Wajib jika aktif.
  invitationStartTime: "17:30",          // Wajib jika aktif.
  invitationEndTime: "20:30",            // Opsional.
  invitationVenueName: "Nama tempat",     // Wajib jika aktif.
  invitationAddress: "Alamat lengkap",    // Opsional.
  invitationMapsUrl: "https://maps...",   // Opsional; hanya http/https.
  invitationDressCode: "Smart casual",    // Opsional.
  invitationRundownNotes: "17:30 - Welcome\n18:00 - Dinner" // Opsional, teks mentah customer.
}
```

- `invitationRundownNotes` bukan schema final gift. Saat order diterapkan, setiap baris diubah menjadi item `invitationRundown`; setelah itu rapikan judul dan tambahkan `note` di Studio Editor bila perlu.
- Jangan mengarang tanggal, jam, venue, Maps, dress code, atau agenda yang tidak diberikan customer.
- Order dengan Invitation memiliki badge `Invitation` pada Incoming Orders dan Order History. Detail lengkapnya tampil di modal Order Details.
- Saat tombol Apply to Gift digunakan, data dasar Invitation diteruskan ke gift dan kalender diaktifkan. Copy judul, pesan pembuka, detail venue, foto venue, serta final note tetap perlu ditinjau di Studio sebelum publish.

---

## Writing Tone Templates

### Indoglish (Termasuk Puitis/Santai)
- Campur Bahasa Indonesia dan English secara natural dalam satu kalimat.
- Contoh: *"Bersamamu, aku belajar bahwa being loved sincerely is the most precious feeling in the world."*
- **PENTING**: Jika writing tone adalah Indoglish, pastikan `title` untuk Reason Cards selalu menggunakan Bahasa Inggris (meskipun `desc` nya Indoglish).

### Full English
- 100% Bahasa Inggris, tone hangat dan puitis
- Hindari kalimat yang terlalu kaku atau terjemahan literal

### Santai
- Gunakan bahasa sehari-hari, akrab, tidak terlalu formal
- Boleh emoji secukupnya
- Hindari diksi yang terlalu puitis/sastra

### Puitis (Indonesia)
- Gunakan metafora alam, waktu, dan perasaan
- Kalimat lebih panjang dan mengalir
- Hindari bahasa sehari-hari yang terlalu kasual

### Self Love
- Sapa diri sendiri ("Dear me...", "Kepada diriku...")
- Tone penuh penerimaan dan self-compassion
- Hindari ucapan yang terdengar seperti dari orang lain

---

## Example Pattern for Photos

> **ATURAN GALLERY QUOTES (REVISI PENTING)**: 
> 1. Caption untuk foto (array `words`) HARUS berupa **1 kata pendek per foto** yang jika digabungkan membentuk sebuah kalimat manis. 
> 2. **SANGAT KRITIKAL**: JUMLAH KATA dalam kalimatmu **HARUS SAMA PERSIS** dengan jumlah foto aktual di `orderPhotos.length`! Jangan ditebak, jangan di-hardcode ke 14/15, dan **JANGAN di-looping/modulo** (karena akan menghasilkan kalimat aneh/berulang).
> 3. Cara yang benar: Selalu cari tahu dulu berapa jumlah `orderPhotos.length` yang di-upload customer, lalu rangkai sebuah kalimat yang jumlah katanya *tepat dan pas* dengan jumlah foto tersebut.
> 
> Contoh: Jika customer hanya upload 8 foto, buatlah kalimat dengan tepat 8 kata:
> `const words = ["Selamat", "Ulang", "Tahun", "Gadis", "Paling", "Cantik", "Kesayanganku", "🤍"];`

```javascript
const order = await cfGet(`order:${orderId}`);
const orderPhotos = (order && order.photos) ? order.photos : [];

// Rangkai kalimat yang jumlah katanya SAMA PERSIS dengan orderPhotos.length!
// JANGAN gunakan modulo/looping array untuk mengisi kekurangan kata.
// Misal foto ada 8, siapkan array berisi 8 kata.
const words = ["Selamat", "Ulang", "Tahun", "Orang", "Paling", "Spesial", "Buat", "Aku"];

const photos = [];
for (let i = 0; i < orderPhotos.length; i++) {
  photos.push({
    url: orderPhotos[i] || '', // Use actual URL from KV
    caption: words[i] || ''
  });
}
const secretPhoto = (order && order.secretPhoto) ? order.secretPhoto : '';
```

---

## Section Title Variations

Biar hasil generate tidak monoton, selalu variasikan judul-judul di bawah ini (jangan selalu pakai default):

### 1. Gallery Section (`galleryTitle1` & `galleryTitle2`)
- **Default:** "Our Beautiful" + "Memories"
- **Opsi Lain:**
  - "Captured" + "Moments"
  - "A Glimpse" + "Of Us"
  - "Pages of" + "Our Story"
  - "Fragments of" + "Happiness"
  - "The Time" + "We Shared"
  - "Unforgettable" + "Journey"
  - "Visual" + "Diaries"

### 2. Reason Cards (`reasonsTitle1` & `reasonsTitle2`)
- **Default:** "6 Reasons Why" + "I Love You"
- **Opsi Lain:**
  - "Why You Are" + "So Special"
  - "Things I" + "Adore About You"
  - "What Makes" + "You Amazing"
  - "The Little" + "Details"
  - "Why My Heart" + "Chooses You"
  - "A Million" + "Reasons Why"

### 3. Intro Section (`introPreTitle` & `introHeadline1, 2`)
> **ATURAN MUTLAK**: JANGAN gunakan `introHeadline3` (cukup `introHeadline1` & `introHeadline2` agar tampilan bersih dan tidak kepenuhan/crowded).
- **Default:** "a little message" | "To My" "Favorite Person"
- **Opsi Lain:**
  - "a letter from the heart" | "For The One" "I Love"
  - "words unspoken" | "To My" "Dearest"
  - "a small note" | "To My" "Precious"
  - "a birthday wish" | "For My" "Beloved"
  - "just wanted to say" | "Dear My" "Everything"

### 4. Closing Section (`closingPreTitle`, `closingTitle1, 2`, & `closingLine`)
> **ATURAN MUTLAK**: `closingLine` **SELALU KOSONG** (`closingLine: ""`). Jangan pernah diisi teks!
- **Default:** "always & forever" | "You Are Loved" "Beyond Words"
- **Opsi Lain:**
  - "to many more years" | "Happy" "Birthday"
  - "until next time" | "See You" "Soon"
  - "with all my heart" | "I Love" "You"
  - "endless gratitude" | "Thank" "You"
  - "forever yours" | "Always &" "Forever"

### 5. Circle Wishes Section (`circleTitle1`, `circleTitle2`, & `circleSubtitle`)
- **Mode Group Wishes (Default - Pesan dari Sahabat / Circle):**
  - Titles: "A Circle of Love" + "For You"
  - Subtitle: "Untaian pesan hangat dan doa manis dari orang-orang tersayang yang selalu ada untukmu." (atau English: "Warm wishes and heartfelt blessings from those who hold you dear.")
- **Mode Personal Video Vault (Koleksi Video Kenangan Berdua):**
  - Titles: "Captured in Motion" + "Our Favorite Moments"
  - Subtitle: "Cuplikan video manis, tawa, dan kebersamaan kita berdua yang selalu tersimpan rapi di dalam hati."
  - Opsi Lain: "Little Clips" + "Of Our Love" | "Living Memories" + "Of Us" | "Frames of Love" + "In Motion"
- **Mode Personal Notes / Personas Vault (Tujuh Sisi / Catatan Kasih):**
  - Titles: "Seven Little Notes" + "From My Heart"
  - Subtitle: "Tujuh catatan kecil dan suara tentang hal-hal favoritku darimu yang selalu bikin jatuh cinta."
  - Opsi Lain: "Pieces of My Heart" + "Just for You" | "Special Notes" + "From Me to You"

---

## Common Pitfalls to Avoid

- **Lupa `recipient` dan `gateSubtitle` di `giftData`**: Akan menyebabkan browser tab title dan amplop depan merender tulisan "undefined".
- **Lupa `timeEnabled: true` dan `timeSubtitle`**: Time Section tidak akan muncul atau formatnya tidak lengkap.
- **Salah Key pada Reason Cards**: Key untuk teks adalah `desc`, BUKAN `text`. Jika salah, deskripsi akan kosong di UI.
- **Salah Key pada Season Cards**: Key untuk Season Cards adalah `name`, `teaser` (teks pendek sebelum di-tap), dan `message` (teks panjang saat di-tap). Jangan gunakan `desc` karena akan membuat kartu kosong.
- **Salah Key pada Closing Section**: Key untuk teks panjang di akhir surat adalah `closingParagraph`, BUKAN `closingText`. Jika menggunakan `closingText`, teks akan otomatis kembali ke template bawaan bahasa Inggris.
- **Jangan mulai YouTube search** untuk lagu. User yang input manual.
- **Forgetting to fetch `order.photos`**: DO NOT hardcode `/photos/1.jpg`.
- **Misgendering / Wrong Pronoun in Headers**: Use "Your Journey" for birthdays (e.g. "Ultah"), and "Our Journey" for Anniversaries/LDR.
- **Title Mismatches**: Ensure titles follow user instructions (e.g., "The Reason I Love You" vs "The Reason I Adore You"). Reason Card title juga harus menyesuaikan tone (jangan full English jika customer minta Indoglish).
- **Tahun lahir salah**: Selalu validasi `timeStartDate`. Jika customer input tahun tidak logis (misal 2026 untuk orang lahir), koreksi ke tahun yang benar berdasarkan usia yang disebutkan.
- **Menunggu KV ID**: Jika KV ID belum diberikan bersamaan dengan order, **minta dulu** sebelum menulis script agar tidak perlu edit ulang.
- **Script baru per customer**: Ini normal tapi pastikan nama file unik (processNama.mjs) agar tidak tertimpa.
- **Audio vs Video/Photo di Circle Wishes (`mediaType` & `audioUrl`)**: JANGAN pernah memasukkan URL gambar atau video ke dalam `audioUrl`! Jika slot hanya berisi foto atau video tanpa rekaman suara asli, pastikan `audioUrl: ""` (string kosong). Mengisi `audioUrl` dengan URL non-audio akan menyebabkan audio player "hantu" merender error atau player kosong di UI. Untuk video, selalu set `mediaType: "video"`.
- **Judul Circle Wishes Tidak Relevan**: Jika customer menggunakan Circle Wishes untuk video berdua atau catatan pribadi (bukan dari teman-teman), JANGAN biarkan judulnya default "A Circle of Love For You". Selalu reframe menjadi "Captured in Motion / Our Favorite Moments" atau "Seven Little Notes / From My Heart".
- **Menggunakan `heroLine3` atau `introHeadline3`**: JANGAN PERNAH gunakan baris ke-3 di Hero Section maupun Letter/Intro Section. Selalu batasi hanya sampai 2 baris (`heroLine1`, `heroLine2` dan `introHeadline1`, `introHeadline2`) agar visual tetap elegan, proporsional, dan tidak menumpuk/crowded.
- **Mengisi `closingLine`**: `closingLine` **WAJIB SELALU KOSONG** (`closingLine: ""`). Jangan pernah mengisi teks apapun di field ini.

---

## Panduan & Standarisasi Circle Wishes (Memoria · Circle Edition)

Circle Wishes adalah fitur interaktif 7 slot lingkaran floating cards / avatars (`src/components/CircleWishesSection.jsx`) yang menampilkan pesan, rekaman suara, foto, atau video beresolusi tinggi dengan modal interaktif dan audio wave.

### 1. Dua Skenario Penggunaan Utama (Dual Use Cases)

Platform ini memiliki dua cara pakai Circle Wishes yang sangat berbeda di lapangan:

#### A. Mode Standar: Group Wishes (Circle Pertemanan / Sahabat)
- **Konteks**: Pembeli membagikan link form kolektif (`circle-wishes/[slug]`) kepada para sahabat untuk memberikan kejutan bersama bagi penerima.
- **Karakteristik**:
  - Tiap slot memiliki nama teman yang berbeda (`name: "Sarah"`, `name: "Dimas"`).
  - Pesan berisi ucapan selamat, doa, dan kesan pesan persahabatan.
  - Media bisa berupa foto kebersamaan atau voice note (VN) ucapan selamat.
- **Standar Judul & Subtitle**:
  - `circleTitle1`: `"A Circle of Love"`
  - `circleTitle2`: `"For You"`
  - `circleSubtitle`: `"Untaian pesan hangat dan doa manis dari orang-orang tersayang yang selalu ada untukmu."`

#### B. Mode Khusus: Personal Vault (Momen Pasangan / Personal Notes & Videos)
- **Konteks**: Pembeli sengaja membeli Circle Edition atau salah memahami form, lalu mengisinya **sendiri secara personal khusus untuk pasangannya** (BUKAN dari teman-teman).
- **Hasilnya**: Format ini justru menjadi fitur eksklusif yang sangat manis dan romantis bila disesuaikan dengan benar!
- **Dua Sub-varian Personal**:
  1. **Romantic Video Clips Vault (Koleksi Klip Video Berdua)**:
     - Customer mengunggah 7 video pendek (`.mp4`) yang berisi rekaman candid kencan, liburan bareng, ketawa bersama, atau momen manis berdua.
     - **WAJIB REFRAME JUDUL**:
       - `circleTitle1`: `"Captured in Motion"`
       - `circleTitle2`: `"Our Favorite Moments"`
       - `circleSubtitle`: `"Cuplikan video manis, tawa, dan kebersamaan kita berdua yang selalu tersimpan rapi di dalam hati."`
       - Opsi alternatif: `"Little Clips" + "Of Our Love"` atau `"Living Memories" + "Of Us"`.
     - **Card Settings**:
       - `mediaType: "video"`
       - `photoUrl: "https://...mp4"` & `mediaUrl: "https://...mp4"`
       - `audioUrl: ""` (KOSONGKAN!)
       - `name`: Nama panggilan romantis pengirim (misal `"fhawaw 🤍"`, `"your boy"`)
  2. **Personal Notes & Sweet Personas Vault (Tujuh Sisi / Catatan Cinta)**:
     - Customer mengisi 7 slot dengan catatan cinta, persona lucu pasangan (misal: "Homemade Gift", "Waktu Kamu Ngambek", "Si Paling Ngantuk"), foto kenangan spesifik, dan voice note pribadi.
     - **WAJIB REFRAME JUDUL**:
       - `circleTitle1`: `"Seven Little Notes"`
       - `circleTitle2`: `"From My Heart"`
       - `circleSubtitle`: `"Tujuh catatan kecil dan suara tentang hal-hal favoritku darimu yang selalu bikin jatuh cinta."`
       - Opsi alternatif: `"Pieces of My Heart" + "Just for You"`.

### 2. Schema Objek `circleWishes` (Array of max 7 items)

```javascript
circleWishes: [
  {
    id: "slot-1",
    name: "fhawaw 🤍",                                   // Nama pengirim / persona / judul kartu
    message: "Always my favorite person to laugh with.",  // Teks pesan romantis / caption
    photoUrl: "https://cdn.for-you-always.my.id/vid1.mp4", // URL media (foto .jpg/.png atau video .mp4)
    mediaUrl: "https://cdn.for-you-always.my.id/vid1.mp4", // Wajib sama dengan photoUrl
    audioUrl: "",                                         // Wajib "" (string kosong) jika BUKAN audio file!
    mediaType: "video",                                   // "video" | "photo" | "audio"
    audioDuration: null                                   // Number detik (hanya jika mediaType === "audio")
  }
]
```

### 3. Aturan Teknis Media & Pencegahan Bug

1. **Aturan Saklek `audioUrl` vs `mediaType`**:
   - `audioUrl` **HANYA** boleh diisi jika file benar-benar berekstensi audio (`.mp3`, `.m4a`, `.wav`, `.ogg`, `.aac`, webm audio).
   - **JANGAN PERNAH** memasukkan URL foto atau video ke dalam `audioUrl`!
   - Jika slot adalah video atau foto biasa tanpa voice note, **WAJIB** set `audioUrl: ""` (string kosong).
   - *Mengapa?* Jika URL video/foto masuk ke `audioUrl`, komponen akan salah mengira ada rekaman suara dan merender player Voice Note palsu / rusak ("audio hantu") di layar user.
2. **Penetapan `mediaType`**:
   - Jika URL berakhiran `.mp4`, `.webm`, atau `.mov`: set `mediaType: "video"`.
   - Jika URL berakhiran `.jpg`, `.jpeg`, `.png`, `.webp`: set `mediaType: "photo"`.
   - Jika ada rekaman suara: set `mediaType: "audio"` dan sertakan `audioUrl` serta `audioDuration`.
3. **Copywriting & Format Teks**:
   - Huruf pertama selalu kapital pada setiap pesan.
   - **JANGAN PERNAH** menggunakan karakter em-dash (`—`), en-dash (`–`), atau hyphen (`-`) di dalam isi pesan `message`.
   - Sesuaikan gaya bahasa dengan tone pesanan (Bucin, Romantis, Santai, atau Indoglish).

---

## Situasi Khusus

### Customer Tanpa Foto
- Jika customer tidak mengunggah foto sama sekali, section gallery akan otomatis tersembunyi (sudah dihandle di GiftPage.jsx).
- Tetap sertakan array `photos: []` di giftData.
- Fokus pada kata-kata yang lebih kuat karena tidak ada visual pendukung.

### Customer Self Love
- `timeTitle`: "Your Journey" (perjalanan diri sendiri)
- `gateSubtitle`: Nama si customer sendiri atau "Dear Me"
- `introSignOff`: Ditulis dari perspektif diri sendiri ("Love, Me" atau nama sendiri)
- Section reasons: Ubah judulnya menjadi "The Things I Love About Me" atau sejenisnya

### Customer Bittersweet (Perpisahan, LDR, dll)
- Sesuaikan `celebrateBtnText` dengan momen: "goodbye ✨", "miss you ✨"
- Nada tetap positif dan hangat meski ada nuansa sedih
- Hindari terlalu melodramatik

### Anniversary, Ultah, & Momen Khusus
- **Anniversary**: `timeTitle` default adalah "Our Journey", namun *sangat disarankan* menggunakan variasi lain agar tidak monoton, seperti: "Our Story", "Us Through Time", "Chapters of Us", "Growing Together", "Since We Met", "Miles of Love", atau "Beautiful Moments". Hitung dari tanggal mulai hubungan, gunakan anniversary date sebagai `specialDate`
- **Ultah**: `timeTitle` default adalah "Your Journey" (atau "Hadirmu Di Dunia.." untuk bahasa Indonesia), namun *sangat disarankan* menggunakan variasi lain agar tidak monoton, seperti: "The Story of You", "A Beautiful Life", "Chapter of You", "Miles & Memories", "Growing Gracefully", "Since Day One", atau "Time of Your Life". Hitung dari tanggal lahir.
- **Momen Khusus (Lainnya)**: JANGAN gunakan template generik "Your/Our Journey". Buat `timeTitle` yang merepresentasikan momen tersebut secara spesifik sesuai konteks yang diinginkan customer (contoh: "Since Our First Dinner", "Since Graduation Day").

---

## Efisiensi & Roadmap Improvement

> Dicatat dari sesi kerja 11-12 Juli 2026 untuk improvement ke depan.

### Yang Perlu Ditingkatkan (Future)

1. **Universal process script**: Daripada buat script baru per customer, idealnya ada satu `processOrder.mjs` yang menerima argumen:
   ```bash
   node processOrder.mjs --orderId ORD-XXX --slug auto-XXX --tone "Puitis,Indoglish"
   ```

2. **Validasi form order**: 
   - Field "Tgl Lahir Penerima" perlu validasi — tolak tahun yang tidak masuk akal
   - Tambahkan field konfirmasi usia (e.g. "Ulang tahun ke berapa?") untuk double-check
   - KV ID sebaiknya ditampilkan langsung di halaman konfirmasi form agar langsung bisa di-copy ke tim

3. **Studio Dashboard**:
   - ✅ Generate ID sudah ada (auto-xxxxxxx)
   - ✅ Post-create modal (Copy Form Link / Open Editor) sudah ada
   - Future: Tambahkan preview thumbnail gift langsung dari dashboard

### Pesan & Teks Penutup (Self-Learning)

1. **Improvisasi Pesan yang Terlalu Pendek**:
   Jika pesan (message) dari customer terlalu singkat/pendek, **tugasmu adalah mengimprovisasi dan membuatnya sedikit lebih panjang** dengan tetap mempertahankan inti pesannya.
   - Pastikan gaya bahasa, tone (misal: Puitis, Santai, Indoglish), dan perspektif beradaptasi mengikuti cara customer menulis.
   - Jangan sekadar menyalin mentah-mentah jika pesannya terlalu kaku atau kurang bermakna untuk dijadikan sebuah surat.

2. **Closing Text Wajib Personalisasi**:
   **JANGAN PERNAH** menggunakan closing template default seperti: 
   *"No matter where life takes us, know that somewhere in the universe, there is a garden blooming with every feeling I have ever held for you. You deserve the world. You deserve all the flowers. You deserve everything."*
   - Buat closing text sendiri yang **dipersonalisasi** berdasarkan cerita/konteks customer (misal: LDR disuruh cepat pulang, apresiasi atas kelulusan, rasa syukur atas kesabaran, dll).
   - **Panjang Teks**: Buat dengan ukuran sedang. Jangan terlalu pendek (hanya 1 kalimat) tetapi juga jangan terlalu panjang bertele-tele. Cukup 2-3 kalimat yang hangat, ringkas, dan menyentuh.

3. **Hero Subtitle Harus Merayakan Momen**:
   - Jangan terlalu kaku/terpaku pada pesan asli yang disampaikan customer untuk bagian ini. Fokus utama *Hero Section* adalah **merayakan momen** (misalnya Ulang Tahun atau Anniversary) dengan nuansa yang meriah, hangat, dan puitis.
   - Hindari template standar yang terlalu pendek seperti *"20 years of you."*
   - Buat sedikit lebih panjang dan puitis/bermakna, contohnya *"20 years of you making the world a brighter place."* atau *"20 beautiful years of your journey."*

4. **Handling Out-of-Schema Metaphors (e.g., Time / Waktu)**:
   - Terkadang customer memilih metafora yang tidak standar (seperti "Time (Waktu)").
   - **TETAP GUNAKAN** schema yang sama (`reasons` dengan 6 item). Jangan mengubah key pada JSON. Cukup sesuaikan judul dan deskripsi dari Reason Cards agar selaras dengan metafora tersebut (misal: "Jejak Waktu", "Waktu Berjalan", dsb).

5. **Handling Highly Emotional / Bittersweet Messages**:
   - Jika pesan customer mengandung kesedihan, kekecewaan, curhatan, atau passive-aggressive (contoh: diselingkuhi tapi masih memaafkan, rindu mantan), **JANGAN** menggunakan template ulang tahun yang terlalu ceria dan generik.
   - Sesuaikan *tone* agar lebih empatik, *bittersweet*, dan mengalir seperti curhatan natural.
   - Ubah `celebrateBtnText` menjadi sesuatu yang lebih pas, contohnya `"miss you ✨"` atau `"tetap sayang ✨"`.

6. **Gaya Bahasa Anak Muda (ABG / Teenager)**:
   - Jika mendeteksi customer masih remaja (umur belasan) dan meminta bahasa santai, gunakan gaya bahasa yang sesuai (misal: repetisi huruf "akuuu", "sayangg", "banget", "yaa"). Hal ini membuat hasil *generate* terasa lebih natural dan tidak kaku seperti robot AI.

7. **Standarisasi Teks Gate (Amplop Depan)**:
   - Secara default, teks untuk halaman Gate (seperti `gateSubtitle`) **harus selalu** diisi dengan `"Something Special For u"`. Jangan gunakan template teks lain kecuali ada instruksi spesifik.
8. **WhatsApp Preview Template**:
   - Setiap kali selesai memproses order baru, SELALU lampirkan template pesan WhatsApp di akhir respons agar tim (user) bisa langsung copy-paste ke customer.
   - Gunakan format ini:
     ```text
     Halo kak! ✨
     Boleh minta tolong di-preview dulu yaa hasilnya (ini belum final):
     👉 https://anniv.for-you-always.my.id/{KV_ID}

     Oiya kak, kalau kakak mau request nama link kado khusus (custom URL), bisa banget yaa (misal: kado-untuk-hazel) hanya ada biaya tambahan +5k aja kak! 💖

     Nanti kalau ada bagian yang mau direvisi, tolong di-list aja ya kak. Kalau dirasa sudah oke semua, kabarin aku biar langsung aku buatin barcode-nya! 🙏
     ```

9. **Wajib Mencantumkan Nama Pengirim (Sender)**:
   - JANGAN PERNAH lupa untuk menambahkan *key* `sender` di dalam `giftData`.
   - Nama pengirim (From) ini sangat penting untuk dimunculkan sebagai tanda tangan di bagian akhir *Closing Section*. Jika terlewat, bagian bawah surat akan terlihat kosong.

10. **Ending Surat (Intro Text) Harus Wholesome & Tuntas**:
    - Bagian akhir dari surat utama (`introText`) sering kali terkesan "menggantung" atau berhenti tiba-tiba.
    - **WAJIB** menambahkan kalimat penutup/ending yang *wholesome*, romantis (jika untuk pasangan), atau manis (jika untuk keluarga/sahabat).
    - Sesuaikan gaya bahasa penutup ini dengan *writing tone* dari customer.
    - Jangan terlalu panjang, cukup 1-2 kalimat yang pas untuk memberikan konklusi surat yang manis sebelum masuk ke *Reason Cards*.

11. **Penggunaan Ikon pada Season Cards (WAJIB Gunakan SVG Preset Bawaan)**:
    - **SANGAT PENTING**: Untuk `SeasonsSection` (array `seasons`), **JANGAN PERNAH** menggunakan emoji manual pada `season.icon`.
    - `SeasonsSection` merender ikon SVG bawaan dari `SeasonIcons.jsx` berdasarkan string key `icon`.
    - Gunakan string key preset SVG yang valid sesuai konteks preset:
      - **Seasons**: `"spring"`, `"summer"`, `"autumn"`, `"winter"`
      - **Flowers**: `"rose"`, `"tulip"`, `"lily"`, `"sunflower"`
      - **Time of Day**: `"sunrise"`, `"noon"`, `"dusk"`, `"midnight"`
      - **Landscape**: `"ocean"`, `"mountain"`, `"forest"`, `"desert"`
      - **Keepsakes**: `"candle"`, `"letter"`, `"ring"`, `"key"`
      - **General**: `"sun"`, `"moon"`, `"star"`, `"heart"`, `"coffee"`, `"music"`, `"sparkles"`, `"clock"`
    - Untuk *Reason Cards* (array `reasons`), penggunaan 1 emoji karakter sebagai `icon` (contoh: `icon: "😂"`) tetap diperbolehkan.

12. **Naturalisasi Bahasa Indonesia (Anti-Kaku)**:
    - **SANGAT KRITIKAL**: Hindari menghasilkan teks Bahasa Indonesia yang baku, kaku, dan terlalu formal layaknya robot atau buku cetak.
    - **Tiru Gaya Asli Customer**: Jika pesan dari customer cukup panjang, perhatikan dan **TIRU** pilihan kosakata mereka. Jika mereka memakai kata "nggak", "udah", "banget", "bikin", "capek", maka gunakan kata-kata yang sama. 
    - **Puitis yang Natural**: Sekalipun customer memilih *writing tone* "Puitis", JANGAN otomatis berubah menggunakan bahasa sastra kuno atau terlalu berat (contoh hindari: "niscaya", "senantiasa", "dikau", "kalbu") KECUALI customer memang menulis dengan gaya seperti itu. Gunakan "Puitis Santai/Modern".
    - Prioritas utama dari setiap surat adalah membuatnya terasa 100% ditulis oleh manusia yang sedang berbicara langsung ke pasangannya.

13. **Larangan Emoji di Hero Section**:
    - Di bagian *Hero Section* (seperti `heroPreTitle`, `heroLine1`, `heroLine2`, `heroSubtitle`), **TIDAK BOLEH** ada emoji hati atau emoji bentuk apapun. Biarkan teks bersih dan elegan.

14. **Aturan Emoji Ulang Tahun di Closing Section**:
    - Khusus untuk momen Ulang Tahun, emoji yang digunakan pada teks di *Closing Section* (seperti `closingTitle1`, `closingTitle2`, atau `celebrateBtnText`) **WAJIB** menggunakan emoji kue ulang tahun `🎂` (hindari menggunakan emoji *sparkles* `✨` atau hati untuk momen ini).

15. **Hero Section Title & Pre-title Anti-Repetisi**:
    - **SANGAT KRITIKAL**: `heroPreTitle` dan `heroLine1` **TIDAK BOLEH** mengulang frasa yang persis sama.
    - Jika `heroLine1` diisi dengan `"Happy Girlfriend Day,"`, maka `heroPreTitle` **TIDAK BOLEH** diisi dengan `"happy girlfriend day, my favorite girl"`.
    - Gunakan variasi frasa pembuka yang manis dan berbeda pada `heroPreTitle`, seperti `"to my prettiest girl"`, `"to my favorite person"`, `"a special gift for u"`, `"for my dearest one"`.

16. **Aturan Bahasa Hero & Time Section (Bahasa Indonesia vs English vs Indoglish)**:
    - Jika order memilih **Full Indonesia**, maka deskripsi/subtitle pada Hero Section (`heroSubtitle`) dan Time Section (`timeSubtitle`) **WAJIB** ditulis dalam **Bahasa Indonesia santai & bucin** (BUKAN Bahasa Inggris baku/generik).
    - Jika order memilih **Indoglish** atau **Full English**, maka judul (`timeTitle`) dan deskripsi/subtitle pada Time Section (`timeSubtitle`) **WAJIB** ditulis dalam **Bahasa Inggris** aesthetic (contoh `timeSubtitle`: *"20 years of your journey through life, always bringing happiness and warmth"*).
    - Judul pendek seperti `heroPreTitle`, `heroLine1`, `timeTitle`, `galleryTitle` boleh tetap menggunakan variasi frasa Bahasa Inggris pendek yang manis/aesthetic jika terlihat lebih serasi.

17. **Reason Cards Title - Anti-Baku & Anti-Kaku**:
    - Judul kartu alasan (`reasons[].title`) **TIDAK BOLEH** menggunakan frasa Bahasa Indonesia yang kaku/formal seperti *"Teman Setiap Malam"*, *"Ketenangan Jiwa"*, *"Kehadiranmu"*, *"Impian Bersama"*.
    - Gunakan frasa Bahasa Inggris aesthetic & manis (contoh: *"Your Midnight Calls"*, *"My Safe Space"*, *"Warmest Feeling"*, *"Someday Soon"*, *"Forever Yours"*) ATAU kata-kata santai yang tidak formal (contoh: *"Penenang Hariku"*, *"Bisa Meluk Beneran"*).

18. **Pembersihan File Script Temporary (No Garbage Files)**:
    - Jangan pernah meng-commit file script pemroses orderan sementara (`tempProcessOrder.mjs`, `processNama.mjs`, `updateNama.mjs`, dll) ke Git.
    - Script hanya boleh dibuat secara insidental/sementara untuk mem-push data ke Cloudflare KV, dan **WAJIB langsung dihapus** sebelum selesai bekerja.

19. **Sign-Off Surat (introSignOff) - Aturan Bahasa Full Indonesia**:
    - Jika order memilih **Full Indonesia**, pada bagian penutup/tanda tangan surat (`introSignOff`), **JANGAN PERNAH** menambahkan frasa regard formal (seperti *"Dengan segenap cintaku"*, *"Salam hangat dari"*, *"Dengan cinta"*).
    - Cukup tuliskan **nama pendek pengirim** (contoh: `"- Julya"` atau `"- Julya 🤍"`).
    - Jika order memilih **Full English** atau **Indoglish**, penggunaan frasa regard Bahasa Inggris (contoh: `"- With all my love, Julya 🤍"` atau `"- Yours, Julya"`) tetap diperbolehkan.

20. **Visual Inspection & Photo Handling Workflow (Teknik Visual AI Grid)**:
    - Ketika customer meminta revisi foto yang spesifik (seperti *"urutkan foto berdasarkan warna background"*, *"pilih foto yang memakai masker wajah"*, *"pastikan 2 orang terlihat jelas dalam crop"*), **JANGAN ditebak** dari URL atau nama file semata.
    - **Langkah-langkah Eksekusi**:
      1. Download seluruh foto galeri dari Cloudflare CDN ke folder temporary lokal (`temp_photos/`).
      2. Buat script Python (menggunakan PIL/Pillow) untuk menggabungkan seluruh thumbnail foto ke dalam **satu gambar grid komposit** (`temp_grid.jpg`) dengan label nomor indeks tertera di setiap thumbnail.
      3. Jalankan `view_file` pada `temp_grid.jpg` untuk **melihat langsung secara visual** seluruh foto (menguji warna background, objek spesifik seperti masker wajah, serta framing wajah pasangan).
      4. Petakan urutan URL foto secara presisi sesuai pengamatan visual (misal: 8 foto background biru ➔ 4 foto background coklat ➔ 3 foto sisa).
      5. **Hapus seluruh file temporary** (`temp_grid.jpg`, folder `temp_photos/`, dan script python) setelah selesai mem-push KV agar working tree tetap clean.

21. **Adaptasi Circle Wishes untuk Pasangan / Personal Vault**:
    - Ketika customer mengisi Circle Edition untuk pasangannya sendiri (bukan dari teman-teman):
      - **Identifikasi Konten**: Cek apakah medianya berupa video berdua (`.mp4`), foto kenangan khusus, atau catatan persona cinta.
      - **Reframe Judul Otomatis**: Ganti judul standar `"A Circle of Love For You"` menjadi judul yang intimate seperti `"Captured in Motion / Our Favorite Moments"` (untuk video klip) atau `"Seven Little Notes / From My Heart"` (untuk catatan & foto kenangan).
      - **Sanitasi Media**: Pastikan `mediaType: "video"` untuk file video, dan `audioUrl: ""` (kosong) agar tidak muncul player VN hantu.
      - **Sign-off / Slot Names**: Buat nama slot konsisten dan manis (menggunakan panggilan sayang pengirim seperti `"fhawaw 🤍"` atau judul topik kartu).

## Optional LDR Section

Read [docs/LDR_SECTION.md](../docs/LDR_SECTION.md) for the additive LDR fields, Studio pin controls, and map behavior. Default is off: only boolean `ldrEnabled: true` renders the section. Do not enable existing gifts in bulk. Location defaults are empty; never invent customer coordinates or distance. When processing an explicitly requested LDR gift, carry its LDR fields into gift and draft as applicable.
