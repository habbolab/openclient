function sliceByteArray(i, e = 0, t = 0) {
  let byteArray = new ByteArray();
  byteArray.writeBytes(i, e, t);
  byteArray.position = 0;
  return byteArray;
}
__name(sliceByteArray, "sliceByteArray");
