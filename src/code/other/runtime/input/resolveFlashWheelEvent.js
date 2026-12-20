function resolveFlashWheelEvent(wheelEvent) {
  let deltaX = resolveWheelDeltaX(wheelEvent);
  let deltaY = resolveWheelDeltaY(wheelEvent);
  let absDeltaX = Math.abs(deltaX);
  let absDeltaY = Math.abs(deltaY);
  return absDeltaX === 0 && absDeltaY === 0
    ? null
    : absDeltaX > absDeltaY
      ? { type: FlashMouseEvent.MOUSE_WHEEL_HORIZONTAL, delta: deltaX }
      : { type: FlashMouseEvent.MOUSE_WHEEL, delta: deltaY };
}
__name(resolveFlashWheelEvent, "resolveFlashWheelEvent");
function resolveWheelDeltaX(wheelEvent) {
  return typeof wheelEvent.legacyWheelDeltaX == "number" && wheelEvent.legacyWheelDeltaX !== 0
    ? scaleLegacyWheelDelta(wheelEvent.legacyWheelDeltaX)
    : wheelEvent.deltaX === 0
      ? 0
      : scaleStandardWheelDelta(-wheelEvent.deltaX, wheelEvent.deltaMode);
}
__name(resolveWheelDeltaX, "resolveWheelDeltaX");
function resolveWheelDeltaY(wheelEvent) {
  let legacyDelta =
    typeof wheelEvent.legacyWheelDeltaY == "number"
      ? wheelEvent.legacyWheelDeltaY
      : typeof wheelEvent.legacyWheelDelta == "number"
        ? wheelEvent.legacyWheelDelta
        : 0;
  return legacyDelta !== 0
    ? scaleLegacyWheelDelta(legacyDelta)
    : wheelEvent.deltaY === 0
      ? 0
      : scaleStandardWheelDelta(-wheelEvent.deltaY, wheelEvent.deltaMode);
}
__name(resolveWheelDeltaY, "resolveWheelDeltaY");
