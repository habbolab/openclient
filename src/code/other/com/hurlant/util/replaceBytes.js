function replaceBytes(byteArray, bytes) {
  let position = byteArray.position;
  byteArray.clear();
  byteArray.writeBytes(toByteArray(bytes));
  byteArray.position = Math.min(position, byteArray.length);
}
__name(replaceBytes, "replaceBytes_");
