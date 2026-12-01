function resolveFlashWheelEvent(i) {
  let e = resolveWheelDeltaX(i);
  let t = resolveWheelDeltaY(i);
  let r = Math.abs(e);
  let a = Math.abs(t);
  return r === 0 && a === 0
    ? null
    : r > a
      ? { type: FlashMouseEvent.MOUSE_WHEEL_HORIZONTAL, delta: e }
      : { type: FlashMouseEvent.MOUSE_WHEEL, delta: t };
}
__name(resolveFlashWheelEvent, "resolveFlashWheelEvent");
function resolveWheelDeltaX(i) {
  return typeof i.legacyWheelDeltaX == "number" && i.legacyWheelDeltaX !== 0
    ? scaleLegacyWheelDelta(i.legacyWheelDeltaX)
    : i.deltaX === 0
      ? 0
      : scaleStandardWheelDelta(-i.deltaX, i.deltaMode);
}
__name(resolveWheelDeltaX, "resolveWheelDeltaX");
function resolveWheelDeltaY(i) {
  let e =
    typeof i.legacyWheelDeltaY == "number"
      ? i.legacyWheelDeltaY
      : typeof i.legacyWheelDelta == "number"
        ? i.legacyWheelDelta
        : 0;
  return e !== 0 ? scaleLegacyWheelDelta(e) : i.deltaY === 0 ? 0 : scaleStandardWheelDelta(-i.deltaY, i.deltaMode);
}
__name(resolveWheelDeltaY, "resolveWheelDeltaY");
