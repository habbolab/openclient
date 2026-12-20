var BlowfishMode = { ECB: 0, CBC: 1 };
var BlowfishPadding = { PKCS5: 0, ONE_AND_ZEROS: 1, LAST_BYTE: 2, NULL: 3, SPACES: 4 };
var BlowfishType = { STRING: 0, UINT8_ARRAY: 1 };
function toUint32(value) {
  return value >>> 0;
}
__name(toUint32, "a");
function xorUint32(left, right) {
  return toUint32(left ^ right);
}
__name(xorUint32, "b");
function addUint32(left, right) {
  return toUint32((left + right) | 0);
}
__name(addUint32, "d");
function packUint32(byte0, byte1, byte2, byte3) {
  return toUint32((byte0 << 24) | (byte1 << 16) | (byte2 << 8) | byte3);
}
__name(packUint32, "t");
function unpackUint32(value) {
  return [(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, 255 & value];
}
__name(unpackUint32, "r");
function blowfishIsString(value) {
  return typeof value == "string";
}
__name(blowfishIsString, "n");
function blowfishIsBufferLike(value) {
  return typeof value == "object" && "byteLength" in value;
}
__name(blowfishIsBufferLike, "s");
function blowfishIsStringOrBuffer(value) {
  return blowfishIsString(value) || blowfishIsBufferLike(value);
}
__name(blowfishIsStringOrBuffer, "i");
function blowfishHasValue(object, value) {
  let found = false;
  Object.keys(object).forEach((key) => {
    if (object[key] === value) {
      found = true;
    }
  });
  return found;
}
__name(blowfishHasValue, "o");
function blowfishToUint8Array(data) {
  if (blowfishIsString(data)) return new TextEncoder().encode(data);
  if (blowfishIsBufferLike(data)) return new Uint8Array(data);
  throw new Error("Unsupported type");
}
__name(blowfishToUint8Array, "h");
