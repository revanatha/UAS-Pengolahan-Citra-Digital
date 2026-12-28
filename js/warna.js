function hsv(r,g,b){
  const max = Math.max(r,g,b), d = max - Math.min(r,g,b);
  let h = 0;
  if(d) h = max===r ? ((g-b)/d+6)%6 : max===g ? (b-r)/d+2 : (r-g)/d+4;
  return [h/6*255, max ? d/max*255 : 0, max];
}
const ycbcr = (r,g,b) => [gray(r,g,b), 128-0.168736*r-0.331264*g+0.5*b, 128+0.5*r-0.418688*g-0.081312*b];

