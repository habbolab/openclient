function byteArrayToHexString(i) {
  let e = i.clone();
  e.position = 0;
  let t = "";
  for (; e.bytesAvailable > 0;) t += e.readUnsignedByte().toString(16).padStart(2, "0");
  return t.toUpperCase();
}
__name(byteArrayToHexString, "byteArrayToHexString_");
