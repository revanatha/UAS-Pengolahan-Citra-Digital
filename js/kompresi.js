// Kompresi lossless pada citra berwarna (kanal R, G, B)
function compress(){
  const o = map((r,g,b) => [r,g,b]), P = o.width*o.height, N = P*3;
  // Susun per kanal: semua R, lalu semua G, lalu semua B
  const px = new Uint8Array(N);
  for(let c=0;c<3;c++) for(let i=0;i<P;i++) px[c*P+i] = o.data[i*4+c];

  // RLE: pasangan [nilai, jumlah], jumlah maksimal 255
  const pasangan = [];
  for(let i=0;i<N;){
    let n = 1;
    while(i+n<N && n<255 && px[i+n]===px[i]) n++;
    pasangan.push(px[i], n);
    i += n;
  }

  // Huffman: susun pohon dari frekuensi, lalu tulis kode tiap piksel
  const frek = new Uint32Array(256);
  px.forEach(v => frek[v]++);
  const simpul = [...frek].map((n,v) => ({n,v})).filter(s => s.n);
  while(simpul.length > 1){
    simpul.sort((a,b) => a.n-b.n);
    const kiri = simpul.shift(), kanan = simpul.shift();
    simpul.push({n:kiri.n+kanan.n, kiri, kanan});
  }
  const kode = [];
  (function telusur(s, k){
    if(s.kiri){ telusur(s.kiri, k+'0'); telusur(s.kanan, k+'1'); }
    else kode[s.v] = k || '0';
  })(simpul[0], '');
  const bits = frek.reduce((t,n,v) => t + (n ? n*kode[v].length : 0), 0);
  const rle = pasangan.length, huf = Math.ceil(bits/8);
  const ukuran = n => `${n} byte (${(n/1024).toFixed(2)} KB)`;
  const hasil = rle === huf ? 'RLE dan Huffman sama besar' : `${huf < rle ? 'Huffman' : 'RLE'} lebih kecil`;
  $('info').textContent = `Asli ${ukuran(N)} | RLE ${ukuran(rle)}, rasio ${(N/rle).toFixed(2)} | Huffman ${ukuran(huf)}, tanpa tabel kode, rasio ${(N/huf).toFixed(2)} | Kesimpulan: ${hasil}. Rasio di bawah 1 berarti ukuran membesar.`;

  return o;
}
