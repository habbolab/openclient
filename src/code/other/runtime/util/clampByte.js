var utf8Encoder = new TextEncoder();
var utf8Decoder = new TextDecoder();
function clampByte(value) {
  return value & 255;
}
__name(clampByte, "clampByte");
function resolveByteCount(requestedCount, availableCount) {
  return requestedCount <= 0 ? availableCount : Math.min(requestedCount, availableCount);
}
__name(resolveByteCount, "resolveByteCount");
