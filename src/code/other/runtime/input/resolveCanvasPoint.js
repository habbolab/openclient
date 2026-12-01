function shouldSuppressBrowserCtrlWheelDefault(i) {
  return i.cancelable && i.ctrlKey && !i.altKey && !i.shiftKey;
}
__name(shouldSuppressBrowserCtrlWheelDefault, "shouldSuppressBrowserCtrlWheelDefault");
function resolveCanvasPoint(i, e, t) {
  let r = i.getBoundingClientRect();
  let a = r.width > 0 ? t.stageWidth / r.width : 1;
  let s = r.height > 0 ? t.stageHeight / r.height : 1;
  return { x: Math.round((e.clientX - r.left) * a), y: Math.round((e.clientY - r.top) * s) };
}
__name(resolveCanvasPoint, "resolveCanvasPoint");
function syncMouseCursor(i) {
  let e = Mouse.isVisible ? mapFlashMouseCursor(Mouse.cursor) : "none";
  if (i.style.cursor !== e) {
    i.style.cursor = e;
  }
}
__name(syncMouseCursor, "syncMouseCursor");
