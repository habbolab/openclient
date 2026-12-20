var RoomWidgetRoomObjectUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, category, roomId, o = false, d = false, modifierKey = false) {
    super(t, o, d);
    this.id = r;
    this.category = category;
    this.roomId = roomId;
    this.modifierKey = modifierKey;
  }
  static {
    __name(this, "RoomWidgetRoomObjectUpdateEvent");
  }
  static FURNI_ADDED = "RWROUE_FURNI_ADDED";
  static FURNI_REMOVED = "RWROUE_FURNI_REMOVED";
  static OBJECT_DESELECTED = "RWROUE_OBJECT_DESELECTED";
  static OBJECT_ROLL_OUT = "RWROUE_OBJECT_ROLL_OUT";
  static OBJECT_ROLL_OVER = "RWROUE_OBJECT_ROLL_OVER";
  static OBJECT_SELECTED = "RWROUE_OBJECT_SELECTED";
  static USER_ADDED = "RWROUE_USER_ADDED";
  static USER_REMOVED = "RWROUE_USER_REMOVED";
};
