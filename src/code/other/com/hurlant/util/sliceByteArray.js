function sliceByteArray(i, e = 0, t = 0) {
  let r = new ByteArray();
  r.writeBytes(i, e, t);
  r.position = 0;
  return r;
}
__name(sliceByteArray, "sliceByteArray");
