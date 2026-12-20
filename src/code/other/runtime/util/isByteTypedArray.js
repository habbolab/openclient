function isByteTypedArray(value) {
  return value instanceof Uint8Array || value instanceof Uint8ClampedArray || value instanceof Int8Array;
}
__name(isByteTypedArray, "isByteTypedArray");
