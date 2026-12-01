var Game2GameChatMessageComposer = class {
  static {
    __name(this, "Game2GameChatMessageComposer");
  }
  constructor(e) {
    this._gameChatMessage = e;
  }
  getMessageArray() {
    return [this._gameChatMessage];
  }
  dispose() {}
};
