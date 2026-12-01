var nullUint16 = new Uint16Array([255]);
var nullUint8 = new Uint8Array(nullUint16.buffer);
var pngIsLittleEndian = nullUint8[0] === 255;
var emptyRow = new Uint8Array(0);
function decodeInterlaceNull(i) {
  let { data: e, width: t, height: r, channels: a, depth: s } = i;
  let o = Math.ceil(s / 8) * a;
  let d = Math.ceil((s / 8) * a * t);
  let c = new Uint8Array(r * d);
  let f = emptyRow;
  let l = 0;
  let b;
  let _;
  for (let u = 0; u < r; u++) {
    switch (((b = e.subarray(l + 1, l + 1 + d)), (_ = c.subarray(u * d, (u + 1) * d)), e[l])) {
      case 0:
        unfilterNone(b, _, d);
        break;
      case 1:
        unfilterSub(b, _, d, o);
        break;
      case 2:
        unfilterUp(b, _, f, d);
        break;
      case 3:
        unfilterAverage(b, _, f, d, o);
        break;
      case 4:
        unfilterPaeth(b, _, f, d, o);
        break;
      default:
        throw new Error(`Unsupported filter: ${e[l]}`);
    }
    f = _;
    l += d + 1;
  }
  if (s === 16) {
    let u = new Uint16Array(c.buffer);
    if (pngIsLittleEndian) for (let p = 0; p < u.length; p++) u[p] = swapBytes16(u[p]);
    return u;
  } else return c;
}
__name(decodeInterlaceNull, "decodeInterlaceNull");
function swapBytes16(i) {
  return ((i & 255) << 8) | ((i >> 8) & 255);
}
__name(swapBytes16, "swap16");
