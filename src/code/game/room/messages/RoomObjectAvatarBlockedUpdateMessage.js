var RoomObjectAvatarBlockedUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(isBlocked) {
    super();
    this._isBlocked = isBlocked;
  }
  static {
    __name(this, "RoomObjectAvatarBlockedUpdateMessage");
  }
  get isBlocked() {
    return this._isBlocked;
  }
};
