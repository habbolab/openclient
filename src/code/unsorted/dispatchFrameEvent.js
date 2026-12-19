function dispatchFrameEvent(i, e) {
  if (i.hasEventListener(e)) {
    i.dispatchEvent(new FlashEvent(e));
  }
  if (i instanceof DisplayObjectContainer) for (let t of i.getDisplayChildren()) dispatchFrameEvent(t, e);
}
__name(dispatchFrameEvent, "dispatchFrameEvent");
