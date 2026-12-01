function copyToArrayBuffer(i) {
  return i instanceof ByteArray ? i.toUint8Array().buffer : i instanceof Uint8Array ? i.slice().buffer : i.slice(0);
}
__name(copyToArrayBuffer, "copyToArrayBuffer");
