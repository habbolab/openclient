var PathResetEvent = class PathResetEvent extends FlashEvent {
  constructor(objectId, r = false, a = false) {
    super(PathResetEvent.MOVING_OBJECT_PATH_RESET, r, a);
    this.objectId = objectId;
  }
  static {
    __name(this, "PathResetEvent");
  }
  static MOVING_OBJECT_PATH_RESET = "LWMOPRE_MOVING_OBJECT_PATH_RESET";
};
