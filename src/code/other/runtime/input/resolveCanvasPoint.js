function shouldSuppressBrowserCtrlWheelDefault(i) {
  return i.cancelable && i.ctrlKey && !i.altKey && !i.shiftKey;
}
__name(shouldSuppressBrowserCtrlWheelDefault, "shouldSuppressBrowserCtrlWheelDefault");
function resolveCanvasPoint(i, e, t) {
  let boundingClientRect = i.getBoundingClientRect();
  let a = boundingClientRect.width > 0 ? t.stageWidth / boundingClientRect.width : 1;
  let s = boundingClientRect.height > 0 ? t.stageHeight / boundingClientRect.height : 1;
  return {
    x: Math.round((e.clientX - boundingClientRect.left) * a),
    y: Math.round((e.clientY - boundingClientRect.top) * s),
  };
}
__name(resolveCanvasPoint, "resolveCanvasPoint");
function syncMouseCursor(i) {
  let e = Mouse.isVisible ? mapFlashMouseCursor(Mouse.cursor) : "none";
  if (i.style.cursor !== e) {
    i.style.cursor = e;
  }
}
__name(syncMouseCursor, "syncMouseCursor");
