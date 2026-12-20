var RoomWidgetStickieDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, objectId, objectType, text, colorHex, controller, c = false, f = false) {
    super(t, c, f);
    this.objectId = objectId;
    this.objectType = objectType;
    this.text = text;
    this.colorHex = colorHex;
    this.controller = controller;
  }
  static {
    __name(this, "RoomWidgetStickieDataUpdateEvent");
  }
  static UPDATE_STICKIE_DATA = "RWSDUE_STICKIE_DATA";
};
