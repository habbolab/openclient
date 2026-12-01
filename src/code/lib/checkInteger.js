function checkInteger(i, e) {
  if (Number.isInteger(i) && i > 0) return i;
  throw new TypeError(`${e} must be a positive integer`);
}
__name(checkInteger, "checkInteger");
function getColorType(i, e) {
  let { channels: t = 4, depth: r = 8 } = i;
  if (t !== 4 && t !== 3 && t !== 2 && t !== 1) throw new RangeError(`unsupported number of channels: ${t}`);
  let a = { channels: t, depth: r, colorType: ColorType.UNKNOWN };
  switch (t) {
    case 4:
      a.colorType = ColorType.TRUECOLOUR_ALPHA;
      break;
    case 3:
      a.colorType = ColorType.TRUECOLOUR;
      break;
    case 1:
      if (e) {
        a.colorType = ColorType.INDEXED_COLOUR;
      } else {
        a.colorType = ColorType.GREYSCALE;
      }
      break;
    case 2:
      a.colorType = ColorType.GREYSCALE_ALPHA;
      break;
    default:
      throw new Error("unsupported number of channels");
  }
  return a;
}
__name(getColorType, "getColorType");
function writeDataBytes(i, e, t, r) {
  for (let a = 0; a < t; a++) e.writeByte(i[r++]);
  return r;
}
__name(writeDataBytes, "writeDataBytes");
function writeDataInterlaced(i, e, t, r) {
  let a = [
    { x: 0, y: 0, xStep: 8, yStep: 8 },
    { x: 4, y: 0, xStep: 8, yStep: 8 },
    { x: 0, y: 4, xStep: 4, yStep: 8 },
    { x: 2, y: 0, xStep: 4, yStep: 4 },
    { x: 0, y: 2, xStep: 2, yStep: 4 },
    { x: 1, y: 0, xStep: 2, yStep: 2 },
    { x: 0, y: 1, xStep: 1, yStep: 2 },
  ];
  let { width: s, height: o, channels: d, depth: c } = i;
  let f;
  if (c === 16) {
    f = (d * c) / 8 / 2;
  } else {
    f = (d * c) / 8;
  }
  for (let l = 0; l < 7; l++) {
    let b = a[l];
    let _ = Math.floor((s - b.x + b.xStep - 1) / b.xStep);
    let u = Math.floor((o - b.y + b.yStep - 1) / b.yStep);
    if (_ <= 0 || u <= 0) continue;
    let p = _ * f;
    for (let m = 0; m < u; m++) {
      let v = b.y + m * b.yStep;
      let w = c <= 8 ? new Uint8Array(p) : new Uint16Array(p);
      let I = 0;
      for (let C = 0; C < _; C++) {
        let E = b.x + C * b.xStep;
        if (E < s && v < o) {
          let R = (v * s + E) * f;
          for (let k = 0; k < f; k++) w[I++] = e[R + k];
        }
      }
      t.writeByte(0);
      if (c === 8) t.writeBytes(w);
      else if (c === 16)
        for (let C of w) {
          t.writeByte((C >> 8) & 255);
          t.writeByte(C & 255);
        }
    }
  }
  return r;
}
__name(writeDataInterlaced, "writeDataInterlaced");
function writeDataUint16(i, e, t, r) {
  for (let a = 0; a < t; a++) e.writeUint16(i[r++]);
  return r;
}
__name(writeDataUint16, "writeDataUint16");
function convertIndexedToRgb(i) {
  let e = i.palette;
  let t = i.depth;
  if (!e) throw new Error("Color palette is undefined.");
  checkDataSize(i);
  let r = i.width * i.height;
  let a = r * e[0].length;
  let s = new Uint8Array(a);
  let o = 0;
  let d = 0;
  let c = new Uint8Array(r);
  let f = 255;
  switch (t) {
    case 1:
      f = 128;
      break;
    case 2:
      f = 192;
      break;
    case 4:
      f = 240;
      break;
    case 8:
      f = 255;
      break;
    default:
      throw new Error("Incorrect depth value");
  }
  for (let l of i.data) {
    let b = f;
    let _ = 8;
    for (; b && ((_ -= t), (c[o++] = (l & b) >> _), (b = b >> t), o % i.width !== 0););
  }
  if (i.palette)
    for (let l of c) {
      let b = i.palette.at(l);
      if (!b) throw new Error("Incorrect index of palette color");
      s.set(b, d);
      d += b.length;
    }
  return s;
}
__name(convertIndexedToRgb, "convertIndexedToRgb");
function checkDataSize(i) {
  let e = i.depth < 8 ? Math.ceil((i.width * i.depth) / 8) * i.height * i.channels : i.width * i.height * i.channels;
  if (i.data.length !== e) throw new RangeError(`wrong data size. Found ${i.data.length}, expected ${e}`);
}
__name(checkDataSize, "checkDataSize");
function decodePng(i, e) {
  return new PngDecoder(i, e).decode();
}
__name(decodePng, "decodePng");
function encodePng(i, e) {
  return new PngEncoder(i, e).encode();
}
__name(encodePng, "encodePng");
