var nullUint16 = new Uint16Array([255]);
var nullUint8 = new Uint8Array(nullUint16.buffer);
var pngIsLittleEndian = nullUint8[0] === 255;
var emptyRow = new Uint8Array(0);
function decodeInterlaceNull(i) {
  let { data: e, width: t, height: r, channels: a, depth: s } = i;
  let o = Math.ceil(s / 8) * a;
  let d = Math.ceil((s / 8) * a * t);
  let uint8Array = new Uint8Array(r * d);
  let f = emptyRow;
  let l = 0;
  let b;
  let _;
  for (let i = 0; i < r; i++) {
    switch (((b = e.subarray(l + 1, l + 1 + d)), (_ = uint8Array.subarray(i * d, (i + 1) * d)), e[l])) {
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
    let uint16Array = new Uint16Array(uint8Array.buffer);
    if (pngIsLittleEndian) for (let i = 0; i < uint16Array.length; i++) uint16Array[i] = swapBytes16(uint16Array[i]);
    return uint16Array;
  } else return uint8Array;
}
__name(decodeInterlaceNull, "decodeInterlaceNull");
function swapBytes16(i) {
  return ((i & 255) << 8) | ((i >> 8) & 255);
}
__name(swapBytes16, "swap16");
