var Game2GameChatFromPlayerMessageParser = class {
  static {
    __name(this, "Game2GameChatFromPlayerMessageParser");
  }
  _userId = -1;
  _chatMessage = null;
  flush() {
    this._userId = -1;
    this._chatMessage = null;
    return true;
  }
  parse(e) {
    this._userId = e.readInteger();
    this._chatMessage = e.readString();
    return true;
  }
  get userId() {
    return this._userId;
  }
  get chatMessage() {
    return this._chatMessage ?? "";
  }
};
