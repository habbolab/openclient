var RoomWidgetChatSelectAvatarMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetChatSelectAvatarMessage");
  }
  static WIDGET_MESSAGE_SELECT_AVATAR = "RWCSAM_MESSAGE_SELECT_AVATAR";
  _objectId;
  _userName;
  _roomId;
  constructor(e, t, r, a) {
    super(e);
    this._objectId = t;
    this._userName = r;
    this._roomId = a;
  }
  get objectId() {
    return this._objectId;
  }
  get userName() {
    return this._userName;
  }
  get roomId() {
    return this._roomId;
  }
};
