// Adaptive: ambang = rata-rata tetangga - C (dipercepat dengan citra integral)
function adaptive(size, C){
  const w = A.width, h = A.height, W = w+1, S = new Float64Array(W*(h+1));
  const g = mono(v => v).data;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++)
    S[(y+1)*W+x+1] = g[(y*w+x)*4] + S[y*W+x+1] + S[(y+1)*W+x] - S[y*W+x];
  const r = size >> 1;
  return mono((v,i) => {
    const x = i/4 % w, y = Math.floor(i/4/w);
    const x1 = Math.max(0,x-r), x2 = Math.min(w,x+r+1), y1 = Math.max(0,y-r), y2 = Math.min(h,y+r+1);
    const mean = (S[y2*W+x2]-S[y1*W+x2]-S[y2*W+x1]+S[y1*W+x1]) / ((x2-x1)*(y2-y1));
    return g[i] > mean - C ? 255 : 0;
  });
}

