function normalizeMimeType(mimeType) {
  return mimeType.split(";")[0]?.trim().toLowerCase() || "application/octet-stream";
}
__name(normalizeMimeType, "normalizeMimeType");
