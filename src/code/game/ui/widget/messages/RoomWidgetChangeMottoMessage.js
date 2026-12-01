var RoomWidgetChangeMottoMessage = class RoomWidgetChangeMottoMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetChangeMottoMessage");
  }
  static CHANGE_MOTTO = "RWVM_CHANGE_MOTTO_MESSAGE";
  _motto;
  constructor(e) {
    super(RoomWidgetChangeMottoMessage.CHANGE_MOTTO);
    this._motto = e;
  }
  get motto() {
    return this._motto;
  }
};
