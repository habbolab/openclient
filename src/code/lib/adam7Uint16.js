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
  let uint8Array = new Uint8Array(r * t * d);
  let f = 0;
  for (let i = 0; i < 7; i++) {
    let b = o[i];
    let _ = Math.ceil((t - b.x) / b.xStep);
    let u = Math.ceil((r - b.y) / b.yStep);
    if (_ <= 0 || u <= 0) continue;
    let p = _ * d;
    let uint8Array2 = new Uint8Array(p);
    for (let j = 0; j < u; j++) {
      let w = e[f++];
      let I = e.subarray(f, f + p);
      f += p;
      let uint8Array3 = new Uint8Array(p);
      applyUnfilter(w, I, uint8Array3, uint8Array2, p, d);
      uint8Array2.set(uint8Array3);
      for (let W = 0; W < _; W++) {
        let T = b.x + W * b.xStep;
        let k = b.y + j * b.yStep;
        if (!(T >= t || k >= r)) for (let S = 0; S < d; S++) uint8Array[(k * t + T) * d + S] = uint8Array3[W * d + S];
      }
    }
  }
  if (s === 16) {
    let uint16Array = new Uint16Array(uint8Array.buffer);
    if (adam7IsLittleEndian) for (let i = 0; i < uint16Array.length; i++) uint16Array[i] = swap16(uint16Array[i]);
    return uint16Array;
  } else return uint8Array;
}
__name(decodeInterlaceAdam7, "decodeInterlaceAdam7");
function swap16(i) {
  return ((i & 255) << 8) | ((i >> 8) & 255);
}
__name(swap16, "swap16");
