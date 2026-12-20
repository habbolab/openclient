function installFrameScheduler(ticker, update, startBackgroundUpdates, targetWindow = window) {
  let disposed = false;
  let pageHidden = false;
  let updating = false;
  let backgroundTimer;
  let hasBackgroundUpdates = startBackgroundUpdates != null;
  let runUpdate = __name(() => {
    if (!(disposed || pageHidden || updating)) {
      updating = true;
      try {
        update();
      } finally {
        updating = false;
      }
    }
  }, "runUpdate");
  let onRenderTick = __name(() => {
    if (!hasBackgroundUpdates || !targetWindow.document.hidden) {
      runUpdate();
    }
  }, "onRenderTick");
  let onBackgroundUpdate = __name(() => {
    if (targetWindow.document.hidden) {
      runUpdate();
    }
  }, "onBackgroundUpdate");
  let stopBackgroundTimer = __name(() => {
    if (backgroundTimer != null) {
      targetWindow.clearInterval(backgroundTimer);
      backgroundTimer = void 0;
    }
  }, "stopBackgroundTimer");
  let onVisibilityChange = __name(() => {
    stopBackgroundTimer();
    if (!disposed && !pageHidden && hasBackgroundUpdates && targetWindow.document.hidden) {
      backgroundTimer = targetWindow.setInterval(onBackgroundUpdate, 1e3);
    }
  }, "onVisibilityChange");
  let stopBackgroundUpdates = startBackgroundUpdates?.(onBackgroundUpdate);
  let dispose = __name(() => {
    if (!disposed) {
      disposed = true;
      stopBackgroundTimer();
      ticker.remove(onRenderTick);
      stopBackgroundUpdates?.();
      targetWindow.document.removeEventListener("visibilitychange", onVisibilityChange);
      targetWindow.removeEventListener("pagehide", onPageHide);
      targetWindow.removeEventListener("pageshow", onPageShow);
    }
  }, "dispose");
  let onPageHide = __name((event) => {
    if (!event.persisted) {
      dispose();
      return;
    }
    pageHidden = true;
    stopBackgroundTimer();
  }, "onPageHide");
  let onPageShow = __name(() => {
    pageHidden = false;
    onVisibilityChange();
  }, "onPageShow");
  ticker.add(onRenderTick);
  targetWindow.document.addEventListener("visibilitychange", onVisibilityChange);
  targetWindow.addEventListener("pagehide", onPageHide);
  targetWindow.addEventListener("pageshow", onPageShow);
  onVisibilityChange();
  return dispose;
}
__name(installFrameScheduler, "installFrameScheduler");
