var RoomWidgetRoomObjectUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, objectId, category, roomId, bubbles = false, cancelable = false, modifierKey = false) {
    super(type, bubbles, cancelable);
    this.id = objectId;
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
