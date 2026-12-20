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
  parse(wrapper) {
    this._userId = wrapper.readInteger();
    this._chatMessage = wrapper.readString();
    return true;
  }
  get userId() {
    return this._userId;
  }
  get chatMessage() {
    return this._chatMessage ?? "";
  }
};
