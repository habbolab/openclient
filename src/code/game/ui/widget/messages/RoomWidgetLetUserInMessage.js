var RoomWidgetLetUserInMessage = class RoomWidgetLetUserInMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetLetUserInMessage");
  }
  static LET_USER_IN = "RWLUIM_LET_USER_IN";
  _userName;
  _canEnter;
  constructor(e, t) {
    super(RoomWidgetLetUserInMessage.LET_USER_IN);
    this._userName = e;
    this._canEnter = t;
  }
  get userName() {
    return this._userName;
  }
  get canEnter() {
    return this._canEnter;
  }
};
