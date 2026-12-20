var RoomWidgetChatSelectAvatarMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetChatSelectAvatarMessage");
  }
  static WIDGET_MESSAGE_SELECT_AVATAR = "RWCSAM_MESSAGE_SELECT_AVATAR";
  _objectId;
  _userName;
  _roomId;
  constructor(type, objectId, userName, roomId) {
    super(type);
    this._objectId = objectId;
    this._userName = userName;
    this._roomId = roomId;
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
