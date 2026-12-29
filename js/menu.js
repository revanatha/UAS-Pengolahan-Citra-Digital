// Tombol menu 
const tombol = [];
const teori = ['Gray = 0,299R + 0,587G + 0,114B','Piksel 255 jika gray ≥ T, selain itu 0','Memisahkan hue, saturation, value (ditampilkan sebagai warna semu)','Y = kecerahan, Cb dan Cr = selisih warna (ditampilkan sebagai warna semu)',
'A + B, dibatasi 255','A − B, dibatasi 0','A × B / 255','A / (B + 1) × skala','Operasi bit A AND B','Operasi bit A OR B','Operasi bit A XOR B','Membalik semua bit citra A',
'g = f + nilai','g = faktor × (f − 128) + 128','g = 255 − f','T = rata-rata blok tetangga − C','Melebarkan rentang gray min–max menjadi 0–255','Menyamakan distribusi A dengan B lewat CDF',
'Setiap piksel digeser sejauh (x, y)','Rotasi terhadap titik pusat, inverse mapping','Ukuran dikali faktor, nearest neighbor','Cermin kiri-kanan','Cermin atas-bawah',
'Low-pass: bobot Gaussian menghaluskan citra dan meredam noise','High-pass: kernel [0 −k 0; −k 1+4k −k; 0 −k 0] menajamkan tepi','Keduanya lossless pada citra berwarna (kanal R, G, B). RLE menyimpan pasangan nilai dan jumlah pengulangan. Huffman memberi kode lebih pendek untuk nilai yang lebih sering muncul.'];

// Operasi tambahan untuk analisis histogram
// Grayscale dan Normalisasi menampilkan citra keabuan; RGB dan tampilan awal tetap berwarna
const salin = ops.push(['Analisis Histogram', () => judul.startsWith('Histogram ') && $('hm').value !== 'RGB' ? mono(v => v) : map((r,g,b) => [r,g,b])]) - 1;
$('op').add(new Option('Analisis Histogram', salin));
teori[salin] = 'Grafik jumlah piksel pada tiap tingkat intensitas 0–255';

const pilih = (i, mode='Grayscale') => { $('op').value = i; $('hm').value = mode; params(); tandai(); };
const menu = [
  ['Konversi Warna', [['Grayscale',0],['Biner (Threshold)',1],['HSV',2],['YCbCr',3]]],
  ['Operasi Piksel', [
    ['Aritmetika', [['Penjumlahan',4],['Pengurangan',5],['Perkalian',6],['Pembagian',7]]],
    ['Logika', [['AND',8],['OR',9],['NOT',11],['XOR',10]]],
    ['Intensitas', [['Brightness',12],['Contrast',13],['Image Negative',14]]],
    ['Ambang', [['Global Thresholding',1],['Adaptive Thresholding',15]]]]],
  ['Histogram', [
    ['Analisis Histogram', ['Grayscale','RGB','Normalisasi'].map(x => ['Histogram '+x, salin, x])],
    ['Metode Pengolahan', [['Histogram Matching',17],['Histogram Stretching',16]]]]],
  ['Transformasi Geometri', [['Translasi',18],['Rotasi',19],['Scaling',20],
    ['Flipping', [['Flip horizontal',21],['Flip vertikal',22]]]]],
  ['Penapisan Spasial', [['Low-Pass Filter', [['Gaussian Filter',23]]], ['High-Pass Filter', [['High-Pass Sharpening',24]]]]],
  ['Kompresi', 25]
];
let aktif, judul;
const ket = {
  'Histogram Grayscale': 'Sebaran intensitas keabuan 0–255.',
  'Histogram RGB': 'Sebaran intensitas kanal merah, hijau, dan biru. Gambar tidak diubah.',
  'Histogram Normalisasi': 'p(k) = n(k)/N, jumlah seluruh p(k) = 1.'
};

function tandai(){
  tombol.forEach(t => t.classList.toggle('aktif', t === aktif));
  const i = +$('op').value;
  $('judul').textContent = judul || ops[i][0];
  $('teori').textContent = ket[judul] || teori[i];
  $('boxB').hidden = !ops[i][3];
}
function buat(teks, klik){
  const t = Object.assign(document.createElement('button'), {textContent:teks});
  t.onclick = () => klik(t);
  return t;
}
function bukaMenu([label, isi, mode]){
  $('pilihan').innerHTML = '';
  const jalankan = ([l, i, m]) => { judul = l; pilih(i, m); };
  if(!Array.isArray(isi)){ jalankan([label, isi, mode]); return; }
  if(isi.length === 1){ jalankan(isi[0]); return; }
  const s = document.createElement('select');
  s.setAttribute('aria-label', label);
  isi.forEach((c,n) => s.add(new Option(c[0], n)));
  s.onchange = () => jalankan(isi[s.value]);
  $('pilihan').append(s);
  jalankan(isi[0]);
}
const tabs = [], baris = [];
menu.forEach(([nama, isi], n) => {
  const r = Object.assign(document.createElement('div'), {className:'sub'});
  const langsung = !Array.isArray(isi);
  if(!langsung) isi.forEach(item => {
    const t = buat(item[0], x => { aktif = x; document.body.classList.toggle('hist', n===2); bukaMenu(item); });
    tombol.push(t); r.append(t);
  });
  const tab = buat(nama, () => {
    if(langsung){
      tabs.forEach((x,j) => { x.classList.toggle('aktif', j===n); baris[j].hidden = true; });
      aktif = null; judul = 'Kompresi: RLE vs Huffman';
      $('pilihan').innerHTML = ''; document.body.classList.remove('hist');
      pilih(isi); return;
    }

    if(!r.hidden){ r.hidden = true; return; }
    tabs.forEach((x,j) => { x.classList.toggle('aktif', j===n); baris[j].hidden = j!==n; });
    r.firstChild.click();
  });
  tabs.push(tab); baris.push(r); $('tab').append(tab);
  if(langsung) tab.classList.add('langsung'); else $('tab').append(r);
});

function awal(){
  aktif = null; judul = '';
  $('pilihan').innerHTML = '';
  document.body.classList.remove('hist');
  tabs.forEach((x,j) => { x.classList.remove('aktif'); baris[j].hidden = true; });
  pilih(salin);
  $('judul').textContent = 'Pilih fitur';
  $('teori').textContent = 'Klik salah satu menu di sebelah kiri.';
}
$('reset').onclick = awal;
awal();
