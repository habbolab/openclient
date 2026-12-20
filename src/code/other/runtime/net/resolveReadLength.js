function resolveReadLength(requestedLength, availableLength) {
  return requestedLength <= 0 ? availableLength : Math.min(requestedLength, availableLength);
}
__name(resolveReadLength, "resolveByteCount");
