var RoomWidgetSpamWallPostItFinishEditingMessage = class extends RoomWidgetMessage {
  constructor(type, objectId, location, text, colorHex) {
    super(type);
    this.objectId = objectId;
    this.location = location;
    this.text = text;
    this.colorHex = colorHex;
  }
  static {
    __name(this, "RoomWidgetSpamWallPostItFinishEditingMessage");
  }
  static SEND_POSTIT_DATA = "RWSWPFEE_SEND_POSTIT_DATA";
};
