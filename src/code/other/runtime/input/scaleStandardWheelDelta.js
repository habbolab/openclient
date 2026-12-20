function scaleStandardWheelDelta(delta, deltaMode) {
  if (!Number.isFinite(delta) || delta === 0) return 0;
  let pixelDelta = delta;
  switch (deltaMode) {
    case DOM_DELTA_LINE:
      pixelDelta *= wheelLineHeight;
      break;
    case DOM_DELTA_PAGE:
      pixelDelta *= wheelPageHeight;
      break;
    case DOM_DELTA_PIXEL:
    default:
      break;
  }
  return pixelDelta / standardWheelDeltaDivisor;
}
__name(scaleStandardWheelDelta, "scaleStandardWheelDelta");
