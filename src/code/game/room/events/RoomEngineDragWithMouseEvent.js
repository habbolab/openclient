var RoomEngineDragWithMouseEvent = class extends RoomEngineEvent {
  static {
    __name(this, "RoomEngineDragWithMouseEvent");
  }
  static DRAG_START = "REDWME_DRAG_START";
  static DRAG_END = "REDWME_DRAG_END";
  constructor(type, roomId, bubbles = false, cancelable = false) {
    super(type, roomId, bubbles, cancelable);
  }
};
