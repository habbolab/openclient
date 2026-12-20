function copyToArrayBuffer(data) {
  return data instanceof ByteArray
    ? data.toUint8Array().buffer
    : data instanceof Uint8Array
      ? data.slice().buffer
      : data.slice(0);
}
__name(copyToArrayBuffer, "copyToArrayBuffer");
