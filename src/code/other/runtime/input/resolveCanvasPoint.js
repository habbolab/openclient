function shouldSuppressBrowserCtrlWheelDefault(wheelEvent) {
  return wheelEvent.cancelable && wheelEvent.ctrlKey && !wheelEvent.altKey && !wheelEvent.shiftKey;
}
__name(shouldSuppressBrowserCtrlWheelDefault, "shouldSuppressBrowserCtrlWheelDefault");
function resolveCanvasPoint(canvas, mouseEvent, stage) {
  let boundingClientRect = canvas.getBoundingClientRect();
  let scaleX = boundingClientRect.width > 0 ? stage.stageWidth / boundingClientRect.width : 1;
  let scaleY = boundingClientRect.height > 0 ? stage.stageHeight / boundingClientRect.height : 1;
  return {
    x: Math.round((mouseEvent.clientX - boundingClientRect.left) * scaleX),
    y: Math.round((mouseEvent.clientY - boundingClientRect.top) * scaleY),
  };
}
__name(resolveCanvasPoint, "resolveCanvasPoint");
function syncMouseCursor(canvas) {
  let cssCursor = Mouse.isVisible ? mapFlashMouseCursor(Mouse.cursor) : "none";
  if (canvas.style.cursor !== cssCursor) {
    canvas.style.cursor = cssCursor;
  }
}
__name(syncMouseCursor, "syncMouseCursor");
