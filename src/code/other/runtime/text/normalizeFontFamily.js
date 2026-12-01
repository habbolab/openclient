function normalizeFontFamily(i) {
  return (i ?? "").replace(/['"]/g, "").trim().toLowerCase().replace(/\s+/g, " ");
}
__name(normalizeFontFamily, "normalizeFontFamily");
