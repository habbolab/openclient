var RoomObjectMoveEvent = class extends RoomObjectEvent {
  static {
    __name(this, "RoomObjectMoveEvent");
  }
  static OBJECT_REMOVED = "ROME_OBJECT_REMOVED";
  static POSITION_CHANGED = "ROME_POSITION_CHANGED";
  static SLIDE_ANIMATION = "ROME_SLIDE_ANIMATION";
  constructor(e, roomObject, r = false, a = false) {
    super(e, roomObject, r, a);
  }
};
