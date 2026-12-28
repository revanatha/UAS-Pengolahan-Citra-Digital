let A, B;
const $ = id => document.getElementById(id);
const clamp = v => v < 0 ? 0 : v > 255 ? 255 : v;
const gray = (r,g,b) => 0.299*r + 0.587*g + 0.114*b;

// Proses tiap piksel: f menerima r,g,b,indeks lalu mengembalikan [r,g,b]
function map(f){
  const o = new ImageData(A.width, A.height), d = A.data;
  for(let i=0;i<d.length;i+=4){
    o.data.set(f(d[i],d[i+1],d[i+2],i), i);
    o.data[i+3] = 255;
  }
  return o;
}
const each = f => map((r,g,b) => [f(r,0), f(g,1), f(b,2)]);
const two = f => map((r,g,b,i) => [r,g,b].map((v,c) => f(v, B.data[i+c])));
const mono = f => map((r,g,b,i) => { const v = f(gray(r,g,b), i); return [v,v,v]; });

