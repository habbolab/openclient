function scaleStandardWheelDelta(i, e) {
  if (!Number.isFinite(i) || i === 0) return 0;
  let t = i;
  switch (e) {
    case DOM_DELTA_LINE:
      t *= wheelLineHeight;
      break;
    case DOM_DELTA_PAGE:
      t *= wheelPageHeight;
      break;
    case DOM_DELTA_PIXEL:
    default:
      break;
  }
  return t / standardWheelDeltaDivisor;
}
__name(scaleStandardWheelDelta, "scaleStandardWheelDelta");
