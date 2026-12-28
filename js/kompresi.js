// Kompresi lossless pada citra grayscale
function compress(){
  const g = mono(v => v).data, N = g.length/4;
  let runs = 0, len = 0, prev = -1;
  for(let i=0;i<g.length;i+=4){
    if(g[i]!==prev || len===255){ runs++; len = 0; prev = g[i]; }
    len++;
  }
  const f = hist(mono(v => v),3).filter(v => v);
  let bits = f.length === 1 ? N : 0;
  while(f.length > 1){
    f.sort((a,b) => a-b);
    const s = f.shift() + f.shift();
    bits += s; f.push(s);
  }
  const rle = runs*2, huf = Math.ceil(bits/8);
  const ukuran = n => `${n} byte (${(n/1024).toFixed(2)} KB)`;
  const hasil = rle === huf ? 'RLE dan Huffman sama besar' : `${huf < rle ? 'Huffman' : 'RLE'} lebih kecil`;
  $('info').textContent = `Asli ${ukuran(N)} | RLE ${ukuran(rle)}, rasio ${(N/rle).toFixed(2)} | Huffman ${ukuran(huf)}, tanpa tabel kode, rasio ${(N/huf).toFixed(2)} | Kesimpulan: ${hasil}. Rasio di bawah 1 berarti ukuran membesar.`;
  return mono(v => v);
}
