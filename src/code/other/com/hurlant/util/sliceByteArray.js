function sliceByteArray(source, offset = 0, length = 0) {
  let byteArray = new ByteArray();
  byteArray.writeBytes(source, offset, length);
  byteArray.position = 0;
  return byteArray;
}
__name(sliceByteArray, "sliceByteArray");
