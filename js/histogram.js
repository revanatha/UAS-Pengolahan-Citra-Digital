// Histogram 256 tingkat; c = 0,1,2 untuk RGB, c = 3 untuk grayscale
function hist(img, c){
  const n = new Array(256).fill(0), d = img.data;
  for(let i=0;i<d.length;i+=4) n[Math.round(c<3 ? d[i+c] : gray(d[i],d[i+1],d[i+2]))]++;
  return n;
}
const cdf = n => { let s = 0; const t = n.reduce((a,b) => a+b); return n.map(v => (s+=v)/t); };
function matching(){
  const lut = [0,1,2].map(c => {
    const a = cdf(hist(A,c)), b = cdf(hist(B,c));
    return a.map(p => { const u = b.findIndex(q => q >= p - 1e-9); return u < 0 ? 255 : u; });
  });
  return each((v,c) => lut[c][v]);
}
function stretching(){
  const n = hist(A,3), min = n.findIndex(v => v), max = 255 - [...n].reverse().findIndex(v => v);
  return each(v => (v-min)*255 / (max-min || 1));
}

function drawHist(id, img){
  const x = $(id).getContext('2d'), mode = $('hm').value;
  x.clearRect(0,0,256,120);
  const list = mode==='RGB' ? [0,1,2].map(c => hist(img,c)) : [hist(img,3)];
  // Statistik dihitung dari histogram: n[k] = jumlah piksel bernilai k
  $(id.replace('h','s')).innerHTML = list.map((n,c) => {
    const N = img.width*img.height, rata = n.reduce((s,v,k) => s+k*v, 0)/N;
    const sd = Math.sqrt(n.reduce((s,v,k) => s+v*(k-rata)**2, 0)/N);
    const min = n.findIndex(v => v), maks = 255 - [...n].reverse().findIndex(v => v);
    return `<div>${mode==='RGB' ? 'RGB'[c]+': ' : ''}min ${min} | max ${maks} | rata-rata ${rata.toFixed(2)} | std ${sd.toFixed(2)}</div>`;
  }).join('');
  const max = Math.max(...list.flat());
  list.forEach((n,c) => {
    x.fillStyle = mode==='RGB' ? ['#ff7fa877','#5ecf9a77','#6fb4f577'][c] : '#f4a6bb';
    n.forEach((v,i) => x.fillRect(i, 120, 1, -v/max*120));
  });
  if(mode==='Normalisasi'){ x.fillStyle = '#c00'; x.fillText('p(k) maks = ' + (max/(img.width*img.height)).toFixed(4), 6, 12); }
  if(mode==='Normalisasi') $('hn').textContent = 'Histogram normalisasi: p(k) = n(k)/N, jumlah seluruh p(k) = 1';
  else $('hn').textContent = '';
}
