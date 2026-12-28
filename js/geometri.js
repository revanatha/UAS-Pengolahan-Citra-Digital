// Geometri: cari asal tiap piksel hasil (inverse mapping, nearest neighbor)
function geo(w, h, src){
  const o = new ImageData(w,h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const [u,v] = src(x,y).map(Math.round), i = (y*w+x)*4;
    if(u>=0 && v>=0 && u<A.width && v<A.height){
      const j = (v*A.width+u)*4;
      o.data.set(A.data.subarray(j,j+4), i);
    } else o.data[i+3] = 255;
  }
  return o;
}
function rotate(deg){
  const t = deg*Math.PI/180, cos = Math.cos(t), sin = Math.sin(t);
  const cx = (A.width-1)/2, cy = (A.height-1)/2;
  return geo(A.width, A.height, (x,y) => [cos*(x-cx)+sin*(y-cy)+cx, -sin*(x-cx)+cos*(y-cy)+cy]);
}

