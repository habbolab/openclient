function finiteNumberOrNull(value) {
  return typeof value == "number" && Number.isFinite(value) ? value : null;
}
__name(finiteNumberOrNull, "finiteNumberOrNull");
