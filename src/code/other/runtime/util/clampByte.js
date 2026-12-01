var utf8Encoder = new TextEncoder();
var utf8Decoder = new TextDecoder();
function clampByte(i) {
  return i & 255;
}
__name(clampByte, "clampByte");
function resolveByteCount(i, e) {
  return i <= 0 ? e : Math.min(i, e);
}
__name(resolveByteCount, "resolveByteCount");
