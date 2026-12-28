// Konvolusi dengan kernel n x n; piksel tepi diulang
function convolve(k){
  const n = k.length, r = n >> 1, w = A.width, h = A.height;
  return map((R,G,B_,i) => {
    const x = i/4 % w, y = Math.floor(i/4/w), s = [0,0,0];
    for(let j=0;j<n;j++) for(let m=0;m<n;m++){
      const p = (Math.min(h-1,Math.max(0,y+j-r))*w + Math.min(w-1,Math.max(0,x+m-r)))*4;
      for(let c=0;c<3;c++) s[c] += A.data[p+c]*k[j][m];
    }
    return s;
  });
}
function gaussian(n, sigma){
  const r = n >> 1;
  const k = Array.from({length:n}, (_,j) => Array.from({length:n}, (_,i) => Math.exp(-((i-r)**2+(j-r)**2)/(2*sigma*sigma))));
  const total = k.flat().reduce((a,b) => a+b);
  return convolve(k.map(row => row.map(v => v/total)));
}

