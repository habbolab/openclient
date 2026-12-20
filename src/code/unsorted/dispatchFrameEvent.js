function dispatchFrameEvent(displayObject, eventType) {
  if (displayObject.hasEventListener(eventType)) {
    displayObject.dispatchEvent(new FlashEvent(eventType));
  }
  if (displayObject instanceof DisplayObjectContainer)
    for (let child of displayObject.getDisplayChildren()) dispatchFrameEvent(child, eventType);
}
__name(dispatchFrameEvent, "dispatchFrameEvent");
