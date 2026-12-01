function finiteNumberOrNull(i) {
  return typeof i == "number" && Number.isFinite(i) ? i : null;
}
__name(finiteNumberOrNull, "finiteNumberOrNull");
