var RoomWidgetSpamWallPostItFinishEditingMessage = class extends RoomWidgetMessage {
  constructor(t, r, a, s, o) {
    super(t);
    this.objectId = r;
    this.location = a;
    this.text = s;
    this.colorHex = o;
  }
  static {
    __name(this, "RoomWidgetSpamWallPostItFinishEditingMessage");
  }
  static SEND_POSTIT_DATA = "RWSWPFEE_SEND_POSTIT_DATA";
};
