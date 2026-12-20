var RoomWidgetStickieDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, objectId, objectType, text, colorHex, controller, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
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
