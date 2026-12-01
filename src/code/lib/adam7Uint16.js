var adam7Uint16 = new Uint16Array([255]);
var adam7Uint8 = new Uint8Array(adam7Uint16.buffer);
var adam7IsLittleEndian = adam7Uint8[0] === 255;
function decodeInterlaceAdam7(i) {
  let { data: e, width: t, height: r, channels: a, depth: s } = i;
  let o = [
    { x: 0, y: 0, xStep: 8, yStep: 8 },
    { x: 4, y: 0, xStep: 8, yStep: 8 },
    { x: 0, y: 4, xStep: 4, yStep: 8 },
    { x: 2, y: 0, xStep: 4, yStep: 4 },
    { x: 0, y: 2, xStep: 2, yStep: 4 },
    { x: 1, y: 0, xStep: 2, yStep: 2 },
    { x: 0, y: 1, xStep: 1, yStep: 2 },
  ];
  let d = Math.ceil(s / 8) * a;
  let c = new Uint8Array(r * t * d);
  let f = 0;
  for (let l = 0; l < 7; l++) {
    let b = o[l];
    let _ = Math.ceil((t - b.x) / b.xStep);
    let u = Math.ceil((r - b.y) / b.yStep);
    if (_ <= 0 || u <= 0) continue;
    let p = _ * d;
    let m = new Uint8Array(p);
    for (let v = 0; v < u; v++) {
      let w = e[f++];
      let I = e.subarray(f, f + p);
      f += p;
      let C = new Uint8Array(p);
      applyUnfilter(w, I, C, m, p, d);
      m.set(C);
      for (let E = 0; E < _; E++) {
        let R = b.x + E * b.xStep;
        let k = b.y + v * b.yStep;
        if (!(R >= t || k >= r)) for (let S = 0; S < d; S++) c[(k * t + R) * d + S] = C[E * d + S];
      }
    }
  }
  if (s === 16) {
    let l = new Uint16Array(c.buffer);
    if (adam7IsLittleEndian) for (let b = 0; b < l.length; b++) l[b] = swap16(l[b]);
    return l;
  } else return c;
}
__name(decodeInterlaceAdam7, "decodeInterlaceAdam7");
function swap16(i) {
  return ((i & 255) << 8) | ((i >> 8) & 255);
}
__name(swap16, "swap16");
