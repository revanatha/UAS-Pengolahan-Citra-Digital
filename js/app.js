// [nama, fungsi, parameter [label, min, max, awal, langkah], butuh B]
const T = ['Ambang',0,255,128,1];
const ops = [
 ['Grayscale', () => mono(v => v)],
 ['Biner / Global Thresholding', t => mono(v => v>=t?255:0), [T]],
 ['RGB ke HSV', () => map(hsv)],
 ['RGB ke YCbCr', () => map(ycbcr)],
 ['Penjumlahan', () => two((a,b) => a+b), [], 1],
 ['Pengurangan', () => two((a,b) => a-b), [], 1],
 ['Perkalian', () => two((a,b) => a*b/255), [], 1],
 ['Pembagian', k => two((a,b) => a/(b+1)*k), [['Skala',1,255,128,1]], 1],
 ['AND', () => two((a,b) => a&b), [], 1],
 ['OR', () => two((a,b) => a|b), [], 1],
 ['XOR', () => two((a,b) => a^b), [], 1],
 ['NOT', () => each(v => ~v & 255)],
 ['Brightness', k => each(v => v+k), [['Nilai',-255,255,40,1]]],
 ['Contrast', k => each(v => k*(v-128)+128), [['Faktor',0,3,1.5,.1]]],
 ['Image Negative', () => each(v => 255-v)],
 ['Adaptive Thresholding', adaptive, [['Ukuran blok',3,51,15,2],['C',-30,30,5,1]]],
 ['Histogram Stretching', stretching],
 ['Histogram Matching', matching, [], 1],
 ['Translasi', (dx,dy) => geo(A.width,A.height,(x,y) => [x-dx,y-dy]), [['Geser X',-300,300,50,1],['Geser Y',-300,300,30,1]]],
 ['Rotasi', rotate, [['Sudut',-180,180,45,1]]],
 ['Scaling', s => geo(Math.round(A.width*s),Math.round(A.height*s),(x,y) => [Math.floor(x/s),Math.floor(y/s)]), [['Faktor',.25,3,1.5,.25]]],
 ['Flip horizontal', () => geo(A.width,A.height,(x,y) => [A.width-1-x,y])],
 ['Flip vertikal', () => geo(A.width,A.height,(x,y) => [x,A.height-1-y])],
 ['Gaussian Filter (Low-Pass)', gaussian, [['Ukuran kernel',3,7,5,2],['Sigma',.5,3,1,.1]]],
 ['High-Pass Sharpening', k => convolve([[0,-k,0],[-k,1+4*k,-k],[0,-k,0]]), [['Kekuatan',.2,3,1,.1]]],
 ['Kompresi RLE vs Huffman', compress]
];

function run(){
  if(!A) return;
  const [, fn, , needB] = ops[$('op').value];
  const pakaiCermin = needB && !B;
  if(pakaiCermin) { B = geo(A.width,A.height,(x,y) => [A.width-1-x,y]); B.data.forEach((v,i) => { if(i%4<3) B.data[i] = v*0.6; }); }
  $('info').textContent = `Ukuran citra: ${A.width} x ${A.height}`;
  const o = fn(...[...$('par').querySelectorAll('input[type=range]')].map(e => +e.value));
  if(pakaiCermin){ B = null; $('info').textContent += ' | Citra B belum dipilih, memakai cermin Citra A yang digelapkan'; }
  $('out').width = o.width; $('out').height = o.height;
  $('out').getContext('2d').putImageData(o,0,0);
  drawHist('h1',A); drawHist('h2',o);
  if(ops[$('op').value][0] === 'Scaling') $('info').textContent = `Ukuran asli: ${A.width} x ${A.height} | Hasil: ${o.width} x ${o.height}`;
  aturSkala();
}

// Ketik manual angka
function ketik(el){
  const r = el.previousElementSibling;
  if(el.value !== '') r.value = el.value;
  el.value = r.value;
  run();
}

// Khusus Scaling: Sebelum dan Sesudah memakai skala tampilan yang sama, ada ruang sampai faktor 3
function aturSkala(){
  const aktifSkala = !!A && ops[$('op').value][0] === 'Scaling';
  document.body.classList.toggle('skala', aktifSkala);
  const kotak = $('in').parentElement;
  const k = aktifSkala ? Math.min((kotak.clientWidth-12)/(3*A.width), (kotak.clientHeight-12)/(3*A.height)) : 0;
  [$('in'), $('out')].forEach(c => {
    c.style.width = aktifSkala ? c.width*k + 'px' : '';
    c.style.height = aktifSkala ? c.height*k + 'px' : '';
  });
}
window.onresize = aturSkala;
function params(){
  $('par').innerHTML = (ops[$('op').value][2] || []).map(([l,a,b,v,s]) =>
    `<label>${l} <input type="range" min="${a}" max="${b}" step="${s}" value="${v}" oninput="this.nextElementSibling.value=this.value" onchange="run()"><input type="number" aria-label="${l}" min="${a}" max="${b}" step="${s}" value="${v}" onchange="ketik(this)"></label> `).join('');
  run();
}
let fileB;
function load(file, w, h, done){
  const img = new Image();
  img.onload = () => {
    const s = Math.min(1, 500/Math.max(img.width,img.height)), c = document.createElement('canvas');
    c.width = w || Math.round(img.width*s); c.height = h || Math.round(img.height*s);
    const x = c.getContext('2d');
    x.drawImage(img,0,0,c.width,c.height);
    done(x.getImageData(0,0,c.width,c.height));
    URL.revokeObjectURL(img.src);
  };
  img.src = URL.createObjectURL(file);
}
// Citra B disamakan ukurannya dengan A
const loadB = () => fileB && A && load(fileB, A.width, A.height, d => {
  B = d; $('pb').width = d.width; $('pb').height = d.height;
  $('pb').getContext('2d').putImageData(d,0,0); run();
});
const buka = file => file && file.type.startsWith('image/') && load(file, 0, 0, d => {
  document.body.classList.add('ada'); $('save').disabled = false;
  A = d; B = null;
  $('in').width = d.width; $('in').height = d.height;
  $('in').getContext('2d').putImageData(d,0,0);
  run(); loadB();
});
$('fa').onchange = e => buka(e.target.files[0]);
// Seret gambar dari folder lalu lepaskan di mana saja
document.ondragover = e => { e.preventDefault(); document.body.classList.add('seret'); };
document.ondragleave = e => { if(!e.relatedTarget) document.body.classList.remove('seret'); };
document.ondrop = e => { e.preventDefault(); document.body.classList.remove('seret'); buka(e.dataTransfer.files[0]); };
$('fb').onchange = e => { fileB = e.target.files[0]; loadB(); };
ops.forEach((o,i) => $('op').add(new Option(o[0], i)));
$('op').onchange = params;
$('hm').onchange = run;
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = $('out').toDataURL(); a.download = 'hasil.png'; a.click();
};
params();
$('reset').onclick = () => { $('op').value = 0; $('hm').value = 'Grayscale'; params(); };
