var RoomWidgetStickieSendUpdateMessage = class extends RoomWidgetMessage {
  constructor(t, objectId, text = "", colorHex = "") {
    super(t);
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
