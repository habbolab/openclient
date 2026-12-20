var aesJs = toESM(requireAesJs(), 1);
function wrapByte(value) {
  return value & 255;
}
__name(wrapByte, "clampByte");
