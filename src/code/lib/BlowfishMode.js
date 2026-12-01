var BlowfishMode = { ECB: 0, CBC: 1 };
var BlowfishPadding = { PKCS5: 0, ONE_AND_ZEROS: 1, LAST_BYTE: 2, NULL: 3, SPACES: 4 };
var BlowfishType = { STRING: 0, UINT8_ARRAY: 1 };
function toUint32(i) {
  return i >>> 0;
}
__name(toUint32, "a");
function xorUint32(i, e) {
  return toUint32(i ^ e);
}
__name(xorUint32, "b");
function addUint32(i, e) {
  return toUint32((i + e) | 0);
}
__name(addUint32, "d");
function packUint32(i, e, t, r) {
  return toUint32((i << 24) | (e << 16) | (t << 8) | r);
}
__name(packUint32, "t");
function unpackUint32(i) {
  return [(i >>> 24) & 255, (i >>> 16) & 255, (i >>> 8) & 255, 255 & i];
}
__name(unpackUint32, "r");
function blowfishIsString(i) {
  return typeof i == "string";
}
__name(blowfishIsString, "n");
function blowfishIsBufferLike(i) {
  return typeof i == "object" && "byteLength" in i;
}
__name(blowfishIsBufferLike, "s");
function blowfishIsStringOrBuffer(i) {
  return blowfishIsString(i) || blowfishIsBufferLike(i);
}
__name(blowfishIsStringOrBuffer, "i");
function blowfishHasValue(i, e) {
  let t = false;
  Object.keys(i).forEach((r) => {
    if (i[r] === e) {
      t = true;
    }
  });
  return t;
}
__name(blowfishHasValue, "o");
function blowfishToUint8Array(i) {
  if (blowfishIsString(i)) return new TextEncoder().encode(i);
  if (blowfishIsBufferLike(i)) return new Uint8Array(i);
  throw new Error("Unsupported type");
}
__name(blowfishToUint8Array, "h");
