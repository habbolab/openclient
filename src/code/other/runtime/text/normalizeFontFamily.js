function normalizeFontFamily(family) {
  return (family ?? "").replace(/['"]/g, "").trim().toLowerCase().replace(/\s+/g, " ");
}
__name(normalizeFontFamily, "normalizeFontFamily");
