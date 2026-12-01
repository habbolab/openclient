var RoomWidgetStickieSendUpdateMessage = class extends RoomWidgetMessage {
  constructor(t, r, a = "", s = "") {
    super(t);
    this.objectId = r;
    this.text = a;
    this.colorHex = s;
  }
  static {
    __name(this, "RoomWidgetStickieSendUpdateMessage");
  }
  static STICKIE_SEND_DELETE = "RWSUM_STICKIE_SEND_DELETE";
  static STICKIE_SEND_UPDATE = "RWSUM_STICKIE_SEND_UPDATE";
};
