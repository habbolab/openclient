function _i328ff81e48287a(i, e) {
  let { x: frame, y: frame2, width: frame3, height: frame4 } = i.frame;
  let uint16Array = new Uint16Array(frame3 + 1);
  let uint16Array2 = new Uint16Array(frame3 + 1);
  let c = { x: 0, y: 0, width: 0, height: 0 };
  for (let f = 0; f < frame4; f++) {
    let l = (frame2 + f) * i.source.width + frame;
    let b = 0;
    for (let j = 0; j <= frame3; j++) {
      let u = l + j;
      for (
        uint16Array[j] = j < frame3 && e[u >>> 5] & (1 << (u & 31)) ? uint16Array[j] + 1 : 0;
        b && uint16Array[uint16Array2[b - 1]] > uint16Array[j];
      ) {
        let p = uint16Array[uint16Array2[--b]];
        let m = b ? uint16Array2[b - 1] + 1 : 0;
        if ((j - m) * p > c.width * c.height) {
          c.x = m;
          c.y = f + 1 - p;
          c.width = j - m;
          c.height = p;
        }
      }
      uint16Array2[b++] = j;
    }
  }
  return c;
}
__name(_i328ff81e48287a, "_i328ff81e48287a");
