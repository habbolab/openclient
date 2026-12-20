var RoomObjectAvatarTypingUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(isTyping = false) {
    super();
    this._isTyping = isTyping;
  }
  static {
    __name(this, "RoomObjectAvatarTypingUpdateMessage");
  }
  get isTyping() {
    return this._isTyping;
  }
};
