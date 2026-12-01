function isByteTypedArray(i) {
  return i instanceof Uint8Array || i instanceof Uint8ClampedArray || i instanceof Int8Array;
}
__name(isByteTypedArray, "isByteTypedArray");
