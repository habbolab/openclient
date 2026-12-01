var InflateExport = PakoInflateStream;
var inflateExport = pakoInflateBuffer;
var inflateRawExport = pakoInflateRaw;
var ungzipExport = pakoInflateBuffer;
var inflateConstants = pakoZlibConstants;
var inflateModule = {
  Inflate: InflateExport,
  inflate: inflateExport,
  inflateRaw: inflateRawExport,
  ungzip: ungzipExport,
  constants: inflateConstants,
};
var { Deflate: Yxi, deflate: upt, deflateRaw: Xxi, gzip: Kxi } = deflateModule;
var { Inflate: hpt, inflate: ppt, inflateRaw: $xi, ungzip: Zxi } = inflateModule;
var pngPakoDeflate = upt;
var PngPakoInflate = hpt;
var pngPakoInflate = ppt;
var pngCrcTable = [];
for (let i = 0; i < 256; i++) {
  let e = i;
  for (let t = 0; t < 8; t++)
    if (e & 1) {
      e = 3988292384 ^ (e >>> 1);
    } else {
      e = e >>> 1;
    }
  pngCrcTable[i] = e;
}
var crcMask = 4294967295;
function updateCrc(i, e, t) {
  let r = i;
  for (let a = 0; a < t; a++) r = pngCrcTable[(r ^ e[a]) & 255] ^ (r >>> 8);
  return r;
}
__name(updateCrc, "updateCrc");
function crc(i, e) {
  return (updateCrc(crcMask, i, e) ^ crcMask) >>> 0;
}
__name(crc, "crc");
function checkCrc(i, e, t) {
  let r = i.readUint32();
  let a = crc(new Uint8Array(i.buffer, i.byteOffset + i.offset - e - 4, e), e);
  if (a !== r) throw new Error(`CRC mismatch for chunk ${t}. Expected ${r}, found ${a}`);
}
__name(checkCrc, "checkCrc");
function writeCrc(i, e) {
  i.writeUint32(crc(new Uint8Array(i.buffer, i.byteOffset + i.offset - e, e), e));
}
__name(writeCrc, "writeCrc");
function unfilterNone(i, e, t) {
  for (let r = 0; r < t; r++) e[r] = i[r];
}
__name(unfilterNone, "unfilterNone");
function unfilterSub(i, e, t, r) {
  let a = 0;
  for (; a < r; a++) e[a] = i[a];
  for (; a < t; a++) e[a] = (i[a] + e[a - r]) & 255;
}
__name(unfilterSub, "unfilterSub");
function unfilterUp(i, e, t, r) {
  let a = 0;
  if (t.length === 0) for (; a < r; a++) e[a] = i[a];
  else for (; a < r; a++) e[a] = (i[a] + t[a]) & 255;
}
__name(unfilterUp, "unfilterUp");
function unfilterAverage(i, e, t, r, a) {
  let s = 0;
  if (t.length === 0) {
    for (; s < a; s++) e[s] = i[s];
    for (; s < r; s++) e[s] = (i[s] + (e[s - a] >> 1)) & 255;
  } else {
    for (; s < a; s++) e[s] = (i[s] + (t[s] >> 1)) & 255;
    for (; s < r; s++) e[s] = (i[s] + ((e[s - a] + t[s]) >> 1)) & 255;
  }
}
__name(unfilterAverage, "unfilterAverage");
function unfilterPaeth(i, e, t, r, a) {
  let s = 0;
  if (t.length === 0) {
    for (; s < a; s++) e[s] = i[s];
    for (; s < r; s++) e[s] = (i[s] + e[s - a]) & 255;
  } else {
    for (; s < a; s++) e[s] = (i[s] + t[s]) & 255;
    for (; s < r; s++) e[s] = (i[s] + paethPredictor(e[s - a], t[s], t[s - a])) & 255;
  }
}
__name(unfilterPaeth, "unfilterPaeth");
function paethPredictor(i, e, t) {
  let r = i + e - t;
  let a = Math.abs(r - i);
  let s = Math.abs(r - e);
  let o = Math.abs(r - t);
  return a <= s && a <= o ? i : s <= o ? e : t;
}
__name(paethPredictor, "paethPredictor");
function applyUnfilter(i, e, t, r, a, s) {
  switch (i) {
    case 0:
      unfilterNone(e, t, a);
      break;
    case 1:
      unfilterSub(e, t, a, s);
      break;
    case 2:
      unfilterUp(e, t, r, a);
      break;
    case 3:
      unfilterAverage(e, t, r, a, s);
      break;
    case 4:
      unfilterPaeth(e, t, r, a, s);
      break;
    default:
      throw new Error(`Unsupported filter: ${i}`);
  }
}
__name(applyUnfilter, "applyUnfilter");
