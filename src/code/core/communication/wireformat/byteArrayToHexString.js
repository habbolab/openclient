function byteArrayToHexString(byteArray) {
  let copy = byteArray.clone();
  copy.position = 0;
  let hex = "";
  for (; copy.bytesAvailable > 0;) hex += copy.readUnsignedByte().toString(16).padStart(2, "0");
  return hex.toUpperCase();
}
__name(byteArrayToHexString, "byteArrayToHexString_");
