var RoomObjectAvatarChatUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(numberOfWords) {
    super();
    this._numberOfWords = numberOfWords;
  }
  static {
    __name(this, "RoomObjectAvatarChatUpdateMessage");
  }
  get numberOfWords() {
    return this._numberOfWords;
  }
};
