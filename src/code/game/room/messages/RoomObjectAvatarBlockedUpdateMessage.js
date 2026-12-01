var RoomObjectAvatarBlockedUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._isBlocked = t;
  }
  static {
    __name(this, "RoomObjectAvatarBlockedUpdateMessage");
  }
  get isBlocked() {
    return this._isBlocked;
  }
};
