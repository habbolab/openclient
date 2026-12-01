var RoomObjectAvatarChatUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._numberOfWords = t;
  }
  static {
    __name(this, "RoomObjectAvatarChatUpdateMessage");
  }
  get numberOfWords() {
    return this._numberOfWords;
  }
};
