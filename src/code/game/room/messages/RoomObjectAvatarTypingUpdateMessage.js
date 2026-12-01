var RoomObjectAvatarTypingUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t = false) {
    super();
    this._isTyping = t;
  }
  static {
    __name(this, "RoomObjectAvatarTypingUpdateMessage");
  }
  get isTyping() {
    return this._isTyping;
  }
};
