function normalizeMimeType(i) {
  return i.split(";")[0]?.trim().toLowerCase() || "application/octet-stream";
}
__name(normalizeMimeType, "normalizeMimeType");
