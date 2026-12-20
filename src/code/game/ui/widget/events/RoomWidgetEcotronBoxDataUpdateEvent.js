var RoomWidgetEcotronBoxDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, objectId, text, furniTypeName, controller = false, iconBitmapData = null, c = false, f = false) {
    super(t, c, f);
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
