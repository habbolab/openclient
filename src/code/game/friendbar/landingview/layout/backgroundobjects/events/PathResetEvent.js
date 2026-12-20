var PathResetEvent = class PathResetEvent extends FlashEvent {
  constructor(objectId, bubbles = false, cancelable = false) {
    super(PathResetEvent.MOVING_OBJECT_PATH_RESET, bubbles, cancelable);
    this.objectId = objectId;
  }
  static {
    __name(this, "PathResetEvent");
  }
  static MOVING_OBJECT_PATH_RESET = "LWMOPRE_MOVING_OBJECT_PATH_RESET";
};
