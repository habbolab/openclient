var RoomWidgetEcotronBoxDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(
    type,
    objectId,
    text,
    furniTypeName,
    controller = false,
    iconBitmapData = null,
    bubbles = false,
    cancelable = false,
  ) {
    super(type, bubbles, cancelable);
    this.objectId = objectId;
    this.text = text;
    this.furniTypeName = furniTypeName;
    this.controller = controller;
    this.iconBitmapData = iconBitmapData;
  }
  static {
    __name(this, "RoomWidgetEcotronBoxDataUpdateEvent");
  }
  static CONTENTS = "RWEBDUE_CONTENTS";
  static UPDATE_PACKAGEINFO = "RWEBDUE_PACKAGEINFO";
};
