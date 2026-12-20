var RoomWidgetStickieSendUpdateMessage = class extends RoomWidgetMessage {
  constructor(type, objectId, text = "", colorHex = "") {
    super(type);
    this.objectId = objectId;
    this.text = text;
    this.colorHex = colorHex;
  }
  static {
    __name(this, "RoomWidgetStickieSendUpdateMessage");
  }
  static STICKIE_SEND_DELETE = "RWSUM_STICKIE_SEND_DELETE";
  static STICKIE_SEND_UPDATE = "RWSUM_STICKIE_SEND_UPDATE";
};
