function hasOverlappingInputWindowsAtPoint(windowManager, x, y, desktopIndexOrIndexes) {
  if (windowManager == null) return false;
  let flashPoint = new FlashPoint(x, y);
  let desktopIndexes = typeof desktopIndexOrIndexes == "number" ? [desktopIndexOrIndexes] : desktopIndexOrIndexes;
  for (let desktopIndex of desktopIndexes) {
    let desktop = windowManager.getDesktop(desktopIndex);
    if (desktop == null) continue;
    let desktopWindow = desktop;
    let windowsUnderPoint = [];
    desktopWindow.groupParameterFilteredChildrenUnderPoint?.(
      flashPoint,
      windowsUnderPoint,
      WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR,
    );
    if (windowsUnderPoint.length > 1) return true;
  }
  return false;
}
__name(hasOverlappingInputWindowsAtPoint, "hasOverlappingInputWindowsAtPoint");
